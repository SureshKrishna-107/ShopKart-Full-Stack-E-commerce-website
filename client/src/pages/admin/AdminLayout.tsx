import { Box, Button, CircularProgress, Paper, Typography } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import Inventory2Icon from "@mui/icons-material/Inventory2";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import GroupIcon from "@mui/icons-material/Group";
import { Link, Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const navItems = [
  { label: "Dashboard", to: "/admin", icon: <DashboardIcon fontSize="small" /> },
  { label: "Products", to: "/admin/products", icon: <Inventory2Icon fontSize="small" /> },
  { label: "Orders", to: "/admin/orders", icon: <ReceiptLongIcon fontSize="small" /> },
  { label: "Users", to: "/admin/users", icon: <GroupIcon fontSize="small" /> },
];

const AdminLayout = () => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <Box sx={{ textAlign: "center", mt: 10 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user.isAdmin) {
    return <Navigate to="/" replace />;
  }

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", p: { xs: 2, md: 3 } }}>
      <Box
        sx={{
          maxWidth: "1500px",
          mx: "auto",
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "260px 1fr" },
          gap: 2,
        }}
      >
        <Paper sx={{ p: 2.5, borderRadius: 3, height: "fit-content" }}>
          <Typography variant="h6" fontWeight={700} mb={2}>
            Admin Panel
          </Typography>
          <Box sx={{ display: "flex", flexDirection: { xs: "row", md: "column" }, gap: 1, flexWrap: "wrap" }}>
            {navItems.map((item) => {
              const active =
                item.to === "/admin"
                  ? location.pathname === "/admin"
                  : location.pathname.startsWith(item.to);

              return (
                <Button
                  key={item.to}
                  component={Link}
                  to={item.to}
                  variant={active ? "contained" : "outlined"}
                  color={active ? "primary" : "inherit"}
                  startIcon={item.icon}
                  sx={{
                    justifyContent: "flex-start",
                    fontWeight: 600,
                    minWidth: { xs: "auto", md: "100%" },
                  }}
                >
                  {item.label}
                </Button>
              );
            })}
          </Box>
        </Paper>

        <Box>
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default AdminLayout;
