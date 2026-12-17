import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

const localEnvFile = fileURLToPath(new URL('../../.env', import.meta.url));

export function loadEnvironment() {
  dotenv.config({ path: localEnvFile });
  return validateEnvironment(process.env);
}

export function applyEnvironment(config) {
  process.env.NODE_ENV = config.nodeEnv;
  process.env.PORT = String(config.port);
  process.env.JWT_SECRET = config.jwtSecret;
  process.env.JWT_EXPIRES_IN = config.jwtExpiresIn;
  process.env.GOOGLE_CLIENT_ID = config.googleClientId;
  process.env.CORS_ORIGIN = config.corsOrigins.join(',');
}

export function validateEnvironment(env) {
  const nodeEnv = env.NODE_ENV || 'development';
  if (!['development', 'test', 'production'].includes(nodeEnv)) {
    throw new Error('NODE_ENV must be development, test, or production.');
  }

  const port = env.PORT === undefined || env.PORT === '' ? 5000 : Number(env.PORT);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('PORT must be an integer between 1 and 65535.');
  }

  const mongodbUri = env.MONGODB_URI;
  if (typeof mongodbUri !== 'string' || mongodbUri.trim() === '') {
    throw new Error('MONGODB_URI is required.');
  }
  let parsedMongoUri;
  try {
    parsedMongoUri = new URL(mongodbUri);
  } catch {
    throw new Error('MONGODB_URI must be a valid MongoDB connection string.');
  }
  if (!['mongodb:', 'mongodb+srv:'].includes(parsedMongoUri.protocol) || !parsedMongoUri.hostname) {
    throw new Error('MONGODB_URI must use the mongodb:// or mongodb+srv:// protocol.');
  }

  if (typeof env.JWT_SECRET !== 'string' || env.JWT_SECRET.length < 32) {
    throw new Error('JWT_SECRET must contain at least 32 characters.');
  }

  const jwtExpiresIn = env.JWT_EXPIRES_IN || '7d';
  if (!/^\d+(ms|s|m|h|d|w|y)$/.test(jwtExpiresIn)) {
    throw new Error('JWT_EXPIRES_IN must be a duration such as 15m, 1h, or 7d.');
  }

  const googleClientId = env.GOOGLE_CLIENT_ID?.trim() || '';
  if (googleClientId && !/^[0-9]+-[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$/.test(googleClientId)) {
    throw new Error('GOOGLE_CLIENT_ID must be a valid Google OAuth web client ID.');
  }

  const rawOrigins = env.CORS_ORIGIN || (nodeEnv === 'production' ? '' : 'http://localhost:5173');
  const corsOrigins = rawOrigins.split(',').map((origin) => origin.trim()).filter(Boolean);
  if (nodeEnv === 'production' && corsOrigins.length === 0) {
    throw new Error('CORS_ORIGIN must be set in production.');
  }
  for (const origin of corsOrigins) {
    let parsedOrigin;
    try {
      parsedOrigin = new URL(origin);
    } catch {
      throw new Error('Each CORS_ORIGIN entry must be an absolute URL origin.');
    }
    if (!['http:', 'https:'].includes(parsedOrigin.protocol) || parsedOrigin.origin !== origin) {
      throw new Error('Each CORS_ORIGIN entry must be an origin without a path or trailing slash.');
    }
  }

  const serverSelectionTimeoutMS = env.MONGODB_SERVER_SELECTION_TIMEOUT_MS === undefined
    ? 10000
    : Number(env.MONGODB_SERVER_SELECTION_TIMEOUT_MS);
  if (!Number.isInteger(serverSelectionTimeoutMS) || serverSelectionTimeoutMS < 1000 || serverSelectionTimeoutMS > 120000) {
    throw new Error('MONGODB_SERVER_SELECTION_TIMEOUT_MS must be between 1000 and 120000.');
  }

  return {
    nodeEnv,
    port,
    mongodbUri,
    jwtSecret: env.JWT_SECRET,
    jwtExpiresIn,
    googleClientId,
    corsOrigins,
    serverSelectionTimeoutMS,
  };
}
