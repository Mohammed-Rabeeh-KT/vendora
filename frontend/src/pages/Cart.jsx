import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { removeFromCart } from "../features/cart/cartSlice";
import Pagination from "../components/Pagination";

const ITEMS_PER_PAGE = 5;
const FALLBACK_IMAGE =
  "https://placehold.co/200x200/1e293b/f8fafc?text=Item";

export default function Cart() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector((state) => state.cart.items);
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(items.length / ITEMS_PER_PAGE));
  const currentPage = Math.min(page, totalPages);

  const paginatedItems = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return items.slice(start, start + ITEMS_PER_PAGE);
  }, [items, currentPage]);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + Number(item.price), 0),
    [items]
  );

  if (items.length === 0) {
    return (
      <section className="max-w-3xl mx-auto py-16 px-4 text-center">
        <div className="bg-white rounded-2xl border border-slate-200 p-10 shadow-sm">
          <h1 className="text-2xl font-bold text-slate-900">
            Your Cart is Empty
          </h1>
          <p className="text-slate-500 text-sm mt-2">
            Explore listings and add items you want to purchase.
          </p>
          <Link
            to="/"
            className="inline-block mt-6 px-6 py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition"
          >
            Browse Products
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto py-8 px-4">
      <h1 className="text-2xl font-bold text-slate-900 mb-6">
        Shopping Cart ({items.length} item{items.length === 1 ? "" : "s"})
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {paginatedItems.map((item) => (
            <div
              key={item._id}
              className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm"
            >
              <div className="flex items-center gap-4">
                <img
                  src={item.imageUrl || FALLBACK_IMAGE}
                  alt={item.title}
                  onError={(e) => {
                    e.currentTarget.src = FALLBACK_IMAGE;
                  }}
                  className="w-20 h-20 rounded-lg object-cover bg-slate-100 shrink-0"
                />
                <div>
                  <span className="text-xs font-medium text-indigo-600">
                    {item.category}
                  </span>
                  <h2 className="font-semibold text-slate-900">{item.title}</h2>
                  <p className="text-sm font-bold text-slate-700 mt-1">
                    ₹{Number(item.price).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => dispatch(removeFromCart(item._id))}
                  className="text-sm text-red-600 hover:text-red-700 font-medium cursor-pointer"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>

        {/* Summary Card */}
        <aside className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>
          <div className="mt-4 space-y-2 text-sm text-slate-600 border-b border-slate-200 pb-4">
            <div className="flex justify-between">
              <span>Items ({items.length})</span>
              <span>₹{subtotal.toLocaleString("en-IN")}</span>
            </div>
            <div className="flex justify-between">
              <span>Platform Fee</span>
              <span className="text-emerald-600 font-medium">Free</span>
            </div>
          </div>

          <div className="flex justify-between items-center text-base font-bold text-slate-900 mt-4">
            <span>Total</span>
            <span>₹{subtotal.toLocaleString("en-IN")}</span>
          </div>

          <button
            type="button"
            onClick={() => navigate("/checkout")}
            className="mt-6 w-full py-3 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm transition cursor-pointer"
          >
            Proceed to Checkout
          </button>
        </aside>
      </div>
    </section>
  );
}
