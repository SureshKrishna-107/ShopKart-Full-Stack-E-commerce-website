import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Container,
  Paper,
  Button,
  CircularProgress,
  Alert,
  TextField,
  Divider,
} from "@mui/material";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { isAxiosError } from "axios";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { getOrderDetails, payOrder } from "../services/api";
import type { Order } from "../types/order";

const DummyPayment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { clearCart } = useCart();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [cardName, setCardName] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");

  useEffect(() => {
    if (!id) {
      setLoading(false);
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

  const handleDummyPay = async () => {
    if (!id) {
      return;
    }

    if (!cardName.trim() || !cardNumber.trim() || !expiry.trim() || !cvv.trim()) {
      toast.error("Fill card details to simulate payment");
      return;
    }

    try {
      setProcessing(true);
      await payOrder(id, {
        id: `DUMMYTXN-${Date.now()}`,
        status: "COMPLETED",
      });
      clearCart();
      toast.success("Dummy payment successful");
      navigate(`/orders/${id}`);
    } catch (error: unknown) {
      const message = isAxiosError<{ message?: string }>(error)
        ? error.response?.data?.message
        : undefined;
      toast.error(message || "Payment update failed");
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}>
      <Container maxWidth="sm">
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h5" fontWeight={700} mb={1}>
            Dummy Payment Portal
          </Typography>
          <Typography color="text.secondary" mb={3}>
            This is a demo-only payment screen. No real transaction is processed.
          </Typography>

          <Alert severity="warning" sx={{ mb: 3 }}>
            Use any values and click pay. This only marks the order as paid in the database.
          </Alert>

          <Typography variant="body1" mb={2}>
            Order ID: {order._id}
          </Typography>
          <Typography variant="body1" mb={2}>
            Amount: Rs {order.totalPrice.toFixed(2)}
          </Typography>

          <Divider sx={{ my: 2 }} />

          <TextField
            fullWidth
            label="Cardholder Name"
            margin="normal"
            value={cardName}
            onChange={(e) => setCardName(e.target.value)}
          />
          <TextField
            fullWidth
            label="Card Number"
            margin="normal"
            value={cardNumber}
            onChange={(e) => setCardNumber(e.target.value)}
          />
          <Box sx={{ display: "flex", gap: 2 }}>
            <TextField
              fullWidth
              label="Expiry (MM/YY)"
              margin="normal"
              value={expiry}
              onChange={(e) => setExpiry(e.target.value)}
            />
            <TextField
              fullWidth
              label="CVV"
              margin="normal"
              value={cvv}
              onChange={(e) => setCvv(e.target.value)}
            />
          </Box>

          <Box sx={{ mt: 3, display: "flex", gap: 1.5 }}>
            <Button variant="outlined" color="inherit" onClick={() => navigate(`/orders/${order._id}`)}>
              Back
            </Button>
            <Button
              variant="contained"
              disabled={processing || order.isPaid}
              onClick={handleDummyPay}
            >
              {processing
                ? "Processing..."
                : order.isPaid
                ? "Already Paid"
                : "Pay"}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default DummyPayment;
