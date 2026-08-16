const mongoose = require('mongoose');

const connectDB = async () => {
  const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/social_media_db';

  try {
    // Attempt standard connection with 3-second server selection timeout
    await mongoose.connect(mongoURI, {
      serverSelectionTimeoutMS: 3000,
    });
    console.log(`✅ MongoDB Connected to database: ${mongoose.connection.name} (${mongoose.connection.host})`);
  } catch (err) {
    console.warn(`⚠️ Local MongoDB connection failed (${err.message}). Falling back to In-Memory MongoDB Server...`);
    try {
      const { MongoMemoryServer } = require('mongodb-memory-server');
      const mongoServer = await MongoMemoryServer.create();
      const memoryUri = mongoServer.getUri();
      
      await mongoose.connect(memoryUri);
      console.log(`✅ Connected to In-Memory MongoDB Server at: ${memoryUri}`);
    } catch (memErr) {
      console.error(`❌ In-Memory MongoDB Server Error: ${memErr.message}`);
      process.exit(1);
    }
  }
};

module.exports = connectDB;
