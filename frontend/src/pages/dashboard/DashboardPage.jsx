import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FiBox, FiMapPin, FiPlus, FiArrowRight, FiTag } from 'react-icons/fi';
import { productApi } from '../../services/productApi';
import { warehouseApi } from '../../services/warehouseApi';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCategories: 0,
    totalWarehouses: 0,
  });
  const [recentProducts, setRecentProducts] = useState([]);
  const [recentWarehouses, setRecentWarehouses] = useState([]);
  const toast = useToast();

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      try {
        const [prodRes, catRes, whRes] = await Promise.allSettled([
          productApi.getProducts({ page: 1, limit: 5, sortBy: 'createdAt', sortOrder: 'desc' }),
          productApi.getCategories({ page: 1, limit: 1 }),
          warehouseApi.getWarehouses({ page: 1, limit: 5 }),
        ]);

        let totalProducts = 0;
        let products = [];
        if (prodRes.status === 'fulfilled') {
          const data = prodRes.value?.data || prodRes.value;
          products = data?.items || data?.products || (Array.isArray(data) ? data : []);
          totalProducts = data?.pagination?.total ?? data?.total ?? products.length;
        }

        let totalCategories = 0;
        if (catRes.status === 'fulfilled') {
          const data = catRes.value?.data || catRes.value;
          const cats = data?.items || data?.categories || (Array.isArray(data) ? data : []);
          totalCategories = data?.pagination?.total ?? data?.total ?? cats.length;
        }

        let totalWarehouses = 0;
        let warehouses = [];
        if (whRes.status === 'fulfilled') {
          const data = whRes.value?.data || whRes.value;
          warehouses = data?.items || data?.warehouses || (Array.isArray(data) ? data : []);
          totalWarehouses = data?.pagination?.total ?? data?.total ?? warehouses.length;
        }

        setStats({ totalProducts, totalCategories, totalWarehouses });
        setRecentProducts(products.slice(0, 5));
        setRecentWarehouses(warehouses.slice(0, 5));
      } catch (err) {
        toast.error(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [toast]);

  if (loading) return <LoadingSpinner text="Loading dashboard..." />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">Admin Dashboard</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Live overview of your Blinkit catalog and warehouse network
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/products/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-sm transition"
          >
            <FiPlus /> Add Product
          </Link>
          <Link
            to="/warehouses/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-white hover:bg-gray-50 text-gray-800 border border-gray-200 text-sm font-semibold rounded-xl shadow-sm transition"
          >
            <FiPlus /> Add Warehouse
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Total Products
              </p>
              <p className="text-3xl font-extrabold text-gray-900 mt-1">
                {stats.totalProducts}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
              <FiBox />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Total Categories
              </p>
              <p className="text-3xl font-extrabold text-gray-900 mt-1">
                {stats.totalCategories}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-lime-50 text-lime-700 flex items-center justify-center text-xl">
              <FiTag />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
                Total Warehouses
              </p>
              <p className="text-3xl font-extrabold text-gray-900 mt-1">
                {stats.totalWarehouses}
              </p>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl">
              <FiMapPin />
            </div>
          </div>
        </div>
      </div>

      {/* Recent Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">Recent Products</h2>
            <Link
              to="/products"
              className="text-xs font-semibold text-emerald-600 hover:underline flex items-center gap-1"
            >
              View all <FiArrowRight />
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {recentProducts.length === 0 ? (
              <p className="p-6 text-sm text-gray-500 text-center">No products found.</p>
            ) : (
              recentProducts.map((p) => (
                <Link
                  key={p.id}
                  to={`/products/${p.id}`}
                  className="px-5 py-3.5 flex items-center justify-between hover:bg-gray-50 transition"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{p.name}</p>
                    <p className="text-xs text-gray-500">{p.productType}</p>
                  </div>
                  <StatusBadge isActive={p.isActive} />
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-base font-bold text-gray-900">Recent Warehouses</h2>
            <Link
              to="/warehouses"
              className="text-xs font-semibold text-emerald-600 hover:underline flex items-center gap-1"
            >
              View all <FiArrowRight />
            </Link>
          </div>
          <div className="divide-y divide-gray-100">
            {recentWarehouses.length === 0 ? (
              <p className="p-6 text-sm text-gray-500 text-center">No warehouses found.</p>
            ) : (
              recentWarehouses.map((w) => (
                <Link
                  key={w.id}
                  to={`/warehouses/${w.id}`}
                  className="px-5 py-3.5 flex items-center justify-between hover:bg-gray-50 transition"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{w.name}</p>
                    <p className="text-xs text-gray-500">
                      {w.code} • {w.city}, {w.state}
                    </p>
                  </div>
                  <StatusBadge status={w.status} />
                </Link>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
