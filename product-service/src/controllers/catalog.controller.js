const service = require('../services/catalog.service');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/response');
const { uploadOptional } = require('../services/image.service');

const createCategory = asyncHandler(async (req, res) => {
  if (req.file) req.body.image = await uploadOptional(req.file, 'categories');
  const item = await service.createCategory(req.body);
  return sendSuccess(res, 201, 'Category created successfully.', { category: item });
});
const listCategories = asyncHandler(async (req, res) => {
  const data = await service.listCategories(req.validatedQuery);
  return sendSuccess(res, 200, 'Categories fetched successfully.', data);
});
const getCategory = asyncHandler(async (req, res) => {
  const item = await service.getCategory(req.params.id);
  if (!item) throw new (require('../utils/ApiError'))(404, 'Category not found.');
  return sendSuccess(res, 200, 'Category fetched successfully.', { category: item });
});
const updateCategory = asyncHandler(async (req, res) => {
  if (req.file) req.body.image = await uploadOptional(req.file, 'categories');
  const item = await service.updateCategory(req.params.id, req.body);
  return sendSuccess(res, 200, 'Category updated successfully.', { category: item });
});
const deleteCategory = asyncHandler(async (req, res) => {
  await service.deleteCategory(req.params.id);
  return sendSuccess(res, 200, 'Category deleted successfully.');
});
const createBrand = asyncHandler(async (req, res) => {
  if (req.file) req.body.logo = await uploadOptional(req.file, 'brands');
  const item = await service.createBrand(req.body);
  return sendSuccess(res, 201, 'Brand created successfully.', { brand: item });
});
const listBrands = asyncHandler(async (req, res) => {
  const data = await service.listBrands(req.validatedQuery);
  return sendSuccess(res, 200, 'Brands fetched successfully.', data);
});
const getBrand = asyncHandler(async (req, res) => {
  const item = await service.getBrand(req.params.id);
  if (!item) throw new (require('../utils/ApiError'))(404, 'Brand not found.');
  return sendSuccess(res, 200, 'Brand fetched successfully.', { brand: item });
});
const updateBrand = asyncHandler(async (req, res) => {
  if (req.file) req.body.logo = await uploadOptional(req.file, 'brands');
  const item = await service.updateBrand(req.params.id, req.body);
  return sendSuccess(res, 200, 'Brand updated successfully.', { brand: item });
});
const deleteBrand = asyncHandler(async (req, res) => {
  await service.deleteBrand(req.params.id);
  return sendSuccess(res, 200, 'Brand deleted successfully.');
});

module.exports = {
  createCategory, listCategories, getCategory, updateCategory, deleteCategory,
  createBrand, listBrands, getBrand, updateBrand, deleteBrand,
};
