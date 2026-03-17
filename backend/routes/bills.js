const express = require('express');
const router = express.Router();
const Bill = require('../models/Bill');
const Transaction = require('../models/Transaction');
const Inventory = require('../models/Inventory');
const { protect } = require('../middleware/auth');

// @route   POST /api/bills
// @desc    Create new bill and update inventory
// @access  Private
router.post('/', protect, async (req, res) => {
    try {
        console.log('Bill creation request received');
        console.log('User:', req.user);
        console.log('Body:', req.body);
        
        const { customerName, items, discount, paymentMethod } = req.body;

        if (!items || items.length === 0) {
            return res.status(400).json({ message: 'Please add items to the bill' });
        }

        // Validate inventory availability and calculate totals
        let subtotal = 0;
        const billItems = [];

        for (const item of items) {
            const inventoryItem = await Inventory.findOne({ itemId: item.itemId });

            if (!inventoryItem) {
                return res.status(404).json({ message: `Item ${item.itemId} not found` });
            }

            if (inventoryItem.availableQuantity < item.quantity) {
                return res.status(400).json({
                    message: `Insufficient stock for ${inventoryItem.name}. Available: ${inventoryItem.availableQuantity}`
                });
            }

            const itemSubtotal = inventoryItem.pricePerUnit * item.quantity;
            subtotal += itemSubtotal;

            billItems.push({
                itemId: inventoryItem.itemId,
                name: inventoryItem.name,
                quantity: item.quantity,
                pricePerUnit: inventoryItem.pricePerUnit,
                subtotal: itemSubtotal
            });
        }

        // Calculate tax and total
        const taxRate = parseFloat(process.env.TAX_RATE) || 18;
        const taxAmount = (subtotal * taxRate) / 100;
        const totalAmount = subtotal + taxAmount - (discount || 0);

        // Generate unique billId
        const billId = `BILL-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

        // Create bill
        const bill = await Bill.create({
            billId,
            customerName: customerName || 'Walk-in Customer',
            items: billItems,
            subtotal,
            taxRate,
            taxAmount,
            discount: discount || 0,
            totalAmount,
            paymentMethod,
            paymentStatus: 'Paid',
            createdBy: req.user._id
        });

        // Update inventory quantities
        for (const item of items) {
            const inventoryItem = await Inventory.findOne({ itemId: item.itemId });
            inventoryItem.availableQuantity -= item.quantity;
            await inventoryItem.save();
        }

        // Create transaction record
        await Transaction.create({
            bill: bill._id,
            totalAmount,
            paymentMethod,
            createdBy: req.user._id
        });

        res.status(201).json(bill);
    } catch (error) {
        console.error('Bill creation error:', error);
        res.status(500).json({ message: error.message || 'Error creating bill' });
    }
});

// @route   GET /api/bills
// @desc    Get all bills
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { startDate, endDate, paymentMethod, paymentStatus } = req.query;
        let query = {};

        if (startDate || endDate) {
            query.createdAt = {};
            if (startDate) query.createdAt.$gte = new Date(startDate);
            if (endDate) query.createdAt.$lte = new Date(endDate);
        }

        if (paymentMethod) {
            query.paymentMethod = paymentMethod;
        }

        if (paymentStatus) {
            query.paymentStatus = paymentStatus;
        }

        const bills = await Bill.find(query)
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 });

        res.json(bills);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/bills/:id
// @desc    Get single bill
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const bill = await Bill.findById(req.params.id).populate('createdBy', 'name email');

        if (!bill) {
            return res.status(404).json({ message: 'Bill not found' });
        }

        res.json(bill);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
