const express = require('express');
const router = express.Router();
const Bill = require('../models/Bill');
const Inventory = require('../models/Inventory');
const Transaction = require('../models/Transaction');
const { protect } = require('../middleware/auth');

// @route   GET /api/dashboard/stats
// @desc    Get dashboard statistics
// @access  Private
router.get('/stats', protect, async (req, res) => {
    try {
        // Total inventory items
        const totalItems = await Inventory.countDocuments();

        // Low stock items
        const lowStockItems = await Inventory.countDocuments({
            $expr: {
                $and: [
                    { $lte: ['$availableQuantity', '$minStockLevel'] },
                    { $gt: ['$availableQuantity', 0] }
                ]
            }
        });

        // Out of stock items
        const outOfStockItems = await Inventory.countDocuments({ status: 'out-of-stock' });

        // Total sales (all time)
        const totalSalesResult = await Bill.aggregate([
            { $match: { paymentStatus: 'Paid' } },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);
        const totalSales = totalSalesResult.length > 0 ? totalSalesResult[0].total : 0;

        // Today's sales
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todaySalesResult = await Bill.aggregate([
            {
                $match: {
                    paymentStatus: 'Paid',
                    createdAt: { $gte: today }
                }
            },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } }
        ]);
        const todaySales = todaySalesResult.length > 0 ? todaySalesResult[0].total : 0;

        // Total bills
        const totalBills = await Bill.countDocuments();

        // Recent bills (last 5)
        const recentBills = await Bill.find()
            .populate('createdBy', 'name')
            .sort({ createdAt: -1 })
            .limit(5);

        res.json({
            inventory: {
                total: totalItems,
                lowStock: lowStockItems,
                outOfStock: outOfStockItems
            },
            sales: {
                total: totalSales.toFixed(2),
                today: todaySales.toFixed(2),
                totalBills
            },
            recentBills
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/dashboard/sales-report
// @desc    Get sales report (daily/monthly)
// @access  Private
router.get('/sales-report', protect, async (req, res) => {
    try {
        const { period } = req.query; // 'daily' or 'monthly'

        let groupBy;
        if (period === 'monthly') {
            groupBy = {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' }
            };
        } else {
            // Default to daily
            groupBy = {
                year: { $year: '$createdAt' },
                month: { $month: '$createdAt' },
                day: { $dayOfMonth: '$createdAt' }
            };
        }

        const report = await Bill.aggregate([
            { $match: { paymentStatus: 'Paid' } },
            {
                $group: {
                    _id: groupBy,
                    totalSales: { $sum: '$totalAmount' },
                    totalBills: { $sum: 1 }
                }
            },
            { $sort: { '_id.year': -1, '_id.month': -1, '_id.day': -1 } },
            { $limit: 30 }
        ]);

        res.json(report);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
