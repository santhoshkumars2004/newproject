import React, { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import api from "../api";
import { FaUser, FaLock, FaArrowLeft, FaUserPlus } from "react-icons/fa";
//import backgroundImg from "../assets/background.jpg"; // replace with your local image path

function Register() {
  const { role } = useParams(); // "user" or "admin"
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    
    // Client-side validation
    if (!form.username.trim()) {
      setError("Please enter a username");
      return;
    }
    
    if (!form.password.trim()) {
      setError("Please enter a password");
      return;
    }
    
    if (form.username.length < 3) {
      setError("Username must be at least 3 characters long");
      return;
    }
    
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }
    
    try {
      setLoading(true);
      const res = await api.post(`/api/auth/register/${role}`, {
        username: form.username.trim(),
        password: form.password,
      });
      alert(res.data.message);
      navigate("/login"); // redirect to login after register
    } catch (err) {
      const errorMessage = err.response?.data?.error || "Registration failed. Please try again.";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #99F972 0%, #66cc52 50%, #ffffff 100%)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "20px",
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background Pattern */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: `
            radial-gradient(circle at 20% 80%, rgba(153, 249, 114, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 80% 20%, rgba(255, 255, 255, 0.1) 0%, transparent 50%),
            radial-gradient(circle at 40% 40%, rgba(153, 249, 114, 0.05) 0%, transparent 50%)
          `,
          pointerEvents: "none",
        }}
      />

      {/* Floating Elements */}
      <div
        style={{
          position: "absolute",
          top: "15%",
          left: "8%",
          width: "50px",
          height: "50px",
          background: "rgba(255, 255, 255, 0.2)",
          borderRadius: "50%",
          animation: "float 7s ease-in-out infinite",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: "25%",
          right: "12%",
          width: "35px",
          height: "35px",
          background: "rgba(153, 249, 114, 0.3)",
          borderRadius: "50%",
          animation: "float 9s ease-in-out infinite reverse",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: "25%",
          left: "15%",
          width: "70px",
          height: "70px",
          background: "rgba(255, 255, 255, 0.15)",
          borderRadius: "50%",
          animation: "float 11s ease-in-out infinite",
        }}
      />

      {/* Register Card */}
      <div
        style={{
          background: "rgba(255, 255, 255, 0.95)",
          borderRadius: "24px",
          padding: "48px",
          width: "100%",
          maxWidth: "420px",
          boxShadow: "0 25px 50px rgba(153, 249, 114, 0.15)",
          backdropFilter: "blur(20px)",
          border: "2px solid rgba(153, 249, 114, 0.2)",
          position: "relative",
          zIndex: 10,
        }}
      >
        {/* Card Glow Effect */}
        <div
          style={{
            position: "absolute",
            top: "-2px",
            left: "-2px",
            right: "-2px",
            bottom: "-2px",
            background: "linear-gradient(135deg, #99F972, #66cc52, #ffffff)",
            borderRadius: "26px",
            zIndex: -1,
            opacity: 0.1,
          }}
        />
        {/* Header */}
        <div style={{ textAlign: "center", marginBottom: "36px" }}>
          <div
            style={{
              width: "70px",
              height: "70px",
              background: "linear-gradient(135deg, #99F972 0%, #66cc52 100%)",
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 20px",
              boxShadow: "0 10px 25px rgba(153, 249, 114, 0.3)",
              position: "relative",
            }}
          >
            <FaUserPlus style={{ color: "#000", fontSize: "28px", fontWeight: "bold" }} />
            <div
              style={{
                position: "absolute",
                top: "-5px",
                right: "-5px",
                width: "20px",
                height: "20px",
                background: "#66cc52",
                borderRadius: "50%",
                border: "3px solid white",
                animation: "pulse 2s infinite",
              }}
            />
          </div>
          <h1
            style={{
              margin: "0 0 12px 0",
              fontSize: "32px",
              fontWeight: "800",
              color: "#1f2937",
              letterSpacing: "-0.8px",
              background: "linear-gradient(135deg, #99F972, #66cc52)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Create Account
          </h1>
          <p
            style={{
              margin: "0",
              fontSize: "16px",
              color: "#6b7280",
              fontWeight: "500",
              lineHeight: "1.5",
            }}
          >
            Join us and start your journey
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <div
            style={{
              background: "linear-gradient(135deg, #fef2f2, #fee2e2)",
              border: "2px solid #fecaca",
              borderRadius: "16px",
              padding: "16px 20px",
              marginBottom: "24px",
              display: "flex",
              alignItems: "center",
              gap: "12px",
              animation: "shake 0.5s ease-in-out",
            }}
          >
            <div
              style={{
                width: "24px",
                height: "24px",
                background: "linear-gradient(135deg, #ef4444, #dc2626)",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "white",
                fontSize: "14px",
                fontWeight: "bold",
                boxShadow: "0 2px 8px rgba(239, 68, 68, 0.3)",
              }}
            >
              !
            </div>
            <span style={{ color: "#dc2626", fontSize: "15px", fontWeight: "600" }}>
              {error}
            </span>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          style={{ display: "flex", flexDirection: "column", gap: "24px" }}
        >
          {/* Username Field */}
          <div style={{ position: "relative" }}>
            <label
              style={{
                display: "block",
                fontSize: "15px",
                fontWeight: "600",
                color: "#374151",
                marginBottom: "8px",
              }}
            >
              Username
            </label>
            <div style={{ position: "relative" }}>
              <FaUser
                style={{
                  position: "absolute",
                  left: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#99F972",
                  fontSize: "18px",
                  zIndex: 2,
                }}
              />
              <input
                type="text"
                name="username"
                placeholder="Choose a username"
                value={form.username}
                onChange={handleChange}
                required
                style={{
                  width: "100%",
                  padding: "16px 16px 16px 52px",
                  borderRadius: "16px",
                  border: "2px solid #e5e7eb",
                  fontSize: "16px",
                  background: "#f9fafb",
                  transition: "all 0.3s ease",
                  outline: "none",
                  boxSizing: "border-box",
                  fontWeight: "500",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#99F972";
                  e.target.style.background = "#ffffff";
                  e.target.style.boxShadow = "0 0 0 4px rgba(153, 249, 114, 0.1)";
                  e.target.style.transform = "translateY(-1px)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e5e7eb";
                  e.target.style.background = "#f9fafb";
                  e.target.style.boxShadow = "none";
                  e.target.style.transform = "translateY(0)";
                }}
              />
            </div>
          </div>

          {/* Password Field */}
          <div style={{ position: "relative" }}>
            <label
              style={{
                display: "block",
                fontSize: "15px",
                fontWeight: "600",
                color: "#374151",
                marginBottom: "8px",
              }}
            >
              Password
            </label>
            <div style={{ position: "relative" }}>
              <FaLock
                style={{
                  position: "absolute",
                  left: "16px",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "#99F972",
                  fontSize: "18px",
                  zIndex: 2,
                }}
              />
              <input
                type="password"
                name="password"
                placeholder="Create a password"
                value={form.password}
                onChange={handleChange}
                required
                style={{
                  width: "100%",
                  padding: "16px 16px 16px 52px",
                  borderRadius: "16px",
                  border: "2px solid #e5e7eb",
                  fontSize: "16px",
                  background: "#f9fafb",
                  transition: "all 0.3s ease",
                  outline: "none",
                  boxSizing: "border-box",
                  fontWeight: "500",
                }}
                onFocus={(e) => {
                  e.target.style.borderColor = "#99F972";
                  e.target.style.background = "#ffffff";
                  e.target.style.boxShadow = "0 0 0 4px rgba(153, 249, 114, 0.1)";
                  e.target.style.transform = "translateY(-1px)";
                }}
                onBlur={(e) => {
                  e.target.style.borderColor = "#e5e7eb";
                  e.target.style.background = "#f9fafb";
                  e.target.style.boxShadow = "none";
                  e.target.style.transform = "translateY(0)";
                }}
              />
            </div>
          </div>

          {/* Register Button */}
          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "16px",
              background: loading
                ? "#9ca3af"
                : "linear-gradient(135deg, #99F972 0%, #66cc52 100%)",
              color: loading ? "#6b7280" : "#000",
              border: "none",
              borderRadius: "16px",
              fontSize: "17px",
              fontWeight: "700",
              cursor: loading ? "not-allowed" : "pointer",
              transition: "all 0.3s ease",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "10px",
              boxShadow: loading 
                ? "0 4px 12px rgba(156, 163, 175, 0.2)"
                : "0 6px 20px rgba(153, 249, 114, 0.3)",
              position: "relative",
              overflow: "hidden",
            }}
            onMouseOver={(e) => {
              if (!loading) {
                e.target.style.transform = "translateY(-2px)";
                e.target.style.boxShadow = "0 8px 25px rgba(153, 249, 114, 0.4)";
              }
            }}
            onMouseOut={(e) => {
              if (!loading) {
                e.target.style.transform = "translateY(0)";
                e.target.style.boxShadow = "0 6px 20px rgba(153, 249, 114, 0.3)";
              }
            }}
          >
            {loading ? (
              <>
                <div
                  style={{
                    width: "18px",
                    height: "18px",
                    border: "2px solid rgba(0,0,0,0.3)",
                    borderTop: "2px solid #000",
                    borderRadius: "50%",
                    animation: "spin 1s linear infinite",
                  }}
                ></div>
                Creating Account...
              </>
            ) : (
              <>
                Create Account
                <div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: "-100%",
                    width: "100%",
                    height: "100%",
                    background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent)",
                    transition: "left 0.5s ease",
                  }}
                />
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div style={{ textAlign: "center", marginTop: "32px", paddingTop: "24px", borderTop: "2px solid #f3f4f6" }}>
          <p style={{ margin: "0", fontSize: "15px", color: "#6b7280", fontWeight: "500" }}>
            Already have an account?{" "}
            <Link
              to="/login"
              style={{
                color: "#99F972",
                textDecoration: "none",
                fontWeight: "700",
                transition: "all 0.3s ease",
                position: "relative",
              }}
              onMouseOver={(e) => {
                e.target.style.color = "#66cc52";
                e.target.style.textShadow = "0 2px 4px rgba(153, 249, 114, 0.3)";
              }}
              onMouseOut={(e) => {
                e.target.style.color = "#99F972";
                e.target.style.textShadow = "none";
              }}
            >
              Sign in here
            </Link>
          </p>
        </div>
      </div>

      {/* CSS Animations */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
          
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
          }
          
          @keyframes pulse {
            0%, 100% { transform: scale(1); opacity: 1; }
            50% { transform: scale(1.1); opacity: 0.8; }
          }
          
          @keyframes shake {
            0%, 100% { transform: translateX(0); }
            25% { transform: translateX(-5px); }
            75% { transform: translateX(5px); }
          }
          
          button:hover div:last-child {
            left: 100%;
          }
        `}
      </style>
    </div>
  );
}

export default Register;
