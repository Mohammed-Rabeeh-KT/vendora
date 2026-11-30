import { useEffect, useMemo, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import {
  processCheckout,
  resetCheckout,
} from "../features/checkout/checkoutSlice";
import { clearCart } from "../features/cart/cartSlice";
import Pagination from "../components/Pagination";

const ITEMS_PER_PAGE = 5;

export default function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const redirectTimerRef = useRef(null);
  const [page, setPage] = useState(1);

  const items = useSelector((state) => state.cart.items);
  const { status, error } = useSelector((state) => state.checkout);

  const totalPages = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return items.slice(start, start + ITEMS_PER_PAGE);
  }, [items, currentPage]);

  const totalAmount = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.price), 0),
    [items]
  );

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) {
        clearTimeout(redirectTimerRef.current);
      }
      dispatch(resetCheckout());
    };
  }, [dispatch]);

  const handleConfirmPurchase = async () => {
    const productIds = items.map((item) => item._id);
    const result = await dispatch(processCheckout(productIds));

    if (!result.error) {
      dispatch(clearCart());
      redirectTimerRef.current = setTimeout(() => {
        navigate("/", { replace: true });
      }, 3000);
    }
  };

  if (status === "succeeded") {
    return (
      <section className="max-w-lg mx-auto py-16 px-4 text-center">
        <div className="bg-white rounded-2xl border border-emerald-200 p-8 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto text-xl font-bold">
            ✓
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mt-4">
            Order Confirmed!
          </h1>
          <p className="text-slate-600 text-sm mt-2">
            Your items have been marked as sold. Redirecting you back to Explore
            in 3 seconds...
          </p>
          <Link
            to="/"
            className="inline-block mt-6 px-5 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium"
          >
            Back to Explore Now
          </Link>
        </div>
      </section>
    );
  }

  if (items.length === 0) {
    return (
      <section className="max-w-lg mx-auto py-16 px-4 text-center">
        <div className="bg-white rounded-2xl border border-slate-200 p-8 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">
            Nothing to Checkout
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            Add products to your cart before checking out.
          </p>
          <Link
            to="/"
            className="inline-block mt-6 px-5 py-2.5 rounded-lg bg-indigo-600 text-white text-sm font-medium"
          >
            Go to Explore
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-2xl mx-auto py-8 px-4">
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Confirm Checkout</h1>
        <p className="text-slate-500 text-sm mt-1">
          Completing checkout will mark these items as sold and remove them from
          public listings.
        </p>

        {status === "failed" && error && (
          <div className="mt-4 p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm">
            {error}
          </div>
        )}

        <ul className="mt-6 divide-y divide-slate-200 border-t border-b border-slate-200">
          {paginatedItems.map((item) => (
            <li
              key={item._id}
              className="py-3 flex items-center justify-between text-sm"
            >
              <span className="font-medium text-slate-900">{item.title}</span>
              <span className="font-semibold text-slate-900">
                ₹{Number(item.price).toLocaleString("en-IN")}
              </span>
            </li>
          ))}
        </ul>

        <Pagination
          page={currentPage}
          totalPages={totalPages}
          onPageChange={setPage}
        />

        <div className="flex justify-between items-center text-lg font-bold text-slate-900 mt-5">
          <span>Total Payable</span>
          <span>₹{totalAmount.toLocaleString("en-IN")}</span>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <Link
            to="/cart"
            className="px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 text-sm font-medium hover:bg-slate-50"
          >
            Back to Cart
          </Link>
          <button
            type="button"
            onClick={handleConfirmPurchase}
            disabled={status === "loading"}
            className="px-6 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white text-sm font-medium transition cursor-pointer disabled:cursor-not-allowed"
          >
            {status === "loading" ? "Processing..." : "Complete Purchase"}
          </button>
        </div>
      </div>
    </section>
  );
}
