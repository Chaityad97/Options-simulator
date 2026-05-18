import { Card } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

export const MaxPainChart = ({ data, maxPainStrike, spotPrice }) => {
  const getBias = () => {
    if (spotPrice > maxPainStrike + 100) return "Mildly Bullish";
    if (spotPrice < maxPainStrike - 100) return "Mildly Bearish";
    return "Neutral";
  };

  return (
    <Card className="p-6 border-border card-glow">
      <h3 className="text-lg font-semibold text-foreground mb-2">Max Pain Analysis</h3>
      <div className="mb-4 text-sm text-muted-foreground font-mono">
        Max Pain at <span className="text-primary font-bold">{maxPainStrike}</span> | 
        Current Spot: <span className="text-foreground font-bold">{spotPrice}</span> | 
        Bias: <span className="text-accent font-bold">{getBias()}</span>
      </div>
      
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
          <XAxis
            dataKey="strike"
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--muted-foreground))' }}
          />
          <YAxis
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--muted-foreground))' }}
            label={{ value: 'Total OI', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--popover))',
              border: '1px solid hsl(var(--primary))',
              borderRadius: '8px',
              color: 'hsl(var(--popover-foreground))',
              boxShadow: '0 0 12px rgba(56, 232, 198, 0.2)'
            }}
          />
          <Bar dataKey="totalOI" radius={[4, 4, 0, 0]}>
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={entry.strike === maxPainStrike ? 'hsl(var(--primary))' : 'hsl(var(--chart-1))'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </Card>
  );
};
