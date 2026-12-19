import mongoose from 'mongoose';

const businessHoursSchema = new mongoose.Schema(
  {
    day: { type: String, required: true }, // mon, tue, ...
    open: { type: String, default: '08:00' }, // HH:mm
    close: { type: String, default: '21:00' },
    closed: { type: Boolean, default: false },
  },
  { _id: false }
);

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    category: {
      type: String,
      required: true,
      enum: ['Khmer', 'Noodles', 'Street Food', 'Seafood', 'Café & Drinks', 'Desserts', 'Halal'],
    },
    description: { type: String, default: '', maxlength: 2000 },
    images: [{ type: String }],
    address: { type: String, required: true, trim: true },
    city: { type: String, default: 'Phnom Penh' },
    phone: { type: String, default: '' },
    email: { type: String, default: '', trim: true, lowercase: true },
    website: { type: String, default: '' },
    telegram: { type: String, default: '' },
    latitude: { type: Number, required: true },
    longitude: { type: Number, required: true },
    businessHours: {
      type: [businessHoursSchema],
      default: () =>
        ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((d) => ({
          day: d,
          open: '08:00',
          close: '21:00',
          closed: false,
        })),
    },
    priceRange: { type: String, enum: ['$', '$$', '$$$', ''], default: '' },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
      index: true,
    },
    isDemo: { type: Boolean, default: false },
    isVerified: { type: Boolean, default: false },
    sourceUrl: { type: String, default: '' },
    mapsUrl: { type: String, default: '' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

foodSchema.index({ status: 1, category: 1 });
foodSchema.index({ latitude: 1, longitude: 1 });
foodSchema.index({ name: 'text', description: 'text', address: 'text', city: 'text' });
foodSchema.index({ isDemo: 1 });

export default mongoose.model('Food', foodSchema);
