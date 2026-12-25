import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { FiArrowLeft, FiSave } from 'react-icons/fi';
import { productApi } from '../../services/productApi';
import { getErrorMessage } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();

  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [form, setForm] = useState({
    name: '',
    slug: '',
    categoryId: '',
    brandId: '',
    productType: '',
    shortDescription: '',
    description: '',
    isActive: true,
  });

  useEffect(() => {
    Promise.allSettled([
      productApi.getCategories({ page: 1, limit: 100 }),
      productApi.getBrands({ page: 1, limit: 100 }),
    ]).then(([catRes, brandRes]) => {
      if (catRes.status === 'fulfilled') {
        const d = catRes.value?.data || catRes.value;
        setCategories(d?.items || d?.categories || (Array.isArray(d) ? d : []));
      }
      if (brandRes.status === 'fulfilled') {
        const d = brandRes.value?.data || brandRes.value;
        setBrands(d?.items || d?.brands || (Array.isArray(d) ? d : []));
      }
    });
  }, []);

  useEffect(() => {
    if (!isEdit) return;
    productApi
      .getProductById(id)
      .then((res) => {
        const p = res?.data?.product || res?.data || res;
        setForm({
          name: p.name || '',
          slug: p.slug || '',
          categoryId: p.categoryId || '',
          brandId: p.brandId || '',
          productType: p.productType || '',
          shortDescription: p.shortDescription || '',
          description: p.description || '',
          isActive: p.isActive ?? true,
        });
      })
      .catch((err) => {
        toast.error(getErrorMessage(err));
        navigate('/products');
      })
      .finally(() => setLoading(false));
  }, [id, isEdit, navigate, toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        categoryId: form.categoryId,
        productType: form.productType.trim(),
        isActive: form.isActive,
      };
      if (form.slug.trim()) payload.slug = form.slug.trim();
      if (form.brandId) payload.brandId = form.brandId;
      if (form.shortDescription.trim()) payload.shortDescription = form.shortDescription.trim();
      if (form.description.trim()) payload.description = form.description.trim();

      if (isEdit) {
        await productApi.updateProduct(id, payload);
        toast.success('Product updated successfully');
      } else {
        await productApi.createProduct(payload);
        toast.success('Product created successfully');
      }
      navigate('/products');
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading product..." />;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link
          to="/products"
          className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50"
        >
          <FiArrowLeft />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            {isEdit ? 'Edit Product' : 'Add Product'}
          </h1>
          <p className="text-sm text-gray-500">Fill in the product details below</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-gray-200 p-6 shadow-xs space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Product Name *
            </label>
            <input
              type="text"
              required
              minLength={2}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Slug (optional)
            </label>
            <input
              type="text"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              placeholder="auto-generated-if-empty"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Category *
            </label>
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none text-sm bg-white"
            >
              <option value="">Select Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Brand (optional)
            </label>
            <select
              value={form.brandId}
              onChange={(e) => setForm({ ...form, brandId: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none text-sm bg-white"
            >
              <option value="">No Brand</option>
              {brands.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-1.5">
              Product Type *
            </label>
            <input
              type="text"
              required
              value={form.productType}
              onChange={(e) => setForm({ ...form, productType: e.target.value })}
              placeholder="e.g. GROCERY, DAIRY, SNACKS"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none text-sm"
            />
          </div>

          <div className="flex items-center gap-2.5 pt-7">
            <input
              id="isActive"
              type="checkbox"
              checked={form.isActive}
              onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              className="w-4 h-4 accent-emerald-600 rounded"
            />
            <label htmlFor="isActive" className="text-sm font-semibold text-gray-700">
              Active Product
            </label>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Short Description
          </label>
          <input
            type="text"
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none text-sm"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1.5">
            Description
          </label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 outline-none text-sm"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Link
            to="/products"
            className="px-4 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-xl shadow-sm transition disabled:opacity-60"
          >
            <FiSave /> {submitting ? 'Saving...' : isEdit ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
