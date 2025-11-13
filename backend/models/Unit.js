const mongoose = require('mongoose');

const unitSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Unit name is required'],
    trim: true,
    unique: true,
    index: true,
    maxlength: [50, 'Name cannot be more than 50 characters']
  },
  abbreviation: {
    type: String,
    required: [true, 'Abbreviation is required'],
    trim: true,
    unique: true,
    index: true,
    uppercase: true,
    maxlength: [10, 'Abbreviation cannot be more than 10 characters']
  },
  type: {
    type: String,
    enum: ['weight', 'volume', 'count', 'length', 'other'],
    default: 'other'
  },
  description: {
    type: String,
    maxlength: [200, 'Description cannot be more than 200 characters']
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
unitSchema.index({ isActive: 1 });

module.exports = mongoose.model('Unit', unitSchema);




