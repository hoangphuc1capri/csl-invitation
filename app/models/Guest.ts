// models/Guest.ts
import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IGuest extends Document {
  code: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  rsvp: 'pending' | 'confirmed' | 'declined';
  guestsCount: number;
  note: string;
  createdAt: Date;
  updatedAt: Date;
}

const GuestSchema = new Schema({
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

const Guest: Model<IGuest> = mongoose.models.Guest as Model<IGuest> || mongoose.model<IGuest>('Guest', GuestSchema);

export default Guest;
