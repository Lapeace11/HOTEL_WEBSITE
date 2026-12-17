import mongoose from 'mongoose';

mongoose.set('bufferCommands', false);

mongoose.connection.on('connected', () => {
  console.log('MongoDB connected.');
});

mongoose.connection.on('disconnected', () => {
  console.warn('MongoDB connection lost.');
});

mongoose.connection.on('error', () => {
  console.error('MongoDB connection error. Check the URI and Atlas network access list.');
});

let connectionPromise;

export async function connectDatabase(uri) {
  if (typeof uri !== 'string' || uri.length === 0) {
    throw new Error('A MongoDB connection string is required.');
  }

  if (mongoose.connection.readyState === 1) return mongoose.connection;
  if (!connectionPromise) {
    connectionPromise = mongoose.connect(uri)
      .then(async () => {
        await Promise.all(mongoose.modelNames().map((modelName) => mongoose.model(modelName).init()));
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
