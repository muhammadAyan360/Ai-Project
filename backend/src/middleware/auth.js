import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import HttpError from '../utils/httpError.js';

// ── protect ───────────────────────────────────────────────────────────────────
// Verifies the JWT from the Authorization header and attaches the user to
// req.user. Rejects with 401 if the token is missing, invalid, or the user no
// longer exists.

export const protect = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new HttpError('Not authorized, no token provided', 401);
    }

    const token = authHeader.split(' ')[1];

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      throw new HttpError('Not authorized, invalid or expired token', 401);
    }

    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      throw new HttpError('Not authorized, user not found', 401);
    }

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
};

// ── authorize ────────────────────────────────────────────────────────────────
// Restricts a route to one or more roles. Must run after protect so req.user
// exists. Rejects with 403 when the user's role is not permitted.

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user) {
    return next(new HttpError('Not authorized, no user attached', 401));
  }

  if (!roles.includes(req.user.role)) {
    return next(new HttpError('Forbidden, insufficient permissions', 403));
  }

  next();
};
