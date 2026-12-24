const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');

const normalizeCode = (code) => code.trim().toUpperCase();

const createWarehouse = async (body) => {
  const data = { ...body, code: normalizeCode(body.code) };
  return prisma.warehouse.create({ data });
};

const listWarehouses = async ({ page, limit, status, isActive, search, city }) => {
  const where = {};
  if (status) where.status = status;
  if (isActive !== undefined) where.isActive = isActive === 'true';
  if (city) where.city = { contains: city, mode: 'insensitive' };
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { code: { contains: search, mode: 'insensitive' } },
      { city: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [items, total] = await prisma.$transaction([
    prisma.warehouse.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.warehouse.count({ where }),
  ]);

  return {
    items,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  };
};

const getWarehouse = (id) => prisma.warehouse.findUnique({ where: { id } });

const updateWarehouse = async (id, body) => {
  const existing = await prisma.warehouse.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Warehouse not found.');

  const data = body.code ? { ...body, code: normalizeCode(body.code) } : body;
  return prisma.warehouse.update({ where: { id }, data });
};

const deactivateWarehouse = async (id) => {
  const existing = await prisma.warehouse.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Warehouse not found.');
  if (!existing.isActive && existing.status === 'INACTIVE') return existing;

  return prisma.warehouse.update({
    where: { id },
    data: { isActive: false, status: 'INACTIVE' },
  });
};

const changeWarehouseStatus = async (id, status) => {
  const existing = await prisma.warehouse.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Warehouse not found.');

  return prisma.warehouse.update({
    where: { id },
    data: {
      status,
      isActive: status === 'ACTIVE',
    },
  });
};

module.exports = {
  createWarehouse,
  listWarehouses,
  getWarehouse,
  updateWarehouse,
  deactivateWarehouse,
  changeWarehouseStatus,
};
