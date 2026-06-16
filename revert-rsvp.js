const mongoose = require('mongoose');
const fs = require('fs');
const env = fs.readFileSync('.env.local', 'utf8');
const uri = env.match(/MONGODB_URI=(.+)/)?.[1]?.trim();
const schema = new mongoose.Schema({}, { strict: false });
const G = mongoose.models.Guest || mongoose.model('Guest', schema);
mongoose.connect(uri).then(async () => {
  // Revert individual guests (originalClubCode = '' or missing) from confirmed -> pending
  const r = await G.updateMany(
    { originalClubCode: '', rsvp: 'confirmed' },
    { $set: { rsvp: 'pending' } }
  );
  console.log('Reverted individual guests:', r.modifiedCount);
  await mongoose.disconnect();
});
