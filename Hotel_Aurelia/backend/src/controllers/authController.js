import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { OAuth2Client } from 'google-auth-library';
import User from '../models/User.js';
import HttpError from '../utils/httpError.js';
import asyncHandler from '../middleware/asyncHandler.js';

const INVALID_PASSWORD_HASH = '$2a$12$bZ/pbUND4trAt9zhLK1CE..ZmtMCEKFxTaLkFOzIvS0W.2jGPVt6.';
const googleOAuthClient = new OAuth2Client();

function createToken(user) {
  return jwt.sign(
    { sub: user.id },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
  );
}

function serializeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
  };
}

export const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 100) {
    throw new HttpError(400, 'Name must be between 2 and 100 characters.');
  }
  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new HttpError(400, 'A valid email address is required.');
  }
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw new HttpError(400, 'Password must be at least 8 characters and no more than 72 UTF-8 bytes.');
  }

  const user = await User.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password,
  });
  res.status(201).json({ user: serializeUser(user), token: createToken(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (typeof email !== 'string' || typeof password !== 'string') {
    throw new HttpError(400, 'Email and password are required.');
  }

  const normalizedEmail = email.trim().toLowerCase();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');
  if (Buffer.byteLength(password, 'utf8') > 72) {
    throw new HttpError(401, 'Email or password is incorrect.');
  }
  const passwordMatches = await bcrypt.compare(password, user?.password || INVALID_PASSWORD_HASH);

  if (!user || !passwordMatches) {
    throw new HttpError(401, 'Email or password is incorrect.');
  }

  res.json({ user: serializeUser(user), token: createToken(user) });
});

async function findOrCreateGoogleUser({ googleId, email, name }) {
  let user = await User.findOne({ googleId }).select('+googleId');
  if (user) return user;

  user = await User.findOne({ email }).select('+googleId');
  if (user) throw new HttpError(409, 'An account with this email already exists. Enter its password below to securely link Google.');

  try {
    return await User.create({ googleId, email, name });
  } catch (error) {
    if (error.code !== 11000) throw error;

    user = await User.findOne({ googleId }).select('+googleId');
    if (user) return user;
    throw new HttpError(409, 'An account with this email already exists. Enter its password below to securely link Google.');
  }
}

async function verifyGoogleCredential(credential) {
  const audience = process.env.GOOGLE_CLIENT_ID;
  if (!audience) {
    throw new HttpError(503, 'Google sign-in is not configured on the server.');
  }

  if (typeof credential !== 'string' || credential.length > 10000 || credential.split('.').length !== 3) {
    throw new HttpError(400, 'A valid Google credential is required.');
  }

  let payload;
  try {
    const ticket = await googleOAuthClient.verifyIdToken({ idToken: credential, audience });
    payload = ticket.getPayload();
  } catch (error) {
    if (['ECONNRESET', 'ETIMEDOUT', 'EAI_AGAIN', 'ENOTFOUND'].includes(error.code)) {
      throw new HttpError(503, 'Google sign-in verification is temporarily unavailable.');
    }
    throw new HttpError(401, 'The Google credential is invalid or expired.');
  }

  if (
    !payload?.sub
    || !payload.email_verified
    || typeof payload.email !== 'string'
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)
  ) {
    throw new HttpError(401, 'A verified Google account is required.');
  }

  const displayName = typeof payload.name === 'string' ? payload.name.trim().slice(0, 100) : '';
  return {
    googleId: payload.sub,
    email: payload.email.trim().toLowerCase(),
    name: displayName.length >= 2 ? displayName : 'Google Guest',
  };
}

export const googleSignIn = asyncHandler(async (req, res) => {
  const identity = await verifyGoogleCredential(req.body.credential);
  const user = await findOrCreateGoogleUser(identity);

  res.json({ user: serializeUser(user), token: createToken(user) });
});

export const linkGoogleAccount = asyncHandler(async (req, res) => {
  const { credential, email, password } = req.body;
  const identity = await verifyGoogleCredential(credential);
  const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
  const suppliedPassword = typeof password === 'string' ? password : '';
  const user = normalizedEmail
    ? await User.findOne({ email: normalizedEmail }).select('+password +googleId')
    : null;
  const passwordMatches = await bcrypt.compare(suppliedPassword, user?.password || INVALID_PASSWORD_HASH);

  if (
    !user
    || !user.password
    || !passwordMatches
    || Buffer.byteLength(suppliedPassword, 'utf8') > 72
    || identity.email !== user.email
  ) {
    throw new HttpError(401, 'Email, password, or Google account is incorrect.');
  }
  if (user.googleId && user.googleId !== identity.googleId) {
    throw new HttpError(409, 'This account is already linked to a different Google account.');
  }

  const existingGoogleAccount = await User.findOne({ googleId: identity.googleId }).select('+googleId');
  if (existingGoogleAccount && existingGoogleAccount.id !== user.id) {
    throw new HttpError(409, 'This Google account is already linked to another account.');
  }

  user.googleId = identity.googleId;
  await user.save();
  res.json({ user: serializeUser(user), token: createToken(user) });
});

export const currentUser = asyncHandler(async (req, res) => {
  res.json({ user: serializeUser(req.user) });
});
