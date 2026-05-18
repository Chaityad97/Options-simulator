import React, { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine,
  Area,
} from "recharts";

/**
 * Feature-complete StrategyBuilder
 * Props:
 *  - spotPrice (number) required
 *  - iv (decimal, e.g. 0.12) optional (used to compute sigma dynamically)
 *  - daysToExpiry (number) optional (used with iv to scale sigma by sqrt(t/365))
 *
 * Export: named export (so `import { StrategyBuilder } ...` works)
 */

const STRATEGIES = {
  "Bull Call Spread": [
    { type: "CE", action: "Buy", strikeOffset: 0 },
    { type: "CE", action: "Sell", strikeOffset: 100 },
  ],
  "Bear Put Spread": [
    { type: "PE", action: "Buy", strikeOffset: 0 },
    { type: "PE", action: "Sell", strikeOffset: -100 },
  ],
  "Iron Condor": [
    { type: "PE", action: "Buy", strikeOffset: -200 },
    { type: "PE", action: "Sell", strikeOffset: -100 },
    { type: "CE", action: "Sell", strikeOffset: 100 },
    { type: "CE", action: "Buy", strikeOffset: 200 },
  ],
  "Long Straddle": [
    { type: "CE", action: "Buy", strikeOffset: 0 },
    { type: "PE", action: "Buy", strikeOffset: 0 },
  ],
  "Short Straddle": [
    { type: "CE", action: "Sell", strikeOffset: 0 },
    { type: "PE", action: "Sell", strikeOffset: 0 },
  ],
  "Custom": [],
};

function optionLegExpiryPayoff(price, leg) {
  // leg: { type: "CE"/"PE", action: "Buy"/"Sell", strike, qty, premium }
  const sign = leg.action === "Buy" ? 1 : -1;
  const intrinsic =
    leg.type === "CE" ? Math.max(price - leg.strike, 0) : Math.max(leg.strike - price, 0);
  const single = intrinsic - (leg.premium || 0);
  return sign * single * (leg.qty || 1);
}

export const StrategyBuilder = ({ spotPrice = 10000, iv = 0.12, daysToExpiry = 30 }) => {
  // initial legs: use a small default multi-leg example (keeps previous behavior)
  const initialLegs = [
    { type: "CE", action: "Buy", strike: Math.round(spotPrice + 100), qty: 1, premium: 50 },
    { type: "CE", action: "Sell", strike: Math.round(spotPrice + 200), qty: 1, premium: 20 },
  ];

  const [selectedTemplate, setSelectedTemplate] = useState("Bull Call Spread");
  const [legs, setLegs] = useState(
    STRATEGIES["Bull Call Spread"].map((l) => ({
      type: l.type,
      action: l.action,
      strike: Math.round(spotPrice + (l.strikeOffset || 0)),
      qty: 1,
      premium: 50,
    }))
  );

  // add a new blank leg
  const addLeg = () => {
    setLegs([...legs, { type: "CE", action: "Buy", strike: Math.round(spotPrice), qty: 1, premium: 0 }]);
  };

  const removeLeg = (idx) => setLegs(legs.filter((_, i) => i !== idx));
  const updateLeg = (idx, key, val) => {
    const copy = [...legs];
    copy[idx] = { ...copy[idx], [key]: val };
    setLegs(copy);
  };

  const applyTemplate = (templateName) => {
    setSelectedTemplate(templateName);
    const t = STRATEGIES[templateName] || [];
    if (t.length === 0) {
      setLegs([]);
      return;
    }
    const mapped = t.map((l) => ({
      type: l.type,
      action: l.action,
      strike: Math.round(spotPrice + (l.strikeOffset || 0)),
      qty: 1,
      premium: 50,
    }));
    setLegs(mapped);
  };

  // sigma computation: use iv and daysToExpiry to scale sigma (sigma in absolute price points)
  const sigma = useMemo(() => {
    // simple model: price * iv * sqrt(days/365)
    const days = Math.max(1, daysToExpiry);
    const stdev = spotPrice * iv * Math.sqrt(days / 365);
    // clamp to reasonable min/max for stability
    return Math.max(1, stdev);
  }, [spotPrice, iv, daysToExpiry]);

  // Build chart data: compute expiryPnl and smoothed currentPnl (Gaussian weight)
  const data = useMemo(() => {
    // range: ±20% of spot or +/- 1200 whichever smaller/larger — we pick dynamic but sane range
    const rangePct = 0.14; // 14% both sides
    const minX = Math.round(spotPrice * (1 - rangePct));
    const maxX = Math.round(spotPrice * (1 + rangePct));
    const step = Math.max(5, Math.round((maxX - minX) / 220)); // ~200 points
    const arr = [];

    for (let px = minX; px <= maxX; px += step) {
      const expiryPnl = legs.reduce((s, leg) => s + optionLegExpiryPayoff(px, leg), 0);
      // Gaussian weight centered at spot with sigma computed above
      const weight = Math.exp(-((px - spotPrice) ** 2) / (2 * sigma * sigma));
      // current (MTM) is expiry * weight — makes curve smooth near spot and decay far away
      const currentPnl = expiryPnl * weight;
      // For separate area shading we will split pos/neg
      arr.push({
        price: px,
        expiryPnl,
        currentPnl,
        expiryPos: expiryPnl > 0 ? expiryPnl : 0,
        expiryNeg: expiryPnl < 0 ? expiryPnl : 0,
      });
    }
    return arr;
  }, [legs, spotPrice, sigma]);

  // derived stats
  const maxProfit = useMemo(() => Math.max(...data.map((d) => d.expiryPnl)), [data]);
  const maxLoss = useMemo(() => Math.min(...data.map((d) => d.expiryPnl)), [data]);

  // calculate breakeven points (where sign crosses)
  const breakevens = useMemo(() => {
    const bes = [];
    for (let i = 1; i < data.length; i++) {
      const a = data[i - 1].expiryPnl;
      const b = data[i].expiryPnl;
      if (a === 0) bes.push(data[i - 1].price);
      if (a * b < 0) {
        // linear interpolate exact BE between points
        const x1 = data[i - 1].price;
        const x2 = data[i].price;
        const y1 = a;
        const y2 = b;
        const t = y1 / (y1 - y2); // location between x1 and x2
        const be = Math.round(x1 + t * (x2 - x1));
        bes.push(be);
      }
    }
    return bes;
  }, [data]);

  // small helpers for display
  const numberFmt = (n) => (n >= 1000 || n <= -1000 ? n.toLocaleString() : n.toFixed(2));

  // Inline styles (no external classes)
  const containerStyle = {
    width: "100%",
    background: "#050505",
    color: "#e6eef8",
    padding: "18px",
    borderRadius: "12px",
    boxSizing: "border-box",
    fontFamily: "Inter, Roboto, Arial, sans-serif",
  };
  const headerStyle = { display: "flex", justifyContent: "space-between", alignItems: "center" };
  const titleStyle = { margin: 0, color: "#e6eef8", fontSize: "18px" };
  const controlsStyle = { display: "flex", gap: "8px", alignItems: "center" };
  const selectStyle = { padding: "8px 10px", background: "#0b0b0b", color: "#e6eef8", border: "1px solid #222", borderRadius: "6px" };
  const btnStyle = { padding: "8px 10px", background: "transparent", color: "#9ad0ff", border: "1px solid #233e55", borderRadius: "6px", cursor: "pointer" };
  const chartWrapStyle = { width: "100%", height: "420px", marginTop: "16px" };
  const tableStyle = { width: "100%", borderCollapse: "collapse", marginTop: "12px", fontSize: "13px" };
  const thStyle = { textAlign: "left", color: "#9fb6cf", padding: "6px 8px" };
  const tdStyle = { padding: "6px 8px", borderTop: "1px solid #111" };
  const smallMuted = { color: "#9fb6cf", fontSize: "12px" };
  const summaryStyle = { display: "flex", gap: "12px", marginTop: "12px", alignItems: "center" };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h4 style={titleStyle}>Strategy Builder</h4>

        <div style={controlsStyle}>
          <select
            value={selectedTemplate}
            onChange={(e) => applyTemplate(e.target.value)}
            style={selectStyle}
            aria-label="Select strategy template"
          >
            {Object.keys(STRATEGIES).map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>

          <button type="button" onClick={addLeg} style={btnStyle}>
            + Add leg
          </button>
        </div>
      </div>

      {/* Legs Editor */}
      <div style={{ marginTop: 12 }}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Type</th>
              <th style={thStyle}>Action</th>
              <th style={thStyle}>Strike</th>
              <th style={thStyle}>Qty</th>
              <th style={thStyle}>Premium</th>
              <th style={thStyle}> </th>
            </tr>
          </thead>
          <tbody>
            {legs.map((leg, i) => (
              <tr key={i}>
                <td style={tdStyle}>
                  <select
                    value={leg.type}
                    onChange={(e) => updateLeg(i, "type", e.target.value)}
                    style={{ ...selectStyle, minWidth: 80 }}
                  >
                    <option value="CE">CE</option>
                    <option value="PE">PE</option>
                  </select>
                </td>
                <td style={tdStyle}>
                  <select
                    value={leg.action}
                    onChange={(e) => updateLeg(i, "action", e.target.value)}
                    style={{ ...selectStyle, minWidth: 80 }}
                  >
                    <option value="Buy">Buy</option>
                    <option value="Sell">Sell</option>
                  </select>
                </td>
                <td style={tdStyle}>
                  <input
                    type="number"
                    value={leg.strike}
                    onChange={(e) => updateLeg(i, "strike", Number(e.target.value))}
                    style={{ padding: "6px 8px", borderRadius: 6, background: "#070707", color: "#e6eef8", border: "1px solid #222", width: 112 }}
                  />
                </td>
                <td style={tdStyle}>
                  <input
                    type="number"
                    value={leg.qty}
                    onChange={(e) => updateLeg(i, "qty", Math.max(1, Number(e.target.value)))}
                    style={{ padding: "6px 8px", borderRadius: 6, background: "#070707", color: "#e6eef8", border: "1px solid #222", width: 64 }}
                  />
                </td>
                <td style={tdStyle}>
                  <input
                    type="number"
                    value={leg.premium}
                    onChange={(e) => updateLeg(i, "premium", Number(e.target.value))}
                    style={{ padding: "6px 8px", borderRadius: 6, background: "#070707", color: "#e6eef8", border: "1px solid #222", width: 88 }}
                  />
                </td>
                <td style={tdStyle}>
                  <button
                    onClick={() => removeLeg(i)}
                    style={{ background: "transparent", color: "#ff6b6b", border: "none", cursor: "pointer" }}
                    aria-label={`Remove leg ${i + 1}`}
                  >
                    Remove
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Chart */}
      <div style={chartWrapStyle}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 12, right: 24, left: 0, bottom: 6 }}>
            <CartesianGrid stroke="#111" strokeDasharray="3 3" />
            <XAxis dataKey="price" stroke="#8fa7bf" tickFormatter={(v) => `₹${v}`} />
            <YAxis stroke="#8fa7bf" tickFormatter={(v) => `₹${v}`} width={90} />
            <Tooltip
              contentStyle={{ background: "#0a0a0a", border: "1px solid #222", color: "#e6eef8", borderRadius: 6 }}
              labelStyle={{ color: "#9fb6cf" }}
              formatter={(val) => [`₹${val.toFixed(2)}`, "PnL"]}
            />

            {/* shaded areas from expiry curve separated into positive and negative */}
            <Area type="monotone" dataKey="expiryPos" stroke="none" fill="rgba(34,197,94,0.12)" isAnimationActive={false} />
            <Area type="monotone" dataKey="expiryNeg" stroke="none" fill="rgba(239,68,68,0.12)" isAnimationActive={false} />

            {/* expiry line (solid) */}
            <Line type="monotone" dataKey="expiryPnl" stroke="#22c55e" strokeWidth={2.5} dot={false} />

            {/* current MTM line (smoothed, dashed) */}
            <Line type="monotone" dataKey="currentPnl" stroke="#60a5fa" strokeDasharray="6 6" strokeWidth={2} dot={false} />

            {/* spot */}
            <ReferenceLine x={spotPrice} stroke="#fbbf24" strokeDasharray="4 4" label={{ value: `Spot ₹${spotPrice}`, position: "top", fill: "#fbbf24" }} />

            {/* breakevens */}
            {breakevens.map((b, i) => (
              <ReferenceLine key={i} x={b} stroke="#a78bfa" strokeDasharray="3 3" label={{ value: `BE ₹${b}`, position: "top", fill: "#a78bfa" }} />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Summary / legend */}
      <div style={summaryStyle}>
        <div style={{ color: "#22c55e" }}>Max Profit: <strong>₹{numberFmt(maxProfit)}</strong></div>
        <div style={{ color: "#f43f5e" }}>Max Loss: <strong>₹{numberFmt(maxLoss)}</strong></div>
        <div style={smallMuted}>σ (price stdev): {Math.round(sigma)}</div>
        <div style={smallMuted}>Breakevens: {breakevens.length ? breakevens.map((b) => `₹${b}`).join(", ") : "None"}</div>
      </div>
    </div>
  );
};
export default StrategyBuilder;