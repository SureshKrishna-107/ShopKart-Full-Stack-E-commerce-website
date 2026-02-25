import {
  Card,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Box,
  Rating,
} from "@mui/material";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import type { Product } from "../types/product";

type Props = {
  product: Product;
};

const ProductCard = ({ product }: Props) => {
  const { addToCartWithAuthCheck } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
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
    <Card
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        transition: "all 0.3s ease",
        borderRadius: 3,
        "&:hover": {
          transform: "translateY(-6px)",
          boxShadow: 8,
        },
      }}
    >
      <CardMedia
        component="img"
        height="220"
        image={
          product.thumbnail ||
          (Array.isArray(product.images) ? product.images[0] : product.images)
        }
        alt={product.title}
        sx={{
          objectFit: "contain",
          p: 2,
          bgcolor: "background.default",
        }}
      />

      <CardContent
        sx={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography variant="h6" noWrap fontWeight={600}>
            {product.title}
          </Typography>

          <Typography variant="h6" color="primary" fontWeight={700} sx={{ my: 1 }}>
            ₹ {product.price}
          </Typography>

          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
            <Rating
              value={product.rating}
              precision={0.5}
              readOnly
              size="small"
            />
            <Typography variant="body2" color="text.secondary">
              ({product.rating})
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", gap: 1 }}>
          <Button
            fullWidth
            variant="contained"
            component={Link}
            to={`/product/${productId}`}
          >
            View
          </Button>

          <Button
            fullWidth
            variant="outlined"
            startIcon={<ShoppingCartIcon />}
            onClick={handleAddToCart}
          >
            Add
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

export default ProductCard;
