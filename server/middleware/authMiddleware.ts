import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import Admin from '../models/Admin';

interface DecodedToken {
  id: string;
  type: 'user' | 'admin';
}

// Protect routes — reads JWT from httpOnly cookie
// Resolves the account from the correct collection based on token type
export const protect = async (req: any, res: Response, next: NextFunction) => {
  const token = req.cookies.jwt;

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
    return;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET as string) as DecodedToken;
    const accountType = decoded.type || 'user';

    if (accountType === 'admin') {
      const admin = await Admin.findById(decoded.id).select('-password');
      if (!admin) {
        res.status(401).json({ message: 'Not authorized, admin not found' });
        return;
      }
      req.user = admin;
      req.user.isAdmin = true;
    } else {
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        res.status(401).json({ message: 'Not authorized, user not found' });
        return;
      }
      req.user = user;
      req.user.isAdmin = false;
    }

    return next();
  } catch (error) {
    res.status(401).json({ message: 'Not authorized, token expired or invalid' });
    return;
  }
};

// Admin-only guard — blocks requests from regular users
export const adminOnly = (req: any, res: Response, next: NextFunction): void => {
  if (req.user && req.user.isAdmin === true) {
    next();
    return;
  }

  res.status(403).json({ message: 'Admin access required' });
};
