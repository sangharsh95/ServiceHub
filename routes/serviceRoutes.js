import express from 'express';
import { getServices, getServiceById, createService, addReview } from '../controllers/serviceController.js';
import { protect, provider } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/').get(getServices).post(protect, provider, createService);
router.route('/:id').get(getServiceById);
router.route('/:id/reviews').post(protect, addReview);

export default router;
