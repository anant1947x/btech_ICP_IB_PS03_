import { test } from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';
import { User, RevokedToken } from '../src/models/index.js';
import { tokenHash, verifyToken } from '../src/middlewares/auth.js';

test('checks revocation and account status for guest and existing user tokens', async () => {
  const secret = 'test-secret-with-enough-characters';
  const originalExists = RevokedToken.exists;
  const originalFind = User.findById;
  const revoked = new Set();
  try {
    RevokedToken.exists = async ({ _id }) => revoked.has(_id);
    User.findById = async () => ({ role: 'RACER', isBanned: false });

    // Tokens created before logout revocation existed have no jti.
    const oldToken = jwt.sign({ id: 'user-id', role: 'RACER' }, secret, { expiresIn: '1h' });
    const guestToken = jwt.sign({ id: 'guest-id', role: 'GUEST' }, secret, { expiresIn: '1h' });
    assert.equal((await verifyToken(oldToken, secret)).role, 'RACER');
    assert.equal((await verifyToken(guestToken, secret)).role, 'GUEST');

    revoked.add(tokenHash(oldToken));
    revoked.add(tokenHash(guestToken));
    await assert.rejects(verifyToken(oldToken, secret), { status: 401 });
    await assert.rejects(verifyToken(guestToken, secret), { status: 401 });
    await assert.rejects(verifyToken('invalid', secret), { status: 401 });

    revoked.clear();
    User.findById = async () => ({ role: 'RACER', isBanned: true });
    await assert.rejects(verifyToken(oldToken, secret), { status: 403 });
  } finally {
    RevokedToken.exists = originalExists;
    User.findById = originalFind;
  }
});
