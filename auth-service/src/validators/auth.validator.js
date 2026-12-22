const { z } = require('zod');

const passwordSchema = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters long')
  .max(72, 'Password must not exceed 72 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[a-z]/, 'Password must contain at least one lowercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain at least one special character');

const emailSchema = z
  .string({ required_error: 'Email is required' })
  .trim()
  .toLowerCase()
  .email('Please provide a valid email address')
  .max(255, 'Email must not exceed 255 characters');

const optionalPhoneSchema = z.preprocess(
  (value) => {
    if (typeof value === 'string' && value.trim() === '') {
      return undefined;
    }
    return value;
  },
  z
    .string()
    .trim()
    .regex(
      /^\+?[1-9]\d{9,14}$/,
      'Phone number must be 10 to 15 digits (optional leading + country code)'
    )
    .optional()
);

const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required' })
    .trim()
    .min(2, 'Name must be at least 2 characters long')
    .max(100, 'Name must not exceed 100 characters'),
  email: emailSchema,
  phone: optionalPhoneSchema,
  password: passwordSchema,
});

const loginSchema = z.object({
  email: emailSchema,
  password: z
    .string({ required_error: 'Password is required' })
    .min(1, 'Password is required')
    .max(72, 'Password must not exceed 72 characters'),
});

const refreshTokenSchema = z.object({
  refreshToken: z
    .string({ required_error: 'refreshToken is required' })
    .trim()
    .min(1, 'refreshToken cannot be empty'),
});

const logoutSchema = z.object({
  refreshToken: z
    .string({ required_error: 'refreshToken is required' })
    .trim()
    .min(1, 'refreshToken cannot be empty'),
});

const changePasswordSchema = z
  .object({
    currentPassword: z
      .string({ required_error: 'Current password is required' })
      .min(1, 'Current password is required')
      .max(72, 'Current password must not exceed 72 characters'),
    newPassword: passwordSchema,
  })
  .refine((data) => data.currentPassword !== data.newPassword, {
    message: 'New password must be different from the current password',
    path: ['newPassword'],
  });

const userIdParamSchema = z.object({
  id: z.string().uuid('Invalid user ID format'),
});

const updateUserStatusSchema = z.object({
  isActive: z.boolean({ required_error: 'isActive must be a boolean' }),
});

module.exports = {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  logoutSchema,
  changePasswordSchema,
  userIdParamSchema,
  updateUserStatusSchema,
};
