const express = require('express');
const router = express.Router();
const Inventory = require('../models/Inventory');
const { protect, requireAdmin } = require('../middleware/auth');

// @route   GET /api/inventory
// @desc    Get all inventory items
// @access  Private
router.get('/', protect, async (req, res) => {
    try {
        const { search, category, status } = req.query;
        let query = {};

        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { itemId: { $regex: search, $options: 'i' } }
            ];
        }

        if (category) {
            query.category = category;
        }

        if (status) {
            query.status = status;
        }

        const items = await Inventory.find(query).sort({ createdAt: -1 });
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/inventory/low-stock
// @desc    Get low stock items
// @access  Private
router.get('/low-stock', protect, async (req, res) => {
    try {
        const items = await Inventory.find({
            $expr: {
                $and: [
                    { $lte: ['$availableQuantity', '$minStockLevel'] },
                    { $gt: ['$availableQuantity', 0] }
                ]
            }
        });
        res.json(items);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   GET /api/inventory/:id
// @desc    Get single inventory item
// @access  Private
router.get('/:id', protect, async (req, res) => {
    try {
        const item = await Inventory.findById(req.params.id);

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        res.json(item);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   POST /api/inventory
// @desc    Create inventory item
// @access  Private/Admin
router.post('/', protect, requireAdmin, async (req, res) => {
    try {
        const { itemId, name, category, pricePerUnit, availableQuantity, minStockLevel } = req.body;

        const item = await Inventory.create({
            itemId,
            name,
            category,
            pricePerUnit,
            availableQuantity,
            minStockLevel
        });

        res.status(201).json(item);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ message: 'Item ID already exists' });
        }
        res.status(500).json({ message: error.message });
    }
});

// @route   PUT /api/inventory/:id
// @desc    Update inventory item
// @access  Private/Admin
router.put('/:id', protect, requireAdmin, async (req, res) => {
    try {
        const item = await Inventory.findById(req.params.id);

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        item.name = req.body.name || item.name;
        item.category = req.body.category || item.category;
        item.pricePerUnit = req.body.pricePerUnit !== undefined ? req.body.pricePerUnit : item.pricePerUnit;
        item.availableQuantity = req.body.availableQuantity !== undefined ? req.body.availableQuantity : item.availableQuantity;
        item.minStockLevel = req.body.minStockLevel !== undefined ? req.body.minStockLevel : item.minStockLevel;

        const updatedItem = await item.save();
        res.json(updatedItem);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// @route   DELETE /api/inventory/:id
// @desc    Delete inventory item
// @access  Private/Admin
router.delete('/:id', protect, requireAdmin, async (req, res) => {
    try {
        const item = await Inventory.findById(req.params.id);

        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        await item.deleteOne();
        res.json({ message: 'Item removed' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;
