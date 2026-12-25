import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FiArrowLeft, FiEdit2 } from 'react-icons/fi';
import { productApi } from '../../services/productApi';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import StatusBadge from '../../components/common/StatusBadge';

export default function ProductDetailPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    Promise.allSettled([productApi.getProductById(id), productApi.getVariants(id)])
      .then(([prodRes, varRes]) => {
        if (prodRes.status === 'fulfilled') {
          setProduct(prodRes.value?.data?.product || prodRes.value?.data || prodRes.value);
        } else {
          toast.error(getErrorMessage(prodRes.reason));
        }
        if (varRes.status === 'fulfilled') {
          const d = varRes.value?.data || varRes.value;
          setVariants(d?.items || d?.variants || (Array.isArray(d) ? d : []));
        }
      })
      .finally(() => setLoading(false));
  }, [id, toast]);

  if (loading) return <LoadingSpinner text="Loading product details..." />;
  if (!product) return <p className="text-center text-gray-500 py-10">Product not found.</p>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link
            to="/products"
            className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
          >
            <FiArrowLeft />
          </Link>
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900">{product.name}</h1>
            <p className="text-sm text-gray-500">{product.slug}</p>
          </div>
        </div>
        <Link
          to={`/products/${id}/edit`}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl"
        >
          <FiEdit2 /> Edit
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-semibold text-gray-500">Status</span>
          <StatusBadge isActive={product.isActive} />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-gray-100 text-sm">
          <div>
            <p className="text-gray-500">Product Type</p>
            <p className="font-semibold text-gray-900">{product.productType}</p>
          </div>
          <div>
            <p className="text-gray-500">Category</p>
            <p className="font-semibold text-gray-900">
              {product.category?.name || product.categoryId}
            </p>
          </div>
          <div>
            <p className="text-gray-500">Brand</p>
            <p className="font-semibold text-gray-900">
              {product.brand?.name || product.brandId || '—'}
            </p>
          </div>
        </div>
        {product.shortDescription && (
          <div className="pt-2 border-t border-gray-100 text-sm">
            <p className="text-gray-500">Short Description</p>
            <p className="text-gray-800 mt-1">{product.shortDescription}</p>
          </div>
        )}
        {product.description && (
          <div className="pt-2 border-t border-gray-100 text-sm">
            <p className="text-gray-500">Description</p>
            <p className="text-gray-800 mt-1 whitespace-pre-line">{product.description}</p>
          </div>
        )}
      </div>

      {/* Variants */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-xs overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-base font-bold text-gray-900">Product Variants ({variants.length})</h2>
        </div>
        {variants.length === 0 ? (
          <p className="p-6 text-sm text-gray-500 text-center">No variants found for this product.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b border-gray-200 text-xs font-bold text-gray-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Variant</th>
                  <th className="px-5 py-3">SKU</th>
                  <th className="px-5 py-3">MRP</th>
                  <th className="px-5 py-3">Selling Price</th>
                  <th className="px-5 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {variants.map((v) => (
                  <tr key={v.id}>
                    <td className="px-5 py-3 font-semibold text-gray-900">
                      {v.variantName} ({v.unitValue} {v.unit})
                    </td>
                    <td className="px-5 py-3 text-gray-600">{v.sku}</td>
                    <td className="px-5 py-3 text-gray-600">₹{v.mrp}</td>
                    <td className="px-5 py-3 font-semibold text-emerald-700">₹{v.sellingPrice}</td>
                    <td className="px-5 py-3">
                      <StatusBadge isActive={v.isActive} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
