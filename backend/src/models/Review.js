import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    food: { type: mongoose.Schema.Types.ObjectId, ref: 'Food', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 1500 },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'approved', // auto-approve for better UX; admin can still delete
      index: true,
    },
  },
  { timestamps: true }
);

reviewSchema.index({ food: 1, user: 1 }, { unique: true }); // one review per user per food

export default mongoose.model('Review', reviewSchema);
