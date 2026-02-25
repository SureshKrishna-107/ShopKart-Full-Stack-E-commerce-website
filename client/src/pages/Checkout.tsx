import { useMemo, useState } from "react";
import {
  Box,
  Typography,
  Container,
  Paper,
  TextField,
  Button,
  CircularProgress,
  Divider,
} from "@mui/material";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { isAxiosError } from "axios";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { createOrder } from "../services/api";
import type { CreateOrderPayload } from "../types/order";

const Checkout = () => {
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const { cart, cartTotal } = useCart();
  const [submitting, setSubmitting] = useState(false);
  const [shippingAddress, setShippingAddress] = useState({
    address: "",
    city: "",
    postalCode: "",
    country: "",
  });

  const pricing = useMemo(() => {
    const itemsPrice = Number(cartTotal.toFixed(2));
    const taxPrice = Number((itemsPrice * 0.18).toFixed(2));
    const shippingPrice = itemsPrice >= 999 ? 0 : 49;
    const totalPrice = Number((itemsPrice + taxPrice + shippingPrice).toFixed(2));
    return { itemsPrice, taxPrice, shippingPrice, totalPrice };
  }, [cartTotal]);

  if (loading) {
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

  if (cart.length === 0) {
    return (
      <Box
        sx={{
          minHeight: "70vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <Box>
          <Typography variant="h6" mb={2}>
            Your cart is empty
          </Typography>
          <Button variant="contained" onClick={() => navigate("/")}>
            Continue Shopping
          </Button>
        </Box>
      </Box>
    );
  }

  const handlePlaceOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const hasAllFields = Object.values(shippingAddress).every(
      (value) => value.trim().length > 0
    );
    if (!hasAllFields) {
      toast.error("Please fill all shipping fields");
      return;
    }

    const payload: CreateOrderPayload = {
      orderItems: cart.map((item) => ({
        product: item.id,
        title: item.title,
        quantity: item.quantity,
        image: item.image,
        price: item.price,
      })),
      shippingAddress,
      paymentMethod: "DummyPay",
      itemsPrice: pricing.itemsPrice,
      taxPrice: pricing.taxPrice,
      shippingPrice: pricing.shippingPrice,
      totalPrice: pricing.totalPrice,
    };

    try {
      setSubmitting(true);
      const res = await createOrder(payload);
      toast.success("Order created. Continue to payment.");
      navigate(`/payment/${res.data._id}`);
    } catch (error: unknown) {
      if (isAxiosError<{ message?: string }>(error)) {
        const status = error.response?.status;
        const message = error.response?.data?.message;

        if (status === 401) {
          toast.error("Session expired. Please login again.");
          navigate("/login");
          return;
        }

        if (status === 404) {
          toast.error("Order API not found. Restart backend server.");
          return;
        }

        toast.error(message || `Failed to create order (HTTP ${status || "unknown"})`);
        return;
      }

      toast.error("Failed to create order");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}>
      <Container maxWidth="lg">
        <Typography variant="h4" fontWeight={700} mb={3}>
          Checkout
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: { xs: "1fr", md: "1fr 380px" },
            gap: 3,
          }}
        >
          <Paper sx={{ p: 3, borderRadius: 3 }}>
            <Typography variant="h6" mb={2} fontWeight={700}>
              Shipping Address
            </Typography>
            <form onSubmit={handlePlaceOrder}>
              <TextField
                fullWidth
                label="Address"
                margin="normal"
                value={shippingAddress.address}
                onChange={(e) =>
                  setShippingAddress((prev) => ({ ...prev, address: e.target.value }))
                }
              />
              <TextField
                fullWidth
                label="City"
                margin="normal"
                value={shippingAddress.city}
                onChange={(e) =>
                  setShippingAddress((prev) => ({ ...prev, city: e.target.value }))
                }
              />
              <TextField
                fullWidth
                label="Postal Code"
                margin="normal"
                value={shippingAddress.postalCode}
                onChange={(e) =>
                  setShippingAddress((prev) => ({ ...prev, postalCode: e.target.value }))
                }
              />
              <TextField
                fullWidth
                label="Country"
                margin="normal"
                value={shippingAddress.country}
                onChange={(e) =>
                  setShippingAddress((prev) => ({ ...prev, country: e.target.value }))
                }
              />

              <Box sx={{ mt: 3, display: "flex", gap: 1.5 }}>
                <Button
                  type="button"
                  variant="outlined"
                  color="inherit"
                  onClick={() => navigate("/cart")}
                >
                  Back to Cart
                </Button>
                <Button type="submit" variant="contained" disabled={submitting}>
                  {submitting ? <CircularProgress size={20} color="inherit" /> : "Place Order"}
                </Button>
              </Box>
            </form>
          </Paper>

          <Paper sx={{ p: 3, borderRadius: 3, height: "fit-content" }}>
            <Typography variant="h6" fontWeight={700} mb={2}>
              Order Summary
            </Typography>

            {cart.map((item) => (
              <Box
                key={item.id}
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
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography>Items</Typography>
              <Typography>Rs {pricing.itemsPrice.toFixed(2)}</Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography>Tax</Typography>
              <Typography>Rs {pricing.taxPrice.toFixed(2)}</Typography>
            </Box>
            <Box sx={{ display: "flex", justifyContent: "space-between", mb: 1 }}>
              <Typography>Shipping</Typography>
              <Typography>
                {pricing.shippingPrice === 0
                  ? "Free"
                  : `Rs ${pricing.shippingPrice.toFixed(2)}`}
              </Typography>
            </Box>
            <Divider sx={{ my: 2 }} />
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
              <Typography fontWeight={700}>Total</Typography>
              <Typography fontWeight={700}>Rs {pricing.totalPrice.toFixed(2)}</Typography>
            </Box>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
};

export default Checkout;
