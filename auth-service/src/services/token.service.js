const prisma = require('../config/prisma');
const { hashToken } = require('../utils/hash');
const { generateAccessToken, generateRefreshToken } = require('../utils/jwt');

/**
 * Generates an access + refresh token pair and persists only the SHA-256 hash
 * of the refresh token in PostgreSQL.
 */
const issueTokenPair = async (user, tx = prisma) => {
  const accessToken = generateAccessToken(user);
  const { token: refreshToken, expiresAt } = generateRefreshToken(user);
  const tokenHash = hashToken(refreshToken);

  await tx.refreshToken.create({
    data: {
      tokenHash,
      userId: user.id,
      expiresAt,
    },
  });

  return {
    accessToken,
    refreshToken,
    refreshTokenExpiresAt: expiresAt,
  };
};

/**
 * Revokes all active (non-revoked) refresh tokens for a given user.
 * Used during password changes, account deactivation, and token-reuse detection.
 */
const revokeAllUserTokens = async (userId, tx = prisma) => {
  return tx.refreshToken.updateMany({
    where: {
      userId,
      revokedAt: null,
    },
    data: {
      revokedAt: new Date(),
    },
  });
};

module.exports = {
  issueTokenPair,
  revokeAllUserTokens,
};
