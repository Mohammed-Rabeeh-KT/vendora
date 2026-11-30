import { useEffect, useId, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchProducts,
  setFilters,
  resetFilters,
  setPage,
} from '../features/products/productsSlice';
import { addToCart } from '../features/cart/cartSlice';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';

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
  const sortId = useId();
  const minPriceId = useId();
  const maxPriceId = useId();

  const { items, loading, error, filters, pagination } = useSelector(
    (state) => state.products
  );
  const { user } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart?.items || []);

  const currentUserId = user?._id || user?.id;

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        fetchProducts({
          ...filters,
          page: pagination.page,
          limit: pagination.limit,
        })
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [dispatch, filters, pagination.page, pagination.limit]);

  const handleFilterChange = (field, value) => {
    dispatch(setFilters({ [field]: value }));
  };

  const handleResetFilters = () => {
    dispatch(resetFilters());
  };

  const handleAddToCart = (product) => {
    dispatch(addToCart(product));
  };

  const handlePageChange = (nextPage) => {
    dispatch(setPage(nextPage));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const cartProductIds = useMemo(
    () => new Set(cartItems.map((item) => item._id)),
    [cartItems]
  );

  // Client-side safeguard ensuring sold items never render
  const visibleProducts = useMemo(
    () => items.filter((product) => !product.isSold),
    [items]
  );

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
          {pagination.total} item{pagination.total === 1 ? '' : 's'} available
        </span>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 items-end">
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
            htmlFor={sortId}
            className="block text-xs font-semibold uppercase tracking-wide text-slate-500 mb-1"
          >
            Sort By
          </label>
          <select
            id={sortId}
            value={filters.sort}
            onChange={(e) => handleFilterChange('sort', e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="title_asc">Title: A–Z</option>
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
        <>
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

          <Pagination
            page={pagination.page}
            totalPages={pagination.totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </section>
  );
}
