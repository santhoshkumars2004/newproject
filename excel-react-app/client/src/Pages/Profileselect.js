// import React from "react";
// import { useNavigate } from "react-router-dom";

// function ProfileSelect() {
//   const navigate = useNavigate();

//   return (
//     <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginTop: 50 }}>
//       <h1>Select Profile</h1>
//       <button
//         onClick={() => navigate("/login/user")}
//         style={{ margin: 10, padding: "12px 20px", cursor: "pointer" }}
//       >
//         User
//       </button>
//       <button
//         onClick={() => navigate("/login/admin")}
//         style={{ margin: 10, padding: "12px 20px", cursor: "pointer" }}
//       >
//         Admin
//       </button>
//     </div>
//   );
// }

// export default ProfileSelect;

import React from "react";
import { useNavigate } from "react-router-dom";
import { FaUser, FaUserShield } from "react-icons/fa"; // User & Admin icons
//import backgroundImage from "../assets/background1.jpg";

function ProfileSelect() {
  const navigate = useNavigate();

  return (
    <div
      style={{
        height: "100vh",
        width: "100%",
        backgroundImage:
          //"url/*('https://images.unsplash.com/photo-1503264116251-35a269479413?auto=format&fit=crop&w=1920&q=80')",
          `url(${backgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      {/* Blur overlay */}
      <div
        style={{
          position: "absolute",
          height: "100%",
          width: "100%",
          backdropFilter: "blur(6px)",
          backgroundColor: "rgba(0,0,0,0.4)",
        }}
      />

      {/* Card Container */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          gap: "40px",
          padding: "30px",
        }}
      >
        {/* User Card */}
        <div
          onClick={() => navigate("/login/user")}
          style={{
            flex: 1,
            minWidth: "220px",
            height: "260px",
            borderRadius: "20px",
            background: "rgba(255, 255, 255, 0.15)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            cursor: "pointer",
            color: "white",
            transition: "transform 0.3s ease, box-shadow 0.3s ease",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = "translateY(-10px)";
            e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.4)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 8px 32px rgba(0, 0, 0, 0.3)";
          }}
        >
          <FaUser size={70} style={{ marginBottom: "20px", color: "#3B82F6" }} />
          <h2>User</h2>
          <p style={{ opacity: 0.8, marginTop: "10px" }}>Login as User</p>
        </div>

        {/* Admin Card */}
        <div
          onClick={() => navigate("/login/admin")}
          style={{
            flex: 1,
            minWidth: "220px",
            height: "260px",
            borderRadius: "20px",
            background: "rgba(255, 255, 255, 0.15)",
            backdropFilter: "blur(12px)",
            boxShadow: "0 8px 32px rgba(0, 0, 0, 0.3)",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            cursor: "pointer",
            color: "white",
            transition: "transform 0.3s ease, box-shadow 0.3s ease",
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = "translateY(-10px)";
            e.currentTarget.style.boxShadow = "0 12px 32px rgba(0,0,0,0.4)";
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = "translateY(0)";
            e.currentTarget.style.boxShadow = "0 8px 32px rgba(0, 0, 0, 0.3)";
          }}
        >
          <FaUserShield size={70} style={{ marginBottom: "20px", color: "#F472B6" }} />
          <h2>Admin</h2>
          <p style={{ opacity: 0.8, marginTop: "10px" }}>Login as Admin</p>
        </div>
      </div>
    </div>
  );
}

export default ProfileSelect;
