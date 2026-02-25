import {
  Box,
  Typography,
  Paper,
  Container,
  Avatar,
  Chip,
  Button,
  CircularProgress,
} from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();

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

  return (
    <Box sx={{ minHeight: "85vh", bgcolor: "background.default", py: 6 }}>
      <Container maxWidth="sm">
        <Paper
          elevation={3}
          sx={{
            p: 5,
            borderRadius: 3,
            textAlign: "center",
          }}
        >
          <Avatar
            sx={{
              width: 80,
              height: 80,
              mx: "auto",
              mb: 2,
              bgcolor: "primary.main",
              fontSize: "2rem",
              fontWeight: 700,
            }}
          >
            {user.name.charAt(0).toUpperCase()}
          </Avatar>

          <Typography variant="h5" fontWeight={700} gutterBottom>
            {user.name}
          </Typography>

          <Typography variant="body1" color="text.secondary" mb={2}>
            {user.email}
          </Typography>

          <Chip
            label={user.isAdmin ? "Admin" : "Customer"}
            color={user.isAdmin ? "warning" : "primary"}
            variant="outlined"
            sx={{ mb: 3, fontWeight: 600 }}
          />

          <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: 2 }}>
            <Button
              variant="contained"
              onClick={() => navigate("/")}
              sx={{ fontWeight: 600 }}
            >
              Continue Shopping
            </Button>
            <Button
              variant="outlined"
              onClick={() => navigate("/orders")}
              sx={{ fontWeight: 600 }}
            >
              My Orders
            </Button>
            {user.isAdmin && (
              <Button
                variant="outlined"
                onClick={() => navigate("/admin")}
                sx={{ fontWeight: 600 }}
              >
                Admin Panel
              </Button>
            )}
            <Button
              variant="outlined"
              color="error"
              onClick={async () => {
                await logout();
                navigate("/");
              }}
              sx={{ fontWeight: 600 }}
            >
              Logout
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default Profile;
