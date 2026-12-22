const { z } = require('zod');

const uuidSchema = z.string().uuid('Must be a valid UUID.');
const idParamSchema = z.object({ id: uuidSchema });
const productIdParamSchema = z.object({ productId: uuidSchema });
const variantIdParamSchema = z.object({ variantId: uuidSchema });
const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
});

module.exports = {
  uuidSchema,
  idParamSchema,
  productIdParamSchema,
  variantIdParamSchema,
  paginationSchema,
};
