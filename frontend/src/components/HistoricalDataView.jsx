import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CalendarIcon, Download } from "lucide-react";
import { format } from "date-fns";

export const HistoricalDataView = () => {
  const [date, setDate] = useState(new Date());

  const historicalData = [
    { time: "09:15", spot: 19450, callOI: 125000, putOI: 110000, pcr: 0.88, iv: 18.5 },
    { time: "10:00", spot: 19475, callOI: 130000, putOI: 115000, pcr: 0.88, iv: 18.7 },
    { time: "11:00", spot: 19500, callOI: 135000, putOI: 120000, pcr: 0.89, iv: 19.2 },
    { time: "12:00", spot: 19525, callOI: 140000, putOI: 125000, pcr: 0.89, iv: 19.5 },
    { time: "13:00", spot: 19515, callOI: 138000, putOI: 123000, pcr: 0.89, iv: 19.3 },
    { time: "14:00", spot: 19540, callOI: 145000, putOI: 130000, pcr: 0.90, iv: 19.8 },
    { time: "15:00", spot: 19550, callOI: 150000, putOI: 135000, pcr: 0.90, iv: 20.1 },
    { time: "15:30", spot: 19545, callOI: 148000, putOI: 133000, pcr: 0.90, iv: 20.0 },
  ];

  const exportData = () => {
    const csv = [
      ["Time", "Spot Price", "Call OI", "Put OI", "PCR", "IV"],
      ...historicalData.map(row => [
        row.time, row.spot, row.callOI, row.putOI, row.pcr, row.iv
      ])
    ].map(row => row.join(",")).join("\n");

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `historical_data_${format(date, 'yyyy-MM-dd')}.csv`;
    a.click();
  };

  return (
    <Card
      style={{
        padding: "24px",
        border: "1px solid rgba(56,232,198,0.2)",
        borderRadius: "8px",
        boxShadow: "0 0 12px rgba(56,232,198,0.2)",
        backgroundColor: "#1a1a1a",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h3 style={{ fontSize: "1.25rem", fontWeight: 600, color: "#fff" }}>Historical Data</h3>
        <div style={{ display: "flex", gap: "8px" }}>
          <Popover>
            <PopoverTrigger asChild>
              <Button
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "8px 12px",
                  backgroundColor: "#2a2a2a",
                  border: "1px solid rgba(56,232,198,0.2)",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                <CalendarIcon style={{ width: "16px", height: "16px" }} />
                {format(date, "PPP")}
              </Button>
            </PopoverTrigger>
            <PopoverContent
              style={{
                padding: "0",
                backgroundColor: "#111",
                border: "1px solid rgba(56,232,198,0.2)",
                borderRadius: "4px",
              }}
            >
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          <Button
            onClick={exportData}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "4px",
              padding: "8px 12px",
              backgroundColor: "#2a2a2a",
              border: "1px solid rgba(56,232,198,0.2)",
              borderRadius: "4px",
              cursor: "pointer",
            }}
          >
            <Download style={{ width: "16px", height: "16px" }} />
            Export CSV
          </Button>
        </div>
      </div>

      <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ borderBottom: "1px solid rgba(56,232,198,0.2)" }}>
              {["Time", "Spot Price", "Call OI", "Put OI", "PCR", "IV (%)"].map((head, idx) => (
                <th
                  key={idx}
                  style={{
                    textAlign: "center",
                    fontWeight: 600,
                    padding: "8px",
                    color: "#fff",
                  }}
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {historicalData.map((row, idx) => (
              <tr
                key={idx}
                style={{
                  borderBottom: "1px solid rgba(56,232,198,0.2)",
                  backgroundColor: idx % 2 === 0 ? "rgba(255,255,255,0.05)" : "transparent",
                }}
              >
                <td style={{ textAlign: "center", fontFamily: "monospace", padding: "8px", color: "#fff" }}>{row.time}</td>
                <td style={{ textAlign: "center", fontFamily: "monospace", fontWeight: "bold", color: "#3b82f6", padding: "8px" }}>{row.spot}</td>
                <td style={{ textAlign: "center", fontFamily: "monospace", color: "#22c55e", padding: "8px" }}>{row.callOI.toLocaleString()}</td>
                <td style={{ textAlign: "center", fontFamily: "monospace", color: "#f87171", padding: "8px" }}>{row.putOI.toLocaleString()}</td>
                <td style={{ textAlign: "center", fontFamily: "monospace", padding: "8px", color: "#fff" }}>{row.pcr.toFixed(2)}</td>
                <td style={{ textAlign: "center", fontFamily: "monospace", padding: "8px", color: "#fff" }}>{row.iv.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
};
