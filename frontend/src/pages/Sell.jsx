import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import {
  createProduct,
  updateProduct,
  fetchProductById,
  clearSelectedProduct,
} from '../features/products/productsSlice';

const CATEGORIES = [
  'Electronics',
  'Vehicles',
  'Furniture',
  'Fashion',
  'Books',
  'Sports',
  'Other',
];

export default function Sell() {
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { selectedProduct, loading, error } = useSelector(
    (state) => state.products
  );
  const { user } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors, isDirty, isValid, isSubmitting },
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      title: '',
      description: '',
      price: '',
      category: 'Electronics',
      image: '',
    },
  });

  useEffect(() => {
    if (isEditMode) {
      dispatch(fetchProductById(id));
    } else {
      dispatch(clearSelectedProduct());
      reset();
    }
    return () => {
      dispatch(clearSelectedProduct());
    };
  }, [dispatch, id, isEditMode, reset]);

  useEffect(() => {
    if (isEditMode && selectedProduct) {
      const sellerId = selectedProduct.seller?._id || selectedProduct.seller;
      const currentUserId = user?._id || user?.id;

      if (sellerId && currentUserId && sellerId !== currentUserId) {
        navigate('/', { replace: true });
        return;
      }

      setValue('title', selectedProduct.title || '', { shouldValidate: true });
      setValue('description', selectedProduct.description || '', {
        shouldValidate: true,
      });
      setValue('price', selectedProduct.price ?? '', { shouldValidate: true });
      setValue('category', selectedProduct.category || 'Electronics', {
        shouldValidate: true,
      });
      setValue(
        'image',
        selectedProduct.image || selectedProduct.imageUrl || '',
        { shouldValidate: true }
      );
    }
  }, [isEditMode, selectedProduct, setValue, user, navigate]);

  const onSubmit = async (formData) => {
    const payload = {
      ...formData,
      price: Number(formData.price),
    };

    const action = isEditMode
      ? await dispatch(updateProduct({ id, productData: payload }))
      : await dispatch(createProduct(payload));

    if (!action.error) {
      navigate('/');
    }
  };

  return (
    <section className="max-w-2xl mx-auto py-8 px-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8">
        <h1 className="text-2xl font-bold text-slate-900">
          {isEditMode ? 'Edit Your Listing' : 'Post a New Listing'}
        </h1>
        <p className="text-slate-500 text-sm mt-1">
          {isEditMode
            ? 'Update your item details below.'
            : 'Fill in accurate details to reach buyers quickly.'}
        </p>

        {error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-5" noValidate>
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Product Title *
            </label>
            <input
              type="text"
              placeholder="e.g., Sony WH-1000XM5 Wireless Headphones"
              {...register('title', {
                required: 'Title is required',
                minLength: {
                  value: 3,
                  message: 'Title must be at least 3 characters',
                },
              })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.title && (
              <p className="text-red-600 text-xs mt-1">{errors.title.message}</p>
            )}
          </div>

          {/* Category & Price */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Category *
              </label>
              <select
                {...register('category', { required: 'Category is required' })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              {errors.category && (
                <p className="text-red-600 text-xs mt-1">
                  {errors.category.message}
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Price (₹) *
              </label>
              <input
                type="number"
                step="any"
                placeholder="e.g., 14999"
                {...register('price', {
                  required: 'Price is required',
                  valueAsNumber: true,
                  validate: (val) =>
                    (!Number.isNaN(val) && val > 0) ||
                    'Price must be a positive number',
                })}
                className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              {errors.price && (
                <p className="text-red-600 text-xs mt-1">{errors.price.message}</p>
              )}
            </div>
          </div>

          {/* Image URL */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Image URL *
            </label>
            <input
              type="url"
              placeholder="https://example.com/product-photo.jpg"
              {...register('image', {
                required: 'Image URL is required',
                pattern: {
                  value: /^https?:\/\/.+/i,
                  message: 'Enter a valid http:// or https:// image URL',
                },
              })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.image && (
              <p className="text-red-600 text-xs mt-1">{errors.image.message}</p>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description *
            </label>
            <textarea
              rows={4}
              placeholder="Describe condition, age, included accessories, and reason for selling..."
              {...register('description', {
                required: 'Description is required',
                minLength: {
                  value: 20,
                  message: 'Description must be at least 20 characters long',
                },
              })}
              className="w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            {errors.description && (
              <p className="text-red-600 text-xs mt-1">
                {errors.description.message}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!isValid || (isEditMode && !isDirty) || isSubmitting || loading}
              className="px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-sm font-medium transition cursor-pointer disabled:cursor-not-allowed"
            >
              {isSubmitting || loading
                ? 'Saving...'
                : isEditMode
                ? 'Update Listing'
                : 'Publish Listing'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
