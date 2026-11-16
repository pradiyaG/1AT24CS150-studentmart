import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const { count } = useCart();
  const [products, setProducts] = useState([]);

  useEffect(() => {
    api.get("/products").then((r) => setProducts(r.data)).catch(() => {});
  }, []);

  const units = products.reduce((n, p) => n + p.stock, 0);
  const categories = new Set(products.map((p) => p.category)).size;
  const low = products.filter((p) => p.stock <= 3).length;

  const stats = isAdmin
    ? [
        ["Total products", products.length],
        ["Units in stock", units],
        ["Categories", categories],
        ["Low stock items", low],
      ]
    : [
        ["Products available", products.length],
        ["Categories", categories],
        ["Items in your cart", count],
      ];

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">{isAdmin ? "ADMIN OVERVIEW" : "YOUR OVERVIEW"}</p>
          <h1>Dashboard</h1>
          <p className="muted">
            Welcome back, {user.usn}. {isAdmin ? "Manage the StudentMart catalogue from here." : "Browse products and fill your cart."}
          </p>
        </div>
        <span className="role-pill">{isAdmin ? "Admin" : "Student"}</span>
      </div>

      <div className="stat-grid">
        {stats.map(([label, value]) => (
          <div className="card stat" key={label}>
            <span className="muted">{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
      </div>

      <div className="quick-grid">
        <Link to="/products" className="card quick">
          <h3>Browse products</h3>
          <p className="muted">See everything available in StudentMart.</p>
        </Link>
        {isAdmin ? (
          <Link to="/add-product" className="card quick">
            <h3>Add a product</h3>
            <p className="muted">List a new item with price and stock.</p>
          </Link>
        ) : (
          <Link to="/cart" className="card quick">
            <h3>Open your cart</h3>
            <p className="muted">Review the products you have selected.</p>
          </Link>
        )}
        <Link to="/profile" className="card quick">
          <h3>My profile</h3>
          <p className="muted">View and update your account details.</p>
        </Link>
      </div>
    </>
  );
}
