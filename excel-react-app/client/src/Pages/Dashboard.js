import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaSearch, FaChevronLeft, FaChevronRight, FaChevronDown, FaPhone, FaFlag, FaPause, FaPlay, FaBox, FaCogs, FaWrench, FaBars, FaTimes, FaUser, FaSignOutAlt, FaPlus } from "react-icons/fa";
import "./Dashboard.css";
import CompareModal from "./CompareModal";
import AddVariantModal from "../components/AddVariantModal";
import { useAuth } from "../contexts/AuthContext";

function Dashboard() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('products');
  const [showCompare, setShowCompare] = useState(false);
  const [showAddVariant, setShowAddVariant] = useState(false);
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();

  const products = [
    {
      id: 1,
      name: "Ryno",
      image: "https://www.mavdrones.com/wp-content/uploads/2024/03/ideaforge-RYNO-01.jpg",
      description: "Electric scooter with modern design"
    },
    {
      id: 2,
      name: "Q6 V2",
      image: "https://www.mavdrones.com/wp-content/uploads/2024/03/ideaforge-Q6-01.jpg",
      description: "Emphasizes trust, endurance, and technical versatility—crucial for mapping & inspection missions."
    },
    {
      id: 3,
      name: "SWITCH",
      image: "https://d2llikhal5te33.cloudfront.net/wpdronenews/wp-content/uploads/2025/02/250209_ideaforge_00-860x484.jpg",
      description: "Evokes innovation and adaptability—perfect for showcasing durability and advanced performance."
    },
    {
      id: 4,
      name: "Netra V4",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT4j4LiP1MPgQIXLA3JlGcyEhU-eS0CqXOmxg&s",
      description: "Sustainable electric vehicle solution"
    },
    {
      id: 5,
      name: "Netra V4 Pro",
      image: "https://images.unsplash.com/photo-1613665813446-82a78c468a1d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      description: "High-capacity energy storage system"
    },
    {
      id: 5,
      name: "Q6",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQxqDAwC3KWIbn36YSaXEgHTgACtSJpMgRwHw&s",
      description: "High-capacity energy storage system"
    },
    {
      id: 5,
      name: "Netra V3+",
      image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSFSJ1NYZwp_onpVP5npNTDmAZBh_Kqq-wI5Q&s",
      description: "High-capacity energy storage system"
    },
    {
      id: 5,
      name: "Q4i",
      image: "https://www.mavdrones.com/wp-content/uploads/2024/03/ideaforge-Q4i-01.jpg",
      description: "High-capacity energy storage system"
    },
    {
      id: 5,
      name: "Ninja",
      image: "https://www.mavdrones.com/wp-content/uploads/2024/03/ideaforge-NINJA-01.jpg",
      description: "High-capacity energy storage system"
    },
    {
      id: 5,
      name: "Ryno Lite",
      image: "https://images.unsplash.com/photo-1613665813446-82a78c468a1d?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80",
      description: "High-capacity energy storage system"
    }
  ];

  // Product variants data for comparison
  const productVariants = [
    {
      category: "Main Products",
      products: [
        { name: "SWITCH", route: "/switch-detail", color: "#667eea" },
        { name: "RYNO", route: "/ryno-detail", color: "#764ba2" },
        { name: "Q6 V2", route: "/q6v2-detail", color: "#f093fb" },
        { name: "Q6", route: "/q6-detail", color: "#4facfe" }
      ]
    },
    {
      category: "Netra Series",
      products: [
        { name: "Netra V3+", route: "/netra-v3plus-detail", color: "#43e97b" },
        { name: "Netra V4", route: "/netra-v4-detail", color: "#fa709a" },
        { name: "Netra V4 PRO", route: "/netra-v4-pro-detail", color: "#a8edea" }
      ]
    },
    {
      category: "Other Variants",
      products: [
        { name: "Q4i", route: "/q4i-detail", color: "#ffecd2" },
        { name: "Ninja", route: "/ninja-detail", color: "#d299c2" },
        { name: "Ryno Lite", route: "/ryno-lite-detail", color: "#667eea" }
      ]
    }
  ];

  // Compare handlers
  const handleCompareConfirm = (keys) => {
    setShowCompare(false);
    if (!keys || keys.length === 0) return;
    const query = encodeURIComponent(keys.join(","));
    navigate(`/compare?variants=${query}`);
  };

  // Auto-play functionality
  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        setCurrentIndex((prevIndex) => 
          prevIndex === products.length - 1 ? 0 : prevIndex + 1
        );
      }, 4000); // Change slide every 4 seconds
    }
    return () => clearInterval(interval);
  }, [isPlaying, products.length]);

  const nextSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === products.length - 1 ? 0 : prevIndex + 1
    );
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => 
      prevIndex === 0 ? products.length - 1 : prevIndex - 1
    );
  };

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleSectionClick = (section) => {
    if (section === 'payload') {
      navigate('/payload');
      return;
    }
    // Keep user on Dashboard and filter list by section
    setActiveSection(section);
  };

  const handleSearch = (e) => {
    setSearchQuery(e.target.value);
  };

  // Filter products based on search query
  const filteredProducts = products.filter(product => 
    product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    product.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Section-specific filters
  const sectionFilters = {
    products: null,
    hybrid: ['switch'],
    quad: ['q4i', 'q6 v2', 'q6', 'netra v3+', 'netra v4', 'netra v4 pro', 'ryno', 'ryno lite'],
    zolt: ['zolt']
  };

  const isInActiveSection = (name) => {
    const keywords = sectionFilters[activeSection];
    if (!keywords || keywords.length === 0) return true;
    const lower = String(name).toLowerCase();
    return keywords.some((k) => lower.includes(k));
  };

  const visibleProducts = filteredProducts.filter((p) => isInActiveSection(p.name));

  const toggleDropdown = (dropdown) => {
    setActiveDropdown(activeDropdown === dropdown ? null : dropdown);
  };

  const closeDropdowns = () => {
    setActiveDropdown(null);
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
            <button 
              className="compare-btn-top"
              onClick={() => setShowCompare(true)}
              title="Compare Products"
            >
              Compare Products
            </button>
            <button className="contact-us-btn">Contact Us</button>
            <div className="region-selector">
              <FaFlag className="flag-icon" />
              <span>US</span>
            </div>
            {user && (
              <div className="user-info">
                <div className="user-details">
                  <FaUser className="user-icon" />
                  <span className="username">{user.username}</span>
                  <span className={`user-role ${user.role}`}>{user.role}</span>
                </div>
                <button 
                  className="logout-btn"
                  onClick={() => {
                    logout();
                    navigate('/');
                  }}
                  title="Logout"
                >
                  <FaSignOutAlt />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <nav className="main-navigation">
        <div className="nav-content">
          <div className="company-logo">
            <h1>ideaForge</h1>
          </div>
          {/*<div className="nav-menu">
            <div className="nav-item dropdown" onMouseEnter={() => toggleDropdown('flyght')} onMouseLeave={closeDropdowns}>
              <span>FLYGHT</span>
              <FaChevronDown className="dropdown-icon" />
              {activeDropdown === 'flyght' && (
                <div className="dropdown-menu">
                  <div className="dropdown-item">Products</div>
                  <div className="dropdown-item">Technology</div>
                  <div className="dropdown-item">Specifications</div>
                </div>
              )}
            </div>
            <div className="nav-item dropdown" onMouseEnter={() => toggleDropdown('mapping')} onMouseLeave={closeDropdowns}>
              <span>Mapping</span>
              <FaChevronDown className="dropdown-icon" />
              {activeDropdown === 'mapping' && (
                <div className="dropdown-menu">
                  <div className="dropdown-item">Surveying</div>
                  <div className="dropdown-item">3D Modeling</div>
                  <div className="dropdown-item">GIS Solutions</div>
                </div>
              )}
            </div>
            <div className="nav-item dropdown" onMouseEnter={() => toggleDropdown('security')} onMouseLeave={closeDropdowns}>
              <span>Security & Surveillance</span>
              <FaChevronDown className="dropdown-icon" />
              {activeDropdown === 'security' && (
                <div className="dropdown-menu">
                  <div className="dropdown-item">Border Security</div>
                  <div className="dropdown-item">Event Monitoring</div>
                  <div className="dropdown-item">Emergency Response</div>
                </div>
              )}
            </div>
            <div className="nav-item dropdown" onMouseEnter={() => toggleDropdown('investor')} onMouseLeave={closeDropdowns}>
              <span>Investor Relations</span>
              <FaChevronDown className="dropdown-icon" />
              {activeDropdown === 'investor' && (
                <div className="dropdown-menu">
                  <div className="dropdown-item">Financial Reports</div>
                  <div className="dropdown-item">Investor Updates</div>
                  <div className="dropdown-item">Corporate Governance</div>
                </div>
              )}
            </div>
            <div className="nav-item dropdown" onMouseEnter={() => toggleDropdown('solutions')} onMouseLeave={closeDropdowns}>
              <span>Solutions</span>
              <FaChevronDown className="dropdown-icon" />
              {activeDropdown === 'solutions' && (
                <div className="dropdown-menu">
                  <div className="dropdown-item">Industry Solutions</div>
                  <div className="dropdown-item">Custom Development</div>
                  <div className="dropdown-item">Integration Services</div>
                </div>
              )}
            </div>
            <div className="nav-item dropdown" onMouseEnter={() => toggleDropdown('careers')} onMouseLeave={closeDropdowns}>
              <span>Careers</span>
              <FaChevronDown className="dropdown-icon" />
              {activeDropdown === 'careers' && (
                <div className="dropdown-menu">
                  <div className="dropdown-item">Job Openings</div>
                  <div className="dropdown-item">Company Culture</div>
                  <div className="dropdown-item">Benefits</div>
                </div>
              )}
            </div>
            <div className="nav-item dropdown" onMouseEnter={() => toggleDropdown('partner')} onMouseLeave={closeDropdowns}>
              <span>Partner</span>
              <FaChevronDown className="dropdown-icon" />
              {activeDropdown === 'partner' && (
                <div className="dropdown-menu">
                  <div className="dropdown-item">Become a Partner</div>
                  <div className="dropdown-item">Partner Portal</div>
                  <div className="dropdown-item">Training Programs</div>
                </div>
              )}
            </div>
            <div className="nav-item dropdown" onMouseEnter={() => toggleDropdown('resources')} onMouseLeave={closeDropdowns}>
              <span>Resources</span>
              <FaChevronDown className="dropdown-icon" />
              {activeDropdown === 'resources' && (
                <div className="dropdown-menu">
                  <div className="dropdown-item">Documentation</div>
                  <div className="dropdown-item">Training Videos</div>
                  <div className="dropdown-item">Support Center</div>
                </div>
              )}
            </div>
          </div>*/}
        </div>
      </nav>

      {/* Main Content with Sidebar */}
      <div className="main-layout">
        {/* Vertical Sidebar */}
        <aside className={`new-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
          <div className="sidebar-header">
            <h3></h3>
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
              className={`sidebar-item ${activeSection === 'payload' ? 'active' : ''}`}
              onClick={() => handleSectionClick('payload')}
            >
              <FaBox className="sidebar-icon" />
              <span>Payload</span>
            </div>

            <div 
              className={`sidebar-item ${activeSection === 'hybrid' ? 'active' : ''}`}
              onClick={() => handleSectionClick('hybrid')}
            >
              <FaBox className="sidebar-icon" />
              <span>Hybrid</span>
            </div>

            <div 
              className={`sidebar-item ${activeSection === 'quad' ? 'active' : ''}`}
              onClick={() => handleSectionClick('quad')}
            >
              <FaBox className="sidebar-icon" />
              <span>Quad</span>
            </div>

            <div 
              className={`sidebar-item ${activeSection === 'zolt' ? 'active' : ''}`}
              onClick={() => handleSectionClick('zolt')}
            >
              <FaBox className="sidebar-icon" />
              <span>Zolt</span>
            </div>
          </nav>
        </aside>

        {/* Main Content Area */}
        <div className="dashboard-content">
          {/* Main Content */}
          <main className="dashboard-main">
            <div className="dashboard-title-section">
              <div className="title-content">
                <div className="title-left">
                  <button className="sidebar-toggle-btn" onClick={toggleSidebar}>
                    <FaBars />
                  </button>
                </div>
                <div className="title-center">
                  <h1 className="dashboard-title">Product MasterSheet</h1>
                  <p className="dashboard-subtitle">
                    Check and analyze all the specifications and data from the MasterSheet
                  </p>
                </div>
                <div className="title-right">
                  {isAdmin && (
                    <button 
                      className="add-variant-btn"
                      onClick={() => setShowAddVariant(true)}
                      title="Add New Product Variant"
                    >
                      <FaPlus />
                      Add Variant
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Search Section */}
            <div className="dashboard-search-section">
              <div className="search-container">
                <FaSearch className="search-icon" />
                <input 
                  type="text" 
                  placeholder="Search products..." 
                  className="search-input"
                  value={searchQuery}
                  onChange={handleSearch}
                />
              </div>
              {searchQuery && (
                <div className="search-results-info">
                  <span className="search-count">
                    {filteredProducts.length} product{filteredProducts.length !== 1 ? 's' : ''} found
                  </span>
                    {filteredProducts.length > 0 && (
                      <button 
                        className="clear-search-small-btn"
                        onClick={() => setSearchQuery('')}
                        title="Clear search"
                      >
                        ✕
                      </button>
                    )}
                </div>
              )}
            </div>

            {/* Modern Product Grid Section */}
            <div className="modern-product-grid">
              {visibleProducts.length > 0 ? (
                <div className="product-grid-container">
                  {visibleProducts.map((product) => (
                    <div key={product.id} className="modern-product-card">
                      <div className="product-card-header">
                        <h3 className="product-name-modern">{product.name}</h3>
                        <div className={`product-status-badge ${(product.name === 'SWITCH' || product.name.toLowerCase().includes('ryno lite') || product.name.toLowerCase().includes('ryno') || product.name.toLowerCase().includes('q6 v2') || (product.name.toLowerCase().includes('q6') && !product.name.toLowerCase().includes('v2')) || product.name.toLowerCase().includes('netra v3') || product.name.toLowerCase().includes('netra v4') || product.name.toLowerCase().includes('q4i') || product.name.toLowerCase().includes('ninja')) ? 'available' : 'coming-soon'}`}>
                          {(product.name === 'SWITCH' || product.name.toLowerCase().includes('ryno lite') || product.name.toLowerCase().includes('ryno') || product.name.toLowerCase().includes('q6 v2') || (product.name.toLowerCase().includes('q6') && !product.name.toLowerCase().includes('v2')) || product.name.toLowerCase().includes('netra v3') || product.name.toLowerCase().includes('netra v4') || product.name.toLowerCase().includes('q4i') || product.name.toLowerCase().includes('ninja')) ? 'Available' : 'Coming Soon'}
                        </div>
                      </div>
                      
                      <div className="product-image-modern">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="product-img"
                        />
                        <div className="product-overlay">
                          <button
                            className={`product-action-btn ${(product.name === 'SWITCH' || product.name.toLowerCase().includes('ryno lite') || product.name.toLowerCase().includes('ryno') || product.name.toLowerCase().includes('q6 v2') || (product.name.toLowerCase().includes('q6') && !product.name.toLowerCase().includes('v2')) || product.name.toLowerCase().includes('netra v3') || product.name.toLowerCase().includes('netra v4') || product.name.toLowerCase().includes('q4i') || product.name.toLowerCase().includes('ninja')) ? 'available' : 'disabled'}`}
                            onClick={() => {
                              if (product.name === 'SWITCH') navigate('/switch-detail');
                              else if (product.name.toLowerCase().includes('ryno lite')) navigate('/ryno-lite-detail');
                              else if (product.name.toLowerCase().includes('ryno')) navigate('/ryno-detail');
                              else if (product.name.toLowerCase().includes('q6 v2')) navigate('/q6v2-detail');
                              else if (product.name.toLowerCase().includes('q6') && !product.name.toLowerCase().includes('v2')) navigate('/q6-detail');
                              else if (product.name.toLowerCase().includes('netra v3')) navigate('/netra-v3plus-detail');
                              else if (product.name.toLowerCase().includes('netra v4 pro')) navigate('/netra-v4-pro-detail');
                              else if (product.name.toLowerCase().includes('netra v4')) navigate('/netra-v4-detail');
                              else if (product.name.toLowerCase().includes('q4i')) navigate('/q4i-detail');
                              else if (product.name.toLowerCase().includes('ninja')) navigate('/ninja-detail');
                            }}
                          >
                            {(product.name === 'SWITCH' || product.name.toLowerCase().includes('ryno lite') || product.name.toLowerCase().includes('ryno') || product.name.toLowerCase().includes('q6 v2') || (product.name.toLowerCase().includes('q6') && !product.name.toLowerCase().includes('v2')) || product.name.toLowerCase().includes('netra v3') || product.name.toLowerCase().includes('netra v4') || product.name.toLowerCase().includes('q4i') || product.name.toLowerCase().includes('ninja')) ? 'View Details' : 'Coming Soon'}
                          </button>
                        </div>
                      </div>
                      
                      <div className="product-info">
                        <p className="product-description-modern">{product.description}</p>
                        <div className="product-meta">
                          <span className="product-category">
                            {product.name.toLowerCase().includes('netra') ? 'Netra Series' : 
                             product.name.toLowerCase().includes('q') ? 'Quad Series' : 
                             product.name.toLowerCase().includes('ryno') ? 'Ryno Series' : 
                             'Main Products'}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-results-modern">
                  <div className="no-results-content-modern">
                    <FaSearch className="no-results-icon-modern" />
                    <h3>No products found</h3>
                    <p>Try searching for a different product name or description</p>
                    <button 
                      className="clear-search-btn-modern"
                      onClick={() => setSearchQuery('')}
                    >
                      Clear Search
                    </button>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>
      </div>
      
      <CompareModal
        isOpen={showCompare}
        currentKey={null}
        onClose={() => setShowCompare(false)}
        onConfirm={handleCompareConfirm}
      />

      <AddVariantModal
        isOpen={showAddVariant}
        onClose={() => setShowAddVariant(false)}
        onSuccess={() => {
          // Refresh the page or show success message
          window.location.reload();
        }}
      />
    </div>
  );
}

export default Dashboard;
