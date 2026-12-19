import 'dotenv/config';
import { readFileSync } from 'fs';
import { connectDB } from './config/db.js';
import Food from './models/Food.js';

const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
const entries = JSON.parse(readFileSync(new URL('./hhwtDetails.json', import.meta.url), 'utf8'));

async function seed() {
  await connectDB(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodfinder_cambodia');
  let added = 0;
  let updated = 0;

  for (const entry of entries) {
    const businessHours = entry.businessHours.map(([open, close], i) => ({
      day: days[i],
      open,
      close,
      closed: false,
    }));
    const matchName = entry.matchName || entry.name;
    const existing = await Food.findOne({ name: matchName, city: 'Phnom Penh' });
    const doc = {
      name: matchName,
      category: 'Halal',
      description: 'Halal restaurant listed by Have Halal Will Travel. Confirm current halal certification, opening hours, menu, and contact details before visiting.',
      images: entry.images?.length ? entry.images : existing?.images || [],
      address: entry.address,
      city: 'Phnom Penh',
      latitude: entry.latitude,
      longitude: entry.longitude,
      businessHours: entry.businessHours?.length ? businessHours : existing?.businessHours || [],
      priceRange: '$$',
      status: 'approved',
      isDemo: false,
      isVerified: false,
      sourceUrl: entry.sourceUrl,
      mapsUrl: entry.mapsUrl,
      averageRating: entry.averageRating,
      reviewCount: entry.reviewCount,
    };

    await Food.findOneAndUpdate(
      { name: matchName, city: 'Phnom Penh' },
      { $set: doc },
      { upsert: true, new: true }
    );
    if (existing) updated += 1;
    else added += 1;
    console.log(`${existing ? 'Updated' : 'Added'}: ${matchName}`);
  }

  console.log(`HHWT directory complete: ${added} added, ${updated} updated`);
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
