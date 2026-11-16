import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api, { errMsg } from "../utils/api";
import { useAuth } from "../context/AuthContext";

export default function Edit() {
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [tab, setTab] = useState(location.state?.tab === "password" ? "password" : "details");
  const [form, setForm] = useState({ usn: user.usn, email: user.email, phone: user.phone || "", address: user.address || "" });
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [notice, setNotice] = useState(null);
  const [busy, setBusy] = useState(false);

  const switchTab = (t) => { setTab(t); setNotice(null); };

  const saveDetails = async (e) => {
    e.preventDefault();
    setNotice(null);
    setBusy(true);
    try {
      const { data } = await api.put("/auth/profile", form);
      updateUser(data);
      setNotice({ type: "success", text: "Profile updated." });
    } catch (err) {
      setNotice({ type: "error", text: errMsg(err) });
    } finally {
      setBusy(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setNotice(null);
    if (pw.newPassword !== pw.confirm) return setNotice({ type: "error", text: "New passwords do not match." });
    setBusy(true);
    try {
      await api.put("/auth/password", { currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
      setNotice({ type: "success", text: "Password updated." });
    } catch (err) {
      setNotice({ type: "error", text: errMsg(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className="page-head">
        <div>
          <p className="eyebrow">ACCOUNT SETTINGS</p>
          <h1>Edit Profile</h1>
        </div>
        <button className="btn-primary" onClick={() => navigate("/profile")}>View Profile</button>
      </div>

      <div className="card form-card">
        <div className="segmented wide">
          <button type="button" className={tab === "details" ? "on" : ""} onClick={() => switchTab("details")}>✎ Profile Details</button>
          <button type="button" className={tab === "password" ? "on" : ""} onClick={() => switchTab("password")}>⬨ Change Password</button>
        </div>

        {notice && <div className={`alert ${notice.type}`}>{notice.text}</div>}

        {tab === "details" ? (
          <form onSubmit={saveDetails} className="narrow">
            <p className="muted center-text small">Keep your student information accurate and up to date.</p>
            <div className="field"><label>University Seat Number (USN)</label>
              <input value={form.usn} onChange={(e) => setForm({ ...form, usn: e.target.value })} required /></div>
            <div className="field"><label>Email address</label>
              <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
            <div className="field"><label>Phone number (optional)</label>
              <input placeholder="Add your phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div className="field"><label>Address (optional)</label>
              <textarea rows="3" placeholder="Add your address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} /></div>
            <button className="btn-primary block" disabled={busy}>{busy ? "Saving…" : "Save Changes →"}</button>
          </form>
        ) : (
          <form onSubmit={savePassword} className="narrow">
            <p className="muted center-text small">Use a strong password you don't use elsewhere.</p>
            <div className="field"><label>Current password</label>
              <input type="password" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} required /></div>
            <div className="field"><label>New password</label>
              <input type="password" minLength="6" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} required /></div>
            <div className="field"><label>Confirm new password</label>
              <input type="password" minLength="6" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required /></div>
            <button className="btn-primary block" disabled={busy}>{busy ? "Updating…" : "Update Password →"}</button>
          </form>
        )}
      </div>
    </>
  );
}
