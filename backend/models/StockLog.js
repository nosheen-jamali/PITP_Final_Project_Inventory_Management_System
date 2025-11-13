const mongoose = require('mongoose');

const stockLogSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: [true, 'Product is required']
  },
  type: {
    type: String,
    enum: ['in', 'out', 'adjustment'],
    required: [true, 'Stock change type is required']
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [0, 'Quantity cannot be negative']
  },
  previousQuantity: {
    type: Number,
    required: [true, 'Previous quantity is required'],
    min: 0
  },
  newQuantity: {
    type: Number,
    required: [true, 'New quantity is required'],
    min: 0
  },
  reason: {
    type: String,
    enum: ['purchase', 'sale', 'adjustment', 'return', 'damage', 'expiry', 'other'],
    required: [true, 'Reason is required']
  },
  notes: {
    type: String,
    maxlength: [300, 'Notes cannot be more than 300 characters']
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User who performed the action is required']
  },
  reference: {
    type: String,
    maxlength: [100, 'Reference cannot be more than 100 characters']
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
stockLogSchema.index({ product: 1, createdAt: -1 });
stockLogSchema.index({ type: 1 });
stockLogSchema.index({ performedBy: 1 });
stockLogSchema.index({ createdAt: -1 });

module.exports = mongoose.model('StockLog', stockLogSchema);