const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customerEmail: {
    type: String,
    required: true
  },
  customerName: {
    type: String,
    required: true
  },
  items: [{
    themeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Theme'
    },
    name: String,
    price: Number,
    themeUsername: String,
    themePassword: String,
    previewUrl: String
  }],
  totalAmount: {
    type: Number,
    required: true
  },
  currency: {
    type: String,
    default: 'gbp'
  },
  stripePaymentId: {
    type: String
  },
  stripeSessionId: {
    type: String
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'completed', 'failed'],
    default: 'pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Order', orderSchema);
