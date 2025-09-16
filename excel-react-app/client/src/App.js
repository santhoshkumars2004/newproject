
// import React, { useEffect, useState } from "react";
// import axios from "axios";

// function App() {
//   const [data, setData] = useState([]);
//   const [headers, setHeaders] = useState([]);
//   const [newRow, setNewRow] = useState({});

//   // Fetch data
//   const loadData = async () => {
//     try {
//       const res = await axios.get("/api/data");
//       setData(res.data);
//       if (res.data && res.data.length > 0) {
//         setHeaders(Object.keys(res.data[0]));
//         // Initialize newRow with empty values for all headers (except ID if you want auto)
//         const template = {};
//         Object.keys(res.data[0]).forEach(k => {
//           if (k === "ID") return; // let backend auto-generate
//           template[k] = "";
//         });
//         setNewRow(template);
//       }
//     } catch (e) {
//       console.error(e);
//       alert("Failed to load data");
//     }
//   };

//   useEffect(() => {
//     loadData();
//   }, []);

//   const handleChange = (key, value) => {
//     setNewRow(prev => ({ ...prev, [key]: value }));
//   };

//   const addRow = async (e) => {
//     e.preventDefault();
//     try {
//       await axios.post("/api/data", newRow);
//       await loadData(); // refresh table after insert
//       alert("Row added!");
//     } catch (e) {
//       console.error(e);
//       alert("Failed to add row");
//     }
//   };

//   return (
//     <div style={{ padding: 24, fontFamily: "system-ui, Arial, sans-serif" }}>
//       <h1 style={{ marginBottom: 12 }}>Data From the Backend</h1>

//       <div style={{ overflowX: "auto", marginBottom: 24 }}>
//         <table cellPadding="8" border="1" style={{ borderCollapse: "collapse", minWidth: 600 }}>
//           <thead>
//             <tr>
//               {headers.map((h) => (
//                 <th key={h} style={{ textTransform: "capitalize" }}>{h}</th>
//               ))}
//             </tr>
//           </thead>
//           <tbody>
//             {data.map((row, i) => (
//               <tr key={i}>
//                 {headers.map((h) => (
//                   <td key={h}>{String(row[h] ?? "")}</td>
//                 ))}
//               </tr>
//             ))}
//             {data.length === 0 && (
//               <tr><td colSpan={headers.length} style={{ textAlign: "center" }}>No data</td></tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {headers.length > 0 && (
//         <>
//           <h2 style={{ margin: "16px 0 8px" }}>Add a new row (writes back to Excel)</h2>
//           <form onSubmit={addRow} style={{ display: "grid", gap: 12, maxWidth: 600 }}>
//             {headers.filter(h => h !== "ID").map((h) => (
//               <label key={h} style={{ display: "grid", gap: 6 }}>
//                 <span style={{ fontWeight: 600 }}>{h}</span>
//                 <input
//                   value={newRow[h] ?? ""}
//                   onChange={(e) => handleChange(h, e.target.value)}
//                   placeholder={`Enter ${h}`}
//                   style={{ padding: 8 }}
//                 />
//               </label>
//             ))}
//             <button type="submit" style={{ padding: "10px 14px", cursor: "pointer" }}>Add Row</button>
//           </form>
//         </>
//       )}
//     </div>
//   );
// }

// export default App;

import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import ProtectedRoute from "./ProtectedRoute";
import ProfileSelect from "./Pages/Profileselect";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import Userdashboard from "./Pages/userdashboard";
import Admindashboard from "./Pages/admindashboard";
import Dashboard from "./Pages/Dashboard";
import UserDesign from "./Pages/userdesign";
import SwitchDetail from "./Pages/SwitchDetail";
import RynoDetail from "./Pages/RynoDetail";
import Q6V2Detail from "./Pages/Q6V2Detail";
import Q6Detail from "./Pages/Q6Detail";
import NetraV3PlusDetail from "./Pages/NetraV3PlusDetail";
import Q4iDetail from "./Pages/Q4iDetail";
import NinjaDetail from "./Pages/NinjaDetail";
import RynoLiteDetail from "./Pages/RynoLiteDetail";
import NetraV4Detail from "./Pages/NetraV4Detail";
import NetraV4ProDetail from "./Pages/NetraV4ProDetail";
import Payload from "./Pages/Payload";
import ComparePage from "./Pages/ComparePage";
import DBView from "./Pages/DBView";
import Hybrid from "./Pages/Hybrid";
import Quad from "./Pages/Quad";
import Zolt from "./Pages/Zolt";

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register/:role" element={<Register />} />
          
          {/* Protected routes - require authentication */}
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/userdashboard" element={
            <ProtectedRoute>
              <Userdashboard />
            </ProtectedRoute>
          } />
          <Route path="/admindashboard" element={
            <ProtectedRoute allowedRole="admin">
              <Admindashboard />
            </ProtectedRoute>
          } />  
          <Route path="/userdesign" element={
            <ProtectedRoute>
              <UserDesign />
            </ProtectedRoute>
          } />
          
          {/* Product detail pages - protected */}
          <Route path="/switch-detail" element={
            <ProtectedRoute>
              <SwitchDetail />
            </ProtectedRoute>
          } />
          <Route path="/ryno-detail" element={
            <ProtectedRoute>
              <RynoDetail />
            </ProtectedRoute>
          } />
          <Route path="/q6v2-detail" element={
            <ProtectedRoute>
              <Q6V2Detail />
            </ProtectedRoute>
          } />
          <Route path="/netra-v3plus-detail" element={
            <ProtectedRoute>
              <NetraV3PlusDetail />
            </ProtectedRoute>
          } />
          <Route path="/q4i-detail" element={
            <ProtectedRoute>
              <Q4iDetail />
            </ProtectedRoute>
          } />
          <Route path="/ninja-detail" element={
            <ProtectedRoute>
              <NinjaDetail />
            </ProtectedRoute>
          } />
          <Route path="/netra-v4-detail" element={
            <ProtectedRoute>
              <NetraV4Detail />
            </ProtectedRoute>
          } />
          <Route path="/netra-v4-pro-detail" element={
            <ProtectedRoute>
              <NetraV4ProDetail />
            </ProtectedRoute>
          } />
          <Route path="/ryno-lite-detail" element={
            <ProtectedRoute>
              <RynoLiteDetail />
            </ProtectedRoute>
          } />
          <Route path="/q6-detail" element={
            <ProtectedRoute>
              <Q6Detail />
            </ProtectedRoute>
          } />
          
          {/* Other protected pages */}
          <Route path="/payload" element={
            <ProtectedRoute>
              <Payload />
            </ProtectedRoute>
          } />
          <Route path="/hybrid" element={
            <ProtectedRoute>
              <Hybrid />
            </ProtectedRoute>
          } />
          <Route path="/quad" element={
            <ProtectedRoute>
              <Quad />
            </ProtectedRoute>
          } />
          <Route path="/zolt" element={
            <ProtectedRoute>
              <Zolt />
            </ProtectedRoute>
          } />
          <Route path="/compare" element={
            <ProtectedRoute>
              <ComparePage />
            </ProtectedRoute>
          } />
          <Route path="/db-view" element={
            <ProtectedRoute>
              <DBView />
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

