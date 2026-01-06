const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Theme = require('../models/Theme');

// Check if Stripe key is configured
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!stripeSecretKey || stripeSecretKey === 'sk_test_your_test_secret_key_here') {
  console.warn('WARNING: Stripe secret key is not configured properly!');
  console.warn('Please add your real Stripe test key in .env file');
}

// Initialize Stripe with secret key
const stripe = require('stripe')(stripeSecretKey);

// Get Stripe publishable key
router.get('/config', (req, res) => {
  res.json({
    publishableKey: process.env.STRIPE_PUBLISHABLE_KEY,
    mode: process.env.STRIPE_MODE
  });
});

// Create Checkout Session
router.post('/create-checkout-session', async (req, res) => {
  try {
    // Check if Stripe is configured
    if (!stripeSecretKey || stripeSecretKey === 'sk_test_your_test_secret_key_here') {
      return res.status(500).json({
        message: 'Stripe is not configured. Please add your Stripe API keys in the .env file.',
        help: 'Get your keys from https://dashboard.stripe.com/test/apikeys'
      });
    }

    const { items, customerEmail, customerName } = req.body;

    // Validate request
    if (!items || items.length === 0) {
      return res.status(400).json({ message: 'No items in cart' });
    }

    if (!customerEmail || !customerName) {
      return res.status(400).json({ message: 'Customer email and name are required' });
    }

    // Create line items for Stripe
    const lineItems = items.map(item => ({
      price_data: {
        currency: 'gbp',
        product_data: {
          name: item.name,
          description: item.description || 'WordPress Theme'
        },
        unit_amount: Math.round(item.price * 100) // Stripe expects amount in pence
      },
      quantity: 1
    }));

    // Calculate total
    const totalAmount = items.reduce((sum, item) => sum + item.price, 0);

    // Create order in database
    const order = new Order({
      customerEmail,
      customerName,
      items: items.map(item => ({
        themeId: item._id,
        name: item.name,
        price: item.price,
        themeUsername: item.themeUsername || '',
        themePassword: item.themePassword || '',
        previewUrl: item.previewUrl || ''
      })),
      totalAmount,
      currency: 'gbp',
      paymentStatus: 'pending'
    });
    await order.save();

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      customer_email: customerEmail,
      metadata: {
        orderId: order._id.toString(),
        customerName
      },
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:5173'}/cart`
    });

    // Update order with session ID
    order.stripeSessionId = session.id;
    await order.save();

    res.json({ sessionId: session.id, url: session.url });
  } catch (err) {
    console.error('Stripe error:', err.message);

    // Send more helpful error messages
    if (err.type === 'StripeAuthenticationError') {
      return res.status(500).json({
        message: 'Invalid Stripe API key. Please check your .env file.',
        help: 'Get your keys from https://dashboard.stripe.com/test/apikeys'
      });
    }

    res.status(500).json({ message: err.message });
  }
});

// Verify payment and get order details
router.get('/verify-payment/:sessionId', async (req, res) => {
  try {
    const session = await stripe.checkout.sessions.retrieve(req.params.sessionId);

    if (session.payment_status === 'paid') {
      // Update order status
      const order = await Order.findOne({ stripeSessionId: req.params.sessionId });

      if (order) {
        order.paymentStatus = 'completed';
        order.stripePaymentId = session.payment_intent;
        await order.save();

        // Increment download count for each theme
        for (const item of order.items) {
          await Theme.findByIdAndUpdate(item.themeId, { $inc: { downloads: 1 } });
        }

        // Get theme download URLs
        const themes = await Theme.find({
          _id: { $in: order.items.map(item => item.themeId) }
        });

        res.json({
          success: true,
          order: {
            ...order.toObject(),
            downloadLinks: themes.map(theme => ({
              name: theme.name,
              downloadUrl: theme.downloadUrl
            }))
          }
        });
      } else {
        res.status(404).json({ message: 'Order not found' });
      }
    } else {
      res.json({ success: false, status: session.payment_status });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get all orders (Admin)
router.get('/orders', async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
