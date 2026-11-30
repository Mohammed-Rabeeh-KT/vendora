import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Pagination from "../components/Pagination";
import {
  fetchMyOrders,
  setMyOrdersPage,
} from "../features/products/productsSlice";

const FALLBACK_IMAGE =
  "https://placehold.co/400x300/1e293b/f8fafc?text=No+Image";

export default function MyOrders() {
  const dispatch = useDispatch();
  const {
    myOrders,
    myOrdersPagination,
    myOrdersSummary,
    loading,
    error,
  } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(
      fetchMyOrders({
        page: myOrdersPagination.page,
        limit: myOrdersPagination.limit,
      })
    );
  }, [dispatch, myOrdersPagination.page, myOrdersPagination.limit]);

  return (
    <section className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Orders</h1>
          <p className="text-sm text-slate-500">
            All second-hand items you have purchased on Vendora.
          </p>
        </div>

        <Link
          to="/"
          className="px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition text-center shrink-0"
        >
          Explore More Items
        </Link>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Total Purchased Items
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {myOrdersSummary.totalOrders}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Total Spent
          </p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">
            ₹{Number(myOrdersSummary.totalSpent).toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {loading && (
        <div className="py-16 text-center text-slate-500 text-sm">
          Loading your orders...
        </div>
      )}

      {!loading && error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {!loading && !error && myOrders.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">No orders yet</h2>
          <p className="text-sm text-slate-500 mt-1">
            Items you purchase at checkout will appear here.
          </p>
          <Link
            to="/"
            className="inline-block mt-5 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
          >
            Browse Marketplace
          </Link>
        </div>
      )}

      {!loading && !error && myOrders.length > 0 && (
        <>
          <div className="space-y-4">
            {myOrders.map((product) => (
              <article
                key={product._id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-4"
              >
                <Link
                  to={`/products/${product._id}`}
                  className="block relative h-48 md:h-auto bg-slate-100"
                >
                  <img
                    src={product.imageUrl || FALLBACK_IMAGE}
                    alt={product.title}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMAGE;
                    }}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-600 text-white">
                    PURCHASED
                  </span>
                </Link>

                <div className="md:col-span-3 p-5 sm:p-6 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
                          {product.category}
                        </span>
                        <Link
                          to={`/products/${product._id}`}
                          className="block text-xl font-bold text-slate-900 hover:text-indigo-600 transition mt-0.5"
                        >
                          {product.title}
                        </Link>
                      </div>
                      <span className="text-xl font-extrabold text-indigo-600">
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 mt-3 leading-relaxed">
                      {product.description}
                    </p>

                    {product.soldAt && (
                      <p className="text-xs text-slate-400 mt-2">
                        Purchased on{" "}
                        {new Date(product.soldAt).toLocaleDateString("en-IN", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                        })}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm">
                      <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Seller Details
                      </p>
                      {product.seller ? (
                        <p className="mt-1 text-slate-800">
                          <span className="font-semibold">
                            {product.seller.name}
                          </span>{" "}
                          <span className="text-slate-500">
                            ({product.seller.email})
                          </span>
                        </p>
                      ) : (
                        <p className="mt-1 text-slate-500">
                          Seller account no longer active
                        </p>
                      )}
                    </div>

                    <Link
                      to={`/products/${product._id}`}
                      className="px-4 py-2 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 text-sm font-medium"
                    >
                      View Product
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <Pagination
            page={myOrdersPagination.page}
            totalPages={myOrdersPagination.totalPages}
            onPageChange={(nextPage) => dispatch(setMyOrdersPage(nextPage))}
          />
        </>
      )}
    </section>
  );
}
