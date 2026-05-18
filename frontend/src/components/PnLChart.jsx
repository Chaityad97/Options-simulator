import { Card } from "@/components/ui/card";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";
import { useMemo } from "react";

export const PnLChart = ({ strategy = [], spotPrice = 19500 }) => {
  const pnlData = useMemo(() => {
    const data = [];
    const range = 500;
    const step = 25;
    
    for (let price = spotPrice - range; price <= spotPrice + range; price += step) {
      let totalPnL = 0;
      
      strategy.forEach(leg => {
        const intrinsic = leg.type === "CE" 
          ? Math.max(0, price - leg.strike)
          : Math.max(0, leg.strike - price);
        
        const legPnL = leg.action === "Buy" 
          ? intrinsic - (leg.premium || 50)
          : (leg.premium || 50) - intrinsic;
        
        totalPnL += legPnL * (leg.quantity || 1);
      });
      
      data.push({ price, pnl: totalPnL });
    }
    
    return data;
  }, [strategy, spotPrice]);

  const maxPnL = Math.max(...pnlData.map(d => d.pnl));
  const minPnL = Math.min(...pnlData.map(d => d.pnl));
  const breakeven = pnlData.find(d => Math.abs(d.pnl) < 10)?.price || spotPrice;

  return (
    <Card className="p-6 border-border card-glow">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-semibold text-foreground">Profit & Loss Graph</h3>
        <div className="flex gap-4 text-sm">
          <div>
            <span className="text-muted-foreground">Breakeven: </span>
            <span className="text-primary font-bold font-mono">{breakeven.toFixed(0)}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Max Profit: </span>
            <span className="text-success font-bold font-mono">₹{maxPnL.toFixed(0)}</span>
          </div>
          <div>
            <span className="text-muted-foreground">Max Loss: </span>
            <span className="text-destructive font-bold font-mono">₹{minPnL.toFixed(0)}</span>
          </div>
        </div>
      </div>

      <ResponsiveContainer width="100%" height={350}>
        <LineChart data={pnlData}>
          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} />
          <XAxis
            dataKey="price"
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--muted-foreground))' }}
            label={{ value: 'Spot Price', position: 'insideBottom', offset: -5, fill: 'hsl(var(--muted-foreground))' }}
          />
          <YAxis
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--muted-foreground))' }}
            label={{ value: 'P&L (₹)', angle: -90, position: 'insideLeft', fill: 'hsl(var(--muted-foreground))' }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--popover))',
              border: '1px solid hsl(var(--primary))',
              borderRadius: '8px',
              color: 'hsl(var(--popover-foreground))',
              boxShadow: '0 0 12px rgba(56, 232, 198, 0.2)'
            }}
            formatter={(value) => [`₹${value.toFixed(2)}`, 'P&L']}
          />
          <ReferenceLine y={0} stroke="hsl(var(--muted-foreground))" strokeDasharray="3 3" />
          <ReferenceLine x={spotPrice} stroke="hsl(var(--primary))" strokeDasharray="5 5" label={{ value: 'Spot', fill: 'hsl(var(--primary))' }} />
          <Line
            type="monotone"
            dataKey="pnl"
            stroke="hsl(var(--primary))"
            strokeWidth={3}
            dot={false}
            activeDot={{ r: 6, fill: 'hsl(var(--primary))' }}
          />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
};
