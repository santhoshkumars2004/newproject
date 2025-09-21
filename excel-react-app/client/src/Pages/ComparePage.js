import React, { useMemo, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaDownload, FaFileCsv, FaFileWord, FaFilePdf, FaSearch, FaFilter, FaEye, FaEyeSlash, FaChevronRight } from "react-icons/fa";
import api from "../api";
import "./ComparePage.css";

const VARIANT_CONFIG = {
  "switch": { endpoint: "/api/specs/switch", column: "SWITCH", label: "SWITCH" },
  "q6v2": { endpoint: "/api/specs/q6v2", column: "Q6V2", label: "Q6 V2" },
  "q6": { endpoint: "/api/specs/q6", column: "Q6", label: "Q6" },
  "netra-v3plus": { endpoint: "/api/specs/netra-v3plus", column: "Netra V3+", label: "Netra V3+" },
  "netra-v4": { endpoint: "/api/specs/netra-v4", column: "NETRA V4 ", label: "Netra V4" },
  "netra-v4-pro": { endpoint: "/api/specs/netra-v4-pro", column: "auto", label: "Netra V4 Pro" },
  "ryno": { endpoint: "/api/specs/ryno", column: "RYNO ", label: "RYNO" },
  "ryno-lite": { endpoint: "/api/specs/ryno-lite", column: "RYNO Lite", label: "Ryno Lite" },
  "ninja": { endpoint: "/api/specs/ninja", column: "NINJA ", label: "Ninja" },
  "q4i": { endpoint: "/api/specs/q4i", column: "Q4i ", label: "Q4i" },
};

function useQuery() {
  const { search } = useLocation();
  return useMemo(() => new URLSearchParams(search), [search]);
}

export default function ComparePage() {
  const query = useQuery();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [table, setTable] = useState({ headers: [], rows: [] });
  const [search, setSearch] = useState("");
  const [showDiffOnly, setShowDiffOnly] = useState(false);
  const [hoveredCol, setHoveredCol] = useState(-1);
  const [focusedCol, setFocusedCol] = useState(null); // highlight differences for this variant
  const [currentDiff, setCurrentDiff] = useState(-1);
  const [criteria, setCriteria] = useState(null); // { key, op, value }
  const [criteriaMatches, setCriteriaMatches] = useState([]); // column indices that match
  const [showCriteriaOnly, setShowCriteriaOnly] = useState(false); // when true, hide non-matching variants

  // green shade bands per variant column
  const bandColors = ["#eaffdd", "#e3ffd0", "#dbffc4", "#d4ffb8", "#ccffab", "#c5ff9f", "#bdff92", "#b6ff86"]; // rotates

  const selected = (query.get("variants") || "")
    .split(",")
    .map(s => s.trim())
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i)
    .filter(v => VARIANT_CONFIG[v]);

  useEffect(() => {
    const load = async () => {
      try {
        if (selected.length === 0) {
          setError("No variants selected for comparison");
          setLoading(false);
          return;
        }

        // Fetch all selected variant rows
        const results = await Promise.all(selected.map(async (key) => {
          const cfg = VARIANT_CONFIG[key];
          const { data: rows } = await api.get(cfg.endpoint);
          return { key, cfg, rows };
        }));

        // Build union of keys (Specification or __EMPTY fallback)
        const allKeysSet = new Set();
        const variantToMap = {};

        for (const { key, cfg, rows } of results) {
          const map = {};
          for (const row of rows) {
            const specKey = (row.Specification && String(row.Specification).trim()) || (row["__EMPTY"] && String(row["__EMPTY"]).trim());
            if (!specKey) continue;
            let value;
            if (cfg.column === "auto") {
              const valueKey = Object.keys(row).find(k => k !== "Specification");
              value = row[valueKey];
            } else {
              value = row[cfg.column];
            }
            map[specKey] = value ?? "";
            allKeysSet.add(specKey);
          }
          variantToMap[key] = map;
        }

        const headers = ["Specification", ...selected.map(k => VARIANT_CONFIG[k].label)];
        const allKeys = Array.from(allKeysSet);
        allKeys.sort((a, b) => a.localeCompare(b));
        const rows = allKeys.map(spec => [spec, ...selected.map(k => String(variantToMap[k][spec] ?? ""))]);
        setTable({ headers, rows });
      } catch (e) {
        console.error(e);
        setError("Failed to load comparison data");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  if (loading) return (
    <div className="compare-page-container">
      <div className="compare-loading">
        <div className="compare-loading-spinner"></div>
        <p className="compare-loading-text">Preparing comparison...</p>
      </div>
    </div>
  );
  
  if (error) return (
    <div className="compare-page-container">
      <div className="compare-error">
        <p className="compare-error-text">{error}</p>
        <button className="compare-back-btn" onClick={() => navigate(-1)}>
          <FaArrowLeft />
          Back to Dashboard
        </button>
      </div>
    </div>
  );

  // Build filtered rows once for rendering and exporting
  const filteredRows = table.rows
    .filter((r) => {
      const spec = String(r[0] || "");
      const matches = spec.toLowerCase().includes(search.toLowerCase());
      if (!matches) return false;
      const values = r.slice(1);
      const first = values[0] ?? "";
      const isDiff = values.some(v => String(v) !== String(first));
      if (showDiffOnly && !isDiff) return false;
      return true;
    });

  const diffCount = filteredRows.reduce((acc, r) => {
    const values = r.slice(1); const first = values[0] ?? "";
    return acc + (values.some(v => String(v) !== String(first)) ? 1 : 0);
  }, 0);

  function downloadFile(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  function exportCSV() {
    const lines = [table.headers.join(',')];
    filteredRows.forEach(r => {
      const row = r.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',');
      lines.push(row);
    });
    downloadFile('comparison.csv', lines.join('\n'), 'text/csv;charset=utf-8');
  }

  function exportWord() {
    const head = `<meta charset="UTF-8"><style>table{border-collapse:collapse;width:100%}td,th{border:1px solid #ccc;padding:6px}</style>`;
    const header = `<tr>${table.headers.map(h=>`<th>${h}</th>`).join('')}</tr>`;
    const body = filteredRows.map(r=>`<tr>${r.map(c=>`<td>${String(c)}</td>`).join('')}</tr>`).join('');
    const html = `<!DOCTYPE html><html><head>${head}</head><body><table>${header}${body}</table></body></html>`;
    downloadFile('comparison.doc', html, 'application/msword');
  }

  function exportPDF() {
    // Fallback: open a printable window with the filtered table
    const header = `<tr>${table.headers.map(h=>`<th style="text-align:left;border:1px solid #ddd;padding:6px">${h}</th>`).join('')}</tr>`;
    const body = filteredRows.map(r=>`<tr>${r.map(c=>`<td style="border:1px solid #eee;padding:6px">${String(c)}</td>`).join('')}</tr>`).join('');
    const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Comparison</title>
      <style>@media print{@page{size:A4 landscape;margin:10mm}} table{border-collapse:collapse;width:100%;font:12px sans-serif}</style>
      </head><body><table>${header}${body}</table><script>window.print();</script></body></html>`;
    const w = window.open('', '_blank'); if (w) { w.document.write(html); w.document.close(); }
  }

  // Build meta for rendering and navigation (majority-based diff detection)
  const metaRows = filteredRows.map((r) => {
    const spec = r[0];
    const values = r.slice(1);
    const counts = values.reduce((acc, v) => { const s = String(v); acc[s] = (acc[s]||0)+1; return acc; }, {});
    const majorityVal = Object.entries(counts).sort((a,b)=>b[1]-a[1])[0]?.[0] ?? "";
    const rowDiff = values.some(v => String(v) !== String(majorityVal));
    return { spec, values, majorityVal, rowDiff };
  });

  const diffIndices = metaRows.map((m, i) => (m.rowDiff ? i : -1)).filter(i => i >= 0);

  function jumpNextDiff() {
    if (diffIndices.length === 0) return;
    const nextIdx = (currentDiff + 1) % diffIndices.length;
    setCurrentDiff(nextIdx);
    const rowIndex = diffIndices[nextIdx];
    const el = document.getElementById(`cmp-row-${rowIndex}`);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // (removed) section anchors / mini-map


  // Parse criteria like "payload > 60" and compute matching variant columns
  function handleCriteria(q) {
    const m = q.match(/\s*([a-zA-Z0-9_ ()+-]+?)\s*(>=|<=|>|<|=)\s*([0-9]+(?:\.[0-9]+)?)\s*$/);
    if (!m) { setCriteria(null); setCriteriaMatches([]); return; }
    const [, keyRaw, op, valueRaw] = m;
    const key = keyRaw.trim().toLowerCase();
    const value = parseFloat(valueRaw);
    setCriteria({ key, op, value });

    // Find ALL rows whose Specification contains the key (case-insensitive, space-insensitive)
    const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, ' ');
    const candidateRows = table.rows.filter(r => {
      const spec = norm(r[0]);
      return spec.includes(key);
    });

    if (candidateRows.length === 0) { setCriteriaMatches([]); return; }

    // Aggregate matches across all candidate rows. A variant column matches if ANY of the
    // candidate rows satisfies the numeric condition.
    const cols = selected.length;
    const matchSet = new Set();
    for (const r of candidateRows) {
      const vals = r.slice(1).map(v => parseFloat(String(v).replace(/[^0-9.\-]/g, '')));
      vals.forEach((n, idx) => {
        if (isNaN(n)) return;
        let ok = false;
        switch (op) {
          case '>': ok = n > value; break;
          case '<': ok = n < value; break;
          case '>=': ok = n >= value; break;
          case '<=': ok = n <= value; break;
          case '=': ok = n === value; break;
          default: ok = false;
        }
        if (ok) matchSet.add(idx);
      });
    }
    setCriteriaMatches(Array.from(matchSet).filter(i => i >= 0 && i < cols));
  }

  // Decide which variant columns are visible based on criteria/matches
  const visibleIndices = (criteria && showCriteriaOnly)
    ? criteriaMatches
    : selected.map((_, i) => i);

  return (
    <div className="compare-page-container">
      {/* Modern Header */}
      <header className="compare-header">
        <div className="compare-header-content">
          <div className="compare-header-left">
            <button className="compare-back-btn" onClick={() => navigate(-1)}>
              <FaArrowLeft />
              Back to Dashboard
            </button>
            <div className="compare-title-section">
              <h1 className="compare-main-title">Product Comparison</h1>
              <p className="compare-subtitle">
                {selected.map(k => VARIANT_CONFIG[k].label).join(" vs ")}
              </p>
            </div>
          </div>
          <div className="compare-header-right">
            <button className="compare-export-btn" onClick={exportCSV}>
              <FaDownload />
              Export Data
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="compare-main-content">
        {/* Variant Selection Display */}
        <section className="compare-variants-section compare-fade-in">
          <h2 className="compare-variants-title">Selected Variants</h2>
          <div className="compare-variants-chips">
            {selected.map((k, i) => (
              <div key={k} className="compare-variant-chip">
                {VARIANT_CONFIG[k].label}
              </div>
            ))}
          </div>
        </section>

        {/* Controls Section */}
        <section className="compare-controls-section compare-fade-in">
          <div className="compare-controls-grid">
            <div className="compare-search-container">
              <FaSearch className="compare-search-icon" />
              <input
                className="compare-search-input"
                placeholder="Search specifications (e.g., payload > 60)"
                value={search}
                onChange={(e) => {
                  const q = e.target.value;
                  setSearch(q);
                  handleCriteria(q);
                }}
              />
            </div>
            
            <div className="compare-toggle-group">
              <input
                type="checkbox"
                className="compare-toggle-checkbox"
                checked={showDiffOnly}
                onChange={(e) => setShowDiffOnly(e.target.checked)}
                id="show-diff"
              />
              <label htmlFor="show-diff" className="compare-toggle-label">
                <FaEye />
                Show differences only
              </label>
            </div>

            {criteria && (
              <div className="compare-toggle-group">
                <input
                  type="checkbox"
                  className="compare-toggle-checkbox"
                  checked={showCriteriaOnly}
                  onChange={(e) => setShowCriteriaOnly(e.target.checked)}
                  id="show-criteria"
                />
                <label htmlFor="show-criteria" className="compare-toggle-label">
                  <FaFilter />
                  Show matches only
                </label>
              </div>
            )}

            <button className="compare-action-btn" onClick={jumpNextDiff}>
              <FaChevronRight />
              Next Difference
            </button>
          </div>
        </section>

        {/* Summary Bar */}
        <section className="compare-summary-bar compare-fade-in">
          <div className="compare-summary-stats">
            <div className="compare-stat-item">
              <span className="compare-stat-number">{filteredRows.length}</span>
              <span>Total Specifications</span>
            </div>
            <div className="compare-stat-item">
              <span className="compare-stat-number">{diffCount}</span>
              <span>With Differences</span>
            </div>
            {focusedCol != null && (
              <div className="compare-stat-item">
                <span className="compare-stat-number">Focusing</span>
                <span>on {VARIANT_CONFIG[selected[focusedCol]].label}</span>
              </div>
            )}
          </div>
          <div className="compare-summary-actions">
            <button className="compare-quick-btn" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
              Back to Top
            </button>
          </div>
        </section>

        {/* Criteria Summary */}
        {criteria && (
          <section className="compare-fade-in" style={{ 
            background: '#ffffff', 
            borderRadius: '12px', 
            padding: '16px 20px', 
            marginBottom: '24px',
            border: '1px solid rgba(153, 249, 114, 0.2)',
            boxShadow: '0 2px 8px rgba(0, 0, 0, 0.05)'
          }}>
            <div style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '8px',
              color: '#166534',
              fontWeight: '600'
            }}>
              <FaFilter />
              <span>Matching variants for <strong>{criteria.key} {criteria.op} {criteria.value}</strong>:</span>
              <span style={{ color: '#99F972' }}>
                {criteriaMatches.length > 0 
                  ? criteriaMatches.map((i) => VARIANT_CONFIG[selected[i]].label).join(', ')
                  : 'none'
                }
              </span>
            </div>
          </section>
        )}

        {/* Comparison Table */}
        <section className="compare-table-section compare-fade-in">
          <div className="compare-table-container">
            <table className="compare-table">
              <thead className="compare-table-header">
                <tr>
                  <th>Specification</th>
                  {visibleIndices.map((idx) => {
                    const k = selected[idx];
                    return (
                      <th
                        key={k}
                        className={`${focusedCol === idx ? 'compare-table-cell-focused' : ''} ${criteria ? (criteriaMatches.includes(idx) ? 'compare-table-cell-criteria' : '') : ''}`}
                        onMouseEnter={() => setHoveredCol(idx)}
                        onMouseLeave={() => setHoveredCol(-1)}
                        onClick={() => setFocusedCol((prev) => prev === idx ? null : idx)}
                        style={{ cursor: 'pointer' }}
                      >
                        {VARIANT_CONFIG[k].label}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="compare-table-body">
                {metaRows.map((m, i) => (
                  <tr
                    key={i}
                    id={`cmp-row-${i}`}
                    className={`${m.rowDiff ? 'compare-table-row-diff' : ''}`}
                  >
                    <td className="compare-table-cell">{m.spec}</td>
                    {visibleIndices.map((j) => {
                      const v = m.values[j];
                      const isDiff = String(v) !== String(m.majorityVal);
                      const isFocused = focusedCol === j && isDiff;
                      const criteriaEmph = criteria && criteriaMatches.includes(j);
                      return (
                        <td
                          key={j}
                          className={`compare-table-cell ${isDiff ? 'compare-table-cell-diff' : ''} ${isFocused ? 'compare-table-cell-focused' : ''} ${criteriaEmph ? 'compare-table-cell-criteria' : ''}`}
                          onMouseEnter={() => setHoveredCol(j)}
                          onMouseLeave={() => setHoveredCol(-1)}
                        >
                          {String(v)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Export Section */}
        <section className="compare-export-section compare-fade-in">
          <h2 className="compare-export-title">Export Comparison Data</h2>
          <div className="compare-export-buttons">
            <button className="compare-export-btn primary" onClick={exportCSV}>
              <FaFileCsv />
              Download CSV
            </button>
            <button className="compare-export-btn" onClick={exportWord}>
              <FaFileWord />
              Download Word
            </button>
            <button className="compare-export-btn" onClick={exportPDF}>
              <FaFilePdf />
              Export PDF
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}


