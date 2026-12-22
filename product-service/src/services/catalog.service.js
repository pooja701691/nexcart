const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const makeSlug = require('../utils/slug');

const categoryInclude = {
  parent: { select: { id: true, name: true, slug: true } },
  _count: { select: { children: true, products: true } },
};

const createCategory = async (body) => {
  const data = { ...body, slug: body.slug ? makeSlug(body.slug) : makeSlug(body.name) };
  if (data.parentId) {
    const parent = await prisma.category.findUnique({ where: { id: data.parentId } });
    if (!parent) throw new ApiError(404, 'Parent category not found.');
  }
  return prisma.category.create({ data, include: categoryInclude });
};

const listCategories = async ({ page, limit, isActive, parentId }) => {
  const where = {};
  if (isActive !== undefined) where.isActive = isActive === 'true';
  if (parentId) where.parentId = parentId;
  const [items, total] = await prisma.$transaction([
    prisma.category.findMany({ where, include: categoryInclude, skip: (page - 1) * limit, take: limit, orderBy: { name: 'asc' } }),
    prisma.category.count({ where }),
  ]);
  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

const getCategory = (id) => prisma.category.findUnique({ where: { id }, include: categoryInclude });
const updateCategory = async (id, body) => {
  if (body.slug) body.slug = makeSlug(body.slug);
  if (!body.slug && body.name) body.slug = makeSlug(body.name);
  if (body.parentId === id) throw new ApiError(400, 'A category cannot be its own parent.');
  if (body.parentId) {
    const parent = await prisma.category.findUnique({ where: { id: body.parentId } });
    if (!parent) throw new ApiError(404, 'Parent category not found.');
  }
  return prisma.category.update({ where: { id }, data: body, include: categoryInclude });
};

const deleteCategory = async (id) => {
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { children: true, products: true } } },
  });
  if (!category) throw new ApiError(404, 'Category not found.');
  if (category._count.children > 0 || category._count.products > 0) {
    throw new ApiError(409, 'Category cannot be deleted because it has subcategories or products.');
  }
  return prisma.category.delete({ where: { id } });
};

const createBrand = (body) => prisma.brand.create({
  data: { ...body, slug: body.slug ? makeSlug(body.slug) : makeSlug(body.name) },
});

const listBrands = async ({ page, limit, isActive }) => {
  const where = isActive === undefined ? {} : { isActive: isActive === 'true' };
  const [items, total] = await prisma.$transaction([
    prisma.brand.findMany({ where, skip: (page - 1) * limit, take: limit, orderBy: { name: 'asc' } }),
    prisma.brand.count({ where }),
  ]);
  return { items, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
};

const getBrand = (id) => prisma.brand.findUnique({ where: { id } });
const updateBrand = (id, body) => prisma.brand.update({
  where: { id },
  data: body.slug ? { ...body, slug: makeSlug(body.slug) } : body.name ? { ...body, slug: makeSlug(body.name) } : body,
});

const deleteBrand = async (id) => {
  const brand = await prisma.brand.findUnique({
    where: { id },
    include: { _count: { select: { products: true } } },
  });
  if (!brand) throw new ApiError(404, 'Brand not found.');
  if (brand._count.products > 0) throw new ApiError(409, 'Brand cannot be deleted because products reference it.');
  return prisma.brand.delete({ where: { id } });
};

module.exports = {
  createCategory, listCategories, getCategory, updateCategory, deleteCategory,
  createBrand, listBrands, getBrand, updateBrand, deleteBrand,
};
