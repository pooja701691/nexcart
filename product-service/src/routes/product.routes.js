const express = require('express');
const router = express.Router();
const authenticate = require('../middlewares/auth.middleware');
const authorize = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const upload = require('../middlewares/upload.middleware');
const controller = require('../controllers/product.controller');
const {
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
} = require('../validators/product.validator');

router.get('/search', validate(searchSchema, 'query'), controller.searchProducts);
router.get('/', validate(productListSchema, 'query'), controller.listProducts);
router.get('/:id', validate(idParamSchema, 'params'), controller.getProduct);
router.post('/', authenticate, authorize('ADMIN'), validate(productCreateSchema), controller.createProduct);
router.patch('/:id/status', authenticate, authorize('ADMIN'), validate(idParamSchema, 'params'), validate(statusSchema), controller.updateProductStatus);
router.patch('/:id', authenticate, authorize('ADMIN'), validate(idParamSchema, 'params'), validate(productUpdateSchema), controller.updateProduct);
router.delete('/:id', authenticate, authorize('ADMIN'), validate(idParamSchema, 'params'), controller.deleteProduct);

router.get('/:productId/variants', validate(productIdParamSchema, 'params'), controller.getVariants);
router.post('/:productId/variants', authenticate, authorize('ADMIN'), upload.single('image'), validate(productIdParamSchema, 'params'), validate(variantCreateSchema), controller.createVariant);

router.patch('/variants/:variantId', authenticate, authorize('ADMIN'), upload.single('image'), validate(variantIdParamSchema, 'params'), validate(variantUpdateSchema), controller.updateVariant);
router.delete('/variants/:variantId', authenticate, authorize('ADMIN'), validate(variantIdParamSchema, 'params'), controller.deactivateVariant);

module.exports = router;
