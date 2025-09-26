import React, { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { createPortal } from "react-dom";
import { FaBars, FaExclamationTriangle, FaHome, FaTimes, FaChevronDown } from "react-icons/fa";
import api from "../api";
import "./SwitchDetail.css";
import CompareModal from "./CompareModal";
import ExportMenu from "../components/ExportMenu";
import { useAuth } from "../contexts/AuthContext";

function VariantDetailBase({ config }) {
  const { title, endpoint, columnKey, currentKey, currentRoute, heroImg } = config;

  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showAddRow, setShowAddRow] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newValue, setNewValue] = useState("");
  const [addDialog, setAddDialog] = useState({ open: false, step: "choose", isSub: null, mainSection: "", key: "", value: "" });
  const [showCompare, setShowCompare] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({ open: false, rowKeyColumn: null, rowKey: null, objectIndex: null, label: null, rowNo: null });
  const [updateDialog, setUpdateDialog] = useState({ open: false, step: "choose", mode: null, input: "", rowKeyColumn: null, rowKey: null, objectIndex: null, fieldKey: null, currentValue: "", rowNo: null, confirmMail: false });
  const [hoveredMainSection, setHoveredMainSection] = useState(null);
  const [hierarchicalData, setHierarchicalData] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmDialog, setConfirmDialog] = useState({ open: false, title: "", message: "", onConfirm: null });

  const navigate = useNavigate();
  const location = useLocation();
  const { isAdmin } = useAuth();

  const productVariants = [
    {
      category: "Main Products",
      products: [
        { name: "SWITCH", route: "/switch-detail", color: "#99F972" },
        { name: "RYNO", route: "/ryno-detail", color: "#66cc52" },
        { name: "Q6 V2", route: "/q6v2-detail", color: "#7ce46a" },
        { name: "Q6", route: "/q6-detail", color: "#5bd04b" }
      ]
    },
    {
      category: "Netra Series",
      products: [
        { name: "Netra V3+", route: "/netra-v3plus-detail", color: "#99F972" },
        { name: "Netra V4", route: "/netra-v4-detail", color: "#66cc52" },
        { name: "Netra V4 PRO", route: "/netra-v4-pro-detail", color: "#7ce46a" }
      ]
    },
    {
      category: "Other Variants",
      products: [
        { name: "Q4i", route: "/q4i-detail", color: "#66cc52" },
        { name: "Ninja", route: "/ninja-detail", color: "#99F972" },
        { name: "Ryno Lite", route: "/ryno-lite-detail", color: "#7ce46a" }
      ]
    }
  ].map(cat => ({
    ...cat,
    products: cat.products.map(p => ({ ...p, current: p.route === currentRoute }))
  }));

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get(endpoint);
        if (response.data && response.data.length > 0) {
          const allObjects = response.data.map((row, index) => {
            const emptyLikeKey = Object.keys(row).find((k) => /^__EMPTY/i.test(String(k).replace(/\s/g, "")) && row[k] != null && String(row[k]).trim() !== "");
            const key =
              (row.Specification && String(row.Specification).trim()) ||
              (emptyLikeKey && String(row[emptyLikeKey]).trim()) ||
              (row["Product Name (Market Facing)"] && String(row["Product Name (Market Facing)"]).trim()) ||
              "Unknown";

            return {
              objectIndex: index + 1,
              fields: { [key]: row[columnKey] },
              allFields: row,
              rowNo: row.row_no ?? null
            };
          });

          setData({ related: allObjects, firstRow: response.data[0] });
        }
        setLoading(false);
      } catch (err) {
        console.error(`Error fetching ${title} data:`, err);
        setError(`Failed to load ${title} data`);
        setLoading(false);
      }
    };
    fetchData();
  }, [endpoint, columnKey, title]);

  useEffect(() => {
    if (data.related) {
      const hierarchical = { mainSections: [], subSections: {} };

      const mainSectionMap = {
        "Engineering Version (Internal)": [],
        "Product Lifecycle Status": [],
        "DGCA Type Certification Status": ["Positioning"],
        "Sales Applicability (ALL, MOD only)": [],
        "Flight Modes": [
          "Altitude Hold",
          "Loiter at a defined waypoint",
          "Hover at a defined waypoint",
          "Waypoint Navigation (pre-defined as well as dynamically adjustable waypoints during flight)",
          "Remotely Piloted mode for video-based navigation (RPV Mode)",
          "Real-time Target Tracking of desginated static and moving targets"
        ],
        "Operating Crew": [],
        "Deployment Time": [],
        "Aerial Vehicle (AV) Characteristics": [
          "Maximum Take-off Weight (MTOW)",
          "AV Dimensions",
          "Endurance - (with Standard payload)",
          "Standard Payload Details",
          "Range of live transmission (LoS)  (un-obstructed & interference free)",
          "Typical Cruise Speed",
          "Maximum Horizontal Speed ( In meter/sec) ( Tolerance +-1 m/sec)",
          "Maximum Vertical Speed - Ascending ( In meter/Sec) ( Tolerance +-1 m/sec)",
          "Maximum Vertical Speed  - Descending ( In meter/Sec) ( Tolerance +-1 m/sec)",
          "Propulsion",
          "Propeller Details ",
          "Minimum Ground Clearance With Payload",
          "Maximum operating altitude | Above Ground Level (AGL)\r\n\r\nNote: The operator should restrict the flight altitude as per the regulatory guidelines.",
          "Maximum launch altitude | Above Mean Sea Level (AMSL)",
          "Functional Temperature Range",
          "Functional Temperature Range - Certification from any Govt Lab/DRDO/ NABL accredited Lab",
          "IP Rating",
          "IP Rating - Certification from any Govt Lab/DRDO/ NABL accredited Lab",
          "Aural Signature",
          "Aural Signature - Certification from any Govt Lab/DRDO/ NABL accredited Lab",
          "Wind Resistance",
          "Technical Life of UAV (Landings)",
          "Launch & Recovery - Vertical Take-off and Landing (VTOL)",
          "Maximum space required for Launch & Recovery",
          "Navigation Lights - Switchable (from GCS)"
        ],
        "Packaging and Storage": ["Backpacks to carry all mission critical components"],
        "Failsafe features - Auto-Return to Home and Land": [
          "On Communication Failure",
          "On Low Battery",
          "Multiple GNSS modules on-board for redundancy",
          "On exceeding Wind limit of the system",
          "On Battery Imbalance",
          "On exceeding the UAV health parameters (Temperature, vibration and throttle limit of the system)"
        ],
        "Payloads & its Characteristics": [
          "Daylight Payload",
          "Thermal Payload",
          "Dual Payload",
          "Mapping Payload",
          "High accuracy L1 & L2 Frequency Band Enabled PPK",
          "X, Y Accuracy:  <10 cm (0.32 ft) at 120 m  (400 ft)  AGL (with 95% confidence interval)",
          "z Accuracy:  <20 cm (0.65 ft) at 120 m  (400 ft)  AGL (with 95% confidence interval)",
          "Onboard Storage: Minimum 64 GB (expandable)",
          "Mapping Coverage @120m (393.7 ft) AGL, 80/60 Overlap Note: In ideal wind conditions with all iF SOPs followed.",
          "Mapping Coverage @120m (393.7 ft) AGL, 80/60 Overlap Note: In ideal wind conditions with all iF SOPs followed.",
          "Mapping Coverage @120m (393.7 ft) AGL, 80/70 Overlap Note: In ideal wind conditions with all iF SOPs followed.",
          "Megaphone",
          "Video Stabilization (Applicable only with surveillance payload) Electronic and Gimbal stabilization of video output at all zoom levels in real-time",
          "Payload Replacement Time ",
          "Payload Control (in flight) *Pan: 360º continuous (with UAV) *Tilt: 90º (Only with surveillance payload)",
          "Target Detection Slant Range (Human Size Target)",
          "Receiving live video from UAV at a minimum distance of  3 Km (1.86 miles) (un-obstructed & interference free)",
          "Target Recognition Slant Range (Human Size Target)",
          "Target Identification Slant Range (Human Size Target)"
        ],
        "Ground Control Station (GCS)": [],
        "GCS - GUI Display parameters": [
          "Geographic Map along with UAV location, UAV trajectory, camera view polygon, waypoints and flight plan  (Applicable only for surveillance payloads)",
          "Real-time video from the UAV with on-screen display of important parameters like UAV co-ordinates, target (payload) co-ordinates and range from UAV, true North indication, Distance from HOME, etc. (Applicable only for surveillance payloads)",
          "Real-time video  displayed at all times during the flight (Applicable only for surveillance payloads)",
          "Artificial Horizon indicating UAV attitude"
        ],
        "GCS - Maps": [
          "Capability of working with some publicly available open-source maps. Application has the capability to download maps automatically after specifying the location with GNSS co-ordinates",
          "2D Maps: Capability to integrate geo-referenced raster maps provided in at least one of the commonly used digital map formats (eg. GIF TIFF) as well as shape file (.shp)",
          "3D Maps: Capability to integrate SRTM and DTED based elevation data",
          "Compatible with DSM maps",
          "3D Maps (Switchable between 2D/3D map views, capability to tilt/rotate 3D maps as per user input)",
          "Terrain Avoidance (Detects and avoids natural terrain by using elevation data (where available))",
          "Free Hand Annotation (Capability to annotate a desired location on the map screen.)",
          "Terrain Hugging (Capability to maintain uniform altitude separation from ground during navigation over non-uniform terrain)",
          "No Fly Zone ",
          "Geo Fencing Capability in creating a virtual fence/perimeter for a real-world geographical area. It enables the user in creating a predefined boundary to avoid the RPA venturing beyond the defined area accidentally.",
          "Channel Scan It enables the user to select the best suited channel for a desired location for effective flight operations."
        ],
        "Altitude Terrain Support (ATL)": [],
        "On-Board Navigation (OBN)": [],
        "Mapping Plan": [
          "Capability to automatically generate a terrain hugging mapping plan by drawing a polygon  or importing shp or kml polygons, and control aspects like front/side overlap percentage, terrain hugging altitude etc.",
          "1. Multi-polygon mapping: Ability to survey multiple polygons in a sequence with single navigation command 2. Import kmz polygons 3. Export kml polygon with settings such as altitude and overlap",
          "Take-Off Suitability It enables the users to identify the suitable location for Take-off around the HOME position. It suggests if the marked HOME position is suitable for a conventional Take-off or it requires a Take-off Approach (TOA) point.",
          "Estimate Coverage AreaAbility to indicate all feasible positions that an UAV can travel and the required altitude based on the HOME position, terrain and LOS constraints.",
        ],
        "Mandatory Spares/accessories": [
          "Weather Forecast Capable to provide information about the weather condition of the HOME location to the users based on the weather forecast of a given day and time.",
        ],
        "User Controls": [
          "Take-off/Land without any manual assistance",
          "Set altitude of the UAV",
          "Waypoint navigation",
          "Dynamic flight plan adjustment",
          "Point payload to ground co-ordinate function (Applicable only in surveillance payloads)",
          "RPV Mode which allows UAV to be flown in semi-autonomous mode by looking at the on-board video",
        ],
        "Joystick Controls": [
          "Camera control: Pan",
          "Camera control: Tilt",
          "Camera control: Zoom in / Zoom out",
          "RPV mode ",
          "Altitude control",
        ],
        "Video": [
          "Video recorded on the GCS and exported in commonly portable video format (MP4).(Applicable only for surveillance payloads)",
          "Video of the full flight is recorded by default with option to turn recording off (Applicable only for surveillance payloads)",
          "Capability of taking image snapshots with on-screen display parameters at any time during flight (Applicable only for surveillance payloads)",
        ],
        "Extended Warranty @ %/yr": [
          "Pre-flight checks Capability to perform pre-flight checks of the complete system before every flight for confirming the suitability of flightworthiness",
          "Essential telemetry data logging",
          "Export of flight path in .kml format for reviewing in Google Earth",
        ],
        "Optional GCS Features": [
          "Remote Video Streaming - Stream Live Video from GCS to remote location over Internet or local network.- Option of ONVIF stream and control at remote location for 3rd party VMS integration.",
          "Moving Target Indication - Highlight moving objects in live video display.",
        ],
        "Recommended GCS Controller Specification": [
          "Type",
          "Screen Size",
          "GCS Controller Battery back-up",
          "IP Rating",
        ],
        "Communication link Characteristics": [
          "Transmit control commands from GCS to UAV",
          "Transmit telemetry data from UAV GCS",
          "Transmit day and night video from UAV to GCS",
          "Secure Communication link between UAV and GCS with 128-bit AES encryption",
          "Digital and Encrypted",
          "Auto Tracking Comm Box - Auto tracking directional antenna",
          "Frequency Band - 2.4 GHz",
        ],
        "Remote Video Terminal (RVT) Characteristics (Optional)": [],
        "Remote Video Terminal (RVT) with payload and NAV controls": [
          "Minimum 10 inches tablet, MIL-STD-810G and IP65, compact, light weight, touch screen, sunlight readable and portable with chest mountable holder.",
          "Receiving live video from UAV at a distance of 15 Km (9.32 miles) (un-obstructed & interference free)",
          "Capability to display video, map and OSD (On screen display) similar to GCS.",
            "Capability to record, playback and freeze the imagery received from UAV.",
            "Capability to control the payload and UAV navigation",
            "Capability to record, playback and freeze the imagery received from UAV.",
            "Capability to control the payload and UAV navigation",
        ],
        "ADR (OPTIONAL)": [
          "The ADR has the capability of simultaneous two-way relay up to a minimum distance of five km (from MPGCS and another AV) to control another AV out of radio line of sight of MPGCS as also relay its live feed and telemetry data to the MPGCS",
          "GSM tracker for MHA & Enterprise (DGCA requirement)",
        ],
        "Battery Specifications ": [
          "Battery configuration",
          "Nominal voltage",
          "Charging current ",
          "Max discharge current ",
          "Max power rating",
          "Weight ",
          "Charging cycle/Life",
        ],
        "Non-Comprehensive  AMC": [],
        "Comprehensive AMC": [
          "Maximum Dimension (LxBxH)(in mm)",
          "Charger box",
          "Hard case (with padlock)",
          "Packaging Dimensions ",
          "Standard Warranty",
          "Training",
        ],
        "BOQ (Excluding Payload, Computing H/W, Extras, Spares, etc)": [
          "UAV Bird",
          "Comm Box with cable, if req.",
          "GCS Software - BFTS",
          "Tripod",
          "High Rise Tripod",
          "Bipod",
          "Monopod",
          "Battery Charger with  charging cables",
          "Batteries ",
          "Heating pouch for batteries (for operation in negative temperature)",
          "Backpacks",
          "Accessories (Including Field repair kit))",
          "Base Station",
          "Base station Bipod",
          "Ground sheet ",
          "Hammmer ",
          "Pegs",
          "Warranty",
          "ATP (Acceptance Test Procedure)",
          "Genset (COTS)",
          "Computing Hardware options (optional)",
          "Fully Rugged (IP 65)",
          "Semi-Rugged (IP 51)",
          "MIL 810g (Drop Protected)",
          "Regular Laptop/Tablet ",
          "Bring your own device (BYOD) (Software only)",
          "Voltage Checker (01)",
          "Battery heating cable (01)",
          "Spirit level (01)",
          "Fibre tape (01)",
          "LAN cable (01)",
          "Nose Plier (01)",
          "Screwdriver(01)",
          "Screwdriver big (for Propeller) (01)",
          "Cleaning cloth (01)",
          "Lens cleaning cloth (01)",
          "Landing gear Mount set (2 no's) with 10 qty screws.",
          "Antenna (01)",
          "Spare propeller (1 CC + 1 CCW) pair",
          "Spare Fixed wing propeller (01)",
          "SD Card (01) - for mapping application",
          "SD Card pouch (01)",
          "Retainer set (1)",
          "Payload bolt set (1)",
        ],
        "Warranty & AMC": [],
        "Training": [],
        "Train the Trainers": [],
        "Training": [],
        "Webinar": [],
        "Self Learning Plan - Qualification only": [],
        "Online training platform (RapL) The mobile based continuous learning management system must be installable in user/customer mobile device during trial and  must have the following features: i. The application must be compatible with Android/iOS devices. ii. User authentication through login id. iii. Viewing of training content (Guidelines/SOPs, illustrations, and videos) by user on the app without the need to download it. iv. Scenario based quiz learning with rationale and illustrations. v. Provision of viewing usage and activation trend by group admin": [],
        "Expected delivery time ": [],
        "Available Demo Units": [],
      };

      const normalizeString = (str) => {
        if (!str) return '';
        return String(str).trim().toLowerCase().replace(/\s+/g, ' ');
      };

      const databaseValues = new Map();
      const databaseSubSections = {};

      data.related.forEach((obj) => {
        const fieldKey = Object.keys(obj.fields)[0];
        const fieldValue = obj.fields[fieldKey];
        const possibleKeys = [
          obj.allFields["Specification"],
          obj.allFields["Product Name (Market Facing)"],
          obj.allFields["__EMPTY"],
          ...Object.keys(obj.allFields).filter(k => k.startsWith("__EMPTY")).map(k => obj.allFields[k]),
          fieldKey
        ].filter(Boolean);

        let matchedMainSection = null;
        for (const possibleKey of possibleKeys) {
          const normalizedPossibleKey = normalizeString(possibleKey);
          for (const mainSectionKey of Object.keys(mainSectionMap)) {
            if (normalizeString(mainSectionKey) === normalizedPossibleKey) {
              matchedMainSection = mainSectionKey;
              break;
            }
          }
          if (matchedMainSection) break;
        }

        if (matchedMainSection) {
          databaseValues.set(matchedMainSection, { value: fieldValue, objectIndex: obj.objectIndex });
        } else {
          let belongsToMainSection = null;
          for (const [mainSectionKey, subSectionKeys] of Object.entries(mainSectionMap)) {
            for (const possibleKey of possibleKeys) {
              const normalizedPossibleKey = normalizeString(possibleKey);
              for (const subSectionKey of subSectionKeys) {
                if (normalizeString(subSectionKey) === normalizedPossibleKey) {
                  belongsToMainSection = mainSectionKey;
                  break;
                }
              }
              if (belongsToMainSection) break;
            }
            if (belongsToMainSection) break;
          }

          if (belongsToMainSection) {
            if (!databaseSubSections[belongsToMainSection]) databaseSubSections[belongsToMainSection] = [];
            databaseSubSections[belongsToMainSection].push({ key: fieldKey, value: fieldValue || "Available", objectIndex: obj.objectIndex });
          }
        }
      });

      Object.keys(mainSectionMap).forEach(mainSectionKey => {
        const subSections = mainSectionMap[mainSectionKey];
        const databaseValue = databaseValues.get(mainSectionKey);
        hierarchical.mainSections.push({ key: mainSectionKey, value: databaseValue ? databaseValue.value : "Not Available", objectIndex: databaseValue ? databaseValue.objectIndex : null, subSections: subSections });
      });
      hierarchical.subSections = databaseSubSections;
      const sectionOrder = Object.keys(mainSectionMap);
      hierarchical.mainSections.sort((a, b) => sectionOrder.indexOf(a.key) - sectionOrder.indexOf(b.key));
      setHierarchicalData(hierarchical);
    }
  }, [data]);

  const hasActivePopup = Boolean(
    hoveredMainSection &&
    hierarchicalData?.subSections &&
    Array.isArray(hierarchicalData.subSections[hoveredMainSection]) &&
    hierarchicalData.subSections[hoveredMainSection].length > 0
  );

  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === 'Escape' && hasActivePopup) setHoveredMainSection(null);
    };
    if (hasActivePopup) {
      document.addEventListener('keydown', handleEscKey);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.removeEventListener('keydown', handleEscKey);
      document.body.style.overflow = 'unset';
    };
  }, [hasActivePopup]);

  const resolveRowKeyInfo = (obj, fieldKey) => {
    const all = obj?.allFields || {};
    const norm = (v) => String(v ?? "").trim().toLowerCase();
    if (all.hasOwnProperty("Specification") && norm(all["Specification"]) === norm(fieldKey)) {
      return { rowKeyColumn: "Specification", rowKey: all["Specification"] };
    }
    const exactEmptyCol = Object.keys(all).find((k) => /^__EMPTY/i.test(String(k).replace(/\s/g, "")) && norm(all[k]) === norm(fieldKey));
    if (exactEmptyCol) {
      return { rowKeyColumn: exactEmptyCol, rowKey: all[exactEmptyCol] };
    }
    if (all.hasOwnProperty("Specification") && String(all["Specification"]).trim() !== "") {
      return { rowKeyColumn: "Specification", rowKey: all["Specification"] };
    }
    if (all.hasOwnProperty("Product Name (Market Facing)")) {
      return { rowKeyColumn: "Product Name (Market Facing)", rowKey: all["Product Name (Market Facing)"] };
    }
    return { rowKeyColumn: "Specification", rowKey: fieldKey };
  };

  const handleBackToDashboard = () => navigate("/dashboard");
  const handleCompareNavigate = (e) => { const value = e.target.value; if (value === "modal") { setShowCompare(true); return; } if (value) navigate(value); };
  const handleCompareConfirm = (keys) => { setShowCompare(false); if (!keys || keys.length === 0) return; const query = encodeURIComponent(keys.join(",")); navigate(`/compare?variants=${query}`); };

  const filteredMainSections = hierarchicalData.mainSections?.filter((mainSection) => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    const mainSectionMatch = mainSection.key.toLowerCase().includes(query) || String(mainSection.value).toLowerCase().includes(query);
    const subSections = hierarchicalData.subSections?.[mainSection.key] || [];
    const subMatch = subSections.some(s => s.key.toLowerCase().includes(query) || String(s.value).toLowerCase().includes(query));
    return mainSectionMatch || subMatch;
  }) || [];

  const SubSectionsModal = ({ title, items, onClose }) => {
    return createPortal(
      <>
        <div className="popup-backdrop" onClick={onClose} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0, 0, 0, 0.6)', zIndex: 9998, backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)' }} />
        <div className="sub-sections-popup">
          <div className="sub-sections-header">
            {title} - Technical Specifications
            <button className="popup-close-btn" onClick={(e) => { e.stopPropagation(); onClose(); }} style={{ position: 'absolute', right: '20px', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer', color: 'var(--text-dark)', fontWeight: 'bold' }}>×</button>
          </div>
          <div className="sub-sections-content">
            {items.map((subSection) => (
              <div key={subSection.key} className="sub-section-item">
                <span className="sub-section-label">{subSection.key}</span>
                <span className="sub-section-value">{subSection.value}</span>
                {isAdmin && (
                  <div className="card-actions" style={{ marginTop: 8 }}>
                    <button type="button" className="nav-btn card-update" onClick={() => {
                      const targetObj = (data.related || []).find(o => o.objectIndex === subSection.objectIndex);
                      if (!targetObj) { alert('Row not found in local data.'); return; }
                      const { rowKeyColumn, rowKey } = resolveRowKeyInfo(targetObj, subSection.key);
                      setUpdateDialog({ open: true, step: 'choose', mode: null, input: '', rowKeyColumn, rowKey, objectIndex: subSection.objectIndex, fieldKey: subSection.key, currentValue: subSection.value, rowNo: targetObj.allFields?.row_no ?? null });
                    }}>Update</button>
                    <button type="button" className="nav-btn card-delete" title="Delete this row" onClick={() => {
                      const targetObj = (data.related || []).find(o => o.objectIndex === subSection.objectIndex);
                      if (!targetObj) { alert('Row not found in local data.'); return; }
                      const { rowKeyColumn, rowKey } = resolveRowKeyInfo(targetObj, subSection.key);
                      setDeleteDialog({ open: true, rowKeyColumn, rowKey, objectIndex: subSection.objectIndex, label: subSection.key, rowNo: targetObj.allFields?.row_no ?? null });
                    }}>Delete</button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </>,
      document.body
    );
  };

  return (
    <div className="switch-detail-container">
      <header className="switch-detail-header">
        <div className="header-content">
          <div className="header-left">
            <button onClick={() => navigate("/dashboard")} className="nav-btn dashboard-btn"><FaHome /> Dashboard</button>
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="nav-btn sidebar-toggle-btn" aria-label="Toggle sidebar">{sidebarOpen ? <FaTimes /> : <FaBars />}</button>
          </div>
          <div className="header-title">
            <h1>{title} Product Details</h1>
            <p>Complete product specifications and data</p>
          </div>
          <div className="header-right">
            <div className="search-container">
              <input type="text" placeholder="Search specifications..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="search-input" />
              <span className="search-icon">🔍</span>
            </div>
            {isAdmin && (<button type="button" className="nav-btn add-row-btn" onClick={() => setShowAddRow((v) => !v)}>Add Row</button>)}
            <select className="nav-select compare-dropdown" aria-label="Compare" onChange={(e) => { const value = e.target.value; if (value === 'modal') { setShowCompare(true); return; } if (value) navigate(value); }} defaultValue="">
              <option value="">Compare</option>
              <option value="modal">Select variants…</option>
            </select>
          </div>
        </div>
      </header>

      <div className={`switch-detail-layout ${sidebarOpen ? 'sidebar-open' : 'sidebar-closed'}`}>
        <aside className={`product-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
          <div className="sidebar-header"><h3>📱 Product Navigation</h3><p>Click any product to view details</p><button type="button" className="sidebar-close-btn" aria-label="Close sidebar" onClick={() => setSidebarOpen(false)}><FaTimes /></button></div>
          <nav className="sidebar-nav">
            {productVariants.map((category, categoryIndex) => (
              <div key={categoryIndex} className="category-section">
                <h4 className="category-title">{category.category}</h4>
                <div className="category-products">
                  {category.products.map((product, productIndex) => (
                    <Link key={productIndex} to={product.route} className={`sidebar-link ${product.current ? 'current-product' : ''}`} style={{ '--accent-color': product.color }} onClick={() => setSidebarOpen(false)}>
                      <span className="variant-name">{product.name}</span>
                      {product.current ? (<span className="current-indicator">📍</span>) : (<span className="variant-arrow">→</span>)}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </nav>
          <div className="sidebar-footer"><p className="sidebar-help">💡 Tip: Use the toggle button to show/hide this navigation</p></div>
        </aside>

        <main className={`switch-detail-main ${sidebarOpen ? '' : 'sidebar-closed'}`}>
          <div className="compact-product-header">
            <div className="product-info">
              {heroImg ? <img src={heroImg} alt={title} className="compact-product-image" /> : <div className="compact-product-image" style={{ background: '#f1f5f9' }} />}
              <div className="product-details">
                <h2>{title}</h2>
                <p>Complete product specifications and technical data</p>
                <span className="data-count">{data.related ? data.related.length : 0} specifications available</span>
              </div>
            </div>
          </div>

          {isAdmin && (
            <>
              <button type="button" className="nav-btn add-row-btn" onClick={() => setAddDialog({ open: true, step: "choose", isSub: null, mainSection: "", key: "", value: "" })}>Add Row</button>
              {addDialog.open && (
                <div className="compare-modal-backdrop" role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 10010 }}>
                  <div className="compare-modal" style={{ maxWidth: 560, position: 'relative', zIndex: 10011 }}>
                    <div className="compare-modal-header"><h3>Add row</h3></div>
                    {addDialog.step === "choose" && (
                      <div className="compare-modal-actions" style={{ justifyContent: 'center' }}>
                        <button className="nav-btn" onClick={() => setAddDialog((d) => ({ ...d, step: 'input', isSub: false }))}>Main section</button>
                        <button className="nav-btn" onClick={() => setAddDialog((d) => ({ ...d, step: 'input', isSub: true }))}>Sub section</button>
                      </div>
                    )}
                    {addDialog.step === "input" && (
                      <div style={{ padding: 16, display: 'grid', gap: 10 }}>
                        {addDialog.isSub && (
                          <label style={{ display: 'grid', gap: 6 }}>
                            <span style={{ fontWeight: 600 }}>Main section</span>
                            <select className="add-input" value={addDialog.mainSection} onChange={(e) => setAddDialog((d) => ({ ...d, mainSection: e.target.value }))}>
                              <option value="">Select main section…</option>
                              {(hierarchicalData.mainSections || []).map((ms) => (<option key={ms.key} value={ms.key}>{ms.key}</option>))}
                            </select>
                          </label>
                        )}
                        <label style={{ display: 'grid', gap: 6 }}>
                          <span style={{ fontWeight: 600 }}>{addDialog.isSub ? 'Sub-section key' : 'Main section key'}</span>
                          <input className="add-input" value={addDialog.key} onChange={(e) => setAddDialog((d) => ({ ...d, key: e.target.value }))} placeholder={addDialog.isSub ? 'Enter sub-section key' : 'Enter main section key'} />
                        </label>
                        <label style={{ display: 'grid', gap: 6 }}>
                          <span style={{ fontWeight: 600 }}>Value</span>
                          <input className="add-input" value={addDialog.value} onChange={(e) => setAddDialog((d) => ({ ...d, value: e.target.value }))} placeholder="Enter value" />
                        </label>
                      </div>
                    )}
                    <div className="compare-modal-footer" style={{ justifyContent: 'flex-end', gap: 8 }}>
                      <button className="nav-btn" onClick={() => setAddDialog({ open: false, step: 'choose', isSub: null, mainSection: '', key: '', value: '' })}>Cancel</button>
                      {addDialog.step === 'input' && (
                        <button className="nav-btn add-confirm" onClick={() => {
                          const keyToAdd = (addDialog.key || '').trim();
                          if (!keyToAdd) { alert('Please enter a key'); return; }
                          if (addDialog.isSub && !addDialog.mainSection) { alert('Please select a main section'); return; }
                          const valueToAdd = addDialog.value;
                          setConfirmDialog({
                            open: true,
                            title: 'Confirm add',
                            message: `Add new row "${keyToAdd}" with value "${valueToAdd}"?`,
                            onConfirm: async () => {
                              const payload = { Specification: keyToAdd, "Product Name (Market Facing)": keyToAdd, [columnKey]: valueToAdd };
                              try { await api.post('/api/specs/row', payload); } catch (err) { console.error('Failed to persist row:', err); alert('Failed to save to DB. Showing locally only.'); }
                              const newObj = { objectIndex: ((data.related?.length) || 0) + 1, fields: { [keyToAdd]: valueToAdd }, allFields: { [keyToAdd]: valueToAdd } };
                              setData((prev) => ({ ...prev, related: [newObj, ...(prev.related || [])] }));
                              setAddDialog({ open: false, step: 'choose', isSub: null, mainSection: '', key: '', value: '' });
                            }
                          });
                        }}>Add</button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {searchQuery && (
            <div className="search-results-summary">
              <p>{filteredMainSections.length} of {hierarchicalData.mainSections?.length || 0} specifications match "{searchQuery}"</p>
              {filteredMainSections.length === 0 && (<p className="no-results">No specifications found matching your search.</p>)}
            </div>
          )}

          {hierarchicalData.mainSections && hierarchicalData.mainSections.length > 0 ? (
            <div className="hierarchical-cards-grid">
              {filteredMainSections.map((mainSection) => (
                <div key={mainSection.key} className="main-section-card" role="button" tabIndex={0} onClick={() => {
                  const hasSubs = Array.isArray(hierarchicalData?.subSections?.[mainSection.key]) && hierarchicalData.subSections[mainSection.key].length > 0;
                  if (!hasSubs) return; setHoveredMainSection(mainSection.key);
                }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const hasSubs = Array.isArray(hierarchicalData?.subSections?.[mainSection.key]) && hierarchicalData.subSections[mainSection.key].length > 0; if (!hasSubs) return; setHoveredMainSection(mainSection.key); } }}>
                  {isAdmin && !(Array.isArray(hierarchicalData?.subSections?.[mainSection.key]) && hierarchicalData.subSections[mainSection.key].length > 0) && (
                    <div className="card-actions">
                      <button type="button" className="nav-btn card-update" onClick={() => {
                        const targetObj = (data.related || []).find(o => o.objectIndex === mainSection.objectIndex);
                        if (!targetObj) { alert('Row not found in local data.'); return; }
                        const { rowKeyColumn, rowKey } = resolveRowKeyInfo(targetObj, mainSection.key);
                        setUpdateDialog({ open: true, step: 'choose', mode: null, input: '', rowKeyColumn, rowKey, objectIndex: mainSection.objectIndex, fieldKey: mainSection.key, currentValue: mainSection.value, rowNo: targetObj.allFields?.row_no ?? null });
                      }}>Update</button>
                      <button type="button" className="nav-btn card-delete" title="Delete this row" onClick={() => {
                        const targetObj = (data.related || []).find(o => o.objectIndex === mainSection.objectIndex);
                        if (!targetObj) { alert('Row not found in local data.'); return; }
                        const { rowKeyColumn, rowKey } = resolveRowKeyInfo(targetObj, mainSection.key);
                        setDeleteDialog({ open: true, rowKeyColumn, rowKey, objectIndex: mainSection.objectIndex, label: mainSection.key, rowNo: targetObj.allFields?.row_no ?? null });
                      }}>Delete</button>
                    </div>
                  )}
                  <div className="main-section-content">
                    <div className="main-section-header">
                      <span className="main-section-label">{mainSection.key}:</span>
                      <span className="main-section-value">{mainSection.value}</span>
                      {mainSection.subSections.length > 0 && (<FaChevronDown className="sub-section-indicator" />)}
                    </div>
                  </div>

                  {hoveredMainSection === mainSection.key && hierarchicalData.subSections[mainSection.key] && hierarchicalData.subSections[mainSection.key].length > 0 && (
                    <SubSectionsModal title={mainSection.key} items={hierarchicalData.subSections[mainSection.key]} onClose={() => setHoveredMainSection(null)} />
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="no-switch-data"><FaExclamationTriangle className="no-data-icon" /><h2>No {title} Data Found</h2><p>No {title}-related information was found in the database.</p></div>
          )}
        </main>
      </div>

      <CompareModal isOpen={showCompare} currentKey={currentKey} onClose={() => setShowCompare(false)} onConfirm={handleCompareConfirm} />

      {deleteDialog.open && (
        <div className="compare-modal-backdrop" role="dialog" aria-modal="true">
          <div className="compare-modal" style={{ maxWidth: 480 }}>
            <div className="compare-modal-header"><h3>Confirm deletion</h3></div>
            <div style={{ padding: 16, lineHeight: 1.5 }}><p style={{ margin: 0 }}>Are you sure you want to delete:</p><p style={{ margin: "6px 0 0", fontWeight: 600 }}>{String(deleteDialog.label)}</p></div>
            <div className="compare-modal-footer" style={{ justifyContent: "flex-end", gap: 8 }}>
              <button className="nav-btn" onClick={() => setDeleteDialog({ open: false, rowKeyColumn: null, rowKey: null, objectIndex: null, label: null, rowNo: null })}>Cancel</button>
              <button className="nav-btn card-delete" onClick={async () => { try { await api.delete("/api/specs/row", { data: { rowKeyColumn: deleteDialog.rowKeyColumn, rowKey: deleteDialog.rowKey, rowNo: deleteDialog.rowNo } }); setData((prev) => ({ ...prev, related: prev.related.filter((o) => o.objectIndex !== deleteDialog.objectIndex) })); setDeleteDialog({ open: false, rowKeyColumn: null, rowKey: null, objectIndex: null, label: null, rowNo: null }); } catch (err) { alert("Failed to delete row."); console.error(err); } }}>Delete</button>
            </div>
          </div>
        </div>
      )}

      {updateDialog.open && (
        <div
          className="compare-modal-backdrop"
          role="dialog"
          aria-modal="true"
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)', zIndex: 10010 }}
        >
          <div className="compare-modal" style={{ maxWidth: 560, position: 'relative', zIndex: 10011 }}>
            <div className="compare-modal-header"><h3>Update row</h3></div>
            {updateDialog.step === "choose" && (<div className="compare-modal-actions" style={{ justifyContent: "center" }}><button className="nav-btn" onClick={() => setUpdateDialog((d) => ({ ...d, step: "input", mode: "key", input: d.fieldKey }))}>Update key</button><button className="nav-btn" onClick={() => setUpdateDialog((d) => ({ ...d, step: "input", mode: "value", input: d.currentValue }))}>Update value</button></div>)}
            {updateDialog.step === "input" && (
              <div style={{ padding: 16 }}>
                <label style={{ display: "grid", gap: 6 }}>
                  <span style={{ fontWeight: 600 }}>{updateDialog.mode === "key" ? "New key" : "New value"}</span>
                  <input className="add-input" value={updateDialog.input} onChange={(e) => setUpdateDialog((d) => ({ ...d, input: e.target.value }))} placeholder={updateDialog.mode === "key" ? "Enter new key" : "Enter new value"} />
                </label>
                <div style={{ marginTop: 12, paddingTop: 8, borderTop: '1px solid #e5e7eb' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
                    <input type="checkbox" checked={!!updateDialog.confirmMail} onChange={(e) => setUpdateDialog((d) => ({ ...d, confirmMail: e.target.checked }))} />
                    <span>Send update via email</span>
                  </label>
                  <p style={{ margin: '6px 0 0', color: '#6b7280', fontSize: 12 }}>A confirmation email with before/after values will be sent.</p>
                </div>
              </div>
            )}
            <div className="compare-modal-footer" style={{ justifyContent: "flex-end", gap: 8 }}>
              <button className="nav-btn" onClick={() => setUpdateDialog({ open: false, step: "choose", mode: null, input: "", rowKeyColumn: null, rowKey: null, objectIndex: null, fieldKey: null, currentValue: "", rowNo: null })}>Cancel</button>
              {updateDialog.step === "input" && (
                <button className="nav-btn card-update" onClick={() => {
                  const { mode, input, fieldKey, currentValue } = updateDialog;
                  const summary = mode === 'key' ? `Rename "${fieldKey}" to "${input}"?` : `Change value of "${fieldKey}" from "${currentValue}" to "${input}"?`;
                  setConfirmDialog({
                    open: true,
                    title: 'Confirm update',
                    message: summary,
                    onConfirm: async () => {
                      try {
                        const { mode, input, rowKeyColumn, rowKey, fieldKey, objectIndex, rowNo, confirmMail } = updateDialog;
                        if (mode === "value") {
                          await api.patch("/api/specs/cell", { rowKeyColumn, rowKey, column: columnKey, value: input, rowNo });
                          setData((prev) => ({ ...prev, related: prev.related.map((o) => o.objectIndex === objectIndex ? { ...o, fields: { ...(o.fields || {}), [fieldKey]: input }, allFields: { ...(o.allFields || {}), [fieldKey]: input } } : o ) }));
                          if (confirmMail) {
                            const resp = await api.post('/api/specs/notify-update', { to: 'santosh.kumar@ideaforgetech.com', product: title, updatedBy: (sessionStorage.getItem('role') === 'admin' ? 'admin' : 'user'), change: { type: 'value', rowKeyColumn, rowKey, column: columnKey, before: String(updateDialog.currentValue ?? ''), after: String(input ?? '') } });
                            if (resp?.data?.previewUrl) { alert(`Email sent (test mode). Preview: ${resp.data.previewUrl}`); } else { alert('Email notification sent.'); }
                          }
                        } else if (mode === "key") {
                          await api.patch("/api/specs/cell", { rowKeyColumn, rowKey, column: rowKeyColumn, value: input, rowNo });
                          setData((prev) => ({ ...prev, related: prev.related.map((o) => { if (o.objectIndex !== objectIndex) return o; const newFields = {}; Object.entries(o.fields || {}).forEach(([k, v]) => { if (k === fieldKey) newFields[input] = v; else newFields[k] = v; }); return { ...o, fields: newFields, allFields: { ...(o.allFields || {}), [rowKeyColumn]: input } }; }) }));
                          if (confirmMail) {
                            const resp = await api.post('/api/specs/notify-update', { to: 'santosh.kumar@ideaforgetech.com', product: title, updatedBy: (sessionStorage.getItem('role') === 'admin' ? 'admin' : 'user'), change: { type: 'key', rowKeyColumn, rowKey, column: rowKeyColumn, before: String(fieldKey ?? ''), after: String(input ?? '') } });
                            if (resp?.data?.previewUrl) { alert(`Email sent (test mode). Preview: ${resp.data.previewUrl}`); } else { alert('Email notification sent.'); }
                          }
                        }
                        setUpdateDialog({ open: false, step: "choose", mode: null, input: "", rowKeyColumn: null, rowKey: null, objectIndex: null, fieldKey: null, currentValue: "", rowNo: null, confirmMail: false });
                      } catch (err) { alert("Failed to update."); console.error(err); }
                    }
                  });
                }}>Save</button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="export-bar"><ExportMenu title={`${title} Specifications`} hierarchicalData={hierarchicalData} /></div>
      <footer className="switch-detail-footer"><p>© 2025 Product Dashboard - {title} Product Information</p></footer>
      {confirmDialog.open && (
        <div className="compare-modal-backdrop" role="dialog" aria-modal="true" style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 10020 }}>
          <div className="compare-modal" style={{ maxWidth: 520, position: 'relative', zIndex: 10021 }}>
            <div className="compare-modal-header"><h3>{confirmDialog.title || 'Confirm action'}</h3></div>
            <div style={{ padding: 16 }}><p style={{ margin: 0 }}>{confirmDialog.message}</p></div>
            <div className="compare-modal-footer" style={{ justifyContent: 'flex-end', gap: 8 }}>
              <button className="nav-btn" onClick={() => setConfirmDialog({ open: false, title: '', message: '', onConfirm: null })}>Cancel</button>
              <button className="nav-btn card-update" onClick={async () => { const fn = confirmDialog.onConfirm; setConfirmDialog({ open: false, title: '', message: '', onConfirm: null }); if (typeof fn === 'function') { await fn(); } }}>Confirm</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default VariantDetailBase;


