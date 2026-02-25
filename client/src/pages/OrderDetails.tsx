import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Container,
  Paper,
  Divider,
  Chip,
  Button,
  CircularProgress,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getOrderDetails } from "../services/api";
import type { Order } from "../types/order";

const formatDate = (value?: string) => {
  if (!value) {
    return "-";
  }
  return new Date(value).toLocaleString();
};

const OrderDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(Boolean(id));

  useEffect(() => {
    if (!id) {
      return;
    }

    getOrderDetails(id)
      .then((res) => setOrder(res.data))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (authLoading || loading) {
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    navigate("/login");
    return null;
  }

  if (!order) {
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <Typography variant="h6">Order not found</Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}>
      <Container maxWidth="md">
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h5" fontWeight={700} mb={1}>
            Order Details
          </Typography>
          <Typography color="text.secondary" mb={2}>
            Order ID: {order._id}
          </Typography>
          <Box sx={{ mb: 2, display: "flex", gap: 1 }}>
            <Chip
              label={order.isPaid ? "Paid" : "Pending Payment"}
              color={order.isPaid ? "success" : "warning"}
            />
          </Box>

          <Typography variant="h6" fontWeight={700} mb={1}>
            Shipping
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {order.shippingAddress.address}, {order.shippingAddress.city},{" "}
            {order.shippingAddress.postalCode}, {order.shippingAddress.country}
          </Typography>

          <Divider sx={{ my: 2 }} />
          <Typography variant="h6" fontWeight={700} mb={1}>
            Items
          </Typography>
          {order.orderItems.map((item, index) => (
            <Box
              key={`${item.product}-${index}`}
              sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}
            >
              <Typography variant="body2">
                {item.title} x {item.quantity}
              </Typography>
              <Typography variant="body2">
                Rs {(item.price * item.quantity).toFixed(2)}
              </Typography>
            </Box>
          ))}

          <Divider sx={{ my: 2 }} />
          <Typography variant="body2" mb={0.5}>
            Items: Rs {order.itemsPrice.toFixed(2)}
          </Typography>
          <Typography variant="body2" mb={0.5}>
            Tax: Rs {order.taxPrice.toFixed(2)}
          </Typography>
          <Typography variant="body2" mb={0.5}>
            Shipping: Rs {order.shippingPrice.toFixed(2)}
          </Typography>
          <Typography variant="h6" fontWeight={700} mt={1}>
            Total: Rs {order.totalPrice.toFixed(2)}
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={1}>
            Created: {formatDate(order.createdAt)}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Paid At: {order.isPaid ? formatDate(order.paidAt) : "-"}
          </Typography>

          <Box sx={{ mt: 3, display: "flex", gap: 1.5 }}>
            <Button variant="outlined" color="inherit" onClick={() => navigate("/orders")}>
              My Orders
            </Button>
            {!order.isPaid && (
              <Button variant="contained" onClick={() => navigate(`/payment/${order._id}`)}>
                Continue Payment
              </Button>
            )}
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default OrderDetails;
