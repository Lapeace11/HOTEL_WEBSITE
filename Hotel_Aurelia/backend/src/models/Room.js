import mongoose from 'mongoose';

const roomSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120,
  },
  description: {
    type: String,
    required: true,
    trim: true,
    maxlength: 2000,
  },
  price: {
    type: Number,
    required: true,
    min: 0.01,
  },
  images: {
    type: [{ type: String, trim: true, maxlength: 2048 }],
    default: [],
    validate: {
      validator: (images) => images.length <= 20,
      message: 'A room can have at most 20 images.',
    },
  },
  capacity: {
    type: Number,
    required: true,
    min: 1,
    max: 30,
    validate: Number.isInteger,
  },
  facilities: {
    type: [{ type: String, trim: true, maxlength: 100 }],
    default: [],
  },
  roomType: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80,
  },
  bookingRevision: {
    type: Number,
    default: 0,
    select: false,
  },
}, { timestamps: true });

export default mongoose.model('Room', roomSchema);
