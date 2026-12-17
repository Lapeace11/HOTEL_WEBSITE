import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

process.env.CORS_ORIGIN = 'https://hotel.example';
process.env.GOOGLE_CLIENT_ID = '';
const { default: app } = await import('../src/app.js');
let server;
let baseUrl;

before(async () => {
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (!server) return;
  server.closeAllConnections();
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('health endpoint reports unavailable when MongoDB is disconnected', async () => {
  const response = await fetch(`${baseUrl}/api/health`);
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { status: 'unavailable' });
});

test('liveness endpoint stays available while MongoDB is disconnected', async () => {
  const response = await fetch(`${baseUrl}/api/health/live`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});

test('API rejects unconfigured browser origins', async () => {
  const response = await fetch(`${baseUrl}/api/health`, {
    headers: { Origin: 'https://untrusted.example' },
  });
  assert.equal(response.status, 403);
  assert.deepEqual(await response.json(), { message: 'This origin is not allowed by CORS.' });
});

test('unknown paths return a consistent not-found response', async () => {
  const response = await fetch(`${baseUrl}/api/not-a-route`);
  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { message: 'Route not found.' });
});

test('current-user endpoint requires authentication', async () => {
  const response = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { message: 'Authentication is required.' });
});

test('administrator user listing requires authentication', async () => {
  const response = await fetch(`${baseUrl}/api/users`);
  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), { message: 'Authentication is required.' });
});

test('authentication endpoints reject non-object JSON bodies', async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: 'null',
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: 'Request body must be a JSON object.' });
});

test('Google sign-in clearly reports missing server configuration', async () => {
  const response = await fetch(`${baseUrl}/api/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential: 'header.payload.signature' }),
  });
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { message: 'Google sign-in is not configured on the server.' });
});

test('Google account linking clearly reports missing server configuration', async () => {
  const response = await fetch(`${baseUrl}/api/auth/google/link`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ credential: 'header.payload.signature', email: 'user@example.com', password: 'password' }),
  });
  assert.equal(response.status, 503);
  assert.deepEqual(await response.json(), { message: 'Google sign-in is not configured on the server.' });
});

test('malformed JSON receives a client error', async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{',
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: 'Request body must contain valid JSON.' });
});

test('contact requests validate required fields without requiring authentication', async () => {
  const response = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: 'name is required.' });
});

test('availability search requires valid stay dates', async () => {
  const response = await fetch(`${baseUrl}/api/rooms/availability`);
  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: 'Check-in must be a date in YYYY-MM-DD format.' });
});
