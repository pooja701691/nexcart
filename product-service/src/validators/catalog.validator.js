const { z } = require('zod');
const { paginationSchema, idParamSchema } = require('./common.validator');

const optionalString = z.string().trim().max(5000).optional().nullable();
const optionalBoolean = z.preprocess((value) => {
  if (value === 'true') return true;
  if (value === 'false') return false;
  return value;
}, z.boolean().optional().default(true));

const categoryCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120).optional(),
  description: optionalString,
  image: z.string().url().optional().nullable(),
  parentId: z.string().uuid().optional().nullable(),
  isActive: optionalBoolean,
});

const categoryUpdateSchema = categoryCreateSchema.partial();
const brandCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: z.string().trim().min(2).max(120).optional(),
  logo: z.string().url().optional().nullable(),
  description: optionalString,
  isActive: z.boolean().optional().default(true),
});
const brandUpdateSchema = brandCreateSchema.partial();

const categoryListSchema = paginationSchema.extend({
  isActive: z.enum(['true', 'false']).optional(),
  parentId: z.string().uuid().optional(),
});
const brandListSchema = paginationSchema.extend({
  isActive: z.enum(['true', 'false']).optional(),
});

module.exports = {
  idParamSchema,
  categoryCreateSchema,
  categoryUpdateSchema,
  brandCreateSchema,
  brandUpdateSchema,
  categoryListSchema,
  brandListSchema,
};
