import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

function AdminDashboard() {
  const [data, setData] = useState([]);

  useEffect(() => {
    axios
      .get("http://localhost:5000/api/excel/data")
      .then((res) => setData(res.data || []))
      .catch((err) => console.error(err));
  }, []);

  const allColumns = useMemo(() => {
    const set = new Set();
    data.forEach((row) => Object.keys(row || {}).forEach((k) => set.add(k)));
    return Array.from(set);
  }, [data]);

  return (
    <div style={{ padding: 24 }}>
      <h1>Admin Dashboard</h1>
      {data.length === 0 ? (
        <p>No data found in Excel.</p>
      ) : (
        <div style={{ overflowX: "auto" }}>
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

export default AdminDashboard;

