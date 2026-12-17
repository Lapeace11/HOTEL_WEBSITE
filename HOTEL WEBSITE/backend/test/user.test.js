import test from 'node:test';
import assert from 'node:assert/strict';
import User from '../src/models/User.js';

test('allows passwordless Google users while retaining the customer default role', () => {
  const user = new User({
    name: 'Google Guest',
    email: 'google@example.com',
    googleId: 'google-subject',
  });

  assert.equal(user.validateSync(), undefined);
  assert.equal(user.role, 'customer');
});

test('requires a password for accounts without a Google identity', () => {
  const user = new User({
    name: 'Email Guest',
    email: 'email@example.com',
  });

  assert.ok(user.validateSync().errors.password);
});
