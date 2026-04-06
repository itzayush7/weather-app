export const fmt = (v, d = 1) => v == null ? '—' : (+v).toFixed(d);

export const fmtTime = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
};

export const today = () => new Date().toISOString().slice(0, 10);

export const aqiCategory = (v) => {
  if (v <= 50)  return { label: 'Good',                 cls: 'aqi-good',     pct: (v / 50) * 25 };
  if (v <= 100) return { label: 'Moderate',             cls: 'aqi-moderate', pct: 25 + (v - 50)  / 50 * 25 };
  if (v <= 150) return { label: 'Unhealthy (sensitive)',cls: 'aqi-poor',     pct: 50 + (v - 100) / 50 * 25 };
  return                { label: 'Unhealthy',           cls: 'aqi-poor',     pct: 75 + (v - 150) / 200 * 25 };
};

const UV_COLORS = ['#00C853', '#64DD17', '#FFD600', '#FF6D00', '#D50000'];
export const uvColor = (v) => UV_COLORS[Math.min(4, Math.floor(v / 3))];
