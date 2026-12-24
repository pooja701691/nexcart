const express = require('express');
const router = express.Router();
const authenticate = require('../middlewares/auth.middleware');
const authorize = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const controller = require('../controllers/warehouse.controller');
const {
  idParamSchema,
  warehouseCreateSchema,
  warehouseUpdateSchema,
  warehouseStatusUpdateSchema,
  warehouseListSchema,
} = require('../validators/warehouse.validator');

router.post('/',
  authenticate,
  authorize('ADMIN'),
  validate(warehouseCreateSchema),
  controller.createWarehouse);

router.get('/',
  validate(warehouseListSchema, 'query'),
  controller.listWarehouses);

router.get('/:id',
  validate(idParamSchema, 'params'),
  controller.getWarehouse);

router.patch('/:id',
  authenticate,
  authorize('ADMIN'),
  validate(idParamSchema, 'params'),
  validate(warehouseUpdateSchema),
  controller.updateWarehouse);

router.delete('/:id',
  authenticate,
  authorize('ADMIN'),
  validate(idParamSchema, 'params'),
  controller.deactivateWarehouse);

router.patch('/:id/status',
  authenticate,
  authorize('ADMIN'),
  validate(idParamSchema, 'params'),
  validate(warehouseStatusUpdateSchema),
  controller.changeWarehouseStatus);

module.exports = router;
