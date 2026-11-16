import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { CATEGORIES, errMsg } from "../utils/api";

const EMPTY = { name: "", category: CATEGORIES[0], price: "", stock: "", description: "", image: "" };

// Admin only. /add-product = create, /edit-product/:id = modify
export default function ProductForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!isEdit) return setForm(EMPTY);
    api.get(`/products/${id}`)
      .then(({ data }) =>
        setForm({
          name: data.name, category: data.category, price: data.price,
          stock: data.stock, description: data.description, image: data.image || "",
        })
      )
      .catch((e) => setError(errMsg(e)));
  }, [id, isEdit]);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isEdit) await api.put(`/products/${id}`, form);
      else await api.post("/products", form);
      navigate("/products");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  const options = CATEGORIES.includes(form.category) ? CATEGORIES : [...CATEGORIES, form.category];

  return (
    <form className="card product-form" onSubmit={submit}>
      <p className="eyebrow center-text">STUDENTMART STORE</p>
      <h1 className="center-text">{isEdit ? "Edit Product" : "Add New Product"}</h1>
      <p className="muted center-text">Enter product information, pricing and available stock.</p>

      {error && <div className="alert error">{error}</div>}

      <div className="field"><label>Product Name *</label>
        <input name="name" placeholder="Enter product name" value={form.name} onChange={change} required /></div>
      <div className="field"><label>Category *</label>
        <select name="category" value={form.category} onChange={change}>
          {options.map((c) => <option key={c}>{c}</option>)}
        </select></div>
      <div className="field"><label>Price (₹) *</label>
        <input type="number" min="0" step="0.01" name="price" placeholder="Enter product price" value={form.price} onChange={change} required /></div>
      <div className="field"><label>Available Stock *</label>
        <input type="number" min="0" step="1" name="stock" placeholder="Enter available quantity" value={form.stock} onChange={change} required /></div>
      <div className="field"><label>Description *</label>
        <textarea rows="4" name="description" placeholder="Describe your product" value={form.description} onChange={change} required /></div>
      <div className="field"><label>Product Image URL</label>
        <input name="image" placeholder="Paste an image URL (optional)" value={form.image} onChange={change} /></div>

      <button className="btn-primary block" disabled={busy}>
        {busy ? "Saving…" : isEdit ? "Update Product →" : "Add Product →"}
      </button>
    </form>
  );
}
