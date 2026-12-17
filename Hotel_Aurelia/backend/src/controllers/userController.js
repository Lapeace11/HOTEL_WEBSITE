import User from '../models/User.js';
import asyncHandler from '../middleware/asyncHandler.js';

export const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find()
    .select('name email role createdAt')
    .sort({ createdAt: -1 })
    .limit(500);
  res.json({ users });
});
