import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { CATEGORIES, errMsg, money } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import ProductImage from "./ProductImage";
import Tilt from "./Tilt";

export default function ProductGrid() {
  const { isAdmin } = useAuth();
  const { count, add } = useCart();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("");
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    api.get("/products")
      .then((r) => setProducts(r.data))
      .catch((e) => setNotice({ type: "error", text: errMsg(e) }))
      .finally(() => setLoading(false));
  }, []);

  const addToCart = async (p) => {
    try {
      await add(p._id, 1);
      setProducts((list) => list.map((x) => (x._id === p._id ? { ...x, stock: x.stock - 1 } : x)));
      setNotice({ type: "success", text: `${p.name} added to your cart.` });
    } catch (e) {
      setNotice({ type: "error", text: errMsg(e) });
    }
  };

  const remove = async (p) => {
    if (!window.confirm(`Delete "${p.name}"? This can't be undone.`)) return;
    try {
      await api.delete(`/products/${p._id}`);
      setProducts((list) => list.filter((x) => x._id !== p._id));
      setNotice({ type: "success", text: `${p.name} deleted.` });
    } catch (e) {
      setNotice({ type: "error", text: errMsg(e) });
    }
  };

  const categories = [...new Set([...CATEGORIES, ...products.map((p) => p.category)])];

  const visible = products
    .filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    .filter((p) => category === "All" || p.category === category)
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0));

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">STUDENTMART STORE</p>
          <h1>Discover Products</h1>
          <p className="muted">Find and explore products available in StudentMart.</p>
        </div>
        <div className="head-actions">
          {isAdmin && <button className="btn-primary" onClick={() => navigate("/add-product")}>+ Add Product</button>}
          <button className="btn-outline" onClick={() => navigate("/cart")}>🛒 Shopping Cart ({count})</button>
        </div>
      </div>

      {notice && <div className={`alert ${notice.type}`}>{notice.text}</div>}

      <div className="filters">
        <input placeholder="Search products by name…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="All">All Categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Sort by Price</option>
          <option value="low">Price: Low to High</option>
          <option value="high">Price: High to Low</option>
        </select>
      </div>

      {loading ? (
        <p className="muted">Loading products…</p>
      ) : visible.length === 0 ? (
        <div className="card empty">
          <h3>No products found</h3>
          <p className="muted">{isAdmin ? "Add your first product to get started." : "Try a different search or category."}</p>
        </div>
      ) : (
        <div className="product-grid">
          {visible.map((p) => (
            <Tilt className="product-card" key={p._id} max={9}>
              <div className="product-img"><ProductImage src={p.image} alt={p.name} /></div>
              <span className="pill">{p.category}</span>
              <h3>{p.name}</h3>
              <p className="muted small clamp">{p.description}</p>
              <div className="price">{money(p.price)}</div>
              <span className={`pill ${p.stock > 0 ? "ok" : "bad"}`}>
                {p.stock > 0 ? `${p.stock} available` : "Out of stock"}
              </span>

              <button className="btn-soft block" onClick={() => navigate(`/products/${p._id}`)}>View Details</button>

              <button className="btn-solid block" disabled={p.stock === 0} onClick={() => addToCart(p)}>
                🛒 Add to Cart
              </button>

              {isAdmin && (
                <div className="admin-actions">
                  <button className="btn-edit" onClick={() => navigate(`/edit-product/${p._id}`)}>Edit</button>
                  <button className="btn-delete" onClick={() => remove(p)}>Delete</button>
                </div>
              )}
            </Tilt>
          ))}
        </div>
      )}
    </>
  );
}