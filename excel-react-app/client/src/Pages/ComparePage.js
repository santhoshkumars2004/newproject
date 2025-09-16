import React, { useMemo, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api";
import "./SwitchDetail.css";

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

  if (loading) return (<div className="switch-detail-loading"><div className="loading-spinner" /><p>Preparing comparison...</p></div>);
  if (error) return (<div className="switch-detail-error"><p>{error}</p><button className="nav-btn" onClick={() => navigate(-1)}>Back</button></div>);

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

    // scan rows to find the row whose spec contains the key
    const targetRow = table.rows.find(r => String(r[0]||"").toLowerCase().includes(key));
    if (!targetRow) { setCriteriaMatches([]); return; }
    const vals = targetRow.slice(1).map(v => parseFloat(String(v).replace(/[^0-9.\-]/g, '')));
    const matches = vals.map((n, idx) => {
      if (isNaN(n)) return false;
      switch(op){
        case '>': return n > value;
        case '<': return n < value;
        case '>=': return n >= value;
        case '<=': return n <= value;
        case '=': return n === value;
        default: return false;
      }
    }).map((ok, i) => ok ? i : -1).filter(i => i >= 0);
    setCriteriaMatches(matches);
  }

  return (
    <div className="compare-page-container">
      <header className="switch-detail-header">
        <div className="header-content">
          <div className="header-title"><h1>Product Comparison</h1><p>{selected.map(k => VARIANT_CONFIG[k].label).join(" vs ")}</p></div>
          <div className="header-right"><button className="nav-btn" onClick={() => navigate(-1)}>Back</button></div>
        </div>
      </header>
      <main className="switch-detail-main compare-full">
        {/* (removed) section nav + mini-map */}
        <div className="compare-controls">
          <input className="compare-search" placeholder="Search (e.g., payload > 60)" value={search} onChange={(e) => { const q = e.target.value; setSearch(q); handleCriteria(q); }} />
          <label className="compare-toggle"><input type="checkbox" checked={showDiffOnly} onChange={(e) => setShowDiffOnly(e.target.checked)} /> Show differences only</label>
          <button className="nav-btn brand-btn" onClick={jumpNextDiff}>Next difference</button>
        </div>
        {criteria && (
          <div className="criteria-summary brand-border" style={{ margin: '0 16px', padding: 8, border: '1px solid var(--brand-border)', borderRadius: 10 }}>
            Matching variants for {criteria.key} {criteria.op} {criteria.value}: {criteriaMatches.length > 0 ? criteriaMatches.map((i)=>VARIANT_CONFIG[selected[i]].label).join(', ') : 'none'}
          </div>
        )}
        {/* Responsive full-screen grid comparison */}
        <section
          className="compare-grid"
          style={{ gridTemplateColumns: `280px repeat(${selected.length}, minmax(220px, 1fr))` }}
        >
          {/* Header row */}
          <div className="compare-grid-header animate-in sticky-spec">Specification</div>
          {selected.map((k) => (
            <div
              key={k}
              className={`compare-grid-header variant animate-in ${focusedCol === selected.indexOf(k) ? 'variant-selected' : ''} ${criteria ? (criteriaMatches.includes(selected.indexOf(k)) ? 'variant-criteria-match' : 'variant-criteria-dim') : ''}`}
              onMouseEnter={() => setHoveredCol(selected.indexOf(k))}
              onMouseLeave={() => setHoveredCol(-1)}
              onClick={() => setFocusedCol((prev) => prev === selected.indexOf(k) ? null : selected.indexOf(k))}
              style={{ background: bandColors[selected.indexOf(k) % bandColors.length] }}
            >
              {VARIANT_CONFIG[k].label}
            </div>
          ))}

          {/* Body rows */}
          {metaRows
            .map((m, i) => (
              <React.Fragment key={i}>
                <div id={`cmp-row-${i}`} className={`compare-grid-spec animate-in ${m.rowDiff ? 'row-diff' : ''} ${i % 2 === 1 ? 'row-alt' : ''}`}>{m.spec}</div>
                {m.values.map((v, j) => {
                  const isDiff = String(v) !== String(m.majorityVal);
                  const isFocused = focusedCol === j && isDiff;
                  const criteriaEmph = criteria && criteriaMatches.includes(j);
                  return (
                    <div
                      key={j}
                      className={`compare-grid-cell animate-in ${isDiff ? 'cell-diff' : ''} ${m.rowDiff ? 'row-diff' : ''} ${isFocused ? 'cell-focused' : ''} ${criteriaEmph ? 'cell-criteria' : ''} ${hoveredCol === j ? 'col-hover' : ''} ${i % 2 === 1 ? 'row-alt' : ''}`}
                      style={{ background: hoveredCol === j ? bandColors[j % bandColors.length] : undefined }}
                      onMouseEnter={() => setHoveredCol(j)}
                      onMouseLeave={() => setHoveredCol(-1)}
                    >
                      {String(v)}
                    </div>
                  );
                })}
              </React.Fragment>
            ))}
        </section>

        {/* Bottom export bar */}
        <div className="compare-export-bar">
          <div className="export-actions">
            <button className="nav-btn brand-btn" onClick={exportCSV}>Download CSV</button>
            <button className="nav-btn brand-btn" onClick={exportWord}>Download WORD</button>
            <button className="nav-btn brand-btn" onClick={exportPDF}>Export PDF</button>
          </div>
        </div>
      </main>
    </div>
  );
}


