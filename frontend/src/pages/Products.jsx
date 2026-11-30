import React, { useEffect, useId, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProducts,
  setFilters,
  resetFilters,
} from '../features/products/productsSlice';
import { addToCart } from '../features/cart/cartSlice';
import ProductCard from '../components/ProductCard';

const CATEGORIES = [
  'All',
  'Electronics',
  'Vehicles',
  'Furniture',
  'Fashion',
  'Books',
  'Sports',
  'Other',
];

export default function Products() {
  const dispatch = useDispatch();
  const searchId = useId();
  const categoryId = useId();
  const minPriceId = useId();
  const maxPriceId = useId();

  const { items, loading, error, filters } = useSelector(
    (state) => state.products
  );
  const { user } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart?.items || []);

  const currentUserId = user?._id || user?.id;

  useEffect(() => {
    dispatch(fetchProducts(filters));
  }, [dispatch, filters]);

  const handleFilterChange = useCallback(
    (field, value) => {
      dispatch(setFilters({ [field]: value }));
    },
    [dispatch]
  );

  const handleResetFilters = useCallback(() => {
    dispatch(resetFilters());
  }, [dispatch]);

  const handleAddToCart = useCallback(
    (product) => {
      dispatch(addToCart(product));
    },
    [dispatch]
  );

  const cartProductIds = useMemo(
    () => new Set(cartItems.map((item) => item._id)),
    [cartItems]
  );

  // Client-side safeguard ensuring sold items never render and local filters apply instantaneously
  const visibleProducts = useMemo(() => {
    return items.filter((product) => {
      if (product.isSold) return false;
      if (
        filters.category &&
        filters.category !== 'All' &&
        product.category !== filters.category
      ) {
        return false;
      }
      if (filters.minPrice && Number(product.price) < Number(filters.minPrice)) {
        return false;
      }
      if (filters.maxPrice && Number(product.price) > Number(filters.maxPrice)) {
        return false;
      }
      if (filters.search?.trim()) {
        const q = filters.search.trim().toLowerCase();
        const matchTitle = product.title?.toLowerCase().includes(q);
        const matchDesc = product.description?.toLowerCase().includes(q);
        if (!matchTitle && !matchDesc) return false;
      }
      return true;
    });
  }, [items, filters]);

  return (
    <section className="max-w-7xl mx-auto py-8 px-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Explore Marketplace</h1>
          <p className="text-sm text-slate-500">
            Browse verified pre-owned listings available right now.
          </p>
        </div>
        <span className="text-sm text-slate-600 font-medium">
          {visibleProducts.length} item{visibleProducts.length === 1 ? '' : 's'} available
        </span>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
        <div className="lg:col-span-2">
          <label
            htmlFor={searchId}
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1"
          >
            Search
          </label>
          <input
            id={searchId}
            type="text"
            value={filters.search}
            onChange={(e) => handleFilterChange('search', e.target.value)}
            placeholder="Search by title or description..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div>
          <label
            htmlFor={categoryId}
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1"
          >
            Category
          </label>
          <select
            id={categoryId}
            value={filters.category}
            onChange={(e) => handleFilterChange('category', e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={minPriceId}
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1"
          >
            Min Price (₹)
          </label>
          <input
            id={minPriceId}
            type="number"
            min="0"
            value={filters.minPrice}
            onChange={(e) => handleFilterChange('minPrice', e.target.value)}
            placeholder="0"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <div className="flex gap-2 items-end">
          <div className="flex-1">
            <label
              htmlFor={maxPriceId}
              className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1"
            >
              Max Price (₹)
            </label>
            <input
              id={maxPriceId}
              type="number"
              min="0"
              value={filters.maxPrice}
              onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
              placeholder="Any"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            type="button"
            onClick={handleResetFilters}
            className="px-3 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50 text-sm font-medium"
          >
            Reset
          </button>
        </div>
      </div>

      {/* States */}
      {loading && (
        <div className="text-center py-16 text-slate-500">
          Loading listings...
        </div>
      )}

      {!loading && error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {!loading && !error && visibleProducts.length === 0 && (
        <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
          <p className="text-slate-600 font-medium">No matching products found.</p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-3 text-sm text-indigo-600 hover:underline font-medium"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Grid */}
      {!loading && !error && visibleProducts.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {visibleProducts.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              currentUserId={currentUserId}
              isInCart={cartProductIds.has(product._id)}
              onAddToCart={handleAddToCart}
            />
          ))}
        </div>
      )}
    </section>
  );
}
