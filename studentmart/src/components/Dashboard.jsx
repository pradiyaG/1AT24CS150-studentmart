import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { money } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import Tilt from "./Tilt";

export default function Dashboard() {
  const { user, isAdmin } = useAuth();
  const { count } = useCart();
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.get("/products").then((r) => setProducts(r.data)).catch(() => {});
    api.get(isAdmin ? "/orders" : "/orders/my").then((r) => setOrders(r.data)).catch(() => {});
  }, [isAdmin]);

  const units = products.reduce((n, p) => n + p.stock, 0);
  const valid = orders.filter((o) => o.status !== "Cancelled");
  const amount = money(valid.reduce((n, o) => n + o.totalAmount, 0));

  const stats = isAdmin
    ? [
        ["Total products", products.length],
        ["Units in stock", units],
        ["Total orders", orders.length],
        ["Revenue", amount],
      ]
    : [
        ["Products available", products.length],
        ["Items in your cart", count],
        ["Orders placed", orders.length],
        ["Total spent", amount],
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
          <Tilt className="card stat" key={label} max={8}>
            <span className="muted z1">{label}</span>
            <strong className="z2">{value}</strong>
          </Tilt>
        ))}
      </div>

      <div className="quick-grid">
        <Tilt as={Link} to="/products" className="card quick" max={8}>
          <h3>Browse products</h3>
          <p className="muted">See everything available in StudentMart.</p>
        </Tilt>
        {isAdmin ? (
  <>
    <Tilt
      as={Link}
      to="/add-product"
      className="card quick"
      max={8}
    >
      <h3>Add a product</h3>
      <p className="muted">
        List a new item with price and stock.
      </p>
    </Tilt>

    <Tilt
      as={Link}
      to="/customers"
      className="card quick"
      max={8}
    >
      <h3>Manage customers</h3>
      <p className="muted">
        View registered students and their account details.
      </p>
    </Tilt>
  </>
) : (
          <Tilt as={Link} to="/cart" className="card quick" max={8}>
            <h3>Open your cart</h3>
            <p className="muted">Review the products you have selected.</p>
          </Tilt>
        )}
        <Tilt as={Link} to="/orders" className="card quick" max={8}>
          <h3>{isAdmin ? "View orders" : "My orders"}</h3>
          <p className="muted">{isAdmin ? "See what students have purchased." : "Track everything you have bought."}</p>
        </Tilt>
      </div>
    </>
  );
}