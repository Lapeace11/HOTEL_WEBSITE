import HttpError from './httpError.js';

function parseDate(value, fieldName) {
  if (typeof value !== 'string') {
    throw new HttpError(400, `${fieldName} must be a date in YYYY-MM-DD format.`);
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) {
    throw new HttpError(400, `${fieldName} must be a date in YYYY-MM-DD format.`);
  }

  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (date.toISOString().slice(0, 10) !== value) {
    throw new HttpError(400, `${fieldName} is not a valid calendar date.`);
  }
  return date;
}

export function parseStayDates(checkInValue, checkOutValue) {
  const checkIn = parseDate(checkInValue, 'Check-in');
  const checkOut = parseDate(checkOutValue, 'Check-out');
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);

  if (checkIn < today) throw new HttpError(400, 'Check-in cannot be in the past.');
  if (checkOut <= checkIn) throw new HttpError(400, 'Check-out must be after check-in.');
  return { checkIn, checkOut };
}

export function countNights(checkIn, checkOut) {
  return Math.round((checkOut.getTime() - checkIn.getTime()) / 86400000);
}
