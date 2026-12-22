const { z } = require('zod');
const { paginationSchema, idParamSchema, productIdParamSchema, variantIdParamSchema } = require('./common.validator');

const productCreateSchema = z.object({
  name: z.string().trim().min(2).max(150),
  slug: z.string().trim().min(2).max(180).optional(),
  description: z.string().trim().max(5000).optional().nullable(),
  shortDescription: z.string().trim().max(500).optional().nullable(),
  categoryId: z.string().uuid(),
  brandId: z.string().uuid().optional().nullable(),
  productType: z.string().trim().min(1).max(50),
  isActive: z.preprocess((value) => value === 'true' ? true : value === 'false' ? false : value, z.boolean().optional().default(true)),
});

const productUpdateSchema = productCreateSchema.partial();
const statusSchema = z.object({ isActive: z.boolean() });

const productListSchema = paginationSchema.extend({
  categoryId: z.string().uuid().optional(),
  brandId: z.string().uuid().optional(),
  productType: z.string().trim().optional(),
  isActive: z.enum(['true', 'false']).optional(),
  sortBy: z.enum(['name', 'createdAt', 'updatedAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

const searchSchema = z.object({
  q: z.string().trim().min(1).max(100),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  categoryId: z.string().uuid().optional(),
  brandId: z.string().uuid().optional(),
  productType: z.string().trim().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  sortBy: z.enum(['name', 'sellingPrice', 'createdAt']).default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

const money = z.coerce.number().positive();
const decimalValue = z.coerce.number().positive();

const variantCreateSchema = z.object({
  sku: z.string().trim().min(1).max(100),
  barcode: z.string().trim().min(1).max(100).optional().nullable(),
  variantName: z.string().trim().min(1).max(100),
  unit: z.string().trim().min(1).max(20),
  unitValue: decimalValue,
  mrp: money,
  sellingPrice: money,
  discountPercentage: z.coerce.number().min(0).max(100).optional().default(0),
  image: z.string().url().optional().nullable(),
  isActive: z.preprocess((value) => value === 'true' ? true : value === 'false' ? false : value, z.boolean().optional().default(true)),
});
const variantUpdateSchema = variantCreateSchema.partial();

module.exports = {
  idParamSchema,
  productIdParamSchema,
  variantIdParamSchema,
  productCreateSchema,
  productUpdateSchema,
  statusSchema,
  productListSchema,
  searchSchema,
  variantCreateSchema,
  variantUpdateSchema,
};
