import express from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/productController.js';
import upload from '../middlewares/multerMiddleware.js';
import { protect, adminOnly } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Public route to browse products, Admin route to create products (handles image upload)
router.route('/')
  .get(getProducts)
  .post(protect, adminOnly, upload.single('image'), createProduct);

// Public route to view specific product, Admin route to edit and delete products
router.route('/:id')
  .get(getProductById)
  .put(protect, adminOnly, upload.single('image'), updateProduct)
  .delete(protect, adminOnly, deleteProduct);

export default router;
