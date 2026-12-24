const { z } = require('zod');

const idParamSchema = z.object({
  id: z.string().uuid('Must be a valid UUID.'),
});

const warehouseStatusSchema = z.enum(['ACTIVE', 'INACTIVE', 'MAINTENANCE']);

const warehouseCreateSchema = z.object({
  name: z.string().trim().min(2).max(150),
  code: z.string().trim().min(2).max(50),
  address: z.string().trim().min(5).max(5000),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  country: z.string().trim().min(2).max(100).default('India'),
  postalCode: z.string().trim().min(3).max(20),
  phone: z.string().trim().max(20).optional().nullable(),
  email: z.string().trim().email().max(150).optional().nullable(),
  status: warehouseStatusSchema.optional().default('ACTIVE'),
  isActive: z.boolean().optional().default(true),
});

const warehouseUpdateSchema = warehouseCreateSchema.partial();

const warehouseStatusUpdateSchema = z.object({
  status: warehouseStatusSchema,
});

const warehouseListSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  status: warehouseStatusSchema.optional(),
  isActive: z.enum(['true', 'false']).optional(),
  search: z.string().trim().max(150).optional(),
  city: z.string().trim().max(100).optional(),
});

module.exports = {
  idParamSchema,
  warehouseCreateSchema,
  warehouseUpdateSchema,
  warehouseStatusUpdateSchema,
  warehouseListSchema,
};
