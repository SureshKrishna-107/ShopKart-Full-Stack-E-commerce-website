import { Request, Response } from 'express';
import Order from '../models/Order';

interface AuthRequest extends Request {
  user?: {
    _id: string;
    isAdmin?: boolean;
    email?: string;
  };
}

const getErrorMessage = (error: unknown): string => {
  if (error instanceof Error) {
    return error.message;
  }
  return 'Unknown error';
};

const getIdValue = (value: any): string | null => {
  if (!value) {
    return null;
  }
  if (typeof value === 'string') {
    return value;
  }
  if (value._id) {
    return value._id.toString();
  }
  if (typeof value.toString === 'function') {
    return value.toString();
  }
  return null;
};

const isOrderOwner = (orderUserId: any, requestUserId?: string): boolean => {
  if (!requestUserId) {
    return false;
  }
  const ownerId = getIdValue(orderUserId);
  return ownerId === requestUserId.toString();
};

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
export const addOrderItems = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
    } = req.body;

    if (!orderItems || !Array.isArray(orderItems) || orderItems.length === 0) {
      res.status(400).json({ message: 'No order items provided' });
      return;
    }

    if (!req.user?._id) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }

    const normalizedItems = orderItems.map((item: any) => ({
      product: String(item.product || '').trim(),
      title: String(item.title || '').trim(),
      quantity: Number(item.quantity),
      image: String(item.image || '').trim(),
      price: Number(item.price),
    }));

    const hasInvalidItem = normalizedItems.some(
      (item) =>
        !item.product ||
        !item.title ||
        !item.image ||
        !Number.isFinite(item.quantity) ||
        item.quantity <= 0 ||
        !Number.isFinite(item.price) ||
        item.price < 0
    );

    if (hasInvalidItem) {
      res.status(400).json({ message: 'Invalid order item data' });
      return;
    }

    const order = new Order({
      user: req.user._id,
      orderItems: normalizedItems,
      shippingAddress: {
        address: shippingAddress?.address,
        city: shippingAddress?.city,
        postalCode: shippingAddress?.postalCode,
        country: shippingAddress?.country,
      },
      paymentMethod: paymentMethod || 'DummyPay',
      itemsPrice: Number(itemsPrice),
      taxPrice: Number(taxPrice),
      shippingPrice: Number(shippingPrice),
      totalPrice: Number(totalPrice),
    });

    const createdOrder = await order.save();
    res.status(201).json(createdOrder);
  } catch (error: unknown) {
    const message = getErrorMessage(error);
    console.error(`Create order failed: ${message}`);
    res.status(500).json({ message: 'Server error creating order', details: message });
  }
};

// @desc    Get logged-in user orders
// @route   GET /api/orders/myorders
// @access  Private
export const getMyOrders = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.user?._id) {
      res.status(401).json({ message: 'Not authorized' });
      return;
    }
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (error: unknown) {
    console.error(`Fetch my orders failed: ${getErrorMessage(error)}`);
    res.status(500).json({ message: 'Server error fetching orders' });
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
export const getOrderById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');

    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    const requestUserId = req.user?._id;
    const isAdmin = Boolean(req.user?.isAdmin);
    if (!isAdmin && !isOrderOwner(order.user, requestUserId)) {
      res.status(403).json({ message: 'Not authorized to view this order' });
      return;
    }

    res.json(order);
  } catch (error: unknown) {
    console.error(`Fetch order by id failed: ${getErrorMessage(error)}`);
    res.status(500).json({ message: 'Server error fetching order' });
  }
};

// @desc    Mark order as paid (dummy payment callback)
// @route   PUT /api/orders/:id/pay
// @access  Private
export const updateOrderToPaid = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      res.status(404).json({ message: 'Order not found' });
      return;
    }

    const requestUserId = req.user?._id;
    const isAdmin = Boolean(req.user?.isAdmin);
    if (!isAdmin && !isOrderOwner(order.user, requestUserId)) {
      res.status(403).json({ message: 'Not authorized to update this order' });
      return;
    }

    order.isPaid = true;
    order.paidAt = new Date();
    order.paymentResult = {
      id: req.body?.id || `DUMMY-${Date.now()}`,
      status: req.body?.status || 'COMPLETED',
      updateTime: new Date().toISOString(),
      emailAddress: req.user?.email,
    };

    const updatedOrder = await order.save();
    res.json(updatedOrder);
  } catch (error: unknown) {
    console.error(`Update order payment failed: ${getErrorMessage(error)}`);
    res.status(500).json({ message: 'Server error updating payment status' });
  }
};
