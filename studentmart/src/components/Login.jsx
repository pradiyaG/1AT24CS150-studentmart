import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errMsg } from "../utils/api";
import Logo from "./Logo";
import Shapes from "./Shapes";
import Tilt from "./Tilt";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [role, setRole] = useState("user");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(email.trim(), password, role);
      navigate("/dashboard");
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

        <p className="eyebrow">WELCOME BACK</p>
        <h1 className="auth-title">Welcome back!</h1>
        <p className="muted">Sign in to continue to your student portal.</p>

        <div className="segmented" role="tablist">
          <button type="button" className={role === "user" ? "on" : ""} onClick={() => setRole("user")}>
            Student login
          </button>
          <button type="button" className={role === "admin" ? "on" : ""} onClick={() => setRole("admin")}>
            Admin login
          </button>
        </div>

        {error && <div className="alert error">{error}</div>}

        <div className="field">
          <label>Email address</label>
          <input type="email" placeholder="you@example.com" value={email}
            onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="field">
          <label>Password</label>
          <input type="password" placeholder="Enter your password" value={password}
            onChange={(e) => setPassword(e.target.value)} required />
        </div>

        <button className="btn-primary block" disabled={busy}>
          {busy ? "Signing in…" : "Sign In →"}
        </button>

        {role === "user" && (
          <p className="auth-foot">
            New to StudentMart? <Link to="/register">Create an account</Link>
          </p>
        )}
      </Tilt>
    </div>
  );
}