const express = require('express');
const { body, validationResult } = require('express-validator');
const Product = require('../models/Product');
const StockLog = require('../models/StockLog');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Update product stock
// @route   POST /api/stock/update
// @access  Private (Admin/Staff)
router.post('/update', protect, authorize('admin', 'staff'), [
  body('productId')
    .isMongoId()
    .withMessage('Valid product ID is required'),
  body('quantity')
    .isNumeric()
    .withMessage('Quantity must be a number'),
  body('type')
    .isIn(['in', 'out', 'adjustment'])
    .withMessage('Type must be in, out, or adjustment'),
  body('reason')
    .isIn(['purchase', 'sale', 'adjustment', 'return', 'damage', 'expiry', 'other'])
    .withMessage('Valid reason is required'),
  body('notes')
    .optional()
    .isLength({ max: 300 })
    .withMessage('Notes cannot be more than 300 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { productId, quantity, type, reason, notes } = req.body;

    const parsedQuantity = Number(quantity);
    if (Number.isNaN(parsedQuantity) || parsedQuantity < 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be a valid non-negative number'
      });
    }

    // Find product
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Product not found'
      });
    }

    const previousQuantity = product.quantity;
    let newQuantity;

    // Calculate new quantity based on type
    if (type === 'in') {
      newQuantity = previousQuantity + parsedQuantity;
    } else if (type === 'out') {
      newQuantity = previousQuantity - parsedQuantity;
      if (newQuantity < 0) {
        return res.status(400).json({
          success: false,
          message: 'Insufficient stock for this operation'
        });
      }
    } else if (type === 'adjustment') {
      newQuantity = parsedQuantity;
    }

    // Update product quantity
    product.quantity = newQuantity;
    await product.save();
    await product.populate('unit supplier category');

    // Create stock log
    let stockLog = await StockLog.create({
      product: productId,
      type,
      quantity: Math.abs(parsedQuantity),
      previousQuantity,
      newQuantity,
      reason,
      notes,
      performedBy: req.user._id
    });

    stockLog = await stockLog.populate([
      { path: 'product', select: 'name quantity minQuantity' },
      { path: 'performedBy', select: 'name email role' }
    ]);

    const productDoc = stockLog.product && typeof stockLog.product.toObject === 'function'
      ? stockLog.product.toObject()
      : stockLog.product;

    const performedByDoc = stockLog.performedBy && typeof stockLog.performedBy.toObject === 'function'
      ? stockLog.performedBy.toObject()
      : stockLog.performedBy;

    const formattedLog = {
      _id: stockLog._id,
      product: productDoc,
      productName: productDoc?.name,
      type: stockLog.type,
      quantity: stockLog.quantity,
      previousQuantity: stockLog.previousQuantity,
      newQuantity: stockLog.newQuantity,
      reason: stockLog.reason,
      notes: stockLog.notes,
      performedBy: performedByDoc?.name || 'System',
      performedByUser: performedByDoc,
      createdAt: stockLog.createdAt
    };

    const io = req.app.get('io');
    if (io) {
      const productPayload = {
        ...product.toObject(),
        isLowStock: product.quantity <= product.minQuantity
      };

      io.emit('stock:updated', {
        product: productPayload
      });

      io.emit('stock:log-created', {
        stockLog: formattedLog
      });
    }

    res.json({
      success: true,
      message: 'Stock updated successfully',
      data: {
        product: product.toObject(),
        stockLog: formattedLog
      }
    });
  } catch (error) {
    console.error('Stock update error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get stock logs
// @route   GET /api/stock/logs
// @access  Private (Admin/Staff)
router.get('/logs', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const {
      page = 1,
      limit = 20,
      productId,
      type,
      reason,
      startDate,
      endDate
    } = req.query;

    // Build query
    let query = {};
    if (productId) query.product = productId;
    if (type) query.type = type;
    if (reason) query.reason = reason;
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) query.createdAt.$gte = new Date(startDate);
      if (endDate) query.createdAt.$lte = new Date(endDate);
    }

    const options = {
      page: parseInt(page),
      limit: parseInt(limit),
      sort: { createdAt: -1 },
      populate: [
        { path: 'product', select: 'name' },
        { path: 'performedBy', select: 'name' }
      ]
    };

    const stockLogs = await StockLog.find(query)
      .populate(options.populate)
      .sort(options.sort)
      .limit(options.limit * 1)
      .skip((options.page - 1) * options.limit);

    const formattedLogs = stockLogs.map(log => {
      const productDoc = log.product && typeof log.product.toObject === 'function'
        ? log.product.toObject()
        : log.product;
      const performedByDoc = log.performedBy && typeof log.performedBy.toObject === 'function'
        ? log.performedBy.toObject()
        : log.performedBy;

      return {
        _id: log._id,
        product: productDoc,
        productName: productDoc?.name || 'Unknown Product',
        type: log.type,
        quantity: log.quantity,
        previousQuantity: log.previousQuantity,
        newQuantity: log.newQuantity,
        reason: log.reason,
        notes: log.notes,
        performedBy: performedByDoc?.name || 'System',
        performedByUser: performedByDoc,
        createdAt: log.createdAt
      };
    });

    const total = await StockLog.countDocuments(query);

    res.json({
      success: true,
      data: {
        stockLogs: formattedLogs,
        pagination: {
          page: options.page,
          limit: options.limit,
          total,
          pages: Math.ceil(total / options.limit)
        }
      }
    });
  } catch (error) {
    console.error('Get stock logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get low stock products
// @route   GET /api/stock/low-stock
// @access  Private (Admin/Staff)
router.get('/low-stock', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const lowStockProducts = await Product.find({
      isActive: true,
      $expr: { $lte: ['$quantity', '$minQuantity'] }
    })
    .populate('category', 'name')
    .populate('supplier', 'name')
    .populate('unit', 'name')
    .sort({ quantity: 1 });

    res.json({
      success: true,
      data: {
        products: lowStockProducts,
        count: lowStockProducts.length
      }
    });
  } catch (error) {
    console.error('Get low stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get stock summary
// @route   GET /api/stock/summary
// @access  Private (Admin/Staff)
router.get('/summary', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments({ isActive: true });
    const lowStockProducts = await Product.countDocuments({
      isActive: true,
      $expr: { $lte: ['$quantity', '$minQuantity'] }
    });
    const outOfStockProducts = await Product.countDocuments({
      isActive: true,
      quantity: 0
    });

    // Get recent stock movements (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentMovements = await StockLog.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      {
        $group: {
          _id: '$type',
          count: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          totalProducts,
          lowStockProducts,
          outOfStockProducts,
          healthyStockProducts: totalProducts - lowStockProducts
        },
        recentMovements
      }
    });
  } catch (error) {
    console.error('Get stock summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;