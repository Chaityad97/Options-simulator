import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export const PCRWidget = ({ pcr = 1.0 }) => {
  // ✅ Ensure PCR is a valid number
  const safePcr = typeof pcr === "number" && !isNaN(pcr) ? pcr : 1.0;

  const getSentiment = () => {
    if (safePcr < 0.7) return { label: "Bullish", color: "text-success" };
    if (safePcr > 1.3) return { label: "Bearish", color: "text-destructive" };
    return { label: "Neutral", color: "text-muted-foreground" };
  };

  const sentiment = getSentiment();

  // ✅ Clamp percentage between 0 and 100
  const percentage = Math.min(100, Math.max(0, (safePcr / 2) * 100));

  return (
    <Card className="p-6 border-border card-glow">
      <h3 className="text-lg font-semibold text-foreground mb-4">
        Put-Call Ratio (PCR)
      </h3>

      <div className="flex flex-col items-center space-y-4">
        {/* Circular progress display */}
        <div className="relative w-32 h-32">
          <svg className="w-full h-full transform -rotate-90">
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="hsl(var(--muted))"
              strokeWidth="8"
              fill="none"
            />
            <circle
              cx="64"
              cy="64"
              r="56"
              stroke="hsl(var(--primary))"
              strokeWidth="8"
              fill="none"
              strokeDasharray={`${2 * Math.PI * 56}`}
              strokeDashoffset={`${2 * Math.PI * 56 * (1 - percentage / 100)}`}
              className="transition-all duration-500"
              style={{ filter: "drop-shadow(0 0 8px rgba(56, 232, 198, 0.5))" }}
            />
          </svg>

          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl font-bold text-primary font-mono">
              {Number.isFinite(safePcr) ? safePcr.toFixed(2) : "—"}
            </span>
          </div>
        </div>

        {/* Sentiment text */}
        <div className="text-center">
          <p className={`text-xl font-semibold ${sentiment.color}`}>
            {sentiment.label}
          </p>
          <p className="text-sm text-muted-foreground mt-1">
            Market Sentiment
          </p>
        </div>

        {/* Progress bar */}
        <div className="w-full space-y-2">
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>0.5 (Bullish)</span>
            <span>2.0 (Bearish)</span>
          </div>
          <Progress
            value={percentage}
            className="h-2"
            style={{ backgroundColor: "#FFA500" }} // orange color for Max Pain
          />

          
        </div>
      </div>
    </Card>
  );
};
