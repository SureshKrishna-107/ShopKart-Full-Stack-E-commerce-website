import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  Alert,
  InputAdornment,
  IconButton,
} from "@mui/material";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import EmailIcon from "@mui/icons-material/Email";
import LockResetIcon from "@mui/icons-material/LockReset";
import VisibilityIcon from "@mui/icons-material/Visibility";
import VisibilityOffIcon from "@mui/icons-material/VisibilityOff";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { forgotPassword, verifyOtp, resetPassword } from "../services/api";
import toast from "react-hot-toast";
import { isAxiosError } from "axios";

const steps = ["Enter Email", "Verify OTP", "New Password"];

const ForgotPassword = () => {
  const navigate = useNavigate();

  // Step management
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);

  // Step 1 — Email
  const [email, setEmail] = useState("");
  const [accountNotFound, setAccountNotFound] = useState(false);

  // Step 2 — OTP
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [otpTimer, setOtpTimer] = useState(0);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [resetToken, setResetToken] = useState("");

  // Step 3 — New password
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Countdown timer for resend OTP
  useEffect(() => {
    if (otpTimer <= 0) return;
    const interval = setInterval(() => {
      setOtpTimer((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [otpTimer]);

  // ─── Step 1: Send OTP ───
  const handleSendOtp = async () => {
    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }

    setLoading(true);
    setAccountNotFound(false);
    try {
      await forgotPassword({ email: email.trim().toLowerCase() });
      toast.success("OTP sent to your email!");
      setActiveStep(1);
      setOtpTimer(60); // 60 second cooldown
      // Focus first OTP input
      setTimeout(() => otpRefs.current[0]?.focus(), 100);
    } catch (err: unknown) {
      const status = isAxiosError(err) ? err.response?.status : undefined;
      const message = isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message
        : undefined;

      if (status === 404) {
        setAccountNotFound(true);
      } else {
        toast.error(message || "Failed to send OTP");
      }
    } finally {
      setLoading(false);
    }
  };

  // ─── Step 2: Verify OTP ───
  const handleOtpChange = (index: number, value: string) => {
    // Only allow digits
    if (value && !/^\d$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").trim();
    if (/^\d{6}$/.test(pastedData)) {
      const digits = pastedData.split("");
      setOtp(digits);
      otpRefs.current[5]?.focus();
    }
  };

  const handleVerifyOtp = async () => {
    const otpString = otp.join("");
    if (otpString.length !== 6) {
      toast.error("Please enter the complete 6-digit OTP");
      return;
    }

    setLoading(true);
    try {
      const res = await verifyOtp({
        email: email.trim().toLowerCase(),
        otp: otpString,
      });
      setResetToken(res.data.resetToken);
      toast.success("OTP verified!");
      setActiveStep(2);
    } catch (err: unknown) {
      const message = isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message
        : undefined;
      toast.error(message || "Invalid or expired OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (otpTimer > 0) return;
    setOtp(["", "", "", "", "", ""]);
    await handleSendOtp();
  };

  // ─── Step 3: Reset Password ───
  const handleResetPassword = async () => {
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      await resetPassword({ resetToken, password });
      toast.success("Password reset successful! Please login.");
      navigate("/login");
    } catch (err: unknown) {
      const message = isAxiosError<{ message?: string }>(err)
        ? err.response?.data?.message
        : undefined;
      toast.error(message || "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "background.default",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        py: 4,
      }}
    >
      <Container maxWidth="sm">
        <Paper
          elevation={3}
          sx={{
            p: { xs: 3, sm: 5 },
            borderRadius: 4,
            position: "relative",
            overflow: "hidden",
          }}
        >
          {/* Accent bar */}
          <Box
            sx={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 4,
              background: "linear-gradient(90deg, #ff9900, #ff6600, #ff9900)",
            }}
          />

          {/* Header */}
          <Box sx={{ textAlign: "center", mb: 4 }}>
            <LockResetIcon
              sx={{ fontSize: 48, color: "primary.main", mb: 1 }}
            />
            <Typography variant="h5" fontWeight={700} color="text.primary">
              Reset Password
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {activeStep === 0 && "Enter your email to receive a verification code"}
              {activeStep === 1 && "Enter the 6-digit OTP sent to your email"}
              {activeStep === 2 && "Create your new password"}
            </Typography>
          </Box>

          {/* Stepper */}
          <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
            {steps.map((label) => (
              <Step key={label}>
                <StepLabel>{label}</StepLabel>
              </Step>
            ))}
          </Stepper>

          {/* ─── Step 1: Email Input ─── */}
          {activeStep === 0 && (
            <Box>
              <TextField
                fullWidth
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSendOtp()}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailIcon color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 3 }}
                autoFocus
              />

              {/* Account not found alert */}
              {accountNotFound && (
                <Alert
                  severity="warning"
                  sx={{ mb: 2, borderRadius: 2 }}
                  action={
                    <Button
                      color="inherit"
                      size="small"
                      startIcon={<PersonAddIcon />}
                      onClick={() => navigate("/register")}
                      sx={{ fontWeight: 600 }}
                    >
                      Register
                    </Button>
                  }
                >
                  No account found with this email.
                </Alert>
              )}

              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleSendOtp}
                disabled={loading}
                sx={{
                  py: 1.5,
                  fontSize: "1rem",
                  fontWeight: 600,
                  borderRadius: 2,
                  mb: 2,
                }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  "Send OTP"
                )}
              </Button>
              <Button
                fullWidth
                variant="text"
                onClick={() => navigate("/login")}
                sx={{ textTransform: "none" }}
              >
                Back to Login
              </Button>
            </Box>
          )}

          {/* ─── Step 2: OTP Input ─── */}
          {activeStep === 1 && (
            <Box>
              <Alert severity="info" sx={{ mb: 3, borderRadius: 2 }}>
                OTP sent to <strong>{email}</strong>
              </Alert>

              {/* OTP Input Boxes */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "center",
                  gap: { xs: 1, sm: 1.5 },
                  mb: 3,
                }}
                onPaste={handleOtpPaste}
              >
                {otp.map((digit, index) => (
                  <TextField
                    key={index}
                    inputRef={(el) => { otpRefs.current[index] = el; }}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(index, e)}
                    inputProps={{
                      maxLength: 1,
                      style: {
                        textAlign: "center",
                        fontSize: "1.5rem",
                        fontWeight: 700,
                        fontFamily: "'Courier New', monospace",
                        padding: "12px 0",
                      },
                    }}
                    sx={{
                      width: { xs: 44, sm: 56 },
                      "& .MuiOutlinedInput-root": {
                        borderRadius: 2,
                        "&.Mui-focused fieldset": {
                          borderColor: "primary.main",
                          borderWidth: 2,
                        },
                      },
                    }}
                    autoFocus={index === 0}
                  />
                ))}
              </Box>

              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleVerifyOtp}
                disabled={loading || otp.join("").length !== 6}
                sx={{
                  py: 1.5,
                  fontSize: "1rem",
                  fontWeight: 600,
                  borderRadius: 2,
                  mb: 2,
                }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  "Verify OTP"
                )}
              </Button>

              {/* Resend & Timer */}
              <Box sx={{ textAlign: "center" }}>
                <Typography variant="body2" color="text.secondary">
                  Didn't receive the code?{" "}
                  {otpTimer > 0 ? (
                    <Typography
                      component="span"
                      variant="body2"
                      color="text.secondary"
                      fontWeight={600}
                    >
                      Resend in {otpTimer}s
                    </Typography>
                  ) : (
                    <Typography
                      component="span"
                      variant="body2"
                      color="primary"
                      fontWeight={600}
                      sx={{ cursor: "pointer", "&:hover": { textDecoration: "underline" } }}
                      onClick={handleResendOtp}
                    >
                      Resend OTP
                    </Typography>
                  )}
                </Typography>
              </Box>
            </Box>
          )}

          {/* ─── Step 3: New Password ─── */}
          {activeStep === 2 && (
            <Box>
              <Box sx={{ textAlign: "center", mb: 3 }}>
                <CheckCircleOutlineIcon
                  sx={{ fontSize: 40, color: "success.main", mb: 0.5 }}
                />
                <Typography variant="body2" color="success.main" fontWeight={600}>
                  Email verified successfully!
                </Typography>
              </Box>

              <TextField
                fullWidth
                label="New Password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                InputProps={{
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                      >
                        {showPassword ? <VisibilityOffIcon /> : <VisibilityIcon />}
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{ mb: 2 }}
                autoFocus
              />

              <TextField
                fullWidth
                label="Confirm Password"
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleResetPassword()}
                sx={{ mb: 3 }}
              />

              <Button
                fullWidth
                variant="contained"
                size="large"
                onClick={handleResetPassword}
                disabled={loading}
                sx={{
                  py: 1.5,
                  fontSize: "1rem",
                  fontWeight: 600,
                  borderRadius: 2,
                }}
              >
                {loading ? (
                  <CircularProgress size={24} color="inherit" />
                ) : (
                  "Reset Password"
                )}
              </Button>
            </Box>
          )}
        </Paper>
      </Container>
    </Box>
  );
};

export default ForgotPassword;
