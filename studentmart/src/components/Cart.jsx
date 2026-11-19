import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { errMsg, money } from "../utils/api";
import { useCart } from "../context/CartContext";
import ProductImage from "./ProductImage";

export default function Cart() {
  const { items, count, update, remove, clear, reload } = useCart();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [placing, setPlacing] = useState(false);

  const guard = async (fn) => {
    setError("");
    try { await fn(); } catch (e) { setError(errMsg(e)); }
  };

  // Saves the cart as an order in the database, then empties the cart
  const placeOrder = async () => {
    setError("");
    setPlacing(true);
    try {
      const { data } = await api.post("/orders");
      await reload();
      navigate("/orders", { state: { placed: data.orderNumber } });
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setPlacing(false);
    }
  };

  const total = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">STUDENTMART STORE</p>
          <h1>Shopping Cart 🛒</h1>
          <p className="muted">Review and manage your selected products.</p>
        </div>
        <button className="btn-outline" onClick={() => navigate("/products")}>← Continue Shopping</button>
      </div>

      {error && <div className="alert error">{error}</div>}

      <div className="cart-layout">
        <div className="card cart-list">
          {items.length === 0 && (
            <div className="empty">
              <h3>Your cart is empty</h3>
              <p className="muted">Add a few products and they'll show up here.</p>
              <button className="btn-primary" onClick={() => navigate("/products")}>Browse products</button>
            </div>
          )}

          {items.map(({ product, quantity }) => (
            <div className="cart-item" key={product._id}>
              <div className="cart-thumb"><ProductImage src={product.image} alt={product.name} /></div>
              <div className="cart-info">
                <span className="pill">{product.category}</span>
                <h3>{product.name}</h3>
                <p className="muted">{money(product.price)} each</p>
                <small className="stock-note">Available stock: {product.stock}</small>
                <div className="qty">
                  <button disabled={quantity <= 1} onClick={() => guard(() => update(product._id, quantity - 1))}>−</button>
                  <span>{quantity}</span>
                  <button disabled={product.stock <= 0} onClick={() => guard(() => update(product._id, quantity + 1))}>+</button>
                </div>
              </div>
              <div className="cart-price">
                <b>{money(product.price * quantity)}</b>
                <button className="link-danger" onClick={() => guard(() => remove(product._id))}>Remove</button>
              </div>
            </div>
          ))}
        </div>

        <div className="card summary">
          <h2>Order Summary</h2>
          <div className="row"><span className="muted">Total Items</span><span>{count}</span></div>
          <div className="row"><span className="muted">Subtotal</span><span>{money(total)}</span></div>
          <div className="row total"><span>Total</span><b>{money(total)}</b></div>
          <button className="btn-primary block" disabled={items.length === 0 || placing} onClick={placeOrder}>
            {placing ? "Placing order…" : "Place Order →"}
          </button>
          <button className="btn-danger block" disabled={items.length === 0} onClick={() => guard(clear)}>Clear Cart</button>
        </div>
      </div>
    </>
  );
}