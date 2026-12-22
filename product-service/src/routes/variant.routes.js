const express = require('express');
const router = express.Router();
const authenticate = require('../middlewares/auth.middleware');
const authorize = require('../middlewares/role.middleware');
const validate = require('../middlewares/validate.middleware');
const upload = require('../middlewares/upload.middleware');
const controller = require('../controllers/product.controller');
const {
  variantIdParamSchema,
  variantUpdateSchema,
} = require('../validators/product.validator');

router.patch('/:variantId', authenticate, authorize('ADMIN'), upload.single('image'), validate(variantIdParamSchema, 'params'), validate(variantUpdateSchema), controller.updateVariant);
router.delete('/:variantId', authenticate, authorize('ADMIN'), validate(variantIdParamSchema, 'params'), controller.deactivateVariant);

module.exports = router;
