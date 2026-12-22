const express = require('express');
const router = express.Router();
const authenticate = require('../middlewares/auth.middleware');
const authorize = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const upload = require('../middlewares/upload.middleware');
const controller = require('../controllers/catalog.controller');
const {
  categoryCreateSchema,
  categoryUpdateSchema,
  brandCreateSchema,
  brandUpdateSchema,
  categoryListSchema,
  brandListSchema,
  idParamSchema,
} = require('../validators/catalog.validator');

router.get('/categories', validate(categoryListSchema, 'query'), controller.listCategories);
router.get('/categories/:id', validate(idParamSchema, 'params'), controller.getCategory);
router.post('/categories', authenticate, authorize('ADMIN'), upload.single('image'), validate(categoryCreateSchema), controller.createCategory);
router.patch('/categories/:id', authenticate, authorize('ADMIN'), upload.single('image'), validate(idParamSchema, 'params'), validate(categoryUpdateSchema), controller.updateCategory);
router.delete('/categories/:id', authenticate, authorize('ADMIN'), validate(idParamSchema, 'params'), controller.deleteCategory);

router.get('/brands', validate(brandListSchema, 'query'), controller.listBrands);
router.get('/brands/:id', validate(idParamSchema, 'params'), controller.getBrand);
router.post('/brands', authenticate, authorize('ADMIN'), upload.single('logo'), validate(brandCreateSchema), controller.createBrand);
router.patch('/brands/:id', authenticate, authorize('ADMIN'), upload.single('logo'), validate(idParamSchema, 'params'), validate(brandUpdateSchema), controller.updateBrand);
router.delete('/brands/:id', authenticate, authorize('ADMIN'), validate(idParamSchema, 'params'), controller.deleteBrand);

module.exports = router;
