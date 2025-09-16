import React, { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../api";

function DBView() {
  const [rows, setRows] = useState([]);
  const [mapped, setMapped] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { search } = useLocation();
  const params = new URLSearchParams(search);
  const product = params.get("product");

  useEffect(() => {
    const load = async () => {
      try {
        // Fetch the full specs table (entire database view)
        const res = await api.get("/api/specs");
        setRows(Array.isArray(res.data) ? res.data : []);
        if (product) {
          const m = await api.get(`/api/specs/mapped`, { params: { product } });
          setMapped(Array.isArray(m.data) ? m.data : []);
        } else {
          setMapped([]);
        }
      } catch (e) {
        console.error(e);
        setError("Failed to load DB data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [product]);

  const headers = React.useMemo(() => {
    if (!rows || rows.length === 0) return [];
    const set = new Set();
    rows.forEach((r) => Object.keys(r || {}).forEach((k) => set.add(k)));
    return Array.from(set);
  }, [rows]);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <h1 style={{ margin: 0 }}>Database View</h1>
        <div style={{ display: "flex", gap: 8 }}>
          <button className="nav-btn" onClick={() => navigate(-1)}>Back</button>
          <button className="nav-btn" onClick={() => navigate("/switch-detail")}>Go to Switch Detail</button>
        </div>
      </div>

      {loading && <p>Loading…</p>}
      {error && <p style={{ color: "#b91c1c" }}>{error}</p>}

      {!loading && !error && (
        <>
          <div style={{ overflowX: "auto", marginBottom: 16 }}>
            <table cellPadding="8" style={{ borderCollapse: "collapse", minWidth: 900, width: "100%" }}>
              <thead>
                <tr>
                  {headers.map((h) => (
                    <th key={h} style={{ textAlign: "left", borderBottom: "1px solid #e5e7eb", background: "#f3f4f6" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r, i) => (
                  <tr key={i}>
                    {headers.map((h) => (
                      <td key={h} style={{ borderBottom: "1px solid #f3f4f6" }}>{String(r[h] ?? "")}</td>
                    ))}
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={headers.length} style={{ textAlign: "center", padding: 16 }}>No data</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <h2 style={{ marginTop: 24 }}>Raw JSON</h2>
          <pre style={{ background: "#111827", color: "#e5e7eb", padding: 12, borderRadius: 8, overflow: "auto" }}>
{JSON.stringify(rows, null, 2)}
          </pre>

          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 24 }}>
            <h2 style={{ margin: 0 }}>Mapped JSON</h2>
            <input
              placeholder="Enter product column (e.g., SWITCH)"
              defaultValue={product || ""}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  const val = e.currentTarget.value.trim();
                  navigate(`/db-view${val ? `?product=${encodeURIComponent(val)}` : ""}`);
                }
              }}
              style={{ padding: 8, minWidth: 320 }}
            />
            <button
              className="nav-btn"
              onClick={() => {
                const input = document.activeElement;
                if (input && input instanceof HTMLInputElement) {
                  const val = input.value.trim();
                  navigate(`/db-view${val ? `?product=${encodeURIComponent(val)}` : ""}`);
                }
              }}
            >Load</button>
          </div>
          <pre style={{ background: "#111827", color: "#e5e7eb", padding: 12, borderRadius: 8, overflow: "auto" }}>
{JSON.stringify(mapped, null, 2)}
          </pre>
        </>
      )}
    </div>
  );
}

export default DBView;


