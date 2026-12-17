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

export async function connectDatabase(uri, { serverSelectionTimeoutMS = 10000 } = {}) {
  if (typeof uri !== 'string' || uri.length === 0) {
    throw new Error('A MongoDB connection string is required.');
  }

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS,
    maxPoolSize: 10,
    minPoolSize: 0,
    autoIndex: process.env.NODE_ENV !== 'production',
  });
  await Promise.all(mongoose.modelNames().map((modelName) => mongoose.model(modelName).init()));
  console.log('MongoDB indexes are ready.');
}

export async function disconnectDatabase() {
  await mongoose.disconnect();
}
