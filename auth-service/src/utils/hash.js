const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const config = require('../config/env');

// Precomputed dummy hash used during login when email is not found
// to mitigate timing attacks that reveal whether an account exists.
const DUMMY_PASSWORD_HASH = bcrypt.hashSync('dummy_timing_protection_value', 10);

const hashPassword = async (plainPassword) => {
  return bcrypt.hash(plainPassword, config.BCRYPT_SALT_ROUNDS);
};

const comparePassword = async (plainPassword, passwordHash) => {
  return bcrypt.compare(plainPassword, passwordHash);
};

const compareDummyPassword = async (plainPassword) => {
  return bcrypt.compare(plainPassword, DUMMY_PASSWORD_HASH);
};

/**
 * Hash high-entropy tokens (like JWT refresh tokens) using SHA-256.
 * Note: bcrypt truncates inputs at 72 bytes, which would cause collisions
 * for JWTs that share identical headers/claims prefixes. SHA-256 avoids
 * truncation and supports O(1) indexed lookups in PostgreSQL.
 */
const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

/**
 * Constant-time comparison between two hex SHA-256 token hashes.
 */
const safeCompareHashes = (hashA, hashB) => {
  if (!hashA || !hashB) return false;
  const bufferA = Buffer.from(hashA, 'hex');
  const bufferB = Buffer.from(hashB, 'hex');
  if (bufferA.length !== bufferB.length) return false;
  return crypto.timingSafeEqual(bufferA, bufferB);
};

module.exports = {
  hashPassword,
  comparePassword,
  compareDummyPassword,
  hashToken,
  safeCompareHashes,
};
