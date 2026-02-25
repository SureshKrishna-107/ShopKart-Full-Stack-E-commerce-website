import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Box, Typography, CircularProgress, Container } from "@mui/material";
import ProductCard from "../components/ProductCard";
import { searchProducts } from "../services/api";
import type { Product } from "../types/product";

const Search = () => {
  const { term } = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (term) {
      setLoading(true);
      searchProducts(term)
        .then((res) => {
          setProducts(res.data);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    }
  }, [term]);

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", mt: 5 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}>
      <Container>
        <Typography variant="h5" mb={3} fontWeight={600}>
          Search results for &ldquo;{term}&rdquo;
        </Typography>

        {products.length === 0 && (
          <Typography color="text.secondary">
            No products found matching your search.
          </Typography>
        )}

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill,minmax(250px,1fr))",
            gap: 3,
          }}
        >
          {products.map((p) => (
            <ProductCard key={p._id || String(p.id)} product={p} />
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default Search;
