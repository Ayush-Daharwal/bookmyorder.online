import mongoose from 'mongoose';

let connectingPromise = null;
let listenersAttached = false;

const attachConnectionListeners = () => {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('disconnected', () => {
    console.warn('[bookmyorder DB] MongoDB disconnected. Reconnecting...');
    setTimeout(() => {
      connectDB().catch(() => {});
    }, 2000);
  });

  mongoose.connection.on('error', (err) => {
    console.error('[bookmyorder DB] MongoDB connection error:', err.message);
  });
};

export const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }
  if (connectingPromise) {
    return connectingPromise;
  }

  attachConnectionListeners();

  connectingPromise = (async () => {
    const mongoUri = process.env.MONGODB_URI;
    const options = {
      serverSelectionTimeoutMS: 20000,
      connectTimeoutMS: 20000,
      socketTimeoutMS: 45000,
      family: 4,
      maxPoolSize: 10,
    };

    if (mongoUri) {
      try {
        const conn = await mongoose.connect(mongoUri, options);
        console.log(`[bookmyorder DB] Connected to MongoDB Atlas: ${conn.connection.host}`);
        return conn;
      } catch (error) {
        console.error(`[bookmyorder DB] Error connecting to Cloud MongoDB: ${error.message}`);
        console.log('[bookmyorder DB] Retrying MongoDB Atlas connection in 3s...');
        setTimeout(() => {
          connectDB().catch(() => {});
        }, 3000);
        return null;
      }
    }

    // Only attempt local MongoDB if no MONGODB_URI was configured
    try {
      const localUri = 'mongodb://127.0.0.1:27017/bookmyorder';
      const conn = await mongoose.connect(localUri, { serverSelectionTimeoutMS: 4000, family: 4 });
      console.log(`[bookmyorder DB] Connected to Local MongoDB: ${conn.connection.host}`);
      return conn;
    } catch (localErr) {
      console.error(`[bookmyorder DB] Local DB error: ${localErr.message}`);
      return null;
    }
  })();

  try {
    return await connectingPromise;
  } finally {
    connectingPromise = null;
  }
};

export const ensureDbConnected = async () => {
  if (mongoose.connection.readyState === 1) return true;
  const conn = await connectDB();
  return Boolean(conn && mongoose.connection.readyState === 1);
};

export default connectDB;
