import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";

export const IVChart = ({ data }) => {
  return (
    <Card className="p-6 border-border card-glow">
      <h3 className="text-lg font-semibold text-foreground mb-4">Implied Volatility Smile</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
          <XAxis
            dataKey="strike"
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--muted-foreground))' }}
          />
          <YAxis
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--muted-foreground))' }}
            label={{ value: 'IV (%)', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }}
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
          <Legend wrapperStyle={{ color: 'hsl(var(--foreground))' }} />
          <Line
            type="monotone"
            dataKey="ceIV"
            stroke="hsl(var(--success))"
            strokeWidth={2}
            name="Call IV"
            dot={{ fill: 'hsl(var(--success))' }}
          />
          <Line
            type="monotone"
            dataKey="peIV"
            stroke="hsl(var(--destructive))"
            strokeWidth={2}
            name="Put IV"
            dot={{ fill: 'hsl(var(--destructive))' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
};
