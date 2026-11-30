import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../features/auth/authSlice";

function Layout() {
  const { user, token } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate("/login");
  };

  return (
    <div className="app-shell">
      <header className="navbar">
        <NavLink to="/" className="brand">
          Vendora<span>.</span>
        </NavLink>

        <nav className="nav-links">
          <NavLink to="/" end>
            Explore
          </NavLink>
          <NavLink to="/sell">Sell Item</NavLink>
          <NavLink to="/cart">Cart</NavLink>

          {token && user ? (
            <div className="nav-user">
              <span className="user-badge">Hi, {user.name.split(" ")[0]}</span>
              <button onClick={handleLogout} className="btn-outline">
                Logout
              </button>
            </div>
          ) : (
            <NavLink to="/login" className="btn-primary">
              Login
            </NavLink>
          )}
        </nav>
      </header>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
