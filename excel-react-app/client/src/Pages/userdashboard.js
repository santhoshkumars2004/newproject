// import React, { useEffect, useState } from "react";
// import axios from "axios";

// function UserDashboard() {
//   const [data, setData] = useState([]);

//   useEffect(() => {
//     const fetchExcel = async () => {
//       try {
//         const res = await axios.get("http://localhost:5000/api/excel/data");
//         setData(res.data);
//       } catch (err) {
//         console.error("Error loading Excel data:", err);
//       }
//     };
//     fetchExcel();
//   }, []);

//   return (
//     <div style={{ padding: 40 }}>
//       <h1>User Dashboard</h1>
//       <h2>Excel Data</h2>
//       <table border="1" cellPadding="8" style={{ borderCollapse: "collapse", marginTop: 20 }}>
//         <thead>
//           <tr>
//             {data.length > 0 &&
//               Object.keys(data[0]).map((key) => (
//                 <th key={key}>{key}</th>
//               ))}
//           </tr>
//         </thead>
//         <tbody>
//           {data.map((row, i) => (
//             <tr key={i}>
//               {Object.values(row).map((val, j) => (
//                 <td key={j}>{val}</td>
//               ))}
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// }

// export default UserDashboard;

import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

function UserDashboard() {
  const [data, setData] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/excel/data")
      .then((res) => {
        console.log("Complete Excel Data (JSON):", res.data);
        console.log("Available columns:", res.data.length > 0 ? Object.keys(res.data[0]) : []);
        console.log("Sample row:", res.data.length > 0 ? res.data[0] : {});
        
        // Extract Engineering Version (Internal) data for specific products
        if (res.data && res.data.length > 0) {
          const engineeringVersions = {};
          const targetProducts = [
            'Q6', 'Q6V2', 'Q6-superseded - To be removed',
            'NETRA V4', 'NETRA V4 PRO', 'Netra V3+',
            'Q4i', 'NINJA', 'RYNO', 'RYNO Lite', 'SWITCH'
          ];
          
          targetProducts.forEach(product => {
            if (res.data[0].hasOwnProperty(product)) {
              engineeringVersions[product] = res.data[0][product];
            }
          });
          
          console.log("Engineering Version (Internal) for Products:", engineeringVersions);
        }
        
        setData(res.data || []);
      })
      .catch((err) => console.error(err));
  }, []);

  const allColumns = useMemo(() => {
    const set = new Set();
    data.forEach((row) => Object.keys(row || {}).forEach((k) => set.add(k)));
    return Array.from(set);
  }, [data]);

  return (
    <div style={{ padding: 24 }}>
      <h1>User Dashboard</h1>
      
      {/* Raw JSON Data Display */}
      <div style={{ marginBottom: 30, padding: 20, backgroundColor: '#f5f5f5', borderRadius: 8 }}>
        <h3>Raw JSON Data from Excel:</h3>
        <pre style={{ 
          backgroundColor: '#fff', 
          padding: 15, 
          borderRadius: 5, 
          overflow: 'auto',
          maxHeight: '400px',
          border: '1px solid #ddd'
        }}>
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>

      {/* Table Display */}
      {data.length === 0 ? (
        <p>No data found in Excel.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
          <h3>Formatted Table View:</h3>
          <table border="1" cellPadding="8" style={{ borderCollapse: "collapse", minWidth: 800 }}>
            <thead>
              <tr>
                {allColumns.map((col) => (
                  <th key={col} style={{ whiteSpace: "nowrap" }}>{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((row, i) => (
                <tr key={i}>
                  {allColumns.map((col) => (
                    <td key={col}>{row[col] ?? ""}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default UserDashboard;
