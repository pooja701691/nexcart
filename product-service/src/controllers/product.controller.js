const service = require('../services/product.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { uploadOptional } = require('../services/image.service');

const createProduct = asyncHandler(async (req, res) => {
  const item = await service.createProduct(req.body);
  return sendSuccess(res, 201, 'Product created successfully.', { product: item });
});
const listProducts = asyncHandler(async (req, res) => {
  const data = await service.listProducts(req.validatedQuery);
  return sendSuccess(res, 200, 'Products fetched successfully.', data);
});
const getProduct = asyncHandler(async (req, res) => {
  const item = await service.getProduct(req.params.id);
  return sendSuccess(res, 200, 'Product fetched successfully.', { product: item });
});
const updateProduct = asyncHandler(async (req, res) => {
  const item = await service.updateProduct(req.params.id, req.body);
  return sendSuccess(res, 200, 'Product updated successfully.', { product: item });
});
const deleteProduct = asyncHandler(async (req, res) => {
  const item = await service.softDeleteProduct(req.params.id);
  return sendSuccess(res, 200, 'Product soft deleted successfully.', { product: item });
});
const updateProductStatus = asyncHandler(async (req, res) => {
  const item = await service.updateProductStatus(req.params.id, req.body.isActive);
  return sendSuccess(res, 200, `Product ${item.isActive ? 'activated' : 'deactivated'} successfully.`, { product: item });
});
const searchProducts = asyncHandler(async (req, res) => {
  const data = await service.searchProducts(req.validatedQuery);
  return sendSuccess(res, 200, 'Products search completed.', data);
});
const getVariants = asyncHandler(async (req, res) => {
  const items = await service.getVariants(req.params.productId);
  return sendSuccess(res, 200, 'Product variants fetched successfully.', { variants: items });
});
const createVariant = asyncHandler(async (req, res) => {
  if (req.file) req.body.image = await uploadOptional(req.file, 'variants');
  const item = await service.createVariant(req.params.productId, req.body);
  return sendSuccess(res, 201, 'Product variant created successfully.', { variant: item });
});
const updateVariant = asyncHandler(async (req, res) => {
  if (req.file) req.body.image = await uploadOptional(req.file, 'variants');
  const item = await service.updateVariant(req.params.variantId, req.body);
  return sendSuccess(res, 200, 'Product variant updated successfully.', { variant: item });
});
const deactivateVariant = asyncHandler(async (req, res) => {
  const item = await service.deactivateVariant(req.params.variantId);
  return sendSuccess(res, 200, 'Product variant deactivated successfully.', { variant: item });
});

module.exports = {
  createProduct, listProducts, getProduct, updateProduct, deleteProduct,
  updateProductStatus, searchProducts, getVariants, createVariant,
  updateVariant, deactivateVariant,
};
