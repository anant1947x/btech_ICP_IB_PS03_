import jwt from 'jsonwebtoken';
import { User } from '../models/index.js';
import { fail, wrap } from './errors.js';

export function authenticate(secret) {
  return wrap(async (req, res, next) => {
    try {
      req.actor = jwt.verify((req.headers.authorization || '').replace(/^Bearer /, ''), secret);
    } catch {
      throw fail(401, 'UNAUTHENTICATED', 'Please sign in');
    }

    if (req.actor.role !== 'GUEST') {
      const user = await User.findById(req.actor.id);
      if (!user || user.isBanned) throw fail(403, 'FORBIDDEN', 'Account unavailable');
      req.actor.role = user.role;
    }
    next();
  });
}

export const racer = (req, res, next) => req.actor.role === 'GUEST'
  ? next(fail(403, 'FORBIDDEN', 'Sign in to continue'))
  : next();

export const admin = (req, res, next) => req.actor.role !== 'ADMIN'
  ? next(fail(403, 'FORBIDDEN', 'Admin access required'))
  : next();
