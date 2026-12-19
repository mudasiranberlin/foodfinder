import { Router } from 'express';
import { body } from 'express-validator';
import jwt from 'jsonwebtoken';
import {
  listFoods,
  getFood,
  createFood,
  updateFood,
  deleteFood,
  approveFood,
  rejectFood,
  getCategories,
} from '../controllers/foodController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { upload, handleUploadError } from '../middleware/upload.js';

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

router.get('/', tryAuth, listFoods);
router.get('/categories', getCategories);
router.get('/:id', tryAuth, getFood);

router.post(
  '/',
  protect,
  upload.array('images', 6),
  handleUploadError,
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('category').notEmpty().withMessage('Category is required'),
    body('address').trim().notEmpty().withMessage('Address is required'),
    body('latitude').isFloat().withMessage('Valid latitude is required'),
    body('longitude').isFloat().withMessage('Valid longitude is required'),
  ],
  createFood
);

router.put(
  '/:id',
  protect,
  upload.array('images', 6),
  handleUploadError,
  updateFood
);

router.delete('/:id', protect, adminOnly, deleteFood);
router.put('/:id/approve', protect, adminOnly, approveFood);
router.put('/:id/reject', protect, adminOnly, rejectFood);

export default router;
