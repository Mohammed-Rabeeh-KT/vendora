import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useDispatch, useSelector } from "react-redux";
import Pagination from "../components/Pagination";
import {
  clearAdminMessages,
  deleteAdminProduct,
  fetchAdminProducts,
  setAdminProductFilters,
  setAdminProductPage,
  updateAdminProduct,
} from "../features/admin/adminSlice";

const CATEGORIES = [
  "All",
  "Electronics",
  "Vehicles",
  "Furniture",
  "Fashion",
  "Books",
  "Sports",
  "Other",
];

const PRODUCT_CATEGORIES = CATEGORIES.filter((c) => c !== "All");
const FALLBACK_IMAGE =
  "https://placehold.co/120x120/1e293b/f8fafc?text=No+Image";

export default function AdminProducts() {
  const dispatch = useDispatch();
  const {
    products,
    productPagination,
    productFilters,
    loading,
    actionLoading,
    error,
    successMessage,
  } = useSelector((state) => state.admin);

  const [editingProduct, setEditingProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    const timer = setTimeout(() => {
      dispatch(
        fetchAdminProducts({
          page: productPagination.page,
          limit: productPagination.limit,
          ...productFilters,
        })
      );
    }, 300);
    return () => clearTimeout(timer);
  }, [
    dispatch,
    productPagination.page,
    productPagination.limit,
    productFilters,
  ]);

  useEffect(() => {
    return () => {
      dispatch(clearAdminMessages());
    };
  }, [dispatch]);

  const openEditModal = (product) => {
    dispatch(clearAdminMessages());
    setEditingProduct(product);
    reset({
      title: product.title,
      category: product.category,
      price: product.price,
      imageUrl: product.imageUrl,
      description: product.description,
      isSold: Boolean(product.isSold),
    });
  };

  const closeEditModal = () => {
    setEditingProduct(null);
  };

  const onSubmitProduct = async (formData) => {
    if (!editingProduct) return;
    const payload = {
      ...formData,
      price: Number(formData.price),
      isSold: Boolean(formData.isSold),
    };

    const res = await dispatch(
      updateAdminProduct({ id: editingProduct._id, productData: payload })
    );
    if (!res.error) {
      closeEditModal();
    }
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    const res = await dispatch(deleteAdminProduct(productToDelete._id));
    if (!res.error) {
      setProductToDelete(null);
      dispatch(
        fetchAdminProducts({
          page: productPagination.page,
          limit: productPagination.limit,
          ...productFilters,
        })
      );
    }
  };

  return (
    <section className="max-w-7xl mx-auto py-8 px-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Admin — Product Management
          </h1>
          <p className="text-sm text-slate-500">
            Review, edit, mark sold/available, or remove marketplace listings.
          </p>
        </div>
        <span className="text-sm text-slate-600 font-medium">
          {productPagination.total} listing
          {productPagination.total === 1 ? "" : "s"} total
        </span>
      </div>

      {/* Status Banners */}
      {successMessage && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800">
          <span>{successMessage}</span>
          <button
            type="button"
            onClick={() => dispatch(clearAdminMessages())}
            className="font-bold text-emerald-700 hover:text-emerald-900 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {error && !editingProduct && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => dispatch(clearAdminMessages())}
            className="font-bold text-red-700 hover:text-red-900 cursor-pointer"
          >
            ×
          </button>
        </div>
      )}

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 grid grid-cols-1 sm:grid-cols-4 gap-4">
        <input
          type="text"
          value={productFilters.search}
          onChange={(e) =>
            dispatch(setAdminProductFilters({ search: e.target.value }))
          }
          placeholder="Search by title or description..."
          className="sm:col-span-2 rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <select
          value={productFilters.category}
          onChange={(e) =>
            dispatch(setAdminProductFilters({ category: e.target.value }))
          }
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat === "All" ? "All Categories" : cat}
            </option>
          ))}
        </select>

        <select
          value={productFilters.status}
          onChange={(e) =>
            dispatch(setAdminProductFilters({ status: e.target.value }))
          }
          className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <option value="All">All Statuses</option>
          <option value="Available">Available</option>
          <option value="Sold">Sold</option>
        </select>
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-slate-500 text-sm">
            Loading products...
          </div>
        ) : products.length === 0 ? (
          <div className="py-16 text-center text-slate-500 text-sm">
            No matching products found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="py-3.5 px-4">Product</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Seller</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {products.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.imageUrl || FALLBACK_IMAGE}
                          alt={p.title}
                          onError={(e) => {
                            e.currentTarget.src = FALLBACK_IMAGE;
                          }}
                          className="w-12 h-12 rounded-lg object-cover bg-slate-100 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-slate-900 truncate max-w-xs">
                            {p.title}
                          </p>
                          <p className="text-xs text-slate-400 truncate max-w-xs">
                            {p.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">{p.category}</td>
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      ₹{Number(p.price).toLocaleString("en-IN")}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600">
                      {p.seller?.name || "Deleted User"}
                      {p.seller?.email && (
                        <span className="block text-xs text-slate-400">
                          {p.seller.email}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          p.isSold
                            ? "bg-red-50 text-red-700 border border-red-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}
                      >
                        {p.isSold ? "Sold" : "Available"}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEditModal(p)}
                        className="px-3 py-1.5 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-medium cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          dispatch(clearAdminMessages());
                          setProductToDelete(p);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 text-xs font-medium cursor-pointer"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Pagination
        page={productPagination.page}
        totalPages={productPagination.totalPages}
        onPageChange={(nextPage) => dispatch(setAdminProductPage(nextPage))}
      />

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-lg w-full p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold text-slate-900">Edit Product</h2>
            <p className="text-xs text-slate-500 mt-1">
              Update listing details or availability status.
            </p>

            {error && (
              <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                {error}
              </div>
            )}

            <form
              onSubmit={handleSubmit(onSubmitProduct)}
              className="mt-5 space-y-4"
              noValidate
            >
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  {...register("title", {
                    required: "Title is required",
                    minLength: {
                      value: 3,
                      message: "Minimum 3 characters required",
                    },
                  })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.title && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.title.message}
                  </p>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Category *
                  </label>
                  <select
                    {...register("category", {
                      required: "Category is required",
                    })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {PRODUCT_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    step="any"
                    {...register("price", {
                      required: "Price is required",
                      valueAsNumber: true,
                      validate: (val) =>
                        (!Number.isNaN(val) && val > 0) ||
                        "Price must be positive",
                    })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  {errors.price && (
                    <p className="text-red-600 text-xs mt-1">
                      {errors.price.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Image URL *
                </label>
                <input
                  type="text"
                  {...register("imageUrl", {
                    required: "Image URL is required",
                    pattern: {
                      value: /^(https?:\/\/.+|data:image\/[a-zA-Z0-9.+-]+;base64,.+)/i,
                      message: "Must be a valid http(s) or image data URL",
                    },
                  })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.imageUrl && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.imageUrl.message}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  {...register("description", {
                    required: "Description is required",
                    minLength: {
                      value: 10,
                      message: "Minimum 10 characters required",
                    },
                  })}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                {errors.description && (
                  <p className="text-red-600 text-xs mt-1">
                    {errors.description.message}
                  </p>
                )}
              </div>

              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  {...register("isSold")}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                />
                Mark as Sold (hides from public marketplace)
              </label>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeEditModal}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={actionLoading}
                  className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-sm font-medium cursor-pointer"
                >
                  {actionLoading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Product Confirmation Modal */}
      {productToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 px-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-xl max-w-md w-full p-6">
            <h2 className="text-lg font-bold text-slate-900">
              Confirm Delete Product
            </h2>
            <p className="text-sm text-slate-600 mt-2">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-slate-900">
                {productToDelete.title}
              </span>
              ? This action cannot be undone.
            </p>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setProductToDelete(null)}
                disabled={actionLoading}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={actionLoading}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 disabled:bg-red-300 text-white text-sm font-medium cursor-pointer"
              >
                {actionLoading ? "Deleting..." : "Delete Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
