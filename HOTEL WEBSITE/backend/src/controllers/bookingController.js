import mongoose from 'mongoose';
import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import HttpError from '../utils/httpError.js';
import { countNights, parseStayDates } from '../utils/bookingDates.js';
import asyncHandler from '../middleware/asyncHandler.js';

const bookingPopulation = [
  { path: 'room', select: 'name roomType price images capacity facilities' },
  { path: 'user', select: 'name email' },
];

function validId(id) {
  return mongoose.isValidObjectId(id);
}

async function reserveIfAvailable({ roomId, checkIn, checkOut, session }) {
  const room = await Room.findByIdAndUpdate(
    roomId,
    { $inc: { bookingRevision: 1 } },
    { new: true, session },
  );
  if (!room) throw new HttpError(404, 'Room not found.');

  const overlap = await Booking.exists({
    room: roomId,
    status: 'confirmed',
    checkIn: { $lt: checkOut },
    checkOut: { $gt: checkIn },
  }).session(session);
  if (overlap) throw new HttpError(409, 'This room is already booked for some or all of those dates.');
  return room;
}

export const createBooking = asyncHandler(async (req, res) => {
  const { room: roomId, checkIn: checkInValue, checkOut: checkOutValue, guests } = req.body;
  if (!validId(roomId)) throw new HttpError(400, 'A valid room ID is required.');
  if (!Number.isInteger(guests) || guests < 1) throw new HttpError(400, 'Guests must be a positive whole number.');
  const { checkIn, checkOut } = parseStayDates(checkInValue, checkOutValue);

  const session = await mongoose.startSession();
  let booking;
  try {
    await session.withTransaction(async () => {
      const room = await reserveIfAvailable({ roomId, checkIn, checkOut, session });
      if (guests > room.capacity) {
        throw new HttpError(400, 'Guest count exceeds the room capacity.');
      }
      const totalPriceCents = Math.round(room.price * countNights(checkIn, checkOut) * 100);
      if (!Number.isSafeInteger(totalPriceCents)) {
        throw new HttpError(400, 'The total booking price exceeds the supported amount.');
      }

      [booking] = await Booking.create([{
        user: req.user.id,
        room: room.id,
        checkIn,
        checkOut,
        guests,
        totalPrice: totalPriceCents / 100,
        status: 'confirmed',
      }], { session });
    });
  } finally {
    await session.endSession();
  }

  await booking.populate(bookingPopulation);
  res.status(201).json({ booking });
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find({ user: req.user.id })
    .populate(bookingPopulation)
    .sort({ checkIn: -1 });
  res.json({ bookings });
});

export const getAllBookings = asyncHandler(async (req, res) => {
  const bookings = await Booking.find()
    .populate(bookingPopulation)
    .sort({ createdAt: -1 });
  res.json({ bookings });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) throw new HttpError(400, 'Booking ID is invalid.');
  const booking = await Booking.findOne({ _id: req.params.id, user: req.user.id });
  if (!booking) throw new HttpError(404, 'Booking not found.');
  if (!['pending', 'confirmed'].includes(booking.status)) {
    throw new HttpError(409, 'This booking can no longer be cancelled.');
  }
  if (booking.checkIn <= new Date()) {
    throw new HttpError(409, 'A booking cannot be cancelled on or after check-in.');
  }

  booking.status = 'cancelled';
  await booking.save();
  await booking.populate(bookingPopulation);
  res.json({ booking });
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) throw new HttpError(400, 'Booking ID is invalid.');
  const { status } = req.body;
  if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) {
    throw new HttpError(400, 'Status must be pending, confirmed, cancelled, or completed.');
  }

  const session = await mongoose.startSession();
  let booking;
  try {
    await session.withTransaction(async () => {
      const existing = await Booking.findById(req.params.id).session(session);
      if (!existing) throw new HttpError(404, 'Booking not found.');
      if (status === 'confirmed' && existing.status !== 'confirmed') {
        await reserveIfAvailable({
          roomId: existing.room,
          checkIn: existing.checkIn,
          checkOut: existing.checkOut,
          session,
        });
      }
      existing.status = status;
      await existing.save({ session });
      booking = existing;
    });
  } finally {
    await session.endSession();
  }

  await booking.populate(bookingPopulation);
  res.json({ booking });
});
