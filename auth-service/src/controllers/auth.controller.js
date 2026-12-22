const authService = require('../services/auth.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');

const register = asyncHandler(async (req, res) => {
  const data = await authService.registerUser(req.body);
  return sendSuccess(res, 201, 'User registered successfully.', data);
});

const login = asyncHandler(async (req, res) => {
  const data = await authService.loginUser(req.body);
  return sendSuccess(res, 200, 'Login successful.', data);
});

const refresh = asyncHandler(async (req, res) => {
  const data = await authService.refreshUserTokens(req.body.refreshToken);
  return sendSuccess(res, 200, 'Tokens refreshed successfully.', data);
});

const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser(req.body.refreshToken);
  return sendSuccess(res, 200, 'Logged out successfully.');
});

const getMe = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  return sendSuccess(res, 200, 'User profile fetched successfully.', { user });
});

const changePassword = asyncHandler(async (req, res) => {
  await authService.changePassword(req.user.id, req.body);
  return sendSuccess(
    res,
    200,
    'Password changed successfully. Please log in again on all devices.'
  );
});

const updateAccountStatus = asyncHandler(async (req, res) => {
  const user = await authService.updateUserAccountStatus(
    req.params.id,
    req.user.id,
    req.body.isActive
  );
  const statusLabel = user.isActive ? 'activated' : 'deactivated';
  return sendSuccess(res, 200, `User account ${statusLabel} successfully.`, { user });
});

module.exports = {
  register,
  login,
  refresh,
  logout,
  getMe,
  changePassword,
  updateAccountStatus,
};
