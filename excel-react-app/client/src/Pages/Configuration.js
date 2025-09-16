import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaCog, FaSave, FaUndo, FaCheck, FaPhone, FaFlag, FaChevronDown, FaBox, FaCogs, FaWrench, FaBars, FaTimes } from "react-icons/fa";
import "./Dashboard.css";

function Configuration() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [activeSection, setActiveSection] = useState('configuration');
  const navigate = useNavigate();

  const [config, setConfig] = useState({
    serverPort: "5000",
    databaseUrl: "localhost:5432",
    maxConnections: "100",
    timeout: "30",
    enableLogging: true,
    debugMode: false
  });

  const [isEditing, setIsEditing] = useState(false);
  const [originalConfig, setOriginalConfig] = useState({...config});

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSectionClick = (section) => {
    setActiveSection(section);
    switch(section) {
      case 'products':
        navigate('/');
        break;
      case 'systems':
        navigate('/systems');
        break;
      case 'configuration':
        // Stay on current page
        break;
      default:
        break;
    }
  };

  const handleInputChange = (key, value) => {
    setConfig(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleSave = () => {
    setOriginalConfig({...config});
    setIsEditing(false);
    // Here you would typically save to backend
  };

  const handleCancel = () => {
    setConfig({...originalConfig});
    setIsEditing(false);
  };

  const toggleBoolean = (key) => {
    setConfig(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  return (
    <div className="dashboard-container">
      {/* Top Header Section */}
      <div className="top-header">
        <div className="top-header-content">
          <div className="contact-info">
            <div className="contact-item">
              <FaPhone className="contact-icon" />
              <span>Business Inquiries: +91 84476 12778</span>
            </div>
            <div className="contact-item">
              <FaPhone className="contact-icon" />
              <span>Customer Service: +91 77788 84719</span>
            </div>
          </div>
          <div className="top-header-right">
            <button className="contact-us-btn">Contact Us</button>
            <div className="region-selector">
              <FaFlag className="flag-icon" />
              <span>US</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav className="main-navigation">
        <div className="nav-content">
          <div className="company-logo">
            <h1>ideaForge</h1>
          </div>
          <div className="nav-menu">
            <div className="nav-item dropdown">
              <span>FLYGHT</span>
              <FaChevronDown className="dropdown-icon" />
            </div>
            <div className="nav-item dropdown">
              <span>Mapping</span>
              <FaChevronDown className="dropdown-icon" />
            </div>
            <div className="nav-item dropdown">
              <span>Security & Surveillance</span>
              <FaChevronDown className="dropdown-icon" />
            </div>
            <div className="nav-item dropdown">
              <span>Investor Relations</span>
              <FaChevronDown className="dropdown-icon" />
            </div>
            <div className="nav-item dropdown">
              <span>Solutions</span>
              <FaChevronDown className="dropdown-icon" />
            </div>
            <div className="nav-item dropdown">
              <span>Careers</span>
              <FaChevronDown className="dropdown-icon" />
            </div>
            <div className="nav-item dropdown">
              <span>Partner</span>
              <FaChevronDown className="dropdown-icon" />
            </div>
            <div className="nav-item dropdown">
              <span>Resources</span>
              <FaChevronDown className="dropdown-icon" />
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content with Sidebar */}
      <div className="main-layout">
        {/* Vertical Sidebar */}
        <aside className={`new-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
          <div className="sidebar-header">
            <h3>Navigation</h3>
            <button className="sidebar-close-btn" onClick={toggleSidebar}>
              <FaTimes />
            </button>
          </div>
          
          <nav className="sidebar-nav">
            <div 
              className={`sidebar-item ${activeSection === 'products' ? 'active' : ''}`}
              onClick={() => handleSectionClick('products')}
            >
              <FaBox className="sidebar-icon" />
              <span>Products</span>
            </div>
            
            <div 
              className={`sidebar-item ${activeSection === 'systems' ? 'active' : ''}`}
              onClick={() => handleSectionClick('systems')}
            >
              <FaCogs className="sidebar-icon" />
              <span>Systems</span>
            </div>
            
            <div 
              className={`sidebar-item ${activeSection === 'configuration' ? 'active' : ''}`}
              onClick={() => handleSectionClick('configuration')}
            >
              <FaWrench className="sidebar-icon" />
              <span>Configuration</span>
            </div>
          </nav>
        </aside>

        {/* Main Content Area */}
        <div className="dashboard-content">
          <main className="dashboard-main">
            <div className="dashboard-title-section">
              <div className="title-content">
                <div className="title-left">
                  <button className="sidebar-toggle-btn" onClick={toggleSidebar}>
                    <FaBars />
                  </button>
                </div>
                <div className="title-center">
                  <h1 className="dashboard-title">Configuration Management</h1>
                  <p className="dashboard-subtitle">
                    Manage system settings and configuration parameters
                  </p>
                </div>
              </div>
            </div>

            {/* Configuration Container */}
            <div className="configuration-container">
              <div className="config-header">
                <h3>System Configuration</h3>
                <div className="config-actions">
                  {!isEditing ? (
                    <button className="edit-btn" onClick={() => setIsEditing(true)}>
                      <FaCog /> Edit Configuration
                    </button>
                  ) : (
                    <>
                      <button className="save-btn" onClick={handleSave}>
                        <FaSave /> Save Changes
                      </button>
                      <button className="cancel-btn" onClick={handleCancel}>
                        <FaUndo /> Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="config-form">
                <div className="config-section">
                  <h4>Server Settings</h4>
                  <div className="config-row">
                    <label>Server Port:</label>
                    <input
                      type="text"
                      className="config-input"
                      value={config.serverPort}
                      onChange={(e) => handleInputChange('serverPort', e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="config-row">
                    <label>Database URL:</label>
                    <input
                      type="text"
                      className="config-input"
                      value={config.databaseUrl}
                      onChange={(e) => handleInputChange('databaseUrl', e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="config-row">
                    <label>Max Connections:</label>
                    <input
                      type="text"
                      className="config-input"
                      value={config.maxConnections}
                      onChange={(e) => handleInputChange('maxConnections', e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                  <div className="config-row">
                    <label>Timeout (seconds):</label>
                    <input
                      type="text"
                      className="config-input"
                      value={config.timeout}
                      onChange={(e) => handleInputChange('timeout', e.target.value)}
                      disabled={!isEditing}
                    />
                  </div>
                </div>

                <div className="config-section">
                  <h4>System Options</h4>
                  <div className="config-row">
                    <label>Enable Logging:</label>
                    <div className="toggle-container">
                      <input
                        type="checkbox"
                        className="config-checkbox"
                        checked={config.enableLogging}
                        onChange={() => toggleBoolean('enableLogging')}
                        disabled={!isEditing}
                      />
                      <label className="toggle-label"></label>
                    </div>
                  </div>
                  <div className="config-row">
                    <label>Debug Mode:</label>
                    <div className="toggle-container">
                      <input
                        type="checkbox"
                        className="config-checkbox"
                        checked={config.debugMode}
                        onChange={() => toggleBoolean('debugMode')}
                        disabled={!isEditing}
                      />
                      <label className="toggle-label"></label>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default Configuration;

