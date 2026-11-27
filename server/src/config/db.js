import dns from 'node:dns';
import mongoose from 'mongoose';

/**
 * Connects to MongoDB when MONGO_URI is configured.
 */
export async function connectDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.warn('MONGO_URI is not set; skipping MongoDB connection.');
    return;
  }

  try {
    // Use public DNS for SRV lookups when local/ISP DNS refuses querySrv.
    if (uri.startsWith('mongodb+srv://')) {
      dns.setServers(['1.1.1.1', '8.8.8.8']);
    }
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    console.log('MongoDB connected');
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
  }
}
