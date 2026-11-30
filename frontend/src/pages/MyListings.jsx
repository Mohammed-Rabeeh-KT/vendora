import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import Pagination from "../components/Pagination";
import {
  fetchMyListings,
  setMyListingsPage,
  setMyListingsStatus,
} from "../features/products/productsSlice";

const FALLBACK_IMAGE =
  "https://placehold.co/400x300/1e293b/f8fafc?text=No+Image";

const STATUS_TABS = ["All", "Available", "Sold"];

export default function MyListings() {
  const dispatch = useDispatch();
  const {
    myListings,
    myListingsPagination,
    myListingsSummary,
    myListingsStatus,
    loading,
    error,
  } = useSelector((state) => state.products);

  useEffect(() => {
    dispatch(
      fetchMyListings({
        page: myListingsPagination.page,
        limit: myListingsPagination.limit,
        status: myListingsStatus,
      })
    );
  }, [
    dispatch,
    myListingsPagination.page,
    myListingsPagination.limit,
    myListingsStatus,
  ]);

  return (
    <section className="max-w-6xl mx-auto py-8 px-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Listings & Sales
          </h1>
          <p className="text-sm text-slate-500">
            View full details of your listed products and see who bought your
            sold items.
          </p>
        </div>

        <Link
          to="/sell"
          className="px-4 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition text-center shrink-0"
        >
          + Post New Listing
        </Link>
      </div>

      {/* Summary & Status Filter Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Total Listings
          </p>
          <p className="text-2xl font-bold text-slate-900 mt-1">
            {myListingsSummary.totalCount}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Active / Available
          </p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">
            {myListingsSummary.availableCount}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
            Sold Items
          </p>
          <p className="text-2xl font-bold text-indigo-600 mt-1">
            {myListingsSummary.soldCount}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 mb-6">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => dispatch(setMyListingsStatus(tab))}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
              myListingsStatus === tab
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading && (
        <div className="py-16 text-center text-slate-500 text-sm">
          Loading your listings...
        </div>
      )}

      {!loading && error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {!loading && !error && myListings.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">
            No listings found
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {myListingsStatus === "All"
              ? "You haven't posted any products yet."
              : `You have no ${myListingsStatus.toLowerCase()} listings.`}
          </p>
          <Link
            to="/sell"
            className="inline-block mt-5 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
          >
            Post a Product
          </Link>
        </div>
      )}

      {!loading && !error && myListings.length > 0 && (
        <>
          <div className="space-y-4">
            {myListings.map((product) => (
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
                  <span
                    className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-bold ${
                      product.isSold
                        ? "bg-red-600 text-white"
                        : "bg-emerald-600 text-white"
                    }`}
                  >
                    {product.isSold ? "SOLD" : "AVAILABLE"}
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

                    <p className="text-xs text-slate-400 mt-2">
                      Listed on{" "}
                      {new Date(product.createdAt).toLocaleDateString("en-IN", {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </p>
                  </div>

                  {/* Buyer Details Area for Sold Products */}
                  {product.isSold ? (
                    <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                        Buyer Details
                      </p>
                      {product.buyer ? (
                        <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                          <div>
                            <span className="font-semibold text-slate-900">
                              {product.buyer.name}
                            </span>
                            <span className="text-slate-600 ml-2">
                              ({product.buyer.email})
                            </span>
                          </div>
                          {product.soldAt && (
                            <span className="text-xs text-slate-500">
                              Purchased on{" "}
                              {new Date(product.soldAt).toLocaleDateString(
                                "en-IN",
                                {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                }
                              )}
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-600 mt-1">
                          Marked as sold (buyer record unavailable).
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
                      <Link
                        to={`/products/${product._id}`}
                        className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50 text-sm font-medium"
                      >
                        View Details
                      </Link>
                      <Link
                        to={`/sell/${product._id}`}
                        className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-sm font-medium transition"
                      >
                        Edit Listing
                      </Link>
                    </div>
                  )}
                </div>
              </article>
            ))}
          </div>

          <Pagination
            page={myListingsPagination.page}
            totalPages={myListingsPagination.totalPages}
            onPageChange={(nextPage) => dispatch(setMyListingsPage(nextPage))}
          />
        </>
      )}
    </section>
  );
}
