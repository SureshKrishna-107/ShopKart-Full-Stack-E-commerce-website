import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Box,
  Typography,
  CircularProgress,
  FormControl,
  Container,
  InputLabel,
  MenuItem,
  Select,
} from "@mui/material";
import ProductCard from "../components/ProductCard";
import { getProductsByCategory } from "../services/api";
import type { Product } from "../types/product";

const Products = () => {
  const { category } = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sort, setSort] = useState("");
  useEffect(() => {
    if (category) {
      setLoading(true);
      setError("");

      getProductsByCategory(category)
        .then((res) => {
          setProducts(res.data);
          setLoading(false);
        })
        .catch(() => {
          setError("Failed to load products");
          setLoading(false);
        });
    }
  }, [category]);
  const sortedProducts = [...products].sort((a, b) => {
    if (sort === "low") return a.price - b.price;
    if (sort === "high") return b.price - a.price;
    if (sort === "rating") return b.rating - a.rating;
    return 0;
  });

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", mt: 5 }} >
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Typography textAlign="center" mt={5}>
        {error}
      </Typography>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}>
    <Container maxWidth={false} sx={{ maxWidth: "1450px", py: 4 }}>
      <Typography variant="h5" mb={3} sx={{ textTransform: "capitalize" }}>
        {category?.replace(/-/g, " ")}
      </Typography>

      {products.length === 0 && <Typography>No products found</Typography>}

      <FormControl sx={{ minWidth: 220, mb: 3 }}>
        <InputLabel>Sort By</InputLabel>
        <Select
          value={sort}
          label="Sort By"
          onChange={(e) => setSort(e.target.value)}
        >
          <MenuItem value="">None</MenuItem>
          <MenuItem value="low">Price: Low to High</MenuItem>
          <MenuItem value="high">Price: High to Low</MenuItem>
          <MenuItem value="rating">Rating</MenuItem>
        </Select>
      </FormControl>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))",
            gap: 3,
          }}
        >
        {sortedProducts.map((p) => (
          <ProductCard key={p._id || String(p.id)} product={p} />
        ))}
      </Box>
    </Container>
    </Box>
  );
};

export default Products;
