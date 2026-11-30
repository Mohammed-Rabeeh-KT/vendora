import { useEffect } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearAuthSuccess, logoutUser } from "../features/auth/authSlice";

export default function AdminLayout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, successMessage } = useSelector((state) => state.auth);

  useEffect(() => {
    if (!successMessage) return;
    const timer = setTimeout(() => {
      dispatch(clearAuthSuccess());
    }, 4000);
    return () => clearTimeout(timer);
  }, [successMessage, dispatch]);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate("/admin/login", { replace: true });
  };

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? "text-indigo-400" : "text-slate-300 hover:text-white"
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900">
      <header className="sticky top-0 z-30 bg-slate-900 border-b border-slate-800">
        <nav className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <NavLink
            to="/admin/users"
            className="text-xl font-extrabold tracking-tight text-white"
          >
            Vendora <span className="text-indigo-400">Admin</span>
          </NavLink>

          <div className="flex items-center gap-6">
            <NavLink to="/admin/users" className={linkClass}>
              Users
            </NavLink>
            <NavLink to="/admin/products" className={linkClass}>
              Products
            </NavLink>

            <div className="flex items-center gap-3 pl-4 border-l border-slate-700">
              <span className="text-sm text-slate-300 font-medium hidden sm:inline">
                {user?.name || "Admin"}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition cursor-pointer"
              >
                Logout
              </button>
            </div>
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
