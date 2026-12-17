import mongoose from 'mongoose';

mongoose.set('bufferCommands', false);
mongoose.set('autoIndex', process.env.NODE_ENV !== 'production');

mongoose.connection.on('connected', () => {
  console.log('MongoDB connected.');
});

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB connection lost; waiting for the driver to reconnect.');
});

mongoose.connection.on('error', () => {
  console.error('MongoDB connection error. Check the connection string and network access settings.');
});

let connectionPromise;

export async function connectDatabase(uri, { serverSelectionTimeoutMS = 10000 } = {}) {
  if (typeof uri !== 'string' || uri.length === 0) {
    throw new Error('A MongoDB connection string is required.');
  }

  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri, {
      serverSelectionTimeoutMS,
      maxPoolSize: 10,
      minPoolSize: 0,
      autoIndex: process.env.NODE_ENV !== 'production',
    })
      .then(async () => {
        await Promise.all(mongoose.modelNames().map((modelName) => mongoose.model(modelName).init()));
        const userModel = mongoose.model('User');
        await Promise.all([
          userModel.collection.createIndex({ email: 1 }, { unique: true }),
          userModel.collection.createIndex({ googleId: 1 }, { unique: true, sparse: true }),
        ]);
        console.log('MongoDB indexes are ready.');
        return mongoose.connection;
      })
      .catch((error) => {
        connectionPromise = undefined;
        throw error;
      });
  }
  return connectionPromise;
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
  connectionPromise = undefined;
}
