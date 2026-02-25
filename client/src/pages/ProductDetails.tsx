import { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Button,
  CircularProgress,
  Rating,
  Container,
  Chip,
  Paper,
} from "@mui/material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import { useNavigate, useParams } from "react-router-dom";
import { getProductById } from "../services/api";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import type { Product } from "../types/product";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToCartWithAuthCheck } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      getProductById(id)
        .then((res) => {
          setProduct(res.data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [id]);

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!product) {
    return (
      <Typography textAlign="center" mt={10} variant="h6" color="text.secondary">
        Product not found
      </Typography>
    );
  }

  const productId = product._id || String(product.id);
  const handleAddToCart = () => {
    const result = addToCartWithAuthCheck(
      {
        id: productId,
        title: product.title,
        price: product.price,
        image: product.thumbnail,
        quantity: 1,
      },
      Boolean(user)
    );

    if (result === "redirect_login") {
      navigate("/login");
    }
  };

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}>
      <Container>
        <Paper
          elevation={0}
          sx={{
            display: "flex",
            gap: 4,
            flexWrap: "wrap",
            p: { xs: 2, md: 4 },
            borderRadius: 3,
            bgcolor: "background.paper",
          }}
        >
          <Box
            sx={{
              flex: { xs: "1 1 100%", md: "0 0 380px" },
              backgroundColor: "background.default",
              borderRadius: 3,
              p: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              minHeight: 350,
            }}
          >
            <img
              src={product.thumbnail}
              alt={product.title}
              style={{
                maxWidth: "100%",
                maxHeight: "350px",
                objectFit: "contain",
              }}
            />
          </Box>

          <Box sx={{ flex: 1, minWidth: 280 }}>
            <Typography variant="h4" fontWeight={700} gutterBottom>
              {product.title}
            </Typography>

            {product.brand && (
              <Typography variant="body1" color="text.secondary" mb={1}>
                Brand: <strong>{product.brand}</strong>
              </Typography>
            )}

            <Box sx={{ display: "flex", alignItems: "center", gap: 1, my: 1.5 }}>
              <Rating value={product.rating} precision={0.5} readOnly />
              <Typography variant="body2" color="text.secondary">
                ({product.rating})
              </Typography>
            </Box>

            <Box sx={{ display: "flex", alignItems: "baseline", gap: 2, my: 2 }}>
              <Typography variant="h4" color="primary" fontWeight={700}>
                ₹ {product.price}
              </Typography>
              {product.discountPercentage > 0 && (
                <Chip
                  label={`${product.discountPercentage}% off`}
                  color="success"
                  size="small"
                />
              )}
            </Box>

            <Typography variant="body1" color="text.secondary" mb={3} lineHeight={1.8}>
              {product.description}
            </Typography>

            <Typography variant="body2" mb={3}>
              Availability:{" "}
              <strong style={{ color: product.stock > 0 ? "#2e7d32" : "#d32f2f" }}>
                {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
              </strong>
            </Typography>

            <Button
              variant="contained"
              size="large"
              startIcon={<ShoppingCartIcon />}
              disabled={product.stock === 0}
              sx={{ px: 4, py: 1.5, fontWeight: 600, fontSize: "1rem" }}
              onClick={handleAddToCart}
            >
              Add to Cart
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default ProductDetails;
