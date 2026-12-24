const service = require('../services/warehouse.service');
const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const { sendSuccess } = require('../utils/response');

const createWarehouse = asyncHandler(async (req, res) => {
  const warehouse = await service.createWarehouse(req.body);
  return sendSuccess(res, 201, 'Warehouse created successfully.', { warehouse });
});

const listWarehouses = asyncHandler(async (req, res) => {
  const data = await service.listWarehouses(req.validatedQuery);
  return sendSuccess(res, 200, 'Warehouses fetched successfully.', data);
});

const getWarehouse = asyncHandler(async (req, res) => {
  const warehouse = await service.getWarehouse(req.params.id);
  if (!warehouse) throw new ApiError(404, 'Warehouse not found.');
  return sendSuccess(res, 200, 'Warehouse fetched successfully.', { warehouse });
});

const updateWarehouse = asyncHandler(async (req, res) => {
  const warehouse = await service.updateWarehouse(req.params.id, req.body);
  return sendSuccess(res, 200, 'Warehouse updated successfully.', { warehouse });
});

const deactivateWarehouse = asyncHandler(async (req, res) => {
  const warehouse = await service.deactivateWarehouse(req.params.id);
  return sendSuccess(res, 200, 'Warehouse deactivated successfully.', { warehouse });
});

const changeWarehouseStatus = asyncHandler(async (req, res) => {
  const warehouse = await service.changeWarehouseStatus(req.params.id, req.body.status);
  return sendSuccess(res, 200, 'Warehouse status changed successfully.', { warehouse });
});

module.exports = {
  createWarehouse,
  listWarehouses,
  getWarehouse,
  updateWarehouse,
  deactivateWarehouse,
  changeWarehouseStatus,
};
