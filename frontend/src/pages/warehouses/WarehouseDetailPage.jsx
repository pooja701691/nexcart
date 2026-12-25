import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiArrowLeft, FiEdit2, FiInfo } from 'react-icons/fi';
import { warehouseApi } from '../../services/warehouseApi';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';

export default function WarehouseDetailPage() {
  const { id } = useParams();
  const [warehouse, setWarehouse] = useState(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    warehouseApi
      .getWarehouseById(id)
      .then((res) => {
        setWarehouse(res?.data?.warehouse || res?.data || res);
      })
      .catch((err) => toast.error(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, [id, toast]);

  if (loading) return <LoadingSpinner text="Loading warehouse details..." />;
  if (!warehouse) return <p className="text-center text-gray-500 py-10">Warehouse not found.</p>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/warehouses"
            className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
          >
            <FiArrowLeft />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">{warehouse.name}</h1>
            <p className="text-sm text-gray-500 font-mono">{warehouse.code}</p>
          </div>
        </div>
        <Link
          to={`/warehouses/${id}/edit`}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl"
        >
          <FiEdit2 /> Edit
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-500">Status</span>
          <StatusBadge status={warehouse.status} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100 text-sm">
          <div>
            <p className="text-gray-500">City & State</p>
            <p className="font-semibold text-gray-900">
              {warehouse.city}, {warehouse.state}
            </p>
          </div>
          <div>
            <p className="text-gray-500">Postal Code / Country</p>
            <p className="font-semibold text-gray-900">
              {warehouse.postalCode}, {warehouse.country}
            </p>
          </div>
          <div>
            <p className="text-gray-500">Phone</p>
            <p className="font-semibold text-gray-900">{warehouse.phone || '—'}</p>
          </div>
          <div>
            <p className="text-gray-500">Email</p>
            <p className="font-semibold text-gray-900">{warehouse.email || '—'}</p>
          </div>
        </div>
        <div className="pt-2 border-t border-gray-100 text-sm">
          <p className="text-gray-500">Address</p>
          <p className="text-gray-800 mt-1">{warehouse.address}</p>
        </div>
      </div>

      {/* Storage Locations Section */}
      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs">
        <h2 className="text-base font-bold text-gray-900 mb-3">Storage Locations</h2>
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
          <FiInfo className="text-lg shrink-0 mt-0.5 text-amber-600" />
          <p>
            Storage Location endpoints are not yet exposed in <code>warehouse-service</code>.
            Once storage location routes are added to the backend, they can be connected here
            using warehouse ID <code>{warehouse.id}</code>.
          </p>
        </div>
      </div>
    </div>
  );
}
