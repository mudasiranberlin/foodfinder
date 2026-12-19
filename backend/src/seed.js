import 'dotenv/config';
import { connectDB } from './config/db.js';
import User from './models/User.js';
import Food from './models/Food.js';
import Promotion from './models/Promotion.js';

const areas = [
  ['Phnom Penh', 11.5564, 104.9282],
  ['Siem Reap', 13.3633, 103.8564],
  ['Battambang', 13.0957, 103.2022],
  ['Kampot', 10.6104, 104.1815],
  ['Sihanoukville', 10.6253, 103.5234],
  ['Kep', 10.4829, 104.3167],
];

const dishes = [
  { name: 'Khmer Beef Lok Lak', category: 'Khmer' },
  { name: 'Fish Amok', category: 'Khmer' },
  { name: 'Beef Kuy Teav', category: 'Noodles' },
  { name: 'Nom Banh Chok', category: 'Noodles' },
  { name: 'Bai Sach Chrouk', category: 'Street Food' },
  { name: 'Kampot Pepper Crab', category: 'Seafood' },
  { name: 'BBQ Seafood Platter', category: 'Seafood' },
  { name: 'Iced Khmer Coffee', category: 'Café & Drinks' },
  { name: 'Sugarcane Juice Stall', category: 'Café & Drinks' },
  { name: 'Mango Sticky Rice', category: 'Desserts' },
  { name: 'Num Krok', category: 'Street Food' },
  { name: 'Chicken Char Kroeung', category: 'Khmer' },
];

function placeholderSvg(name, category) {
  const emojiMap = {
    Khmer: '🍛',
    Noodles: '🍜',
    'Street Food': '🍢',
    Seafood: '🦀',
    'Café & Drinks': '☕',
    Desserts: '🍧',
  };
  const emoji = emojiMap[category] || '🍽️';
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) >>> 0;
  const hue = h % 360;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="hsl(${hue},58%,90%)"/><stop offset="1" stop-color="hsl(${(hue + 45) % 360},52%,74%)"/></linearGradient></defs><rect width="400" height="300" fill="url(#g)"/><text x="50%" y="54%" font-size="112" text-anchor="middle" dominant-baseline="middle">${emoji}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const defaultHours = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) => ({
  day: d,
  open: '08:00',
  close: d === 'sun' ? '20:00' : '21:30',
  closed: false,
}));

async function seed() {
  await connectDB(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodfinder_cambodia');

  // Admin
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@foodfinder.kh';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';
  let admin = await User.findOne({ email: adminEmail });
  if (!admin) {
    admin = await User.create({
      name: process.env.ADMIN_NAME || 'Food Finder Admin',
      email: adminEmail,
      password: adminPassword,
      role: 'admin',
    });
    console.log('Admin created:', adminEmail);
  } else {
    console.log('Admin already exists:', adminEmail);
  }

  // Demo foods
  const count = await Food.countDocuments({ isDemo: true });
  if (count < 8) {
    await Food.deleteMany({ isDemo: true });
    const foods = dishes.map((d, i) => {
      const a = areas[i % areas.length];
      return {
        name: d.name,
        category: d.category,
        description: `Illustrative discovery listing in ${a[0]}. This is a demo listing — not a verified vendor. Confirm before visiting.`,
        images: [placeholderSvg(d.name, d.category)],
        address: `${['Central Market', 'Riverside', 'Old Market', 'Night Market', 'Local food street'][i % 5]}, ${a[0]}`,
        city: a[0],
        phone: '',
        telegram: '',
        latitude: a[1] + ((i % 5) - 2) * 0.008,
        longitude: a[2] + ((i % 5) - 2) * 0.008,
        businessHours: defaultHours,
        priceRange: ['$', '$$', '$$'][i % 3],
        status: 'approved',
        isDemo: true,
        isVerified: false,
        averageRating: 3.5 + (i % 15) / 10,
        reviewCount: 5 + (i % 20),
      };
    });
    await Food.insertMany(foods);
    console.log(`Seeded ${foods.length} demo food listings`);
  }

  // Promotions
  const promoCount = await Promotion.countDocuments();
  if (promoCount < 5) {
    await Promotion.deleteMany({});
    const promos = [
      { title: 'Discover Khmer Food', description: 'Authentic flavors from every province', link: '/category/Khmer', order: 1, status: 'active' },
      { title: 'Best Street Food in Cambodia', description: 'From night markets to roadside gems', link: '/category/Street%20Food', order: 2, status: 'active' },
      { title: 'Seafood Near You', description: 'Fresh catches from the coast', link: '/category/Seafood', order: 3, status: 'active' },
      { title: 'Café & Drinks', description: 'Coffee, juice, and chill spots', link: '/category/Café%20%26%20Drinks', order: 4, status: 'active' },
      { title: 'Discover New Food Spots', description: 'Community-submitted favorites', link: '/nearby', order: 5, status: 'active' },
    ].map((p) => ({
      ...p,
      image: placeholderSvg(p.title, 'Khmer'),
    }));
    await Promotion.insertMany(promos);
    console.log('Seeded 5 promotions');
  }

  console.log('Seed complete');
  process.exit(0);
}

seed().catch((e) => {
  console.error(e);
  process.exit(1);
});
