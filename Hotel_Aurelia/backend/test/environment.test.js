import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parse } from 'dotenv';
import { validateEnvironment } from '../src/config/env.js';

const validEnvironment = {
  NODE_ENV: 'development',
  PORT: '5000',
  MONGODB_URI: 'mongodb+srv://user:password@cluster.example/hotel',
  JWT_SECRET: 'a-private-secret-with-at-least-thirty-two-characters',
  JWT_EXPIRES_IN: '7d',
  CORS_ORIGIN: 'http://localhost:5173',
};

test('validates required MongoDB and JWT configuration', () => {
  const config = validateEnvironment(validEnvironment);
  assert.equal(config.port, 5000);
  assert.equal(config.jwtExpiresIn, '7d');
  assert.deepEqual(config.corsOrigins, ['http://localhost:5173']);
  assert.equal(config.serverSelectionTimeoutMS, 10000);
  assert.equal(config.googleClientId, '');
});

test('accepts a valid Google OAuth web client ID and rejects invalid values', () => {
  const googleClientId = '1234567890-example.apps.googleusercontent.com';
  assert.equal(validateEnvironment({ ...validEnvironment, GOOGLE_CLIENT_ID: googleClientId }).googleClientId, googleClientId);
  assert.throws(
    () => validateEnvironment({ ...validEnvironment, GOOGLE_CLIENT_ID: 'not-a-client-id' }),
    /valid Google OAuth web client ID/,
  );
});

test('the checked-in environment template is valid and uses non-secret placeholders', () => {
  const template = parse(readFileSync(new URL('../.env.example', import.meta.url)));
  const config = validateEnvironment(template);
  const uri = new URL(config.mongodbUri);
  assert.equal(uri.username, 'USERNAME');
  assert.equal(uri.hostname, 'cluster.example.mongodb.net');
});

test('rejects a missing MongoDB URI', () => {
  assert.throws(
    () => validateEnvironment({ ...validEnvironment, MONGODB_URI: '' }),
    /MONGODB_URI is required/,
  );
});

test('rejects non-MongoDB connection strings', () => {
  assert.throws(
    () => validateEnvironment({ ...validEnvironment, MONGODB_URI: 'https://db.example' }),
    /mongodb:\/\/ or mongodb\+srv:\/\//,
  );
});

test('requires a strong JWT secret and production CORS origin', () => {
  assert.throws(
    () => validateEnvironment({ ...validEnvironment, JWT_SECRET: 'short' }),
    /at least 32 characters/,
  );
  assert.throws(
    () => validateEnvironment({ ...validEnvironment, NODE_ENV: 'production', CORS_ORIGIN: '' }),
    /CORS_ORIGIN must be set in production/,
  );
});

test('validates the JWT expiration duration and applies its default', () => {
  const { JWT_EXPIRES_IN, ...withoutExpiration } = validEnvironment;
  assert.equal(validateEnvironment(withoutExpiration).jwtExpiresIn, '7d');
  assert.equal(validateEnvironment({ ...validEnvironment, JWT_EXPIRES_IN: '30m' }).jwtExpiresIn, '30m');
  assert.throws(
    () => validateEnvironment({ ...validEnvironment, JWT_EXPIRES_IN: 'tomorrow' }),
    /JWT_EXPIRES_IN must be a duration/,
  );
});

test('validates CORS origins and numeric connection options', () => {
  assert.throws(
    () => validateEnvironment({ ...validEnvironment, CORS_ORIGIN: 'http://localhost:5173/path' }),
    /origin without a path/,
  );
  assert.throws(
    () => validateEnvironment({ ...validEnvironment, MONGODB_SERVER_SELECTION_TIMEOUT_MS: '1' }),
    /between 1000 and 120000/,
  );
});

test('does not expose secrets in configuration errors', () => {
  assert.throws(
    () => validateEnvironment({ ...validEnvironment, MONGODB_URI: 'mongodb+srv://broken host' }),
    (error) => !error.message.includes('broken'),
  );
});
