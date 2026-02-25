import { Request, Response } from 'express';
import Product from '../models/Product';
import Order from '../models/Order';
import User from '../models/User';

interface AuthRequest extends Request {
  user?: {
    _id: string;
    isAdmin?: boolean;
  };
}

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  return 'Unknown error';
};

const toNumberOrDefault = (value: unknown, fallback: number): number => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const toStringArray = (value: unknown): string[] => {
  if (Array.isArray(value)) {
    return value.map((item) => String(item).trim()).filter(Boolean);
  }

  if (typeof value === 'string') {
    return value
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
};

// @desc    Get admin dashboard stats
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getAdminStats = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const [users, products, orders, pendingOrders, lowStockCount, revenueAgg, recentOrders] =
      await Promise.all([
        User.countDocuments({}),
        Product.countDocuments({}),
        Order.countDocuments({}),
        Order.countDocuments({ isPaid: false }),
        Product.countDocuments({ stock: { $lt: 10 } }),
        Order.aggregate([
          { $match: { isPaid: true } },
          { $group: { _id: null, total: { $sum: '$totalPrice' } } },
        ]),
        Order.find({})
          .populate('user', 'name email')
          .sort({ createdAt: -1 })
          .limit(6)
          .select('_id user totalPrice isPaid isDelivered createdAt'),
      ]);

    const paidRevenue = revenueAgg[0]?.total || 0;

    res.json({
      counts: {
        users,
        products,
        orders,
        pendingOrders,
      },
      revenue: {
        paidTotal: Number(paidRevenue),
      },
      lowStockCount,
      recentOrders,
    });
  } catch (error: unknown) {
    console.error(`Admin stats failed: ${getErrorMessage(error)}`);
    res.status(500).json({ message: 'Failed to fetch admin stats' });
  }
};

// @desc    Get all products (admin)
// @route   GET /api/admin/products
// @access  Private/Admin
export const getAdminProducts = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    res.json(products);
  } catch (error: unknown) {
    console.error(`Admin get products failed: ${getErrorMessage(error)}`);
    res.status(500).json({ message: 'Failed to fetch products' });
  }
};

// @desc    Create product (admin)
// @route   POST /api/admin/products
// @access  Private/Admin
export const createAdminProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const title = String(req.body?.title || '').trim();
    const description = String(req.body?.description || '').trim();
    const category = String(req.body?.category || '').trim();
    const thumbnail = String(req.body?.thumbnail || '').trim();
    const brand = String(req.body?.brand || '').trim();
    const images = toStringArray(req.body?.images);

    if (!title || !description || !category || !thumbnail) {
      res.status(400).json({
        message: 'title, description, category, and thumbnail are required',
      });
      return;
    }

    const product = await Product.create({
      title,
      description,
      category,
      thumbnail,
      brand: brand || undefined,
      price: toNumberOrDefault(req.body?.price, 0),
      discountPercentage: toNumberOrDefault(req.body?.discountPercentage, 0),
      rating: toNumberOrDefault(req.body?.rating, 0),
      stock: toNumberOrDefault(req.body?.stock, 0),
      images: images.length > 0 ? images : [thumbnail],
    });

    res.status(201).json(product);
  } catch (error: unknown) {
    console.error(`Admin create product failed: ${getErrorMessage(error)}`);
    res.status(500).json({ message: 'Failed to create product' });
  }
};

// @desc    Update product (admin)
// @route   PUT /api/admin/products/:id
// @access  Private/Admin
export const updateAdminProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    product.title = String(req.body?.title ?? product.title).trim();
    product.description = String(req.body?.description ?? product.description).trim();
    product.category = String(req.body?.category ?? product.category).trim();
    product.thumbnail = String(req.body?.thumbnail ?? product.thumbnail).trim();
    product.brand = String(req.body?.brand ?? product.brand ?? '').trim() || undefined;
    product.price = toNumberOrDefault(req.body?.price, product.price);
    product.discountPercentage = toNumberOrDefault(
      req.body?.discountPercentage,
      product.discountPercentage
    );
    product.rating = toNumberOrDefault(req.body?.rating, product.rating);
    product.stock = toNumberOrDefault(req.body?.stock, product.stock);

    if (req.body?.images !== undefined) {
      const images = toStringArray(req.body.images);
      product.images = images.length > 0 ? images : [product.thumbnail];
    }

    const updatedProduct = await product.save();
    res.json(updatedProduct);
  } catch (error: unknown) {
    console.error(`Admin update product failed: ${getErrorMessage(error)}`);
    res.status(500).json({ message: 'Failed to update product' });
  }
};

// @desc    Delete product (admin)
// @route   DELETE /api/admin/products/:id
// @access  Private/Admin
export const deleteAdminProduct = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404).json({ message: 'Product not found' });
      return;
    }

    await product.deleteOne();
    res.json({ message: 'Product deleted successfully' });
  } catch (error: unknown) {
    console.error(`Admin delete product failed: ${getErrorMessage(error)}`);
    res.status(500).json({ message: 'Failed to delete product' });
  }
};

// @desc    Get all orders (admin)
// @route   GET /api/admin/orders
// @access  Private/Admin
export const getAdminOrders = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error: unknown) {
    console.error(`Admin get orders failed: ${getErrorMessage(error)}`);
    res.status(500).json({ message: 'Failed to fetch orders' });
  }
};

// @desc    Update order status (admin)
// @route   PUT /api/admin/orders/:id/status
// @access  Private/Admin
export const updateAdminOrderStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    const status = String(req.body?.status || '').toLowerCase();
    if (!['pending', 'paid', 'delivered'].includes(status)) {
      res.status(400).json({ message: 'Invalid status. Use pending, paid, or delivered.' });
      return;
    }

    if (status === 'pending') {
      order.isPaid = false;
      order.isDelivered = false;
      order.paidAt = undefined;
      order.deliveredAt = undefined;
      order.paymentResult = undefined;
    }

    if (status === 'paid') {
      order.isPaid = true;
      order.isDelivered = false;
      order.paidAt = order.paidAt || new Date();
      order.deliveredAt = undefined;
    }

    if (status === 'delivered') {
      order.isPaid = true;
      order.paidAt = order.paidAt || new Date();
      order.isDelivered = true;
      order.deliveredAt = order.deliveredAt || new Date();
    }

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error: unknown) {
    console.error(`Admin update order status failed: ${getErrorMessage(error)}`);
    res.status(500).json({ message: 'Failed to update order status' });
  }
};

// @desc    Get all users/customers (admin)
// @route   GET /api/admin/users
// @access  Private/Admin
export const getAdminUsers = async (_req: AuthRequest, res: Response): Promise<void> => {
  try {
    const users = await User.find({}).select('-password').sort({ createdAt: -1 });
    // All users in this collection are customers (admins are in a separate collection)
    const usersWithRole = users.map((u) => ({
      _id: u._id,
      name: u.name,
      email: u.email,
      isAdmin: false,
      createdAt: (u as any).createdAt,
      updatedAt: (u as any).updatedAt,
    }));
    res.json(usersWithRole);
  } catch (error: unknown) {
    console.error(`Admin get users failed: ${getErrorMessage(error)}`);
    res.status(500).json({ message: 'Failed to fetch users' });
  }
};

// @desc    Delete a user/customer (admin)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
export const deleteAdminUser = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404).json({ message: 'User not found' });
      return;
    }

    await user.deleteOne();
    res.json({ message: 'User deleted successfully' });
  } catch (error: unknown) {
    console.error(`Admin delete user failed: ${getErrorMessage(error)}`);
    res.status(500).json({ message: 'Failed to delete user' });
  }
};
