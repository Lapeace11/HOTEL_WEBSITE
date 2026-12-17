import { applyEnvironment, loadEnvironment } from '../src/config/env.js';
import { connectDatabase } from '../src/config/database.js';

const config = loadEnvironment();
applyEnvironment(config);

const { default: app } = await import('../src/app.js');

export default async function handler(req, res) {
  const requestPath = new URL(req.url, 'http://localhost').pathname;
  if (requestPath === '/api/health/live') {
    return app(req, res);
  }

  try {
    await connectDatabase(config.mongodbUri, {
      serverSelectionTimeoutMS: config.serverSelectionTimeoutMS,
    });
  } catch {
    console.error('MongoDB connection failed while handling an API request.');
    res.status(503).json({ message: 'The hotel service is temporarily unavailable.' });
    return;
  }

  return app(req, res);
}
