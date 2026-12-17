import http from 'node:http';
import { loadEnvironment } from './config/env.js';

const config = loadEnvironment();
process.env.NODE_ENV = config.nodeEnv;
process.env.JWT_SECRET = config.jwtSecret;
process.env.JWT_EXPIRES_IN = config.jwtExpiresIn;
process.env.GOOGLE_CLIENT_ID = config.googleClientId;
process.env.CORS_ORIGIN = config.corsOrigins.join(',');

const [{ default: app }, { connectDatabase, disconnectDatabase }] = await Promise.all([
  import('./app.js'),
  import('./config/database.js'),
]);

const server = http.createServer(app);

let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`${signal} received. Shutting down gracefully.`);
  server.close(async (serverError) => {
    try {
      await disconnectDatabase();
    } catch (databaseError) {
      console.error('Error closing the MongoDB connection.');
      process.exitCode = 1;
    }
    if (serverError) {
      console.error('Error closing the HTTP server.');
      process.exitCode = 1;
    }
  });
}

async function startServer() {
  try {
    await connectDatabase(config.mongodbUri, {
      serverSelectionTimeoutMS: config.serverSelectionTimeoutMS,
    });
  } catch {
    console.error('MongoDB connection failed. Check the connection string, database user, and network access.');
    process.exitCode = 1;
    return;
  }

  server.listen(config.port, '0.0.0.0', () => {
    console.log(`Hotel API listening on port ${config.port}.`);
  });
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

await startServer();
