const mongoose = require('mongoose');
const env = require('./env');

async function connectDB() {
  if (!env.mongoUri || env.mongoUri.includes('<cluster-host>')) {
    throw new Error(
      'MONGODB_URI is not configured with a valid cluster host. Update Backend/.env with your MongoDB Atlas connection string.'
    );
  }

  await mongoose.connect(env.mongoUri, {
    serverSelectionTimeoutMS: 10000,
  });

  console.log(`MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name}`);
  return mongoose.connection;
}

function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

module.exports = {
  connectDB,
  isDbConnected,
};
