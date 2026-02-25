import { Box, Button, TextField, Typography, Paper, CircularProgress } from "@mui/material";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useAuth } from "../context/AuthContext";
import { useState } from "react";

type RegisterFormData = {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
};

const Register = () => {
  const navigate = useNavigate();
  const { register: authRegister, user } = useAuth();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm<RegisterFormData>();

  // If already logged in, redirect
  if (user) {
    navigate("/");
    return null;
  }

  const onSubmit = async (data: RegisterFormData) => {
    setSubmitting(true);
    const success = await authRegister(data.name, data.email, data.password);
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
          Register
        </Typography>

        <form onSubmit={handleSubmit(onSubmit)}>
          <TextField
            fullWidth
            label="Name"
            margin="normal"
            {...register("name", {
              required: "Name is required",
            })}
            error={!!errors.name}
            helperText={errors.name?.message}
          />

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
                message: "Minimum 6 characters",
              },
            })}
            error={!!errors.password}
            helperText={errors.password?.message}
          />

          <TextField
            fullWidth
            label="Confirm Password"
            type="password"
            margin="normal"
            {...register("confirmPassword", {
              required: "Confirm your password",
              validate: (value) =>
                value === getValues("password") || "Passwords do not match",
            })}
            error={!!errors.confirmPassword}
            helperText={errors.confirmPassword?.message}
          />

          <Button
            fullWidth
            variant="contained"
            type="submit"
            size="large"
            disabled={submitting}
            sx={{ mt: 3, py: 1.2, fontWeight: 600 }}
          >
            {submitting ? <CircularProgress size={24} color="inherit" /> : "Register"}
          </Button>
        </form>

        <Typography textAlign="center" mt={2.5} color="text.secondary">
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#ff9900", fontWeight: 600 }}>
            Login
          </Link>
        </Typography>
      </Paper>
    </Box>
  );
};

export default Register;
