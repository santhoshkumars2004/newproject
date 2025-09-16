import React from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function AdminDesign() {
  const navigate = useNavigate();

  const topNavStyle = {
    position: "absolute",
    top: 20,
    right: 24,
    display: "flex",
    gap: 20,
    fontSize: 16,
    alignItems: "center",
  };

  const navLinkStyle = {
    color: "#111827",
    textDecoration: "none",
    cursor: "pointer",
  };

  const shapeStyle = {
    position: "absolute",
    background: "#ffffff",
    boxShadow: "0 10px 25px rgba(0,0,0,0.06)",
    borderRadius: 16,
  };

  const logout = async () => {
    try { await api.post("/api/auth/logout"); } catch (_) {}
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    navigate("/login/admin", { replace: true });
  };

  return (
    <div style={{ position: "relative", minHeight: "100vh", background: "#ffffff", overflow: "hidden" }}>
      <div style={topNavStyle}>
        <span style={navLinkStyle} onClick={() => navigate("/login/admin")}>Login</span>
        <span style={navLinkStyle} onClick={() => navigate("/register/admin")}>Signup</span>
        <button onClick={logout} style={{ padding: "8px 14px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#fff", cursor: "pointer" }}>Logout</button>
      </div>

      {/* Left floating shapes */}
      <div style={{ ...shapeStyle, left: 24, top: 80, width: 56, height: 56, borderRadius: 16 }} />
      <div style={{ ...shapeStyle, left: 30, top: 180, width: 44, height: 44, transform: "rotate(45deg)", borderRadius: 10, opacity: 0.7 }} />
      <div style={{ ...shapeStyle, left: 24, bottom: 120, width: 70, height: 70, borderRadius: "50%", opacity: 0.8 }} />

      {/* Right floating shapes */}
      <div style={{ ...shapeStyle, right: 24, top: 140, width: 64, height: 64, borderRadius: 16 }} />
      <div style={{ ...shapeStyle, right: 48, bottom: 160, width: 56, height: 56, borderRadius: 16, opacity: 0.9 }} />

      {/* Hero content */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: "100vh", textAlign: "center", padding: 24 }}>
        <div>
          <h1 style={{ fontSize: 64, lineHeight: 1.05, margin: 0, color: "#0f172a", fontWeight: 800 }}>Product</h1>
          <h1 style={{ fontSize: 64, lineHeight: 1.05, marginTop: 6, color: "#0f172a", fontWeight: 800 }}>MasterSheet</h1>
          <p style={{ marginTop: 22, color: "#4b5563", maxWidth: 700, marginLeft: "auto", marginRight: "auto", fontSize: 18 }}>
            Streamline your product management with our innovative marksheet solution
          </p>
          <div style={{ marginTop: 36 }}>
            <button
              onClick={() => navigate("/admin")}
              style={{
                background: "#111827",
                color: "#ffffff",
                border: "none",
                padding: "14px 26px",
                borderRadius: 14,
                fontSize: 18,
                fontWeight: 700,
                cursor: "pointer",
                boxShadow: "0 20px 40px rgba(0,0,0,0.08)",
              }}
            >
              Get Started
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminDesign;


