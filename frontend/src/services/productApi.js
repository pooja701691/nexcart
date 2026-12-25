import { createServiceClient } from './api';

const productClient = createServiceClient(
  import.meta.env.VITE_PRODUCT_API_URL || 'http://localhost:4002/api'
);

export const productApi = {
  // Products
  getProducts: (params) => productClient.get('/products', { params }).then((r) => r.data),
  searchProducts: (params) => productClient.get('/products/search', { params }).then((r) => r.data),
  getProductById: (id) => productClient.get(`/products/${id}`).then((r) => r.data),
  createProduct: (data) => productClient.post('/products', data).then((r) => r.data),
  updateProduct: (id, data) => productClient.patch(`/products/${id}`, data).then((r) => r.data),
  updateProductStatus: (id, isActive) =>
    productClient.patch(`/products/${id}/status`, { isActive }).then((r) => r.data),
  deleteProduct: (id) => productClient.delete(`/products/${id}`).then((r) => r.data),

  // Categories & Brands
  getCategories: (params) => productClient.get('/categories', { params }).then((r) => r.data),
  getBrands: (params) => productClient.get('/brands', { params }).then((r) => r.data),

  // Variants
  getVariants: (productId) => productClient.get(`/products/${productId}/variants`).then((r) => r.data),
  createVariant: (productId, data) =>
    productClient.post(`/products/${productId}/variants`, data).then((r) => r.data),
  updateVariant: (variantId, data) =>
    productClient.patch(`/variants/${variantId}`, data).then((r) => r.data),
  deleteVariant: (variantId) =>
    productClient.delete(`/variants/${variantId}`).then((r) => r.data),
};
