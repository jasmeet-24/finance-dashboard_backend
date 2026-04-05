const mongoose = require('mongoose');

async function connectDB() {
  const mongoUri =
    process.env.MONGO_URI || 'mongodb://localhost:27017/finance-dashboard';

  try {
    const connection = await mongoose.connect(mongoUri, { autoIndex: true });
    console.log('MongoDB connected:', connection.connection.host);
  } catch (error) {
    console.error('MongoDB connection error:', error);
    process.exit(1);
  }
}

module.exports = connectDB;
