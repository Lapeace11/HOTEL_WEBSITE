import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import HttpError from '../utils/httpError.js';
import { parseStayDates } from '../utils/bookingDates.js';
import asyncHandler from '../middleware/asyncHandler.js';

const editableFields = ['name', 'description', 'price', 'images', 'capacity', 'facilities', 'roomType'];

function roomInput(body, { partial = false } = {}) {
  const input = {};
  for (const field of editableFields) {
    if (Object.prototype.hasOwnProperty.call(body, field)) input[field] = body[field];
  }

  for (const field of ['name', 'description', 'roomType']) {
    if (input[field] !== undefined && typeof input[field] !== 'string') {
      throw new HttpError(400, `${field} must be a string.`);
    }
  }
  const requiredFields = ['name', 'description', 'price', 'capacity', 'roomType'];
  if (!partial) {
    const missing = requiredFields.filter((field) => input[field] === undefined);
    if (missing.length) {
      throw new HttpError(400, `Missing required room fields: ${missing.join(', ')}.`);
    }
  }
  if (input.price !== undefined && (!Number.isFinite(input.price) || input.price <= 0)) {
    throw new HttpError(400, 'Room price must be a positive number.');
  }
  if (input.capacity !== undefined && (!Number.isInteger(input.capacity) || input.capacity < 1 || input.capacity > 30)) {
    throw new HttpError(400, 'Room capacity must be a whole number between 1 and 30.');
  }
  if (input.images !== undefined && (!Array.isArray(input.images) || input.images.some((image) => {
    if (typeof image !== 'string') return true;
    try {
      const url = new URL(image);
      return !['http:', 'https:'].includes(url.protocol);
    } catch {
      return true;
    }
  }))) {
    throw new HttpError(400, 'Room images must be valid HTTP or HTTPS URLs.');
  }
  if (input.facilities !== undefined && (!Array.isArray(input.facilities) || input.facilities.some((facility) => typeof facility !== 'string'))) {
    throw new HttpError(400, 'Room facilities must be an array of strings.');
  }
  return input;
}

export const getRooms = asyncHandler(async (req, res) => {
  const rooms = await Room.find().sort({ createdAt: -1 });
  res.json({ rooms });
});

export const getAvailableRooms = asyncHandler(async (req, res) => {
  const { checkIn, checkOut } = parseStayDates(req.query.checkIn, req.query.checkOut);
  const guests = Number(req.query.guests);
  if (!Number.isInteger(guests) || guests < 1 || guests > 30) {
    throw new HttpError(400, 'Guests must be a whole number between 1 and 30.');
  }

  const bookedRoomIds = await Booking.distinct('room', {
    status: 'confirmed',
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  });
  const rooms = await Room.find({
    capacity: { $gte: guests },
    _id: { $nin: bookedRoomIds },
  }).sort({ createdAt: -1 });
  res.json({ rooms });
});

export const getRoom = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Room ID is invalid.');
  const room = await Room.findById(req.params.id);
  if (!room) throw new HttpError(404, 'Room not found.');
  res.json({ room });
});

export const createRoom = asyncHandler(async (req, res) => {
  const room = await Room.create(roomInput(req.body));
  res.status(201).json({ room });
});

export const updateRoom = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Room ID is invalid.');
  const room = await Room.findByIdAndUpdate(
    req.params.id,
    { $set: roomInput(req.body, { partial: true }) },
    { new: true, runValidators: true },
  );
  if (!room) throw new HttpError(404, 'Room not found.');
  res.json({ room });
});

export const deleteRoom = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) throw new HttpError(400, 'Room ID is invalid.');
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      const room = await Room.findByIdAndUpdate(
        req.params.id,
        { $inc: { bookingRevision: 1 } },
        { new: true, session },
      );
      if (!room) throw new HttpError(404, 'Room not found.');
      const existingBooking = await Booking.exists({ room: room.id }).session(session);
      if (existingBooking) {
        throw new HttpError(409, 'Rooms with booking history cannot be deleted.');
      }
      await Room.deleteOne({ _id: room.id }, { session });
    });
  } finally {
    await session.endSession();
  }
  res.json({ message: 'Room deleted.' });
});
