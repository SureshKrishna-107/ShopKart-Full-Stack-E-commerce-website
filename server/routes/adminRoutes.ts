import express from 'express';
import {
  createAdminProduct,
  deleteAdminProduct,
  deleteAdminUser,
  getAdminOrders,
  getAdminProducts,
  getAdminStats,
  getAdminUsers,
  updateAdminOrderStatus,
  updateAdminProduct,
} from '../controllers/adminController';
import { adminOnly, protect } from '../middleware/authMiddleware';

const router = express.Router();

router.use(protect, adminOnly);

router.get('/stats', getAdminStats);

router.route('/products').get(getAdminProducts).post(createAdminProduct);
router.route('/products/:id').put(updateAdminProduct).delete(deleteAdminProduct);

router.get('/orders', getAdminOrders);
router.put('/orders/:id/status', updateAdminOrderStatus);

router.get('/users', getAdminUsers);
router.delete('/users/:id', deleteAdminUser);

export default router;
