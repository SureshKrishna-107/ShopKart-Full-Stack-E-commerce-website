import {
  AppBar,
  Toolbar,
  Box,
  InputBase,
  IconButton,
  Typography,
  Badge,
  Button,
  Menu,
  MenuItem,
  Chip,
} from "@mui/material";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import DashboardIcon from "@mui/icons-material/Dashboard";
import { useThemeMode } from "../context/ThemeContext";
import SearchIcon from "@mui/icons-material/Search";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import logo from "../assets/logo.png";

const Header = () => {
  const [search, setSearch] = useState("");
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const navigate = useNavigate();
  const { cartCount } = useCart();
  const { toggleTheme, mode } = useThemeMode();
  const { user, logout } = useAuth();

  const isAdmin = user?.isAdmin === true;

  const handleSearch = () => {
    if (search.trim()) {
      navigate(`/search/${search.trim()}`);
      setSearch("");
    }
  };

  const handleLogout = async () => {
    setAnchorEl(null);
    await logout();
    navigate("/");
  };

  return (
    <AppBar
      position="sticky"
      sx={{
        bgcolor: "secondary.main",
        boxShadow: 2,
      }}
    >
      <Toolbar
        sx={{
          display: "flex",
          justifyContent: "space-between",
          gap: 2,
          px: { xs: 1, md: 3 },
        }}
      >
        {/* Logo */}
        <Box sx={{ flexShrink: 0 }}>
          <Link
            to={isAdmin ? "/admin" : "/"}
            style={{
              display: "flex",
              alignItems: "center",
              textDecoration: "none",
            }}
          >
            <img
              src={logo}
              alt="ShopKart Logo"
              style={{
                height: "30px",
                display: "block",
              }}
            />
          </Link>
        </Box>

        {/* ─── ADMIN HEADER ─── */}
        {isAdmin ? (
          <>
            {/* Admin badge */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexGrow: 1, ml: 2 }}>
              <Chip
                icon={<AdminPanelSettingsIcon />}
                label="Admin Mode"
                size="small"
                sx={{
                  bgcolor: "rgba(255,153,0,0.15)",
                  color: "primary.main",
                  fontWeight: 600,
                  border: "1px solid",
                  borderColor: "primary.main",
                }}
              />
            </Box>

            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: { xs: 0.5, sm: 1.5, md: 2.5 },
                flexShrink: 0,
              }}
            >
              <Button
                startIcon={<DashboardIcon />}
                onClick={() => navigate("/admin")}
                sx={{
                  color: "white",
                  fontSize: "0.85rem",
                  textTransform: "none",
                  "&:hover": { color: "primary.main" },
                }}
              >
                <Box sx={{ display: { xs: "none", sm: "block" } }}>
                  Dashboard
                </Box>
              </Button>

              <Button
                onClick={(e) => setAnchorEl(e.currentTarget)}
                startIcon={<AdminPanelSettingsIcon />}
                sx={{
                  color: "white",
                  fontSize: "0.85rem",
                  textTransform: "none",
                  "&:hover": { color: "primary.main" },
                }}
              >
                <Box sx={{ display: { xs: "none", sm: "block" } }}>
                  {user.name.split(" ")[0]}
                </Box>
              </Button>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
                transformOrigin={{ horizontal: "right", vertical: "top" }}
                anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
              >
                <MenuItem disabled sx={{ opacity: 0.7, fontSize: "0.8rem" }}>
                  Signed in as Admin
                </MenuItem>
                <MenuItem onClick={handleLogout}>Logout</MenuItem>
              </Menu>

              <IconButton onClick={toggleTheme} color="inherit">
                {mode === "dark" ? (
                  <LightModeIcon sx={{ color: "primary.main" }} />
                ) : (
                  <DarkModeIcon sx={{ color: "white" }} />
                )}
              </IconButton>
            </Box>
          </>
        ) : (
          <>
            {/* ─── CUSTOMER HEADER ─── */}
            {/* Search Bar */}
            <Box
              sx={{
                display: "flex",
                borderRadius: 1,
                flexGrow: 1,
                maxWidth: 600,
                overflow: "hidden",
                border: "2px solid",
                borderColor: "primary.main",
              }}
            >
              <InputBase
                placeholder="Search products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSearch();
                }}
                sx={{
                  px: 2,
                  py: 0.5,
                  flex: 1,
                  fontSize: "0.95rem",
                  bgcolor: "background.paper",
                  color: "text.primary",
                }}
              />
              <IconButton
                onClick={handleSearch}
                sx={{
                  bgcolor: "primary.main",
                  borderRadius: 0,
                  px: 2,
                  "&:hover": { bgcolor: "#e68a00" },
                }}
              >
                <SearchIcon sx={{ color: "#131921" }} />
              </IconButton>
            </Box>

            {/* Nav Links */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: { xs: 0.5, sm: 1.5, md: 2.5 },
                flexShrink: 0,
              }}
            >
              {user ? (
                <>
                  <Button
                    onClick={(e) => setAnchorEl(e.currentTarget)}
                    startIcon={<AccountCircleIcon />}
                    sx={{
                      color: "white",
                      fontSize: "0.85rem",
                      textTransform: "none",
                      "&:hover": { color: "primary.main" },
                    }}
                  >
                    <Box sx={{ display: { xs: "none", sm: "block" } }}>
                      {user.name.split(" ")[0]}
                    </Box>
                  </Button>
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={() => setAnchorEl(null)}
                    transformOrigin={{ horizontal: "right", vertical: "top" }}
                    anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
                  >
                    <MenuItem
                      onClick={() => {
                        setAnchorEl(null);
                        navigate("/profile");
                      }}
                    >
                      My Profile
                    </MenuItem>
                    <MenuItem
                      onClick={() => {
                        setAnchorEl(null);
                        navigate("/orders");
                      }}
                    >
                      My Orders
                    </MenuItem>
                    <MenuItem onClick={handleLogout}>Logout</MenuItem>
                  </Menu>
                </>
              ) : (
                <Typography
                  component={Link}
                  to="/login"
                  sx={{
                    color: "white",
                    textDecoration: "none",
                    fontWeight: 500,
                    fontSize: "0.9rem",
                    "&:hover": { color: "primary.main" },
                    display: { xs: "none", sm: "block" },
                  }}
                >
                  Login
                </Typography>
              )}

              <IconButton component={Link} to="/cart" color="inherit">
                <Badge badgeContent={cartCount} color="error">
                  <ShoppingCartIcon sx={{ color: "white" }} />
                </Badge>
              </IconButton>

              <IconButton onClick={toggleTheme} color="inherit">
                {mode === "dark" ? (
                  <LightModeIcon sx={{ color: "primary.main" }} />
                ) : (
                  <DarkModeIcon sx={{ color: "white" }} />
                )}
              </IconButton>
            </Box>
          </>
        )}
      </Toolbar>
    </AppBar>
  );
};

export default Header;
