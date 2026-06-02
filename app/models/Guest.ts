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
  // Club invitation fields
  type: {
    type: String,
    enum: ['individual', 'club'],
    default: 'individual'
  },
  clubName: { type: String, default: '' },
  team: { type: String, default: '' },
  originalClubCode: { type: String, default: '' }, // Link individual to original club invite
}, {
  timestamps: true
});

// Fix: In development, delete cached model so schema changes take effect after hot reload
if (process.env.NODE_ENV === 'development' && mongoose.models.Guest) {
  delete mongoose.models.Guest;
}
const Guest = mongoose.model('Guest', GuestSchema) as typeof mongoose.models.Guest;

export default Guest;
