import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = 'mongodb+srv://user:password@cluster.example/hotel';
process.env.JWT_SECRET = 'a-private-secret-with-at-least-thirty-two-characters';
process.env.CORS_ORIGIN = 'http://localhost:5173';
process.env.GOOGLE_CLIENT_ID = '';

const { default: handler } = await import('../api/[...path].js');
let server;
let baseUrl;

before(async () => {
  server = http.createServer(handler);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  if (!server) return;
  server.closeAllConnections();
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

test('Vercel handler serves liveness without opening a MongoDB connection', async () => {
  const response = await fetch(`${baseUrl}/api/health/live`);
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { status: 'ok' });
});
