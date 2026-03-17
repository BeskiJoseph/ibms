require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Inventory = require('../models/Inventory');

const seedDatabase = async () => {
    try {
        await connectDB();

        // Clear existing data
        console.log('Clearing existing data...');
        await User.deleteMany({});
        await Inventory.deleteMany({});

        // Create admin user
        console.log('Creating admin user...');
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@ibms.com',
            password: 'admin123',
            role: 'Admin'
        });
        console.log('Admin created:', admin.email);

        // Create staff user
        console.log('Creating staff user...');
        const staff = await User.create({
            name: 'Staff User',
            email: 'staff@ibms.com',
            password: 'staff123',
            role: 'Staff'
        });
        console.log('Staff created:', staff.email);

        // Create sample inventory items
        console.log('Creating sample inventory items...');
        const inventoryItems = [
            {
                itemId: 'ITEM00001',
                name: 'Laptop Dell Inspiron',
                category: 'Electronics',
                pricePerUnit: 45000,
                availableQuantity: 15,
                minStockLevel: 5
            },
            {
                itemId: 'ITEM00002',
                name: 'Wireless Mouse',
                category: 'Electronics',
                pricePerUnit: 500,
                availableQuantity: 50,
                minStockLevel: 10
            },
            {
                itemId: 'ITEM00003',
                name: 'Office Chair',
                category: 'Furniture',
                pricePerUnit: 3500,
                availableQuantity: 20,
                minStockLevel: 5
            },
            {
                itemId: 'ITEM00004',
                name: 'A4 Paper Ream',
                category: 'Stationery',
                pricePerUnit: 250,
                availableQuantity: 100,
                minStockLevel: 20
            },
            {
                itemId: 'ITEM00005',
                name: 'Whiteboard Marker',
                category: 'Stationery',
                pricePerUnit: 50,
                availableQuantity: 8,
                minStockLevel: 15
            },
            {
                itemId: 'ITEM00006',
                name: 'USB Cable Type-C',
                category: 'Electronics',
                pricePerUnit: 200,
                availableQuantity: 30,
                minStockLevel: 10
            },
            {
                itemId: 'ITEM00007',
                name: 'Desk Lamp',
                category: 'Furniture',
                pricePerUnit: 800,
                availableQuantity: 12,
                minStockLevel: 5
            },
            {
                itemId: 'ITEM00008',
                name: 'Notebook A5',
                category: 'Stationery',
                pricePerUnit: 80,
                availableQuantity: 0,
                minStockLevel: 20
            }
        ];

        await Inventory.insertMany(inventoryItems);
        console.log(`Created ${inventoryItems.length} inventory items`);

        console.log('\n✅ Database seeded successfully!');
        console.log('\n📝 Login Credentials:');
        console.log('Admin - Email: admin@ibms.com, Password: admin123');
        console.log('Staff - Email: staff@ibms.com, Password: staff123');

        process.exit(0);
    } catch (error) {
        console.error('Error seeding database:', error);
        process.exit(1);
    }
};

seedDatabase();
