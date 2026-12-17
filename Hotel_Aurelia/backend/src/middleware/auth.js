import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import HttpError from '../utils/httpError.js';
import asyncHandler from './asyncHandler.js';

export const requireAuth = asyncHandler(async (req, res, next) => {
  const authorization = req.get('authorization') || '';
  const [scheme, token] = authorization.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new HttpError(401, 'Authentication is required.');
  }

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    throw new HttpError(401, 'The authentication token is invalid or expired.');
  }

  const user = await User.findById(payload.sub).select('_id name email role');
  if (!user) {
    throw new HttpError(401, 'The account for this token no longer exists.');
  }
  req.user = user;
  next();
});

export function requireAdmin(req, res, next) {
  if (req.user?.role !== 'admin') {
    next(new HttpError(403, 'Administrator access is required.'));
    return;
  }
  next();
}
