const mongoose = require('mongoose');

const themeSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  image: {
    type: String,
    required: true
  },
  previewUrl: {
    type: String,
    required: true
  },
  downloadUrl: {
    type: String,
    required: true
  },
  // Login credentials for the theme
  themeUsername: {
    type: String,
    default: ''
  },
  themePassword: {
    type: String,
    default: ''
  },
  category: {
    type: String,
    default: 'WordPress'
  },
  tags: [{
    type: String
  }],
  isFree: {
    type: Boolean,
    default: false
  },
  downloads: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Theme', themeSchema);
