import ContactInquiry from '../models/ContactInquiry.js';
import HttpError from '../utils/httpError.js';
import asyncHandler from '../middleware/asyncHandler.js';

export const createContactInquiry = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;
  const fields = { name, email, subject, message };
  for (const [field, value] of Object.entries(fields)) {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new HttpError(400, `${field} is required.`);
    }
  }
  if (name.trim().length < 2 || name.trim().length > 100) {
    throw new HttpError(400, 'Name must be between 2 and 100 characters.');
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) || email.trim().length > 254) {
    throw new HttpError(400, 'A valid email address is required.');
  }
  if (subject.trim().length < 2 || subject.trim().length > 160) {
    throw new HttpError(400, 'Subject must be between 2 and 160 characters.');
  }
  if (message.trim().length < 10 || message.trim().length > 4000) {
    throw new HttpError(400, 'Message must be between 10 and 4000 characters.');
  }

  await ContactInquiry.create({ name, email, subject, message });
  res.status(201).json({ message: 'Your message has been received by the hotel team.' });
});

export const getContactInquiries = asyncHandler(async (req, res) => {
  const inquiries = await ContactInquiry.find().sort({ createdAt: -1 }).limit(200);
  res.json({ inquiries });
});
