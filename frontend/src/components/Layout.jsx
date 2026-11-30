import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../features/auth/authSlice';

export default function Layout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user, token } = useSelector((state) => state.auth);
  const cartCount = useSelector((state) => state.cart.items.length);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const linkClass = ({ isActive }) =>
    `text-sm font-medium transition ${
      isActive ? 'text-indigo-600' : 'text-slate-600 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
        <nav className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <NavLink to="/" className="text-xl font-extrabold tracking-tight text-indigo-600">
            Vendora
          </NavLink>

          <div className="flex items-center gap-6">
            <NavLink to="/" end className={linkClass}>
              Explore
            </NavLink>

            <NavLink to="/sell" className={linkClass}>
              Sell
            </NavLink>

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
                <span className="text-sm text-slate-700 font-medium hidden sm:inline">
                  Hi, {user?.name || 'Member'}
                </span>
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

      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
}
