require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');

const addAdmin = async () => {
    try {
        await connectDB();

        const newAdmin = await User.create({
            name: 'Beskijosph Admin',
            email: 'beskijosphjr@ibms.com',
            password: 'beskijosph2003',
            role: 'Admin',
            status: 'active'
        });

        console.log('New admin user created successfully:');
        console.log('Email:', newAdmin.email);
        console.log('Name:', newAdmin.name);
        console.log('Role:', newAdmin.role);

        process.exit(0);
    } catch (error) {
        console.error('Error creating admin:', error.message);
        process.exit(1);
    }
};

addAdmin();
