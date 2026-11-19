import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errMsg } from "../utils/api";
import Logo from "./Logo";
import Shapes from "./Shapes";
import Tilt from "./Tilt";

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ usn: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) return setError("Passwords do not match.");
    setBusy(true);
    try {
      await api.post("/auth/register", { usn: form.usn.trim(), email: form.email.trim(), password: form.password });
      navigate("/login");
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page">
      <Shapes />
      <Tilt as="form" max={5} className="auth-card" onSubmit={submit}>
        <div className="brand center">
          <Logo size={56} />
          <div>
            <div className="brand-name">StudentMart</div>
            <div className="brand-sub">Your student space</div>
          </div>
        </div>

        <p className="eyebrow">GET STARTED</p>
        <h1 className="auth-title">Create your account</h1>
        <p className="muted">Join StudentMart to browse and shop products.</p>

        {error && <div className="alert error">{error}</div>}

        <div className="field">
          <label>University Seat Number (USN)</label>
          <input name="usn" placeholder="Enter your USN" value={form.usn} onChange={change} required />
        </div>
        <div className="field">
          <label>Email address</label>
          <input type="email" name="email" placeholder="you@example.com" value={form.email} onChange={change} required />
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" name="password" placeholder="At least 6 characters" value={form.password} onChange={change} required />
        </div>
        <div className="field">
          <label>Confirm password</label>
          <input type="password" name="confirm" placeholder="Re-enter your password" value={form.confirm} onChange={change} required />
        </div>

        <button className="btn-primary block" disabled={busy}>
          {busy ? "Creating account…" : "Create Account →"}
        </button>
        <p className="auth-foot">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </Tilt>
    </div>
  );
}