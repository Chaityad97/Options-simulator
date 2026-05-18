import { useState } from "react";
import { Card } from "@/components/ui/card";

export const OptionChainTable = ({ calls, puts, spotPrice }) => {
  const tableHeaderStyle = {
    textAlign: "center",
    fontWeight: 600,
    position: "sticky",
    top: 0,
    backgroundColor: "#1a1a1a",
    padding: "8px",
    borderBottom: "1px solid rgba(56,232,198,0.2)",
    color: "#fff",
  };

  const tableCellStyle = {
    textAlign: "center",
    fontFamily: "monospace",
    padding: "6px 8px",
    borderBottom: "1px solid rgba(56,232,198,0.2)",
    color: "#fff",
  };

  const hoverStyle = {
    backgroundColor: "rgba(56,232,198,0.05)",
    transition: "background-color 0.2s",
  };

  const getCallRowStyle = (option) => ({
    ...tableCellStyle,
    backgroundColor: option.strike < spotPrice ? "rgba(34,197,94,0.1)" : "transparent",
  });

  const getPutRowStyle = (option) => ({
    ...tableCellStyle,
    backgroundColor: option.strike > spotPrice ? "rgba(248,113,113,0.1)" : "transparent",
  });

  const getChangeStyle = (change, isCall = true) => ({
    color: change >= 0 ? "#22c55e" : "#f87171",
    fontFamily: "monospace",
  });

  return (
    <Card
      style={{
        padding: 0,
        overflow: "hidden",
        border: "1px solid rgba(56,232,198,0.2)",
        borderRadius: "8px",
        boxShadow: "0 0 12px rgba(56,232,198,0.2)",
        backgroundColor: "#111",
      }}
    >
      <div style={{ display: "flex", overflowX: "auto" }}>
        {/* Calls Section */}
        <div style={{ minWidth: "100%", overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {[
                  { label: "CALLS (CE)", color: "#22c55e" },
                  { label: "Strike" },
                  { label: "LTP" },
                  { label: "Change" },
                  { label: "IV" },
                  { label: "Volume" },
                  { label: "OI" },
                  { label: "Δ" },
                  { label: "Γ" },
                  { label: "Θ" },
                  { label: "V" },
                  { label: "ρ" },
                ].map((col, idx) => (
                  <th
                    key={idx}
                    style={{
                      ...tableHeaderStyle,
                      color: col.color || "#fff",
                    }}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {calls.map((option, idx) => (
                <tr
                  key={idx}
                  style={{
                    backgroundColor: option.strike < spotPrice ? "rgba(34,197,94,0.1)" : "transparent",
                    transition: "background-color 0.2s",
                  }}
                >
                  <td style={{ ...tableCellStyle }}>CE</td>
                  <td style={{ ...tableCellStyle, fontWeight: "bold" }}>{option.strike}</td>
                  <td style={{ ...tableCellStyle, color: "#22c55e" }}>{option.ltp.toFixed(2)}</td>
                  <td style={getChangeStyle(option.change)}>{option.change >= 0 ? "+" : ""}{option.change.toFixed(2)}%</td>
                  <td style={tableCellStyle}>{option.iv.toFixed(2)}%</td>
                  <td style={tableCellStyle}>{option.volume.toLocaleString()}</td>
                  <td style={tableCellStyle}>{option.oi.toLocaleString()}</td>
                  <td style={{ ...tableCellStyle, color: "#06b6d4" }}>{option.delta.toFixed(3)}</td>
                  <td style={{ ...tableCellStyle, color: "#f97316" }}>{option.gamma.toFixed(3)}</td>
                  <td style={{ ...tableCellStyle, color: "#f87171" }}>{option.theta.toFixed(3)}</td>
                  <td style={{ ...tableCellStyle, color: "#3b82f6" }}>{option.vega.toFixed(3)}</td>
                  <td style={{ ...tableCellStyle, color: "#8b5cf6" }}>{option.rho.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Puts Section */}
        <div style={{ minWidth: "100%", overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                {[
                  { label: "PUTS (PE)", color: "#f87171" },
                  { label: "Strike" },
                  { label: "LTP" },
                  { label: "Change" },
                  { label: "IV" },
                  { label: "Volume" },
                  { label: "OI" },
                  { label: "Δ" },
                  { label: "Γ" },
                  { label: "Θ" },
                  { label: "V" },
                  { label: "ρ" },
                ].map((col, idx) => (
                  <th
                    key={idx}
                    style={{
                      ...tableHeaderStyle,
                      color: col.color || "#fff",
                    }}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {puts.map((option, idx) => (
                <tr
                  key={idx}
                  style={{
                    backgroundColor: option.strike > spotPrice ? "rgba(248,113,113,0.1)" : "transparent",
                    transition: "background-color 0.2s",
                  }}
                >
                  <td style={{ ...tableCellStyle }}>PE</td>
                  <td style={{ ...tableCellStyle, fontWeight: "bold" }}>{option.strike}</td>
                  <td style={{ ...tableCellStyle, color: "#f87171" }}>{option.ltp.toFixed(2)}</td>
                  <td style={getChangeStyle(option.change, false)}>{option.change >= 0 ? "+" : ""}{option.change.toFixed(2)}%</td>
                  <td style={tableCellStyle}>{option.iv.toFixed(2)}%</td>
                  <td style={tableCellStyle}>{option.volume.toLocaleString()}</td>
                  <td style={tableCellStyle}>{option.oi.toLocaleString()}</td>
                  <td style={{ ...tableCellStyle, color: "#06b6d4" }}>{option.delta.toFixed(3)}</td>
                  <td style={{ ...tableCellStyle, color: "#f97316" }}>{option.gamma.toFixed(3)}</td>
                  <td style={{ ...tableCellStyle, color: "#f87171" }}>{option.theta.toFixed(3)}</td>
                  <td style={{ ...tableCellStyle, color: "#3b82f6" }}>{option.vega.toFixed(3)}</td>
                  <td style={{ ...tableCellStyle, color: "#8b5cf6" }}>{option.rho.toFixed(3)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Card>
  );
};
