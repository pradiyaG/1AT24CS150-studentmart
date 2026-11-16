import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Layout() {
  const { isAdmin } = useAuth();
  const { count } = useCart();

  const link = ({ isActive }) => `nav-link${isActive ? " active" : ""}`;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="logo">S</div>
          <div>
            <div className="brand-name">StudentMart</div>
            <div className="brand-sub">{isAdmin ? "Admin space" : "Your student space"}</div>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <nav className="nav">
          <NavLink to="/dashboard" className={link}><i>▦</i>Dashboard</NavLink>
          <NavLink to="/profile" className={link}><i>⚇</i>My Profile</NavLink>
          <NavLink to="/edit" className={link}><i>✎</i>Edit Profile</NavLink>
          <NavLink to="/products" className={link}><i>▤</i>Products</NavLink>
          {isAdmin && (
            <NavLink to="/add-product" className={link}><i>＋</i>Add Product</NavLink>
          )}
          <NavLink to="/cart" className={link}><i>🛒</i>Shopping Cart ({count})</NavLink>
        </nav>

        <NavLink to="/logout" className="nav-link logout"><i>↪</i>Logout</NavLink>
      </aside>

      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}