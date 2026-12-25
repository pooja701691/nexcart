import { createServiceClient } from './api';

const warehouseClient = createServiceClient(
  import.meta.env.VITE_WAREHOUSE_API_URL || 'http://localhost:4003/api/warehouses'
);

export const warehouseApi = {
  getWarehouses: (params) => warehouseClient.get('/', { params }).then((r) => r.data),
  getWarehouseById: (id) => warehouseClient.get(`/${id}`).then((r) => r.data),
  createWarehouse: (data) => warehouseClient.post('/', data).then((r) => r.data),
  updateWarehouse: (id, data) => warehouseClient.patch(`/${id}`, data).then((r) => r.data),
  updateWarehouseStatus: (id, status) =>
    warehouseClient.patch(`/${id}/status`, { status }).then((r) => r.data),
  deleteWarehouse: (id) => warehouseClient.delete(`/${id}`).then((r) => r.data),
};
