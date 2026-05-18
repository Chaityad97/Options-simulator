import { Card } from "@/components/ui/card";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

const colorMap = {
  cyan: { text: "#22d3ee", bg: "rgba(34,211,238,0.1)" },
  orange: { text: "#fb923c", bg: "rgba(251,146,60,0.1)" },
  red: { text: "#f87171", bg: "rgba(248,113,113,0.1)" },
  blue: { text: "#3b82f6", bg: "rgba(59,130,246,0.1)" },
  purple: { text: "#a78bfa", bg: "rgba(167,139,250,0.1)" },
};

export const GreeksCard = ({ symbol, value, description, color }) => {
  const styles = colorMap[color] || { text: "#fff", bg: "rgba(255,255,255,0.1)" };

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Card
            style={{
              padding: "16px",
              border: "1px solid rgba(56,232,198,0.2)",
              borderRadius: "8px",
              cursor: "pointer",
              transition: "all 0.2s",
              boxShadow: "0 0 12px rgba(56,232,198,0.2)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <div style={{ fontSize: "0.875rem", fontWeight: 500, color: styles.text }}>
                  {symbol}
                </div>
                <div style={{ fontSize: "1.5rem", fontWeight: "bold", color: "#fff", marginTop: "4px", fontFamily: "monospace" }}>
                  {value}
                </div>
              </div>
              <div
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "50%",
                  backgroundColor: styles.bg,
                  color: styles.text,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                  fontSize: "1rem",
                  boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
                }}
              >
                {symbol[0]}
              </div>
            </div>
          </Card>
        </TooltipTrigger>
        <TooltipContent
          style={{
            backgroundColor: "#111",
            border: "1px solid rgba(56,232,198,0.2)",
            padding: "8px",
            borderRadius: "4px",
          }}
        >
          <p style={{ fontSize: "0.875rem", color: "#fff" }}>{description}</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};
