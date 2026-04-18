import express from 'express';
import { getPendingProviders, approveProvider } from '../controllers/adminController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const router = express.router

const routerInstance = express.Router();

routerInstance.route('/providers/pending').get(protect, admin, getPendingProviders);
routerInstance.route('/providers/:id/verify').put(protect, admin, approveProvider);

export default routerInstance;
