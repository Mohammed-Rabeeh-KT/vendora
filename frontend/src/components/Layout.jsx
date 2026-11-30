import { NavLink, Outlet } from "react-router-dom";

function Layout() {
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
          <NavLink to="/login" className="btn-outline">
            Login
          </NavLink>
        </nav>
      </header>

      <main className="main-content">
        {/* Child route component renders right here */}
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;
