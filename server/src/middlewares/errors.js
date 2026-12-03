import { ZodError } from 'zod';

export const fail = (status, code, message) => Object.assign(new Error(message), { status, code });

export const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err instanceof ZodError) {
    return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Please check your input', details: err.flatten() } });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, error: { code: 'VALIDATION_ERROR', message: 'Invalid identifier' } });
  }
  if (err.code === 11000) {
    return res.status(409).json({ success: false, error: { code: 'CONFLICT', message: 'Already exists' } });
  }
  return res.status(err.status || 500).json({ success: false, error: { code: err.code || 'INTERNAL_ERROR', message: err.status ? err.message : 'Something went wrong' } });
}
