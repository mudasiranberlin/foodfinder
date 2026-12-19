import { Router } from 'express';
import {
  dashboard,
  listUsers,
  updateUser,
  deleteUser,
  listPromotions,
  createPromotion,
  updatePromotion,
  deletePromotion,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { upload, handleUploadError } from '../middleware/upload.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/dashboard', dashboard);
router.get('/users', listUsers);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);

router.get('/promotions', listPromotions);
router.post('/promotions', upload.single('image'), handleUploadError, createPromotion);
router.put('/promotions/:id', upload.single('image'), handleUploadError, updatePromotion);
router.delete('/promotions/:id', deletePromotion);

export default router;
