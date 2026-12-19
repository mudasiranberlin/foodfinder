import { validationResult } from 'express-validator';
import Review from '../models/Review.js';
import Food from '../models/Food.js';

async function recalculateRating(foodId) {
  const stats = await Review.aggregate([
    { $match: { food: foodId, status: 'approved' } },
    {
      $group: {
        _id: '$food',
        avg: { $avg: '$rating' },
        count: { $sum: 1 },
      },
    },
  ]);
  const avg = stats[0]?.avg || 0;
  const count = stats[0]?.count || 0;
  await Food.findByIdAndUpdate(foodId, {
    averageRating: Math.round(avg * 10) / 10,
    reviewCount: count,
  });
}

export async function listReviews(req, res) {
  try {
    const filter = { food: req.params.id };
    if (req.userRole !== 'admin') filter.status = 'approved';
    const reviews = await Review.find(filter)
      .populate('user', 'name')
      .sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to load reviews.' });
  }
}

export async function createReview(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  try {
    const food = await Food.findById(req.params.id);
    if (!food || food.status !== 'approved') {
      return res.status(404).json({ message: 'Food listing not found' });
    }
    const existing = await Review.findOne({ food: food._id, user: req.userId });
    if (existing) {
      return res.status(400).json({ message: 'You have already reviewed this place' });
    }
    const review = await Review.create({
      food: food._id,
      user: req.userId,
      rating: Number(req.body.rating),
      comment: req.body.comment,
      status: 'approved',
    });
    await recalculateRating(food._id);
    const populated = await Review.findById(review._id).populate('user', 'name');
    res.status(201).json({ message: 'Review submitted', review: populated });
  } catch (err) {
    console.error(err);
    if (err.code === 11000) {
      return res.status(400).json({ message: 'You have already reviewed this place' });
    }
    res.status(500).json({ message: 'Unable to submit review. Please try again.' });
  }
}

export async function deleteReview(req, res) {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });
    const isAdmin = req.userRole === 'admin';
    const isAuthor = review.user.toString() === req.userId;
    if (!isAdmin && !isAuthor) {
      return res.status(403).json({ message: 'Not allowed' });
    }
    const foodId = review.food;
    await review.deleteOne();
    await recalculateRating(foodId);
    res.json({ message: 'Review deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Delete failed' });
  }
}

export async function adminListReviews(req, res) {
  try {
    const { q, status, page = 1, limit = 30 } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    const reviews = await Review.find(filter)
      .populate('user', 'name email')
      .populate('food', 'name')
      .sort({ createdAt: -1 })
      .limit(Math.min(Number(limit) || 30, 100))
      .skip((Math.max(Number(page) || 1, 1) - 1) * (Number(limit) || 30));
    let list = reviews;
    if (q) {
      const qq = q.toLowerCase();
      list = reviews.filter(
        (r) =>
          r.comment?.toLowerCase().includes(qq) ||
          r.user?.name?.toLowerCase().includes(qq) ||
          r.food?.name?.toLowerCase().includes(qq)
      );
    }
    const total = await Review.countDocuments(filter);
    res.json({ reviews: list, total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Unable to load reviews' });
  }
}
