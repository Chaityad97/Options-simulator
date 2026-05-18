import IVSurface from "@/components/IVSurface";

export default function VolatilityPage() {
  return (
    <div>
      <h2>Volatility Surface</h2>
      <IVSurface symbol="AAPL" />
    </div>
  );
}
