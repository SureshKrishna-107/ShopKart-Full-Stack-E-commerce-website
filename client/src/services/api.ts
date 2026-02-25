import axios from 'axios';

// Central axios instance with cookie support
const API = axios.create({
  baseURL: 'http://localhost:5000/api',
  withCredentials: true, // Send cookies with every request
});

// ─── Product APIs ───
export const getProducts = () => API.get('/products');
export const getAllProducts = () => API.get('/products');
export const getCategories = () => API.get('/products/categories');
export const getCategoriesWithThumbnails = () => API.get('/products/categories-with-thumbnails');
export const getProductById = (id: string) => API.get(`/products/${id}`);
export const getProductsByCategory = (category: string) => API.get(`/products/category/${category}`);
export const searchProducts = (keyword: string) => API.get(`/products?keyword=${encodeURIComponent(keyword)}`);

// ─── Auth APIs ───
export const loginUser = (data: { email: string; password: string }) => API.post('/users/login', data);
export const registerUser = (data: { name: string; email: string; password: string }) => API.post('/users', data);
export const logoutUser = () => API.post('/users/logout');
export const getUserProfile = () => API.get('/users/profile');
export const forgotPassword = (data: { email: string }) => API.post('/users/forgot-password', data);
export const verifyOtp = (data: { email: string; otp: string }) => API.post('/users/verify-otp', data);
export const resetPassword = (data: { resetToken: string; password: string }) =>
  API.post('/users/reset-password', data);

// Order APIs
export const createOrder = (data: {
  orderItems: Array<{
    product: string;
    title: string;
    quantity: number;
    image: string;
    price: number;
  }>;
  shippingAddress: {
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  paymentMethod: string;
  itemsPrice: number;
  taxPrice: number;
  shippingPrice: number;
  totalPrice: number;
}) => API.post('/orders', data);
export const getMyOrders = () => API.get('/orders/myorders');
export const getOrderDetails = (id: string) => API.get(`/orders/${id}`);
export const payOrder = (id: string, data?: { id?: string; status?: string }) =>
  API.put(`/orders/${id}/pay`, data || {});

// Admin APIs
export const getAdminStats = () => API.get('/admin/stats');
export const getAdminProducts = () => API.get('/admin/products');
export const createAdminProduct = (data: {
  title: string;
  description: string;
  price: number;
  discountPercentage: number;
  rating: number;
  stock: number;
  brand?: string;
  category: string;
  thumbnail: string;
  images: string[];
}) => API.post('/admin/products', data);
export const updateAdminProduct = (
  id: string,
  data: {
    title: string;
    description: string;
    price: number;
    discountPercentage: number;
    rating: number;
    stock: number;
    brand?: string;
    category: string;
    thumbnail: string;
    images: string[];
  }
) => API.put(`/admin/products/${id}`, data);
export const deleteAdminProduct = (id: string) => API.delete(`/admin/products/${id}`);
export const getAdminOrders = () => API.get('/admin/orders');
export const updateAdminOrderStatus = (
  id: string,
  status: 'pending' | 'paid' | 'delivered'
) => API.put(`/admin/orders/${id}/status`, { status });
export const getAdminUsers = () => API.get('/admin/users');
export const updateAdminUserRole = (id: string, isAdmin: boolean) =>
  API.put(`/admin/users/${id}/role`, { isAdmin });

export default API;
