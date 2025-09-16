import React, { useMemo, useState } from "react";

const ALL_VARIANTS = [
  { key: "switch", label: "SWITCH" },
  { key: "q6v2", label: "Q6 V2" },
  { key: "q6", label: "Q6" },
  { key: "netra-v3plus", label: "Netra V3+" },
  { key: "netra-v4", label: "Netra V4" },
  { key: "netra-v4-pro", label: "Netra V4 Pro" },
  { key: "q4i", label: "Q4i" },
  { key: "ninja", label: "Ninja" },
  { key: "ryno", label: "Ryno" },
  { key: "ryno-lite", label: "Ryno Lite" },
];

export default function CompareModal({ isOpen, currentKey, onClose, onConfirm }) {
  const initial = useMemo(() => new Set(currentKey ? [currentKey] : []), [currentKey]);
  const [selected, setSelected] = useState(initial);

  if (!isOpen) return null;

  const toggle = (key) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key); else next.add(key);
      return next;
    });
  };

  const selectAll = () => setSelected(new Set(ALL_VARIANTS.map(v => v.key)));
  const clearAll = () => setSelected(new Set());

  const handleConfirm = () => {
    const arr = Array.from(selected);
    if (arr.length === 0) return onClose();
    onConfirm(arr);
  };

  return (
    <div className="compare-modal-backdrop">
      <div className="compare-modal">
        <div className="compare-modal-header">
          <h3>Select variants to compare</h3>
          <button className="nav-btn" onClick={onClose}>Close</button>
        </div>
        <div className="compare-modal-actions">
          <button className="nav-btn" onClick={selectAll}>Select All</button>
          <button className="nav-btn" onClick={clearAll}>Clear</button>
        </div>
        <div className="compare-modal-list">
          {ALL_VARIANTS.map((v) => (
            <label key={v.key} className="compare-option">
              <input type="checkbox" checked={selected.has(v.key)} onChange={() => toggle(v.key)} />
              <span>{v.label}</span>
            </label>
          ))}
        </div>
        <div className="compare-modal-footer">
          <button className="nav-btn add-confirm" onClick={handleConfirm}>Compare</button>
        </div>
      </div>
    </div>
  );
}





