import React, { useState } from 'react';
import { FaTimes, FaPlus, FaSave, FaSpinner } from 'react-icons/fa';
import api from '../api';
import './AddVariantModal.css';

const AddVariantModal = ({ isOpen, onClose, onSuccess }) => {
  const [variantName, setVariantName] = useState('');
  const [variantKey, setVariantKey] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [specifications, setSpecifications] = useState({});
  const [activeTab, setActiveTab] = useState('basic');

  // All 212 specifications organized by category
  const specificationFields = {
    'Basic Information': [
      'Engineering Version (Internal)',
      'Product Lifecycle Status',
      'DGCA Type Certification Status',
      'Sales Applicability (ALL, MOD only)',
      'Operating Crew',
      'Deployment Time',
      'Expected delivery time',
      'Available Demo Units'
    ],
    'Flight Modes': [
      'Flight Modes',
      'Altitude Hold',
      'Loiter at a defined waypoint',
      'Hover at a defined waypoint',
      'Waypoint Navigation (pre-defined as well as dynamically adjustable waypoints during flight)',
      'Remotely Piloted mode for video-based navigation (RPV Mode)',
      'Real-time Target Tracking of desginated static and moving targets',
      'Dynamic flight plan adjustment',
      'Waypoint navigation'
    ],
    'Aerial Vehicle Characteristics': [
      'Aerial Vehicle (AV) Characteristics',
      'Maximum Take-off Weight (MTOW)',
      'AV Dimensions',
      'Endurance - (with Standard payload)',
      'Standard Payload Details',
      'Range of live transmission (LoS)  (un-obstructed & interference free)',
      'Typical Cruise Speed',
      'Maximum Horizontal Speed ( In meter/sec) ( Tolerance +-1 m/sec)',
      'Maximum Vertical Speed - Ascending ( In meter/Sec) ( Tolerance +-1 m/sec)',
      'Maximum Vertical Speed  - Descending ( In meter/Sec) ( Tolerance +-1 m/sec)',
      'Propulsion',
      'Propeller Details',
      'Minimum Ground Clearance With Payload',
      'Maximum operating altitude | Above Ground Level (AGL)',
      'Maximum launch altitude | Above Mean Sea Level (AMSL)',
      'Functional Temperature Range',
      'Functional Temperature Range - Certification from any Govt Lab/DRDO/ NABL accredited Lab',
      'IP Rating',
      'IP Rating - Certification from any Govt Lab/DRDO/ NABL accredited Lab',
      'Aural Signature',
      'Aural Signature - Certification from any Govt Lab/DRDO/ NABL accredited Lab',
      'Wind Resistance',
      'Technical Life of UAV (Landings)',
      'Launch & Recovery - Vertical Take-off and Landing (VTOL)',
      'Maximum space required for Launch & Recovery',
      'Navigation Lights - Switchable (from GCS)'
    ],
    'Payloads & Characteristics': [
      'Payloads & its Characteristics',
      'Daylight Payload',
      'Thermal Payload',
      'Dual Payload',
      'Mapping Payload',
      'High accuracy L1 & L2 Frequency Band Enabled PPK',
      'X, Y Accuracy:  <10 cm (0.32 ft) at 120 m  (400 ft)  AGL (with 95% confidence interval)',
      'Z Accuracy: < 20 cm (0.65 ft) at 120 m  (400 ft) AGL (with 95% confidence interval)',
      'Onboard Storage: Minimum 64 GB (expandable)',
      'Mapping Coverage @120m (393.7 ft) AGL, 80/60 Overlap',
      'Mapping Coverage @120m (393.7 ft) AGL, 80/70 Overlap',
      'Megaphone',
      'Video Stabilization (Applicable only with surveillance payload)',
      'Payload Replacement Time',
      'Payload Control (in flight)',
      'Target Detection Slant Range (Human Size Target)',
      'Receiving live video from UAV at a minimum distance of  3 Km (1.86 miles) (un-obstructed & interference free)',
      'Receiving live video from UAV at a distance of 15 Km (9.32 miles) (un-obstructed & interference free)',
      'Target Recognition Slant Range (Human Size Target)',
      'Target Identification Slant Range (Human Size Target)',
      'Capability of taking image snapshots with on-screen display parameters at any time during flight (Applicable only for surveillance payloads)',
      'Point payload to ground co-ordinate function (Applicable only in surveillance payloads)'
    ],
    'Ground Control Station': [
      'Ground Control Station (GCS)',
      'GCS - GUI Display parameters',
      'Geographic Map along with UAV location, UAV trajectory, camera view polygon, waypoints and flight plan  (Applicable only for surveillance payloads)',
      'Real-time video from the UAV with on-screen display of important parameters like UAV co-ordinates, target (payload) co-ordinates and range from UAV, true North indication, Distance from HOME, etc. (Applicable only for surveillance payloads)',
      'Real-time video  displayed at all times during the flight (Applicable only for surveillance payloads)',
      'Artificial Horizon indicating UAV attitude',
      'GCS - Maps',
      'Capability of working with some publicly available open-source maps. Application has the capability to download maps automatically after specifying the location with GNSS co-ordinates',
      '2D Maps: Capability to integrate geo-referenced raster maps provided in at least one of the commonly used digital map formats (eg. GIF TIFF) as well as shape file (.shp)',
      '3D Maps: Capability to integrate SRTM and DTED based elevation data',
      '3D Maps (Switchable between 2D/3D map views, capability to tilt/rotate 3D maps as per user input)',
      'Compatible with DSM maps',
      'Terrain Avoidance (Detects and avoids natural terrain by using elevation data (where available))',
      'Free Hand Annotation (Capability to annotate a desired location on the map screen.)',
      'Terrain Hugging (Capability to maintain uniform altitude separation from ground during navigation over non-uniform terrain)',
      'No Fly Zone',
      'Geo Fencing',
      'Channel Scan'
    ],
    'Mapping & Navigation': [
      'Mapping Plan',
      'Capability to automatically generate a terrain hugging mapping plan by drawing a polygon  or importing shp or kml polygons, and control aspects like front/side overlap percentage, terrain hugging altitude etc.',
      '1. Multi-polygon mapping: Ability to survey multiple polygons in a sequence with single navigation command',
      'Import kmz polygons',
      'Export kml polygon with settings such as altitude and overlap',
      'Take-Off Suitability',
      'Estimate Coverage Area',
      'On-Board Navigation (OBN)',
      'Altitude Terrain Support (ATL)'
    ],
    'Battery & Power': [
      'Battery Specifications',
      'Battery configuration',
      'Nominal voltage',
      'Charging current',
      'Max discharge current',
      'Max power rating',
      'Weight',
      'Charging cycle/Life'
    ],
    'Communication': [
      'Communication link Characteristics',
      'Transmit control commands from GCS to UAV',
      'Transmit telemetry data from UAV GCS',
      'Transmit day and night video from UAV to GCS',
      'Secure Communication link between UAV and GCS with 128-bit AES encryption',
      'Digital and Encrypted',
      'Auto Tracking Comm Box - Auto tracking directional antenna',
      'Frequency Band - 2.4 GHz'
    ],
    'Remote Video Terminal': [
      'Remote Video Terminal (RVT) Characteristics (Optional)',
      'Remote Video Terminal (RVT) with payload and NAV controls',
      'Hand Held  Remote Video Terminal with payload and NAV controls',
      'Minimum 10 inches tablet, MIL-STD-810G and IP65, compact, light weight, touch screen, sunlight readable and portable with chest mountable holder.',
      'Capability to display video, map and OSD (On screen display) similar to GCS.',
      'Capability to record, playback and freeze the imagery received from UAV.',
      'Capability to control the payload and UAV navigation'
    ],
    'ADR (Optional)': [
      'ADR (OPTIONAL)',
      'The ADR has the capability of simultaneous two-way relay up to a minimum distance of five km (from MPGCS and another AV) to control another AV out of radio line of sight of MPGCS as also relay its live feed and telemetry data to the MPGCS',
      'GSM tracker for MHA & Enterprise (DGCA requirement)'
    ],
    'Failsafe Features': [
      'Failsafe features - Auto-Return to Home and Land',
      'On Communication Failure',
      'On Low Battery',
      'Multiple GNSS modules on-board for redundancy',
      'On exceeding Wind limit of the system',
      'On Battery Imbalance',
      'On exceeding the UAV health parameters (Temperature, vibration and throttle limit of the system)'
    ],
    'User Controls': [
      'User Controls',
      'Take-off/Land without any manual assistance',
      'Set altitude of the UAV',
      'RPV Mode which allows UAV to be flown in semi-autonomous mode by looking at the on-board video'
    ],
    'Joystick Controls': [
      'Joystick Controls',
      'Camera control: Pan',
      'Camera control: Tilt',
      'Camera control: Zoom in / Zoom out',
      'RPV mode',
      'Altitude control'
    ],
    'Video Features': [
      'Video',
      'Video recorded on the GCS and exported in commonly portable video format (MP4).(Applicable only for surveillance payloads)',
      'Video of the full flight is recorded by default with option to turn recording off (Applicable only for surveillance payloads)'
    ],
    'Extended Warranty': [
      'Extended Warranty @ %/yr',
      'Pre-flight checks',
      'Essential telemetry data logging',
      'Export of flight path in .kml format for reviewing in Google Earth'
    ],
    'Optional GCS Features': [
      'Optional GCS Features',
      'Remote Video Streaming',
      'Moving Target Indication'
    ],
    'Recommended GCS Controller': [
      'Recommended GCS Controller Specification',
      'Type',
      'Screen Size',
      'GCS Controller Battery back-up',
      'IP Rating'
    ],
    'Packaging & Storage': [
      'Packaging and Storage',
      'Backpacks to carry all mission critical components',
      'Waterproof Backpacks with IP66 or Better rating.',
      'Waterproof Backpacks with IP66 - Certification from any Govt Lab/DRDO/ NABL accredited Lab'
    ],
    'Mandatory Spares': [
      'Mandatory Spares/accessories',
      'Weather Forecast'
    ],
    'BOQ Components': [
      'BOQ (Excluding Payload, Computing H/W, Extras, Spares, etc)',
      'UAV Bird',
      'Comm Box with cable, if req.',
      'GCS Software - BFTS',
      'Tripod',
      'High Rise Tripod',
      'Bipod',
      'Monopod',
      'Battery Charger with  charging cables',
      'Batteries',
      'Heating pouch for batteries (for operation in negative temperature)',
      'Backpacks',
      'Accessories (Including Field repair kit))',
      'Base Station',
      'Base station Bipod',
      'Ground sheet',
      'Hammmer',
      'Pegs',
      'Warranty',
      'ATP (Acceptance Test Procedure)',
      'Genset (COTS)',
      'Computing Hardware options (optional)',
      'Fully Rugged (IP 65)',
      'Semi-Rugged (IP 51)',
      'MIL 810g (Drop Protected)',
      'Regular Laptop/Tablet',
      'Bring your own device (BYOD) (Software only)',
      'Voltage Checker (01)',
      'Battery heating cable (01)',
      'Spirit level (01)',
      'Fibre tape (01)',
      'LAN cable (01)',
      'Nose Plier (01)',
      'Screwdriver(01)',
      'Screwdriver big (for Propeller) (01)',
      'Cleaning cloth (01)',
      'Lens cleaning cloth (01)',
      'Landing gear Mount set (2 no\'s) with 10 qty screws.',
      'Antenna (01)',
      'Spare propeller (1 CC + 1 CCW) pair',
      'Spare Fixed wing propeller (01)',
      'SD Card (01) - for mapping application',
      'SD Card pouch (01)',
      'Retainer set (1)',
      'Payload bolt set (1)'
    ],
    'Warranty & AMC': [
      'Warranty & AMC',
      'Non-Comprehensive  AMC',
      'Comprehensive AMC',
      'Maximum Dimension (LxBxH)(in mm)',
      'Charger box',
      'Hard case (with padlock)',
      'Packaging Dimensions',
      'Standard Warranty'
    ],
    'Training': [
      'Training',
      'Train the Trainers',
      'Webinar',
      'Self Learning Plan - Qualification only',
      'Online training platform (RapL)'
    ]
  };

  const handleVariantNameChange = (e) => {
    const name = e.target.value;
    setVariantName(name);
    // Auto-generate variant key from name
    const key = name.replace(/[^a-zA-Z0-9\s]/g, '').replace(/\s+/g, ' ').trim();
    setVariantKey(key);
  };

  const handleSpecificationChange = (field, value) => {
    setSpecifications(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!variantName.trim() || !variantKey.trim()) {
      alert('Please enter variant name and key');
      return;
    }

    setIsLoading(true);
    try {
      // Create the variant in the database
      const payload = {
        variantName: variantName.trim(),
        variantKey: variantKey.trim(),
        specifications: specifications
      };

      await api.post('/api/specs/variant', payload);
      
      // Reset form
      setVariantName('');
      setVariantKey('');
      setSpecifications({});
      setActiveTab('basic');
      
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error('Error creating variant:', error);
      alert('Failed to create variant. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    if (!isLoading) {
      setVariantName('');
      setVariantKey('');
      setSpecifications({});
      setActiveTab('basic');
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="add-variant-modal-backdrop" onClick={handleClose}>
      <div className="add-variant-modal" onClick={(e) => e.stopPropagation()}>
        <div className="add-variant-header">
          <h2>Add New Product Variant</h2>
          <button 
            className="close-btn" 
            onClick={handleClose}
            disabled={isLoading}
          >
            <FaTimes />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="add-variant-form">
          {/* Basic Information Tab */}
          <div className="form-tabs">
            <button 
              type="button"
              className={`tab-btn ${activeTab === 'basic' ? 'active' : ''}`}
              onClick={() => setActiveTab('basic')}
            >
              Basic Info
            </button>
            <button 
              type="button"
              className={`tab-btn ${activeTab === 'specs' ? 'active' : ''}`}
              onClick={() => setActiveTab('specs')}
            >
              Specifications
            </button>
          </div>

          {activeTab === 'basic' && (
            <div className="tab-content">
              <div className="form-group">
                <label htmlFor="variantName">Variant Name *</label>
                <input
                  type="text"
                  id="variantName"
                  value={variantName}
                  onChange={handleVariantNameChange}
                  placeholder="e.g., Q8 Pro, Netra V5, etc."
                  required
                  disabled={isLoading}
                />
              </div>


              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setActiveTab('specs')}
                  disabled={!variantName.trim() || !variantKey.trim()}
                >
                  Next: Add Specifications
                </button>
              </div>
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="tab-content">
              <div className="specifications-container">
                {Object.entries(specificationFields).map(([category, fields]) => (
                  <div key={category} className="spec-category">
                    <h3 className="category-title">{category}</h3>
                    <div className="spec-fields">
                      {fields.map((field) => (
                        <div key={field} className="spec-field">
                          <label htmlFor={`spec-${field}`}>{field}</label>
                          <input
                            type="text"
                            id={`spec-${field}`}
                            value={specifications[field] || ''}
                            onChange={(e) => handleSpecificationChange(field, e.target.value)}
                            placeholder="Enter value..."
                            disabled={isLoading}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="form-actions">
                <button 
                  type="button" 
                  className="btn btn-secondary"
                  onClick={() => setActiveTab('basic')}
                  disabled={isLoading}
                >
                  Back
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={isLoading}
                >
                  {isLoading ? (
                    <>
                      <FaSpinner className="spinner" />
                      Creating Variant...
                    </>
                  ) : (
                    <>
                      <FaSave />
                      Create Variant
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default AddVariantModal;
