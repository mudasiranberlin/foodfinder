import { Router } from 'express';
import { body } from 'express-validator';
import {
  listReviews,
  createReview,
  deleteReview,
  adminListReviews,
} from '../controllers/reviewController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import jwt from 'jsonwebtoken';

const router = Router();

function tryAuth(req, _res, next) {
  const header = req.headers.authorization;
  if (header?.startsWith('Bearer ')) {
    try {
      const decoded = jwt.verify(header.split(' ')[1], process.env.JWT_SECRET);
      req.userId = decoded.id;
      req.userRole = decoded.role;
    } catch {}
  }
  next();
}

router.get('/foods/:id/reviews', tryAuth, listReviews);
router.post(
  '/foods/:id/reviews',
  protect,
  [
    body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be 1–5'),
    body('comment').trim().notEmpty().withMessage('Review text is required'),
  ],
  createReview
);
router.delete('/reviews/:id', protect, deleteReview);
router.get('/admin/reviews', protect, adminOnly, adminListReviews);

export default router;
