import test from 'node:test';
import assert from 'node:assert/strict';
import { countNights, parseStayDates } from '../src/utils/bookingDates.js';

test('parses valid UTC stay dates and counts nights', () => {
  const { checkIn, checkOut } = parseStayDates('2099-02-28', '2099-03-02');
  assert.equal(checkIn.toISOString(), '2099-02-28T00:00:00.000Z');
  assert.equal(countNights(checkIn, checkOut), 2);
});

test('rejects invalid calendar dates', () => {
  assert.throws(() => parseStayDates('2099-02-29', '2099-03-02'), /valid calendar date/);
});

test('rejects check-out on or before check-in', () => {
  assert.throws(() => parseStayDates('2099-05-10', '2099-05-10'), /after check-in/);
});

test('rejects check-in dates in the past', () => {
  assert.throws(() => parseStayDates('2000-01-01', '2000-01-02'), /cannot be in the past/);
});

test('requires date-only ISO strings', () => {
  assert.throws(() => parseStayDates('2099-05-10T00:00:00Z', '2099-05-11'), /YYYY-MM-DD/);
});
