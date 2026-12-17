import mongoose from 'mongoose';

const contactInquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: {
    type: String,
    required: true,
    trim: true,
    lowercase: true,
    maxlength: 254,
    match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  },
  subject: { type: String, required: true, trim: true, minlength: 2, maxlength: 160 },
  message: { type: String, required: true, trim: true, minlength: 10, maxlength: 4000 },
}, { timestamps: true });

export default mongoose.model('ContactInquiry', contactInquirySchema);
