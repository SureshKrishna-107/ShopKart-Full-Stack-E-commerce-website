import { Box, Button, TextField, Typography, Paper, CircularProgress } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

type LoginFormData = {
  email: string;
  password: string;
};

const Login = () => {
  const navigate = useNavigate();
  const { login, user } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>();

  // If already logged in, redirect
  if (user) {
    navigate("/");
    return null;
  }

  const onSubmit = async (data: LoginFormData) => {
    setSubmitting(true);
    const success = await login(data.email, data.password);
    setSubmitting(false);
    if (success) {
      navigate("/");
    }
  };

  return (
    <Box
      sx={{
        minHeight: "85vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        bgcolor: "background.default",
        py: 4,
      }}
    >
      <Paper elevation={3} sx={{ padding: 4, width: 380, borderRadius: 3 }}>
        <Typography variant="h5" textAlign="center" mb={3} fontWeight={700}>
          Login
        </Typography>

        <form onSubmit={handleSubmit(onSubmit)}>
          <TextField
            fullWidth
            label="Email"
            margin="normal"
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^\S+@\S+$/i,
                message: "Invalid email format",
              },
            })}
            error={!!errors.email}
            helperText={errors.email?.message}
          />

          <TextField
            fullWidth
            label="Password"
            type="password"
            margin="normal"
            {...register("password", {
              required: "Password is required",
              minLength: {
                value: 6,
                message: "Password must be at least 6 characters",
              },
            })}
            error={!!errors.password}
            helperText={errors.password?.message}
          />

          <Typography textAlign="right" mt={0.8}>
            <Link to="/forgot-password" style={{ color: "#ff9900", fontWeight: 600 }}>
              Forgot password?
            </Link>
          </Typography>

          <Button
            fullWidth
            variant="contained"
            type="submit"
            size="large"
            disabled={submitting}
            sx={{ mt: 3, py: 1.2, fontWeight: 600 }}
          >
            {submitting ? <CircularProgress size={24} color="inherit" /> : "Login"}
          </Button>
        </form>

        <Typography textAlign="center" mt={2.5} color="text.secondary">
          Don&apos;t have an account?{" "}
          <Link to="/register" style={{ color: "#ff9900", fontWeight: 600 }}>
            Register
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Login;
