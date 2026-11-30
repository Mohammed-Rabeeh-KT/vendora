import { useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearAuthSuccess, logoutUser } from "../features/auth/authSlice";

export default function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, token, successMessage } = useSelector((state) => state.auth);
  const cartCount = useSelector((state) => state.cart.items.length);

  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => {
      dispatch(clearAuthSuccess());
    }, 4000);
    return () => clearTimeout(timer);
  }, [successMessage, dispatch]);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? "text-indigo-600" : "text-slate-600 hover:text-slate-900"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <nav className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <NavLink
            to="/"
            className="text-xl font-extrabold tracking-tight text-indigo-600"
          >
            Vendora
          </NavLink>

          <div className="flex items-center gap-5 sm:gap-6">
            <NavLink to="/" end className={linkClass}>
              Explore
            </NavLink>

            <NavLink to="/sell" className={linkClass}>
              Sell
            </NavLink>

            {token && (
              <>
                <NavLink to="/my-listings" className={linkClass}>
                  My Listings
                </NavLink>
                <NavLink to="/my-orders" className={linkClass}>
                  My Orders
                </NavLink>
              </>
            )}

            <NavLink to="/cart" className={linkClass}>
              <span className="inline-flex items-center gap-1.5">
                Cart
                {cartCount > 0 && (
                  <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-indigo-600 text-white">
                    {cartCount}
                  </span>
                )}
              </span>
            </NavLink>

            {token ? (
              <div className="flex items-center gap-3 pl-3 border-l border-slate-200">
                <NavLink
                  to="/profile"
                  className={({ isActive }) =>
                    `text-sm font-medium hidden sm:inline transition ${
                      isActive
                        ? "text-indigo-600"
                        : "text-slate-700 hover:text-indigo-600"
                    }`
                  }
                >
                  Hi, {user?.name || "Member"}
                </NavLink>
                <NavLink
                  to="/profile"
                  className="text-sm font-medium text-slate-700 hover:text-indigo-600 sm:hidden"
                >
                  Profile
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition cursor-pointer"
                >
                  Logout
                </button>
              </div>
            ) : (
              <NavLink
                to="/login"
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition"
              >
                Login
              </NavLink>
            )}
          </div>
        </nav>
      </header>

      {successMessage && (
        <div className="max-w-7xl w-full mx-auto px-4 pt-4">
          <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 shadow-sm">
            <span>{successMessage}</span>
            <button
              type="button"
              onClick={() => dispatch(clearAuthSuccess())}
              className="text-emerald-700 hover:text-emerald-900 font-bold cursor-pointer"
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
