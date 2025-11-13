const express = require('express');
const Product = require('../models/Product');
const StockLog = require('../models/StockLog');
const Category = require('../models/Category');
const Supplier = require('../models/Supplier');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get inventory summary report
// @route   GET /api/reports/inventory-summary
// @access  Private (Admin/Staff)
router.get('/inventory-summary', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments({ isActive: true });
    const totalValue = await Product.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: null, total: { $sum: { $multiply: ['$quantity', '$cost'] } } } }
    ]);

    const lowStockProducts = await Product.countDocuments({
      isActive: true,
      $expr: { $lte: ['$quantity', '$minQuantity'] }
    });

    const outOfStockProducts = await Product.countDocuments({
      isActive: true,
      quantity: 0
    });

    const categoryStats = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $lookup: {
          from: 'categories',
          localField: 'category',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      { $unwind: '$categoryInfo' },
      {
        $group: {
          _id: '$categoryInfo.name',
          count: { $sum: 1 },
          totalValue: { $sum: { $multiply: ['$quantity', '$cost'] } }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: {
        summary: {
          totalProducts,
          totalValue: totalValue[0]?.total || 0,
          lowStockProducts,
          outOfStockProducts,
          healthyStockProducts: totalProducts - lowStockProducts
        },
        categoryStats
      }
    });
  } catch (error) {
    console.error('Inventory summary report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get stock movement report
// @route   GET /api/reports/stock-movement
// @access  Private (Admin/Staff)
router.get('/stock-movement', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const { startDate, endDate, productId, type } = req.query;

    let matchQuery = {};
    if (startDate || endDate) {
      matchQuery.createdAt = {};
      if (startDate) matchQuery.createdAt.$gte = new Date(startDate);
      if (endDate) matchQuery.createdAt.$lte = new Date(endDate);
    }
    if (productId) matchQuery.product = productId;
    if (type) matchQuery.type = type;

    const movements = await StockLog.aggregate([
      { $match: matchQuery },
      {
        $lookup: {
          from: 'products',
          localField: 'product',
          foreignField: '_id',
          as: 'productInfo'
        }
      },
      { $unwind: '$productInfo' },
      {
        $lookup: {
          from: 'users',
          localField: 'performedBy',
          foreignField: '_id',
          as: 'userInfo'
        }
      },
      { $unwind: '$userInfo' },
      {
        $project: {
          _id: 1,
          type: 1,
          quantity: 1,
          previousQuantity: 1,
          newQuantity: 1,
          reason: 1,
          notes: 1,
          createdAt: 1,
          productName: '$productInfo.name',
          performedBy: '$userInfo.name'
        }
      },
      { $sort: { createdAt: -1 } }
    ]);

    const summary = await StockLog.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$type',
          totalQuantity: { $sum: '$quantity' },
          count: { $sum: 1 }
        }
      }
    ]);

    res.json({
      success: true,
      data: {
        movements,
        summary
      }
    });
  } catch (error) {
    console.error('Stock movement report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get low stock report
// @route   GET /api/reports/low-stock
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
    console.error('Low stock report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get supplier performance report
// @route   GET /api/reports/supplier-performance
// @access  Private (Admin/Staff)
router.get('/supplier-performance', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const suppliers = await Supplier.find({ isActive: true });

    const supplierStats = await Promise.all(
      suppliers.map(async (supplier) => {
        const productsCount = await Product.countDocuments({
          supplier: supplier._id,
          isActive: true
        });

        const totalValue = await Product.aggregate([
          { $match: { supplier: supplier._id, isActive: true } },
          { $group: { _id: null, total: { $sum: { $multiply: ['$quantity', '$cost'] } } } }
        ]);

        const lowStockProducts = await Product.countDocuments({
          supplier: supplier._id,
          isActive: true,
          $expr: { $lte: ['$quantity', '$minQuantity'] }
        });

        return {
          supplier: supplier.name,
          productsCount,
          totalValue: totalValue[0]?.total || 0,
          lowStockProducts,
          contact: supplier.contact
        };
      })
    );

    res.json({
      success: true,
      data: {
        suppliers: supplierStats.sort((a, b) => b.totalValue - a.totalValue)
      }
    });
  } catch (error) {
    console.error('Supplier performance report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

// @desc    Get category performance report
// @route   GET /api/reports/category-performance
// @access  Private (Admin/Staff)
router.get('/category-performance', protect, authorize('admin', 'staff'), async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true });

    const categoryStats = await Promise.all(
      categories.map(async (category) => {
        const productsCount = await Product.countDocuments({
          category: category._id,
          isActive: true
        });

        const totalValue = await Product.aggregate([
          { $match: { category: category._id, isActive: true } },
          { $group: { _id: null, total: { $sum: { $multiply: ['$quantity', '$cost'] } } } }
        ]);

        const lowStockProducts = await Product.countDocuments({
          category: category._id,
          isActive: true,
          $expr: { $lte: ['$quantity', '$minQuantity'] }
        });

        return {
          category: category.name,
          description: category.description,
          productsCount,
          totalValue: totalValue[0]?.total || 0,
          lowStockProducts
        };
      })
    );

    res.json({
      success: true,
      data: {
        categories: categoryStats.sort((a, b) => b.totalValue - a.totalValue)
      }
    });
  } catch (error) {
    console.error('Category performance report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;

