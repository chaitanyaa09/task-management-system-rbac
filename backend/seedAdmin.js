require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const logger = require('./config/logger');

const seedAdmin = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/task_management_system';
    logger.info('Connecting to database for seeding...');
    await mongoose.connect(mongoUri);

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@taskmanager.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'AdminSecurePassword123';
    const adminName = process.env.ADMIN_NAME || 'Default Admin';

    // Check if admin user already exists
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (existingAdmin) {
      logger.info(`Admin user with email ${adminEmail} already exists. Skipping seed.`);
    } else {
      await User.create({
        name: adminName,
        email: adminEmail,
        password: adminPassword,
        role: 'admin',
      });
      logger.info(`Admin user seeded successfully. Email: ${adminEmail}`);
    }

    await mongoose.connection.close();
    logger.info('Database connection closed.');
    process.exit(0);
  } catch (error) {
    logger.error(`Error seeding admin user: ${error.message}`);
    process.exit(1);
  }
};

seedAdmin();
