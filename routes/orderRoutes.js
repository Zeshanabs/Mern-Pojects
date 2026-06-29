import express from 'express';
import {
  createOrder,
  verifyPayment,
  getOrderById,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
  getAnalytics,
} from '../controllers/orderController.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';

const router = express.Router();

// General orders operations
router.route('/')
  .post(protect, createOrder)
  .get(protect, adminOnly, getAllOrders);

// User-specific orders
router.route('/my-orders')
  .get(protect, getMyOrders);

// Payment validation
router.route('/verify')
  .post(protect, verifyPayment);

// Admin dashboard analytics
router.route('/admin/analytics')
  .get(protect, adminOnly, getAnalytics);

// Specific order details & delivery updates
router.route('/:id')
  .get(protect, getOrderById);

router.route('/:id/status')
  .put(protect, adminOnly, updateOrderStatus);

export default router;
