const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
    billId: {
        type: String,
        required: true,
        unique: true
    },
    customerName: {
        type: String,
        default: 'Walk-in Customer',
        trim: true
    },
    items: [{
        itemId: {
            type: String,
            required: true
        },
        name: {
            type: String,
            required: true
        },
        quantity: {
            type: Number,
            required: true,
            min: 1
        },
        pricePerUnit: {
            type: Number,
            required: true,
            min: 0
        },
        subtotal: {
            type: Number,
            required: true,
            min: 0
        }
    }],
    subtotal: {
        type: Number,
        required: true,
        min: 0
    },
    taxRate: {
        type: Number,
        default: 18,
        min: 0
    },
    taxAmount: {
        type: Number,
        required: true,
        min: 0
    },
    discount: {
        type: Number,
        default: 0,
        min: 0
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    paymentMethod: {
        type: String,
        enum: ['Cash', 'UPI', 'Card'],
        required: true
    },
    paymentStatus: {
        type: String,
        enum: ['Paid', 'Pending'],
        default: 'Paid'
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

// Auto-generate billId
billSchema.pre('save', function (next) {
    if (!this.billId) {
        // Use timestamp-based ID for simplicity and reliability
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 10000);
        this.billId = `BILL${timestamp}${random}`;
    }
    next();
});

module.exports = mongoose.model('Bill', billSchema);
