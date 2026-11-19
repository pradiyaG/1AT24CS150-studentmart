
import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import Logo from "./Logo";

export default function Layout() {
  const { isAdmin } = useAuth();
  const { count } = useCart();

  const link = ({ isActive }) =>
    `nav-link${isActive ? " active" : ""}`;

  return (
    <div className="app">

      {/* SIDEBAR */}
      <aside className="sidebar">

        {/* BRAND */}
        <div className="brand">
          <Logo size={46} />

          <div>
            <div className="brand-name">StudentMart</div>

            <div className="brand-sub">
              {isAdmin ? "Admin space" : "Your student space"}
            </div>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>

        {/* NAVIGATION */}
        <nav className="nav">

          <NavLink to="/dashboard" className={link}>
            <i>▦</i>
            Dashboard
          </NavLink>

          <NavLink to="/profile" className={link}>
            <i>⚇</i>
            My Profile
          </NavLink>

          <NavLink to="/edit" className={link}>
            <i>✎</i>
            Edit Profile
          </NavLink>

          <NavLink to="/products" className={link}>
            <i>▤</i>
            Products
          </NavLink>

          {/* ADMIN ONLY NAVIGATION */}

          {isAdmin && (
            <>
              <NavLink to="/add-product" className={link}>
                <i>＋</i>
                Add Product
              </NavLink>

              <NavLink to="/customers" className={link}>
                <i>♙</i>
                Customers
              </NavLink>
            </>
          )}

          <NavLink to="/cart" className={link}>
            <i>🛒</i>
            Shopping Cart ({count})
          </NavLink>

          <NavLink to="/orders" className={link}>
            <i>▣</i>
            {isAdmin ? "Orders" : "My Orders"}
          </NavLink>

        </nav>

        {/* LOGOUT */}
        <NavLink to="/logout" className="nav-link logout">
          <i>↪</i>
          Logout
        </NavLink>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main">
        <Outlet />
      </main>

    </div>
  );
}
