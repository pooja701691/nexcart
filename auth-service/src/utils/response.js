const sendSuccess = (res, statusCode, message, data = null) => {
  const payload = {
    success: true,
    message,
  };

  if (data !== null) {
    payload.data = data;
  }

  return res.status(statusCode).json(payload);
};

const sendError = (res, statusCode, message, details = null) => {
  const payload = {
    success: false,
    message,
  };

  if (details !== null) {
    payload.errors = details;
  }

  return res.status(statusCode).json(payload);
};

const sanitizeUser = (user) => {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
};

module.exports = {
  sendSuccess,
  sendError,
  sanitizeUser,
};
