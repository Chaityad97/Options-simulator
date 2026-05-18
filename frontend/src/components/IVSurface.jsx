import { useEffect, useState } from "react";
import Plot from "react-plotly.js";
import { getIVSurface } from "../services/volatilityService";
import { buildSurfaceData } from "../utils/ivSurfaceUtils";

export default function IVSurface({ symbol }) {
  const [surfaceData, setSurfaceData] = useState(null);

  useEffect(() => {
    async function loadSurface() {
      const data = await getIVSurface(symbol);
      const formatted = buildSurfaceData(data.surface);
      setSurfaceData(formatted);
    }

    loadSurface();
  }, [symbol]);

  if (!surfaceData) return <div>Loading IV Surface...</div>;

  return (
    <Plot
      data={[
        {
          x: surfaceData.strikes,
          y: surfaceData.expiries,
          z: surfaceData.z,
          type: "surface",
        },
      ]}
      layout={{
        title: `Implied Volatility Surface – ${symbol}`,
        scene: {
          xaxis: { title: "Strike" },
          yaxis: { title: "Days to Expiry" },
          zaxis: { title: "IV (%)" },
        },
      }}
    />
  );
}
