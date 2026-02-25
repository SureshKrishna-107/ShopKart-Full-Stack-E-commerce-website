import express from 'express';
import {
  getProducts,
  getProductById,
  getCategories,
  getCategoriesWithThumbnails,
  getProductsByCategory
} from '../controllers/productController';
import { protect } from '../middleware/authMiddleware';
const router = express.Router();

router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/categories-with-thumbnails', getCategoriesWithThumbnails);
router.get('/category/:categoryName', getProductsByCategory);
router.get('/:id', getProductById);

export default router;