import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { errMsg, money } from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import ProductImage from "./ProductImage";
import Tilt from "./Tilt";

export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();
  const { add } = useCart();
  const [product, setProduct] = useState(null);
  const [notice, setNotice] = useState(null);

  useEffect(() => {
    api.get(`/products/${id}`)
      .then((r) => setProduct(r.data))
      .catch((e) => setNotice({ type: "error", text: errMsg(e) }));
  }, [id]);

  const addToCart = async () => {
    try {
      await add(product._id, 1);
      setProduct((p) => ({ ...p, stock: p.stock - 1 }));
      setNotice({ type: "success", text: "Added to your cart." });
    } catch (e) {
      setNotice({ type: "error", text: errMsg(e) });
    }
  };

  const remove = async () => {
    if (!window.confirm(`Delete "${product.name}"?`)) return;
    try {
      await api.delete(`/products/${id}`);
      navigate("/products");
    } catch (e) {
      setNotice({ type: "error", text: errMsg(e) });
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">STUDENTMART STORE</p>
          <h1>Product Details</h1>
        </div>
        <button className="btn-outline" onClick={() => navigate("/products")}>← Back to Products</button>
      </div>

      {notice && <div className={`alert ${notice.type}`}>{notice.text}</div>}

      {product && (
        <div className="card details">
          <Tilt className="details-img" max={10}><ProductImage src={product.image} alt={product.name} /></Tilt>
          <div className="details-info">
            <span className="pill">{product.category}</span>
            <h2>{product.name}</h2>
            <p className="muted">{product.description}</p>
            <div className="price big">{money(product.price)}</div>
            <span className={`pill ${product.stock > 0 ? "ok" : "bad"}`}>
              {product.stock > 0 ? `${product.stock} available` : "Out of stock"}
            </span>

            <button className="btn-solid block" disabled={product.stock === 0} onClick={addToCart}>
              🛒 Add to Cart
            </button>
            {isAdmin && (
              <div className="admin-actions">
                <button className="btn-edit" onClick={() => navigate(`/edit-product/${id}`)}>Edit</button>
                <button className="btn-delete" onClick={remove}>Delete</button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}