require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./src/models/user.model');
const Transaction = require('./src/models/transaction.model');

const MONGO_URI =
  process.env.MONGO_URI || 'mongodb://localhost:27017/finance-dashboard';

async function seed() {
  try {
    await mongoose.connect(MONGO_URI, { autoIndex: true });

    await User.deleteMany({});
    await Transaction.deleteMany({});

    const [adminPasswordHash, analystPasswordHash, viewerPasswordHash] =
      await Promise.all([
        bcrypt.hash('Admin@12345', 12),
        bcrypt.hash('Analyst@12345', 12),
        bcrypt.hash('Viewer@12345', 12),
      ]);

    const users = await User.create([
      {
        name: 'Arjun Sharma',
        email: 'admin@demo.com',
        passwordHash: adminPasswordHash,
        role: 'admin',
      },
      {
        name: 'Priya Mehta',
        email: 'analyst@demo.com',
        passwordHash: analystPasswordHash,
        role: 'analyst',
      },
      {
        name: 'Rohan Verma',
        email: 'viewer@demo.com',
        passwordHash: viewerPasswordHash,
        role: 'viewer',
      },
    ]);

    const adminUser = users.find((user) => user.email === 'admin@demo.com');

    const transactions = [
      { amount: 85000, type: 'income', category: 'salary', date: '2025-01-01', notes: 'January salary credit' },
      { amount: 22000, type: 'expense', category: 'rent', date: '2025-01-03', notes: 'Monthly apartment rent' },
      { amount: 3200, type: 'expense', category: 'utilities', date: '2025-01-05', notes: 'Electricity and internet bills' },
      { amount: 5400, type: 'expense', category: 'groceries', date: '2025-01-07', notes: 'Household groceries' },
      { amount: 1800, type: 'expense', category: 'transport', date: '2025-01-09', notes: 'Metro card and cab rides' },
      { amount: 12000, type: 'income', category: 'freelance', date: '2025-01-12', notes: 'API integration project payment' },
      { amount: 2600, type: 'expense', category: 'dining', date: '2025-01-14', notes: 'Weekend dining outings' },
      { amount: 4300, type: 'expense', category: 'healthcare', date: '2025-01-18', notes: 'Doctor consultation and medicines' },
      { amount: 9500, type: 'income', category: 'investment', date: '2025-01-22', notes: 'Mutual fund redemption' },
      { amount: 3800, type: 'expense', category: 'entertainment', date: '2025-01-25', notes: 'Concert tickets and streaming' },
      { amount: 85000, type: 'income', category: 'salary', date: '2025-02-01', notes: 'February salary credit' },
      { amount: 22000, type: 'expense', category: 'rent', date: '2025-02-03', notes: 'Monthly apartment rent' },
      { amount: 2900, type: 'expense', category: 'utilities', date: '2025-02-06', notes: 'Electricity and gas bills' },
      { amount: 5100, type: 'expense', category: 'groceries', date: '2025-02-08', notes: 'Weekly groceries and supplies' },
      { amount: 2100, type: 'expense', category: 'transport', date: '2025-02-10', notes: 'Fuel and parking charges' },
      { amount: 18000, type: 'income', category: 'bonus', date: '2025-02-13', notes: 'Performance bonus' },
      { amount: 4200, type: 'expense', category: 'education', date: '2025-02-16', notes: 'Online certification course' },
      { amount: 7600, type: 'expense', category: 'shopping', date: '2025-02-19', notes: 'Clothing and essentials' },
      { amount: 6800, type: 'income', category: 'investment', date: '2025-02-22', notes: 'Stock dividend payout' },
      { amount: 4500, type: 'expense', category: 'insurance', date: '2025-02-26', notes: 'Health insurance premium' },
      { amount: 85000, type: 'income', category: 'salary', date: '2025-03-01', notes: 'March salary credit' },
      { amount: 22000, type: 'expense', category: 'rent', date: '2025-03-03', notes: 'Monthly apartment rent' },
      { amount: 3400, type: 'expense', category: 'utilities', date: '2025-03-05', notes: 'Electricity and internet bills' },
      { amount: 5600, type: 'expense', category: 'groceries', date: '2025-03-08', notes: 'Household groceries' },
      { amount: 2400, type: 'expense', category: 'transport', date: '2025-03-10', notes: 'Commuting costs' },
      { amount: 15000, type: 'income', category: 'freelance', date: '2025-03-13', notes: 'Backend consulting retainer' },
      { amount: 12500, type: 'expense', category: 'travel', date: '2025-03-17', notes: 'Weekend trip booking' },
      { amount: 3100, type: 'expense', category: 'dining', date: '2025-03-20', notes: 'Family dinner and cafe visits' },
      { amount: 8700, type: 'income', category: 'investment', date: '2025-03-24', notes: 'Bond interest payout' },
      { amount: 4700, type: 'expense', category: 'healthcare', date: '2025-03-28', notes: 'Annual health checkup' }
    ].map((transaction) => ({
      ...transaction,
      createdBy: adminUser._id,
    }));

    await Transaction.insertMany(transactions);

    console.log('admin@demo.com    / Admin@12345    (role: admin)');
    console.log('analyst@demo.com  / Analyst@12345  (role: analyst)');
    console.log('viewer@demo.com   / Viewer@12345   (role: viewer)');
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
