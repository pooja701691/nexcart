const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const makeSlug = require('../utils/slug');

const productInclude = {
  category: { select: { id: true, name: true, slug: true } },
  brand: { select: { id: true, name: true, slug: true, logo: true } },
  variants: { orderBy: { createdAt: 'asc' } },
};

const ensureReferences = async (categoryId, brandId) => {
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw new ApiError(404, 'Category not found.');
  if (!category.isActive) throw new ApiError(400, 'Category is not active.');
  if (brandId) {
    const brand = await prisma.brand.findUnique({ where: { id: brandId } });
    if (!brand) throw new ApiError(404, 'Brand not found.');
    if (!brand.isActive) throw new ApiError(400, 'Brand is not active.');
  }
};

const createProduct = async (body) => {
  await ensureReferences(body.categoryId, body.brandId);
  return prisma.product.create({
    data: { ...body, slug: body.slug ? makeSlug(body.slug) : makeSlug(body.name) },
    include: productInclude,
  });
};

const listProducts = async (query) => {
  const where = { isDeleted: false };
  if (query.categoryId) where.categoryId = query.categoryId;
  if (query.brandId) where.brandId = query.brandId;
  if (query.productType) where.productType = query.productType;
  if (query.isActive !== undefined) where.isActive = query.isActive === 'true';

  const orderBy = { [query.sortBy]: query.sortOrder };
  const [items, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: productInclude,
      skip: (query.page - 1) * query.limit,
      take: query.limit,
      orderBy,
    }),
    prisma.product.count({ where }),
  ]);
  return { items, pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) } };
};

const getProduct = async (id) => {
  const product = await prisma.product.findFirst({ where: { id, isDeleted: false }, include: productInclude });
  if (!product) throw new ApiError(404, 'Product not found.');
  return product;
};

const updateProduct = async (id, body) => {
  const current = await prisma.product.findFirst({ where: { id, isDeleted: false } });
  if (!current) throw new ApiError(404, 'Product not found.');
  await ensureReferences(body.categoryId || current.categoryId, body.brandId === undefined ? current.brandId : body.brandId);
  const data = { ...body };
  if (body.slug) data.slug = makeSlug(body.slug);
  else if (body.name) data.slug = makeSlug(body.name);
  return prisma.product.update({ where: { id }, data, include: productInclude });
};

const softDeleteProduct = async (id) => {
  const product = await prisma.product.findFirst({ where: { id, isDeleted: false } });
  if (!product) throw new ApiError(404, 'Product not found.');
  return prisma.product.update({
    where: { id },
    data: { isDeleted: true, isActive: false },
    include: productInclude,
  });
};

const updateProductStatus = async (id, isActive) => {
  const product = await prisma.product.findFirst({ where: { id, isDeleted: false } });
  if (!product) throw new ApiError(404, 'Product not found.');
  return prisma.product.update({ where: { id }, data: { isActive }, include: productInclude });
};

const searchProducts = async (query) => {
  const where = {
    isDeleted: false,
    isActive: true,
    OR: [
      { name: { contains: query.q, mode: 'insensitive' } },
      { description: { contains: query.q, mode: 'insensitive' } },
      { shortDescription: { contains: query.q, mode: 'insensitive' } },
      { brand: { is: { name: { contains: query.q, mode: 'insensitive' } } } },
      { variants: { some: { sku: { contains: query.q, mode: 'insensitive' } } } },
    ],
  };
  if (query.categoryId) where.categoryId = query.categoryId;
  if (query.brandId) where.brandId = query.brandId;
  if (query.productType) where.productType = query.productType;
  if (query.minPrice !== undefined || query.maxPrice !== undefined) {
    where.variants = {
      some: {
        isActive: true,
        ...(query.minPrice !== undefined && { sellingPrice: { gte: query.minPrice } }),
        ...(query.maxPrice !== undefined && { sellingPrice: { lte: query.maxPrice } }),
      },
    };
  }

  const items = await prisma.product.findMany({
    where,
    include: productInclude,
  });

  if (query.sortBy === 'name') {
    items.sort((a, b) => a.name.localeCompare(b.name) * (query.sortOrder === 'desc' ? -1 : 1));
  } else if (query.sortBy === 'sellingPrice') {
    const price = (product) => product.variants[0] ? Number(product.variants[0].sellingPrice) : Number.POSITIVE_INFINITY;
    items.sort((a, b) => (price(a) - price(b)) * (query.sortOrder === 'desc' ? -1 : 1));
  } else {
    items.sort((a, b) => (a.createdAt - b.createdAt) * (query.sortOrder === 'desc' ? -1 : 1));
  }

  const total = items.length;
  const paged = items.slice((query.page - 1) * query.limit, query.page * query.limit);
  return { items: paged, pagination: { page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) } };
};

const getVariants = (productId) => prisma.productVariant.findMany({
  where: { productId },
  orderBy: { createdAt: 'asc' },
});

const createVariant = async (productId, body) => {
  const product = await prisma.product.findFirst({ where: { id: productId, isDeleted: false } });
  if (!product) throw new ApiError(404, 'Product not found.');
  const data = {
    ...body,
    unitValue: String(body.unitValue),
    mrp: String(body.mrp),
    sellingPrice: String(body.sellingPrice),
    discountPercentage: String(body.discountPercentage),
  };
  return prisma.productVariant.create({ data: { ...data, productId } });
};

const updateVariant = (variantId, body) => {
  const data = { ...body };
  for (const key of ['unitValue', 'mrp', 'sellingPrice', 'discountPercentage']) {
    if (data[key] !== undefined) data[key] = String(data[key]);
  }
  return prisma.productVariant.update({ where: { id: variantId }, data });
};

const deactivateVariant = async (variantId) => {
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
  if (!variant) throw new ApiError(404, 'Product variant not found.');
  return prisma.productVariant.update({ where: { id: variantId }, data: { isActive: false } });
};

module.exports = {
  createProduct,
  listProducts,
  getProduct,
  updateProduct,
  softDeleteProduct,
  updateProductStatus,
  searchProducts,
  getVariants,
  createVariant,
  updateVariant,
  deactivateVariant,
};
