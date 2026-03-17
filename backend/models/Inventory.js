const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
    itemId: {
        type: String,
        required: true,
        unique: true
    },
    name: {
        type: String,
        required: [true, 'Please add item name'],
        trim: true
    },
    category: {
        type: String,
        required: [true, 'Please add category'],
        trim: true
    },
    pricePerUnit: {
        type: Number,
        required: [true, 'Please add price per unit'],
        min: 0
    },
    availableQuantity: {
        type: Number,
        required: [true, 'Please add quantity'],
        min: 0,
        default: 0
    },
    minStockLevel: {
        type: Number,
        default: 10,
        min: 0
    },
    status: {
        type: String,
        enum: ['active', 'out-of-stock'],
        default: 'active'
    }
}, {
    timestamps: true
});

// Auto-generate itemId if not provided
inventorySchema.pre('save', async function (next) {
    if (!this.itemId) {
        const count = await mongoose.model('Inventory').countDocuments();
        this.itemId = `ITEM${String(count + 1).padStart(5, '0')}`;
    }

    // Update status based on quantity
    if (this.availableQuantity === 0) {
        this.status = 'out-of-stock';
    } else {
        this.status = 'active';
    }

    next();
});

// Virtual for low stock check
inventorySchema.virtual('isLowStock').get(function () {
    return this.availableQuantity <= this.minStockLevel && this.availableQuantity > 0;
});

inventorySchema.set('toJSON', { virtuals: true });
inventorySchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Inventory', inventorySchema);
