import 'dotenv/config';
import { readFileSync } from 'fs';
import { connectDB } from './config/db.js';
import Food from './models/Food.js';

function mapsUrl(name, city) {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${name}, ${city}, Cambodia`)}`;
}

function placeholderSvg(name) {
  const safeName = name.replace(/[<>&"]/g, '');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 420"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#fff1df"/><stop offset="1" stop-color="#d8e8d9"/></linearGradient></defs><rect width="640" height="420" fill="url(#g)"/><circle cx="320" cy="180" r="94" fill="#fff" opacity=".82"/><text x="320" y="205" text-anchor="middle" font-size="96">☪️</text><text x="320" y="334" text-anchor="middle" font-family="Arial" font-size="28" font-weight="700" fill="#26372b">${safeName.slice(0, 34)}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const legacyEntries = [
  ['BABA JI’S KITCHEN (Halal Restaurant)', 'Phnom Penh', 'Preah Sisowath Quay, Riverside', 11.572724, 104.9286664, 4.8, 1204],
  ['Lahore Punjab Restaurant & Hotel (Halal)', 'Phnom Penh', 'Preah Sisowath Quay', 11.5676004, 104.9310125, 4.6, 278],
  ['Indian Royal Halal Food-Bassac Lane', 'Phnom Penh', '15 Street 308', 11.5531054, 104.9294896, 5.0, 66],
  ['Indian Royal Halal Food - King Palace', 'Phnom Penh', '345 Preah Sisowath Quay', 11.5673248, 104.9312418, 4.8, 344],
  ['Indian Royal Halal Food Restaurant-Phnom Penh Riverside', 'Phnom Penh', '159-161 Preah Sisowath Quay', 11.572916, 104.928666, 4.8, 695],
  ['BENGALI HALAL GUESTHOUSE', 'Phnom Penh', '14 Street 86', 11.579425, 104.9153376, 4.9, 14],
  ['Peace Guest House & Restaurant (Halal)', 'Phnom Penh', 'Street 86', 11.5794455, 104.915458, 4.1, 61],
  ['Halal Dulang Cafe & Restaurant', 'Phnom Penh', '169F Street 154', 11.568282, 104.9274789, 4.7, 200],
  ['My Kampong Cafe - Halal Restaurant - Phnom Penh (2nd Outlet)', 'Phnom Penh', '55 Street 105', 11.5402653, 104.9195537, 4.5, 76],
  ['Dhaka Guesthouse & Restaurant', 'Phnom Penh', 'Riverside', 11.5729176, 104.9278862, 4.0, 103],
  ['Blue Eyes Hotel and Restaurant (Pakistani/Indian halal food)', 'Phnom Penh', 'Riverside', 11.5720415, 104.9275167, 4.8, 93],
  ['1915 Beef Noodle Halal', 'Phnom Penh', 'HW2M+FVH', 11.5511416, 104.9345093, 5.0, 7],
  ['AL MALIK HALAL RESTURANT AND FAST FOOD', 'Phnom Penh', 'St 86 #13C', 11.5794248, 104.9153364, 5.0, 2],
  ['Indian Royal Halal Food-Siem Reap', 'Siem Reap', '53 2 Thnou Street', 13.3551675, 103.8549755, 4.8, 775],
  ['Muslim Family Restaurant', 'Siem Reap', '#069, Street LouTeuk Saouy', 13.3533574, 103.8492828, 4.6, 779],
  ['Taste of Halal Middle East Arab Food', 'Siem Reap', 'Steung Thmei', 13.3536639, 103.8494598, 4.7, 124],
  ['HALAL BACKPACKERS RESTAURANT', 'Siem Reap', 'Steung Thmei', 13.3531981, 103.8489492, 4.9, 9],
  ['Mongkul Khae', 'Siem Reap', 'Phsar Krom Road', 13.3375958, 103.8443658, 4.9, 35],
  ['Soni Restaurant', 'Siem Reap', 'Night Market area', 13.3558333, 103.8501902, 4.9, 127],
  ['Indian Royal Halal Food Restaurant Shihanoukville', 'Sihanoukville', 'Serendipity Beach Street', 10.6078921, 103.5214134, 4.8, 539],
  ['Indian Cuisine Halal Restaurant-Long Set Beach', 'Sihanoukville', 'Long Set Beach', 10.6837669, 103.2857351, 5.0, 24],
  ['FRIENDS HALAL RESTAURANT', 'Sihanoukville', 'JHC8+GMP', 10.619964, 103.5666897, 4.8, 8],
  ['Indian Royal Halal Food Restaurant Chinatown', 'Sihanoukville', 'Chinatown', 10.5793912, 103.5579759, 4.7, 65],
  ['Indian Cuisine Halal Restaurant', 'Sihanoukville', 'Walking Street', 10.6777599, 103.2779173, 4.7, 124],
  ['Zauq Halal Restaurant', 'Sihanoukville', 'Ekareach Street 100', 10.6337909, 103.5049997, 4.5, 34],
  ['Flavors of India, Battambang', 'Battambang', 'Street 121', 13.0989128, 103.1983452, 4.5, 435],
  ['Jaan Bai Restaurant', 'Battambang', 'Street 2', 13.101455, 103.1986305, 4.6, 982],
  ['The Lonely Tree Café', 'Battambang', '56 Street 2.5', 13.1000286, 103.1978763, 4.6, 743],
  ['Halal Food Battambang', 'Battambang', '4696+PCP', 13.1193288, 103.2111586, 0, 0],
  ['Smile Coffee & Food (HALAL)', 'Battambang', '46G2+MHJ', 13.1269634, 103.2011776, 5.0, 6],
  ['Masala Indian Restaurant', 'Battambang', 'Street 2', 13.1006467, 103.1984693, 4.8, 304],
  ['Indian Royal Halal Food Restaurant-Kampot Branch', 'Kampot', 'Street 735, House 13', 10.6071075, 104.1793255, 4.7, 472],
  ['Noor Food & Beverages (Halal Food & Drinks)', 'Kampot', 'Street 700 near Old Cinema Hotel', 10.6101508, 104.1802723, 4.6, 10],
  ['Halal Salman Restaurant Kampot', 'Kampot', '36 Street 703', 10.6137721, 104.1781756, 4.9, 15],
  ['MasalaTwist Indian Pakistani Halal Restaurant', 'Kampot', 'Street 726, House 52', 10.6072244, 104.1809158, 4.9, 437],
  ['Lanzhou Beef Noodles China', 'Kampot', '23-15 Street 700', 10.6099016, 104.1798093, 4.9, 83],
  ['1960', 'Kampot', 'Street 701', 10.6012792, 104.1849121, 4.8, 232],
];

const entries = JSON.parse(
  readFileSync(new URL('./halalDetails.json', import.meta.url), 'utf8')
);

async function seed() {
  await connectDB(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodfinder_cambodia');
  let added = 0;
  let updated = 0;

  for (const entry of entries) {
    const {
      name,
      city,
      address,
      latitude,
      longitude,
      averageRating,
      reviewCount,
      phone = '',
      website = '',
      sourceUrl = mapsUrl(name, city),
      images = [],
    } = entry;
    const doc = {
      name,
      category: 'Halal',
      description: 'Muslim-friendly or halal restaurant found via Google Maps. Confirm current halal certification, opening hours, and menu before visiting.',
      images: images.length ? images : [placeholderSvg(name)],
      address,
      city,
      phone,
      website,
      latitude,
      longitude,
      priceRange: '$$',
      status: 'approved',
      isDemo: false,
      isVerified: false,
      sourceUrl,
      averageRating,
      reviewCount,
    };

    const existing = await Food.findOne({ name, city });
    await Food.findOneAndUpdate({ name, city }, { $set: doc }, { upsert: true, new: true });
    if (existing) updated += 1;
    else added += 1;
    console.log(`${existing ? 'Updated' : 'Added'}: ${name} — ${city}`);
  }

  console.log(`Halal directory complete: ${added} added, ${updated} updated`);
  process.exit(0);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
