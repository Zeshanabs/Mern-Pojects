import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongoServer = null;

const connectDB = async () => {
  let mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/shopnest';

  try {
    console.log('Attempting to connect to MongoDB server...');
    
    // Attempt standard connection with a short 2-second timeout
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 2000, 
    });
    
    console.log(`MongoDB Connected successfully to host: ${conn.connection.host}`);
  } catch (error) {
    console.warn(`Standard MongoDB connection failed: ${error.message}`);
    console.log('Spinning up an automated In-Memory MongoDB Server fallback...');

    try {
      // Create memory server instance
      mongoServer = await MongoMemoryServer.create();
      const inMemoryUri = mongoServer.getUri();
      
      console.log(`In-Memory MongoDB Server listening at: ${inMemoryUri}`);
      
      const conn = await mongoose.connect(inMemoryUri);
      console.log(`MongoDB Connected successfully to in-memory database: ${conn.connection.host}`);
    } catch (fallbackError) {
      console.error(`Critical: MongoDB database connection fallback failed: ${fallbackError.message}`);
      process.exit(1);
    }
  }
};

export default connectDB;
