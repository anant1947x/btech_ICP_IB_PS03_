import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { User, RevokedToken } from '../models/index.js';
import { fail, wrap } from './errors.js';

export const tokenHash = token => crypto.createHash('sha256').update(token).digest('hex');

export async function verifyToken(token, secret) {
  let actor;
  try {
    actor = jwt.verify(token, secret);
    if (!actor.exp) throw new Error('Token has no expiry');
  } catch {
    throw fail(401, 'UNAUTHENTICATED', 'Please sign in');
  }
  if (await RevokedToken.exists({ _id: tokenHash(token) })) {
    throw fail(401, 'UNAUTHENTICATED', 'Please sign in');
  }
  if (actor.role !== 'GUEST') {
    const user = await User.findById(actor.id);
    if (!user || user.isBanned) throw fail(403, 'FORBIDDEN', 'Account unavailable');
    actor.role = user.role;
  }
  return actor;
}

export function authenticate(secret) {
  return wrap(async (req, res, next) => {
    req.token = (req.headers.authorization || '').replace(/^Bearer /, '');
    req.actor = await verifyToken(req.token, secret);
    next();
  });
}

export const racer = (req, res, next) => req.actor.role === 'GUEST'
  ? next(fail(403, 'FORBIDDEN', 'Sign in to continue'))
  : next();

export const admin = (req, res, next) => req.actor.role !== 'ADMIN'
  ? next(fail(403, 'FORBIDDEN', 'Admin access required'))
  : next();
