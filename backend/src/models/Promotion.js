import mongoose from 'mongoose';

const promotionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 100 },
    description: { type: String, default: '', maxlength: 300 },
    image: { type: String, default: '' },
    link: { type: String, default: '/' },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' },
  },
  { timestamps: true }
);

promotionSchema.index({ status: 1, order: 1 });

export default mongoose.model('Promotion', promotionSchema);
