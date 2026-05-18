export function buildSurfaceData(surface) {
  const strikes = Array.from(
    new Set(surface.flatMap(e => e.points.map(p => p.strike)))
  ).sort((a, b) => a - b);

  const expiries = surface.map(e => e.daysToExpiry);

  const z = surface.map(expiry =>
    strikes.map(strike => {
      const point = expiry.points.find(p => p.strike === strike);
      return point ? point.iv : null;
    })
  );

  return { strikes, expiries, z };
}
