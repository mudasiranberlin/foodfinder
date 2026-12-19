import { Router } from 'express';
import { publicPromotions } from '../controllers/adminController.js';

const router = Router();
router.get('/', publicPromotions);
export default router;
