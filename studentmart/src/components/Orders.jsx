import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api, { errMsg, money } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import ProductImage from "./ProductImage";

const STATUSES = ["Placed", "Processing", "Completed", "Cancelled"];
const statusClass = { Placed: "", Processing: "warn", Completed: "ok", Cancelled: "bad" };

// Student: "My Orders" (own purchases). Admin: "Orders" (everyone's, with status control).
export default function Orders() {
  const { isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const placed = location.state?.placed;

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    api.get(isAdmin ? "/orders" : "/orders/my")
      .then((r) => setOrders(r.data))
      .catch((e) => setNotice({ type: "error", text: errMsg(e) }))
      .finally(() => setLoading(false));
  }, [isAdmin]);

  const changeStatus = async (order, status) => {
    try {
      const { data } = await api.put(`/orders/${order._id}/status`, { status });
      setOrders((list) => list.map((o) => (o._id === order._id ? data : o)));
      setNotice({ type: "success", text: `Order ${order.orderNumber} marked ${status}.` });
    } catch (e) {
      setNotice({ type: "error", text: errMsg(e) });
    }
  };

  const when = (d) =>
    new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">{isAdmin ? "STUDENTMART ADMIN" : "STUDENTMART STORE"}</p>
          <h1>{isAdmin ? "Orders" : "My Orders"}</h1>
          <p className="muted">
            {isAdmin ? "Every order placed by students, saved in the database." : "Everything you have purchased so far."}
          </p>
        </div>
        <button className="btn-outline" onClick={() => navigate("/products")}>← Continue Shopping</button>
      </div>

      {placed && (
        <div className="alert success big-alert">
          🎉 Order placed successfully! Your order number is <b>{placed}</b>.
        </div>
      )}
      {notice && <div className={`alert ${notice.type}`}>{notice.text}</div>}

      {loading ? (
        <p className="muted">Loading orders…</p>
      ) : orders.length === 0 ? (
        <div className="card empty">
          <h3>No orders yet</h3>
          <p className="muted">{isAdmin ? "Orders will appear here once students check out." : "Add products to your cart and place your first order."}</p>
          {!isAdmin && <button className="btn-primary" onClick={() => navigate("/products")}>Browse products</button>}
        </div>
      ) : (
        <div className="orders">
          {orders.map((o) => (
            <div className="card order-card" key={o._id}>
              <div className="order-head">
                <div>
                  <h3>{o.orderNumber}</h3>
                  <p className="muted small">{when(o.createdAt)}</p>
                  {isAdmin && o.user && (
                    <p className="small"><b>{o.user.usn}</b> · {o.user.email}</p>
                  )}
                </div>
                <span className={`pill ${statusClass[o.status]}`}>{o.status}</span>
              </div>

              <div className="order-items">
                {o.items.map((i, idx) => (
                  <div className="order-line" key={idx}>
                    <div className="order-thumb"><ProductImage src={i.image} alt={i.name} /></div>
                    <div className="order-name">
                      <b>{i.name}</b>
                      <span className="muted small">{i.category}</span>
                    </div>
                    <span className="muted">{i.quantity} × {money(i.price)}</span>
                    <b>{money(i.price * i.quantity)}</b>
                  </div>
                ))}
              </div>

              <div className="order-foot">
                <span className="muted">{o.totalItems} item{o.totalItems === 1 ? "" : "s"}</span>
                {isAdmin && (
                  <select
                    className="status-select"
                    value={o.status}
                    disabled={o.status === "Cancelled"}
                    onChange={(e) => changeStatus(o, e.target.value)}
                  >
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                )}
                <span className="order-total">Total <b>{money(o.totalAmount)}</b></span>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}