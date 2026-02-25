import { Request, Response } from 'express';
import User from '../models/User';
import Admin from '../models/Admin';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import generateToken from '../utils/generateToken';
import { sendOtpEmail } from '../utils/sendEmail';

// @desc    Auth user & get token (Login) — checks both admins and users collections
// @route   POST /api/users/login
// @access  Public
export const authUser = async (req: Request, res: Response): Promise<void> => {
  const { email, password } = req.body;

  try {
    // 1. Check admins collection first
    const admin = await Admin.findOne({ email });
    if (admin && (await bcrypt.compare(password, admin.password))) {
      generateToken(res, (admin._id as unknown) as string, 'admin');
      res.json({
        _id: admin._id,
        name: admin.name,
        email: admin.email,
        isAdmin: true,
        role: admin.role,
      });
      return;
    }

    // 2. Check users collection
    const user = await User.findOne({ email });
    if (user && (await bcrypt.compare(password, user.password))) {
      generateToken(res, (user._id as unknown) as string, 'user');
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: false,
      });
      return;
    }

    // 3. Neither found
    res.status(401).json({ message: 'Invalid email or password' });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login' });
  }
};

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
export const registerUser = async (req: Request, res: Response): Promise<void> => {
  const { name, email, password } = req.body;

  try {
    // Check both collections for duplicate email
    const userExists = await User.findOne({ email });
    const adminExists = await Admin.findOne({ email });

    if (userExists || adminExists) {
      res.status(400).json({ message: 'An account with this email already exists' });
      return;
    }

    const user = await User.create({ name, email, password });

    if (user) {
      generateToken(res, (user._id as unknown) as string, 'user');

      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        isAdmin: false,
      });
    } else {
      res.status(400).json({ message: 'Invalid user data received' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration' });
  }
};

// @desc    Logout user (clear cookie)
// @route   POST /api/users/logout
// @access  Public
export const logoutUser = async (req: Request, res: Response): Promise<void> => {
  // Clear the JWT cookie by setting it to empty with immediate expiry
  res.cookie('jwt', '', {
    httpOnly: true,
    expires: new Date(0),
  });
  res.status(200).json({ message: 'Logged out successfully' });
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
export const getUserProfile = async (req: any, res: Response): Promise<void> => {
  try {
    // req.user is already populated by the protect middleware (from User or Admin collection)
    if (req.user) {
      res.json({
        _id: req.user._id,
        name: req.user.name,
        email: req.user.email,
        isAdmin: req.user.isAdmin || false,
      });
    } else {
      res.status(404).json({ message: 'User not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── OTP-Based Password Reset Flow ───

// @desc    Send OTP to user's email for password reset
// @route   POST /api/users/forgot-password
// @access  Public
export const forgotPassword = async (req: Request, res: Response): Promise<void> => {
  const email = String(req.body?.email || '')
    .trim()
    .toLowerCase();

  if (!email) {
    res.status(400).json({ message: 'Email is required' });
    return;
  }

  try {
    const user = await User.findOne({ email });

    // If no account exists, tell the user clearly
    if (!user) {
      res.status(404).json({
        message: 'No account found with this email address.',
      });
      return;
    }

    // Rate-limit: Prevent spamming OTPs (must wait at least 60 seconds)
    if (user.resetOtpExpires && user.resetOtpExpires > new Date(Date.now() - 9 * 60 * 1000)) {
      const timeSinceLastOtp = Date.now() - (user.resetOtpExpires.getTime() - 10 * 60 * 1000);
      if (timeSinceLastOtp < 60 * 1000) {
        res.status(429).json({ message: 'Please wait before requesting another OTP.' });
        return;
      }
    }

    // Generate 6-digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

    // Store hashed OTP with 10-minute expiry
    user.resetOtp = hashedOtp;
    user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    // Clear any previous reset tokens
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save({ validateBeforeSave: false });

    // Send OTP via email
    const emailResult = await sendOtpEmail({
      to: user.email,
      otp,
      name: user.name,
    });

    if (!emailResult.sent) {
      console.warn(`OTP email not sent for ${user.email}. Reason: ${emailResult.reason || 'unknown'}`);
      // In development, log the OTP for testing
      if (process.env.NODE_ENV !== 'production') {
        console.log(`[DEV] OTP for ${user.email}: ${otp}`);
      }
    }

    res.status(200).json({
      message: 'If an account exists for this email, an OTP has been sent.',
      // In development, expose OTP if email failed (for testing)
      ...(process.env.NODE_ENV !== 'production' && !emailResult.sent ? { otp } : {}),
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Server error while sending OTP' });
  }
};

// @desc    Verify OTP and issue reset token
// @route   POST /api/users/verify-otp
// @access  Public
export const verifyOtp = async (req: Request, res: Response): Promise<void> => {
  const email = String(req.body?.email || '')
    .trim()
    .toLowerCase();
  const otp = String(req.body?.otp || '').trim();

  if (!email || !otp) {
    res.status(400).json({ message: 'Email and OTP are required' });
    return;
  }

  if (otp.length !== 6 || !/^\d{6}$/.test(otp)) {
    res.status(400).json({ message: 'OTP must be a 6-digit number' });
    return;
  }

  try {
    const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex');

    const user = await User.findOne({
      email,
      resetOtp: hashedOtp,
      resetOtpExpires: { $gt: new Date() },
    });

    if (!user) {
      res.status(400).json({ message: 'Invalid or expired OTP' });
      return;
    }

    // OTP is valid — generate a temporary reset token for the password change step
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    user.resetPasswordToken = hashedToken;
    user.resetPasswordExpires = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
    // Clear the OTP so it can't be reused
    user.resetOtp = undefined;
    user.resetOtpExpires = undefined;
    await user.save({ validateBeforeSave: false });

    res.status(200).json({
      message: 'OTP verified successfully',
      resetToken, // Send the unhashed token to client
    });
  } catch (error) {
    console.error('Verify OTP error:', error);
    res.status(500).json({ message: 'Server error while verifying OTP' });
  }
};

// @desc    Reset password using token (issued after OTP verification)
// @route   POST /api/users/reset-password
// @access  Public
export const resetPassword = async (req: Request, res: Response): Promise<void> => {
  const token = String(req.body?.resetToken || req.params?.token || '').trim();
  const password = String(req.body?.password || '');

  if (!token) {
    res.status(400).json({ message: 'Reset token is required' });
    return;
  }

  if (password.length < 6) {
    res.status(400).json({ message: 'Password must be at least 6 characters' });
    return;
  }

  try {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

    const user = await User.findOne({
      resetPasswordToken: hashedToken,
      resetPasswordExpires: { $gt: new Date() },
    });

    if (!user) {
      res.status(400).json({ message: 'Reset token is invalid or expired' });
      return;
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    user.resetOtp = undefined;
    user.resetOtpExpires = undefined;
    await user.save();

    res.status(200).json({ message: 'Password reset successful. Please login.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Server error while resetting password' });
  }
};
