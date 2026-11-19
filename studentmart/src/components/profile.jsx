import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import Tilt from "./Tilt";

export default function Profile() {
  const { user, updateUser, isAdmin } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    api.get("/auth/me").then((r) => updateUser(r.data)).catch(() => {});
  }, []);

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h1>My Profile</h1>
        </div>
        <button className="btn-primary" onClick={() => navigate("/edit")}>✎ Edit Profile</button>
      </div>

      <div className="profile-grid">
        <Tilt className="card profile-card" max={7}>
          <div className="avatar">{user.usn?.[0]?.toUpperCase()}</div>
          <h3>{user.usn}</h3>
          <p className="muted small">{user.email}</p>
          <span className="pill ok">● Account active</span>
          {isAdmin && <span className="pill admin">Admin</span>}
          <div className="divider" />
          <Link to="/edit" className="link-strong">Edit your details →</Link>
        </Tilt>

        <div className="card">
          <p className="eyebrow center-text">PERSONAL INFORMATION</p>
          <h2 className="center-text">Account details</h2>
          <div className="rows">
            <div className="row"><span className="muted">USN</span><b>{user.usn}</b></div>
            <div className="row"><span className="muted">Email address</span><b>{user.email}</b></div>
            <div className="row"><span className="muted">Phone number</span><b>{user.phone || "Not added"}</b></div>
            <div className="row"><span className="muted">Address</span><b>{user.address || "Not added"}</b></div>
          </div>
          <Link to="/edit" state={{ tab: "password" }} className="soft-link">⬨ Change account password →</Link>
        </div>
      </div>
    </>
  );
}