import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Cart from "./pages/Cart";
import Header from "./components/Header";
import Products from "./pages/Products";
import Search from "./pages/Search";
import ProductDetails from "./pages/ProductDetails";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import Checkout from "./pages/Checkout";
import DummyPayment from "./pages/DummyPayment";
import MyOrders from "./pages/MyOrders";
import OrderDetails from "./pages/OrderDetails";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminUsers from "./pages/admin/AdminUsers";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

// Guard: Only customers (non-admin) can access
const CustomerOnly = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  if (user?.isAdmin) return <Navigate to="/admin" replace />;
  return <>{children}</>;
};

// Guard: Only admins can access
const AdminOnly = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (!user.isAdmin) return <Navigate to="/" replace />;
  return <>{children}</>;
};

const App = () => {
  return (
    <BrowserRouter>
      <Header />
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Customer-only routes */}
        <Route path="/" element={<CustomerOnly><Home /></CustomerOnly>} />
        <Route path="/cart" element={<CustomerOnly><Cart /></CustomerOnly>} />
        <Route path="/checkout" element={<CustomerOnly><Checkout /></CustomerOnly>} />
        <Route path="/payment/:id" element={<CustomerOnly><DummyPayment /></CustomerOnly>} />
        <Route path="/orders" element={<CustomerOnly><MyOrders /></CustomerOnly>} />
        <Route path="/orders/:id" element={<CustomerOnly><OrderDetails /></CustomerOnly>} />
        <Route path="/profile" element={<CustomerOnly><Profile /></CustomerOnly>} />
        <Route path="/product/:id" element={<CustomerOnly><ProductDetails /></CustomerOnly>} />
        <Route path="/products/:category" element={<CustomerOnly><Products /></CustomerOnly>} />
        <Route path="/search/:term" element={<CustomerOnly><Search /></CustomerOnly>} />

        {/* Admin-only routes */}
        <Route path="/admin" element={<AdminOnly><AdminLayout /></AdminOnly>}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="users" element={<AdminUsers />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
