import React from "react";
import { useNavigate } from "react-router-dom";
import { FaHome, FaBox } from "react-icons/fa";
import "./Payload.css";

function Payload() {
  const navigate = useNavigate();

  const back = () => navigate("/dashboard");

  return (
    <div className="payload-container">
      <header className="payload-header">
        <div className="header-content">
          <button onClick={back} className="nav-btn dashboard-btn">
            <FaHome /> Dashboard
          </button>
          <div className="header-title">
            <h1>Payload Management</h1>
            <p>Manage and configure payload systems</p>
          </div>
          <div style={{ width: 200 }}></div>
        </div>
      </header>

      <main className="payload-main">
        <div className="payload-content">
          <div className="payload-card">
            <div className="payload-header-section">
              <FaBox className="payload-icon" />
              <h2>Payload Systems</h2>
            </div>
            <div className="payload-info">
              <p>This is the Payload management page where you can configure and manage payload systems for your drones.</p>
              <div className="payload-features">
                <div className="feature-item">
                  <h3>Camera Systems</h3>
                  <p>Configure camera payloads for aerial photography and videography</p>
                </div>
                <div className="feature-item">
                  <h3>Sensor Integration</h3>
                  <p>Manage various sensors and data collection devices</p>
                </div>
                <div className="feature-item">
                  <h3>Communication Modules</h3>
                  <p>Set up communication and telemetry systems</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="payload-footer">
        <p>© 2024 Product Dashboard - Payload Management System</p>
      </footer>
    </div>
  );
}

export default Payload;

