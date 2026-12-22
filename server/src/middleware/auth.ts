import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { User } from '../models/User.js';
import { ApiError } from './errors.js';

export interface TokenPayload {
  sub: string;
  role: 'student' | 'admin';
}

export const signToken = (id: string, role: 'student' | 'admin') =>
  jwt.sign({ sub: id, role } satisfies TokenPayload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });

export const authenticate: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return next(new ApiError(401, 'Authentication required'));
  try {
    const raw = header.slice(7).trim();
    if (!raw || raw.startsWith('mock_')) return next(new ApiError(401, 'Invalid or expired token'));
    const payload = jwt.verify(raw, env.JWT_SECRET) as TokenPayload;
    const user = await User.findById(payload.sub).lean();
    if (!user) return next(new ApiError(401, 'User no longer exists'));
    req.user = { id: String(user._id), role: user.role, name: user.name, email: user.email };
    next();
  } catch {
    next(new ApiError(401, 'Invalid or expired token'));
  }
};

/** Optional authentication: recognizes logged-in user if token is valid, but never blocks requests if invalid/expired. */
export const optionalAuth: RequestHandler = async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) return next();
  try {
    const raw = header.slice(7).trim();
    if (!raw || raw.startsWith('mock_')) return next();
    const payload = jwt.verify(raw, env.JWT_SECRET) as TokenPayload;
    if (payload?.sub) {
      const user = await User.findById(payload.sub).lean();
      if (user) {
        req.user = { id: String(user._id), role: user.role, name: user.name, email: user.email };
      }
    }
  } catch {
    // If the token is invalid or expired, continue silently as a guest
  }
  next();
};

export const requireRole =
  (role: 'admin' | 'student'): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) return next(new ApiError(401, 'Authentication required'));
    if (req.user.role !== role)
      return next(new ApiError(403, 'You do not have permission to do that'));
    next();
  };
