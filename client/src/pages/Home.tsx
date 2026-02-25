import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Typography, Container, Box, CircularProgress } from "@mui/material";
import CategoryCard from "../components/category/CategoryCard";
import { getCategoriesWithThumbnails } from "../services/api";

type CategoryData = {
  name: string;
  thumbnail: string;
  productCount: number;
};

const Home = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategoriesWithThumbnails()
      .then((res) => {
        setCategories(res.data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <Box
        sx={{
          textAlign: "center",
          mt: 10,
          minHeight: "60vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", py: 4 }}>
      <Container maxWidth={false} sx={{ maxWidth: "1450px" }}>
        <Typography
          variant="h4"
          sx={{ mb: 4, color: "text.primary", fontWeight: 700 }}
        >
          Shop by Category
        </Typography>

        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr 1fr",
              sm: "1fr 1fr 1fr",
              md: "1fr 1fr 1fr 1fr 1fr",
            },
            gap: 3,
          }}
        >
          {categories.map((cat) => (
            <CategoryCard
              key={cat.name}
              name={cat.name}
              thumbnail={cat.thumbnail}
              productCount={cat.productCount}
              onClick={() => navigate(`/products/${cat.name}`)}
            />
          ))}
        </Box>
      </Container>
    </Box>
  );
};

export default Home;
