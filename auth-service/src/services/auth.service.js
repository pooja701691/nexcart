const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const {
  hashPassword,
  comparePassword,
  compareDummyPassword,
  hashToken,
  safeCompareHashes,
} = require('../utils/hash');
const { verifyRefreshToken } = require('../utils/jwt');
const { sanitizeUser } = require('../utils/response');
const { issueTokenPair, revokeAllUserTokens } = require('./token.service');

const PUBLIC_USER_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
  role: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

const registerUser = async ({ name, email, phone, password }) => {
  // Check for existing email or phone before creating user
  const orConditions = [{ email }];
  if (phone) {
    orConditions.push({ phone });
  }

  const existingUser = await prisma.user.findFirst({
    where: { OR: orConditions },
    select: { email: true, phone: true },
  });

  if (existingUser) {
    if (existingUser.email === email) {
      throw new ApiError(409, 'An account with this email already exists.');
    }
    if (phone && existingUser.phone === phone) {
      throw new ApiError(409, 'An account with this phone number already exists.');
    }
  }

  const passwordHash = await hashPassword(password);

  // Create user and store initial hashed refresh token atomically.
  // Public registration always assigns CUSTOMER to prevent privilege escalation.
  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        passwordHash,
        role: 'CUSTOMER',
        isActive: true,
      },
      select: PUBLIC_USER_SELECT,
    });

    const tokens = await issueTokenPair(user, tx);
    return { user, tokens };
  });

  return {
    user: sanitizeUser(result.user),
    tokens: result.tokens,
  };
};

const loginUser = async ({ email, password }) => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    // Run dummy bcrypt comparison to equalize response timing
    await compareDummyPassword(password);
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isPasswordValid = await comparePassword(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Account is deactivated. Please contact support.');
  }

  const tokens = await issueTokenPair(user);

  return {
    user: sanitizeUser(user),
    tokens,
  };
};

const refreshUserTokens = async (rawRefreshToken) => {
  let payload;
  try {
    payload = verifyRefreshToken(rawRefreshToken);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Refresh token has expired. Please log in again.');
    }
    throw new ApiError(401, 'Invalid refresh token.');
  }

  if (payload.type !== 'refresh' || !payload.sub) {
    throw new ApiError(401, 'Invalid refresh token payload.');
  }

  const incomingTokenHash = hashToken(rawRefreshToken);

  const storedToken = await prisma.refreshToken.findUnique({
    where: { tokenHash: incomingTokenHash },
    include: { user: true },
  });

  if (!storedToken || !safeCompareHashes(storedToken.tokenHash, incomingTokenHash)) {
    throw new ApiError(401, 'Invalid refresh token.');
  }

  // Defensive ownership check between JWT subject and DB row
  if (storedToken.userId !== payload.sub) {
    throw new ApiError(401, 'Invalid refresh token.');
  }

  // Refresh token reuse detection: if a revoked token is presented again,
  // revoke all active sessions for that user to contain a potential leak.
  if (storedToken.revokedAt !== null) {
    await revokeAllUserTokens(storedToken.userId);
    throw new ApiError(
      401,
      'Refresh token has been revoked. All active sessions were terminated for security.'
    );
  }

  if (storedToken.expiresAt <= new Date()) {
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });
    throw new ApiError(401, 'Refresh token has expired. Please log in again.');
  }

  if (!storedToken.user || !storedToken.user.isActive) {
    await revokeAllUserTokens(storedToken.userId);
    throw new ApiError(403, 'Account is deactivated. Please contact support.');
  }

  // Rotate refresh token atomically; guard against concurrent refresh race conditions
  const tokens = await prisma.$transaction(async (tx) => {
    const revoked = await tx.refreshToken.updateMany({
      where: {
        id: storedToken.id,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    if (revoked.count !== 1) {
      throw new ApiError(401, 'Refresh token has already been used.');
    }

    return issueTokenPair(storedToken.user, tx);
  });

  return {
    user: sanitizeUser(storedToken.user),
    tokens,
  };
};

const logoutUser = async (rawRefreshToken) => {
  let payload;
  try {
    payload = verifyRefreshToken(rawRefreshToken);
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Refresh token has expired.');
    }
    throw new ApiError(401, 'Invalid refresh token.');
  }

  if (payload.type !== 'refresh' || !payload.sub) {
    throw new ApiError(401, 'Invalid refresh token payload.');
  }

  const tokenHash = hashToken(rawRefreshToken);

  const storedToken = await prisma.refreshToken.findUnique({
    where: { tokenHash },
  });

  if (!storedToken || !safeCompareHashes(storedToken.tokenHash, tokenHash)) {
    throw new ApiError(401, 'Invalid refresh token.');
  }

  if (storedToken.userId !== payload.sub) {
    throw new ApiError(401, 'Invalid refresh token.');
  }

  // Idempotent revoke if already revoked
  if (storedToken.revokedAt === null) {
    await prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: { revokedAt: new Date() },
    });
  }
};

const getCurrentUser = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: PUBLIC_USER_SELECT,
  });

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  return sanitizeUser(user);
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      passwordHash: true,
      isActive: true,
    },
  });

  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'Account is deactivated. Please contact support.');
  }

  const isCurrentValid = await comparePassword(currentPassword, user.passwordHash);
  if (!isCurrentValid) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  const newPasswordHash = await hashPassword(newPassword);

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: { passwordHash: newPasswordHash },
    });

    // Invalidate all existing refresh tokens after a password change
    await revokeAllUserTokens(userId, tx);
  });
};

const updateUserAccountStatus = async (targetUserId, actorUserId, isActive) => {
  if (targetUserId === actorUserId && isActive === false) {
    throw new ApiError(400, 'Admins cannot deactivate their own account.');
  }

  const updatedUser = await prisma.$transaction(async (tx) => {
    const existing = await tx.user.findUnique({
      where: { id: targetUserId },
      select: { id: true },
    });

    if (!existing) {
      throw new ApiError(404, 'User not found.');
    }

    const user = await tx.user.update({
      where: { id: targetUserId },
      data: { isActive },
      select: PUBLIC_USER_SELECT,
    });

    if (!isActive) {
      await revokeAllUserTokens(targetUserId, tx);
    }

    return user;
  });

  return sanitizeUser(updatedUser);
};

module.exports = {
  registerUser,
  loginUser,
  refreshUserTokens,
  logoutUser,
  getCurrentUser,
  changePassword,
  updateUserAccountStatus,
};
