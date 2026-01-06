const express = require('express');
const router = express.Router();
const Theme = require('../models/Theme');
const upload = require('../config/multer');
const fs = require('fs');
const path = require('path');

// Get all themes
router.get('/', async (req, res) => {
  try {
    const themes = await Theme.find().sort({ createdAt: -1 });
    res.json(themes);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single theme
router.get('/:id', async (req, res) => {
  try {
    const theme = await Theme.findById(req.params.id);
    if (!theme) {
      return res.status(404).json({ message: 'Theme not found' });
    }
    res.json(theme);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create theme with image upload
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const theme = new Theme({
      name: req.body.name,
      description: req.body.description,
      price: req.body.price || 0,
      image: req.file ? `/uploads/${req.file.filename}` : '',
      previewUrl: req.body.previewUrl,
      downloadUrl: req.body.downloadUrl,
      themeUsername: req.body.themeUsername || '',
      themePassword: req.body.themePassword || '',
      category: req.body.category,
      tags: req.body.tags ? JSON.parse(req.body.tags) : [],
      isFree: req.body.isFree === 'true'
    });

    const newTheme = await theme.save();
    res.status(201).json(newTheme);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Update theme with optional image upload
router.patch('/:id', upload.single('image'), async (req, res) => {
  try {
    const existingTheme = await Theme.findById(req.params.id);

    const updateData = {
      name: req.body.name,
      description: req.body.description,
      price: req.body.price || 0,
      previewUrl: req.body.previewUrl,
      downloadUrl: req.body.downloadUrl,
      themeUsername: req.body.themeUsername || '',
      themePassword: req.body.themePassword || '',
      category: req.body.category,
      tags: req.body.tags ? JSON.parse(req.body.tags) : [],
      isFree: req.body.isFree === 'true'
    };

    // If new image uploaded, update image path and delete old one
    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;

      // Delete old image if exists
      if (existingTheme && existingTheme.image) {
        const oldImagePath = path.join(__dirname, '..', existingTheme.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
    }

    const theme = await Theme.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );
    res.json(theme);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Delete theme
router.delete('/:id', async (req, res) => {
  try {
    const theme = await Theme.findById(req.params.id);

    // Delete image file if exists
    if (theme && theme.image) {
      const imagePath = path.join(__dirname, '..', theme.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await Theme.findByIdAndDelete(req.params.id);
    res.json({ message: 'Theme deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Increment download count
router.post('/:id/download', async (req, res) => {
  try {
    const theme = await Theme.findByIdAndUpdate(
      req.params.id,
      { $inc: { downloads: 1 } },
      { new: true }
    );
    res.json(theme);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
