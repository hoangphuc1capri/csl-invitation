// models/Guest.ts
import mongoose from 'mongoose';

const GuestSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true },
  name: { type: String, required: true },
  company: { type: String, default: '' },
  email: { type: String, default: '' },
  phone: { type: String, default: '' },
  rsvp: {
    type: String,
    enum: ['pending', 'confirmed', 'declined'],
    default: 'pending'
  },
  guestsCount: { type: Number, default: 1 },
  note: { type: String, default: '' },
}, {
  timestamps: true
});

// Fix: Use type assertion to avoid union type issues
const Guest = (mongoose.models.Guest || mongoose.model('Guest', GuestSchema)) as typeof mongoose.models.Guest;

export default Guest;
