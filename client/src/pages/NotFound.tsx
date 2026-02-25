import { Box, Typography, Button } from "@mui/material";
import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <Box
      sx={{
        minHeight: "80vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        gap: 2,
        bgcolor: "background.default",
      }}
    >
      <Typography variant="h1" fontWeight={800} color="primary" sx={{ fontSize: "6rem" }}>
        404
      </Typography>
      <Typography variant="h5" fontWeight={600} color="text.primary">
        Page Not Found
      </Typography>
      <Typography variant="body1" color="text.secondary" mb={2}>
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </Typography>
      <Button
        variant="contained"
        component={Link}
        to="/"
        size="large"
        sx={{ fontWeight: 600, px: 4 }}
      >
        Go Home
      </Button>
    </Box>
  );
};

export default NotFound;
