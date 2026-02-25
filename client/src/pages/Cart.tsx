import {
  Box,
  Typography,
  Card,
  CardContent,
  Button,
  IconButton,
  Divider,
  Container,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteIcon from "@mui/icons-material/Delete";
import ShoppingCartOutlinedIcon from "@mui/icons-material/ShoppingCartOutlined";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

const Cart = () => {
  const { cart, increaseQty, decreaseQty, removeFromCart, cartTotal, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  if (cart.length === 0) {
    return (
      <Box
        sx={{
          textAlign: "center",
          mt: 10,
          minHeight: "60vh",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
        }}
      >
        <ShoppingCartOutlinedIcon sx={{ fontSize: 80, color: "text.disabled" }} />
        <Typography variant="h6" color="text.secondary">
          Your cart is empty
        </Typography>
        <Button
          variant="contained"
          onClick={() => navigate("/")}
          sx={{ mt: 2, fontWeight: 600 }}
        >
          Start Shopping
        </Button>
      </Box>
    );
  }

  const handleCheckout = () => {
    if (!user) {
      toast.error("Please login to checkout");
      navigate("/login");
      return;
    }
    navigate("/checkout");
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}>
      <Container maxWidth="md">
        <Typography variant="h5" mb={3} fontWeight={600}>
          Shopping Cart ({cart.length} {cart.length === 1 ? "item" : "items"})
        </Typography>

        {cart.map((item) => (
          <Card key={item.id} sx={{ mb: 2, borderRadius: 3 }}>
            <CardContent
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 2,
                flexWrap: { xs: "wrap", sm: "nowrap" },
              }}
            >
              <Box
                sx={{
                  width: 80,
                  height: 80,
                  flexShrink: 0,
                  borderRadius: 2,
                  overflow: "hidden",
                  bgcolor: "background.default",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  style={{
                    maxWidth: "100%",
                    maxHeight: "100%",
                    objectFit: "contain",
                  }}
                />
              </Box>

              <Box sx={{ flex: 1, minWidth: 120 }}>
                <Typography variant="h6" fontSize="1rem" fontWeight={600}>
                  {item.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  ₹ {item.price} × {item.quantity} ={" "}
                  <strong>₹ {(item.price * item.quantity).toFixed(2)}</strong>
                </Typography>
              </Box>

              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <IconButton
                  onClick={() => decreaseQty(item.id)}
                  size="small"
                  sx={{ border: 1, borderColor: "divider" }}
                >
                  <RemoveIcon fontSize="small" />
                </IconButton>

                <Typography
                  sx={{
                    minWidth: 32,
                    textAlign: "center",
                    fontWeight: 600,
                  }}
                >
                  {item.quantity}
                </Typography>

                <IconButton
                  onClick={() => increaseQty(item.id)}
                  size="small"
                  sx={{ border: 1, borderColor: "divider" }}
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              </Box>

              <IconButton
                color="error"
                onClick={() => removeFromCart(item.id)}
                sx={{ "&:hover": { bgcolor: "error.main", color: "white" } }}
              >
                <DeleteIcon />
              </IconButton>
            </CardContent>
          </Card>
        ))}

        {/* Total & Checkout */}
        <Divider sx={{ my: 3 }} />
        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Typography variant="h5" fontWeight={700}>
            Total: ₹ {cartTotal.toFixed(2)}
          </Typography>
          <Box sx={{ display: "flex", gap: 2 }}>
            <Button
              variant="outlined"
              color="error"
              onClick={clearCart}
              sx={{ fontWeight: 600 }}
            >
              Clear Cart
            </Button>
            <Button
              variant="contained"
              size="large"
              onClick={handleCheckout}
              sx={{ px: 5, fontWeight: 600 }}
            >
              Checkout
            </Button>
          </Box>
        </Box>
      </Container>
    </Box>
  );
};

export default Cart;

