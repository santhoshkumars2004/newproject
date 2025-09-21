import React, { useState, useMemo } from "react";

// Reusable export dropdown for specs tables
export default function ExportMenu({ title = "Specifications", hierarchicalData }) {
  const [format, setFormat] = useState("csv");

  const rows = useMemo(() => {
    const list = [];
    if (!hierarchicalData) return list;
    (hierarchicalData.mainSections || []).forEach((ms) => {
      list.push({ Key: ms.key, Value: String(ms.value ?? "") });
      const subs = (hierarchicalData.subSections || {})[ms.key] || [];
      subs.forEach((s) => list.push({ Key: `${ms.key} › ${s.key}`, Value: String(s.value ?? "") }));
    });
    return list;
  }, [hierarchicalData]);

  const download = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const toTableHtml = () => {
    const rowsHtml = rows
      .map(
        (r) =>
          `<tr><td>${String(r.Key)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")}</td><td>${String(r.Value)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")}</td></tr>`
      )
      .join("");
    return `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>${title}</title><style>table{border-collapse:collapse;width:100%;font-family:Inter,system-ui,sans-serif}th,td{border:1px solid #e5e7eb;padding:8px;text-align:left}th{background:#f3f4f6}</style></head><body><h2>${title}</h2><table><thead><tr><th>Key</th><th>Value</th></tr></thead><tbody>${rowsHtml}</tbody></table></body></html>`;
  };

  const handleDownload = () => {
    if (!rows.length) return;
    if (format === "csv") {
      const header = "Key,Value\n";
      const csv =
        header +
        rows
          .map((r) => {
            const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
            return `${esc(r.Key)},${esc(r.Value)}`;
          })
          .join("\n");
      download(new Blob([csv], { type: "text/csv;charset=utf-8" }), "specs.csv");
    } else if (format === "excel") {
      const html = toTableHtml();
      download(new Blob([html], { type: "application/vnd.ms-excel;charset=utf-8" }), "specs.xls");
    } else if (format === "word") {
      const html = toTableHtml();
      download(new Blob([html], { type: "application/msword;charset=utf-8" }), "specs.doc");
    } else if (format === "pdf") {
      const html = toTableHtml();
      const w = window.open("", "_blank");
      if (w) {
        w.document.open();
        w.document.write(html);
        w.document.close();
        w.focus();
        w.print();
      }
    }
  };

  return (
    <div className="export-controls" style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'center' }}>
      <select value={format} onChange={(e) => setFormat(e.target.value)} className="nav-select compare-dropdown" aria-label="Download format">
        <option value="csv">CSV</option>
        <option value="excel">Excel (.xls)</option>
        <option value="word">Word (.doc)</option>
        <option value="pdf">PDF (print)</option>
      </select>
      <button type="button" className="nav-btn add-row-btn" onClick={handleDownload}>Download</button>
    </div>
  );
}


