import jwt from 'jsonwebtoken';
import { Response } from 'express';

// Generate JWT and set it as an httpOnly cookie
// `accountType` distinguishes between user and admin tokens
const generateToken = (
  res: Response,
  userId: string,
  accountType: 'user' | 'admin' = 'user'
): string => {
  const token = jwt.sign(
    { id: userId, type: accountType },
    process.env.JWT_SECRET as string,
    { expiresIn: '30d' }
  );

  // Set JWT as httpOnly cookie — cannot be accessed by JavaScript (XSS-safe)
  res.cookie('jwt', token, {
    httpOnly: true,                                    // JS cannot read this cookie
    secure: process.env.NODE_ENV === 'production',     // HTTPS only in production
    sameSite: 'lax',                                   // CSRF protection
    maxAge: 30 * 24 * 60 * 60 * 1000,                 // 30 days in milliseconds
  });

  return token;
};

export default generateToken;