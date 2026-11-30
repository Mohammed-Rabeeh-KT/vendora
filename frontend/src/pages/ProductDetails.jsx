import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useParams } from "react-router-dom";
import {
  fetchProductById,
  clearSelectedProduct,
} from "../features/products/productsSlice";
import { addToCart } from "../features/cart/cartSlice";

const FALLBACK_IMAGE =
  "https://placehold.co/800x600/1e293b/f8fafc?text=No+Image";

export default function ProductDetails() {
  const { id } = useParams();
  const dispatch = useDispatch();

  const { selectedProduct: product, loading, error } = useSelector(
    (state) => state.products
  );
  const { user } = useSelector((state) => state.auth);
  const cartItems = useSelector((state) => state.cart.items);

  useEffect(() => {
    dispatch(fetchProductById(id));
    return () => {
      dispatch(clearSelectedProduct());
    };
  }, [dispatch, id]);

  if (loading) {
    return (
      <section className="max-w-5xl mx-auto py-16 px-4 text-center text-slate-500">
        Loading product details...
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="max-w-xl mx-auto py-16 px-4 text-center">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">
            Product Unavailable
          </h1>
          <p className="text-sm text-red-600 mt-2">
            {error || "Could not find this product."}
          </p>
          <Link
            to="/"
            className="inline-block mt-6 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
          >
            Back to Explore
          </Link>
        </div>
      </section>
    );
  }

  const currentUserId = user?._id || user?.id;
  const sellerId = product.seller?._id || product.seller;
  const isOwner = Boolean(currentUserId && sellerId && currentUserId === sellerId);
  const isInCart = cartItems.some((item) => item._id === product._id);

  return (
    <section className="max-w-5xl mx-auto py-8 px-4">
      <Link
        to="/"
        className="inline-flex items-center text-sm font-medium text-indigo-600 hover:underline mb-6"
      >
        ← Back to Explore
      </Link>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <div className="relative bg-slate-100 min-h-72 md:min-h-96">
          <img
            src={product.imageUrl || FALLBACK_IMAGE}
            alt={product.title}
            onError={(e) => {
              e.currentTarget.src = FALLBACK_IMAGE;
            }}
            className="w-full h-full object-cover"
          />
          <span className="absolute top-4 left-4 bg-slate-900/80 text-white text-xs font-medium px-3 py-1 rounded-full">
            {product.category}
          </span>
          {product.isSold && (
            <span className="absolute top-4 right-4 bg-red-600 text-white text-xs font-bold px-3 py-1 rounded-full">
              SOLD
            </span>
          )}
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
              {product.title}
            </h1>
            <p className="text-2xl font-extrabold text-indigo-600 mt-3">
              ₹{Number(product.price).toLocaleString("en-IN")}
            </p>

            <div className="mt-6">
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                Description
              </h2>
              <p className="text-slate-700 text-sm leading-relaxed mt-2 whitespace-pre-line">
                {product.description}
              </p>
            </div>

            <div className="mt-6 pt-5 border-t border-slate-100 space-y-1.5 text-sm text-slate-600">
              {product.seller?.name && (
                <p>
                  <span className="font-medium text-slate-800">Seller:</span>{" "}
                  {product.seller.name}
                </p>
              )}
              {product.seller?.email && (
                <p>
                  <span className="font-medium text-slate-800">Contact:</span>{" "}
                  {product.seller.email}
                </p>
              )}
              {product.createdAt && (
                <p className="text-xs text-slate-400">
                  Listed on{" "}
                  {new Date(product.createdAt).toLocaleDateString("en-IN", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              )}
            </div>

            {isOwner && product.isSold && product.buyer && (
              <div className="mt-5 rounded-xl border border-indigo-200 bg-indigo-50/70 p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-indigo-700">
                  Buyer Details
                </p>
                <p className="text-sm font-semibold text-slate-900 mt-1">
                  {product.buyer.name}
                </p>
                <p className="text-sm text-slate-600">{product.buyer.email}</p>
                {product.soldAt && (
                  <p className="text-xs text-slate-500 mt-1">
                    Purchased on{" "}
                    {new Date(product.soldAt).toLocaleDateString("en-IN", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mt-8">
            {product.isSold ? (
              <div className="w-full py-3 px-4 rounded-lg bg-slate-100 text-slate-500 font-medium text-sm text-center">
                This item has already been sold
              </div>
            ) : isOwner ? (
              <Link
                to={`/sell/${product._id}`}
                className="block w-full text-center py-3 px-4 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-medium text-sm transition"
              >
                Edit Listing
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => dispatch(addToCart(product))}
                disabled={isInCart}
                className={`w-full py-3 px-4 rounded-lg font-medium text-sm transition ${
                  isInCart
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 cursor-default"
                    : "bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                }`}
              >
                {isInCart ? "Added to Cart ✓" : "Add to Cart"}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
