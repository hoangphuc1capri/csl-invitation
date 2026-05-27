// models/Guest.ts
import mongoose, { Schema, Document } from 'mongoose';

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

const GuestSchema = new Schema<IGuest>({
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

export default mongoose.models.Guest || mongoose.model<IGuest>('Guest', GuestSchema);
