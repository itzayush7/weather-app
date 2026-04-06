import { useState, useEffect, useCallback } from 'react';
import Page1 from './pages/Page1';
import Page2 from './pages/Page2';
import { today } from './helpers';

export default function App() {
  const [page,       setPage]       = useState(1);
  const [loc,        setLoc]        = useState(null);
  const [locName,    setLocName]    = useState('Detecting…');
  const [date,       setDate]       = useState(today());
  const [daily,      setDaily]      = useState(null);
  const [hourly,     setHourly]     = useState(null);
  const [airQ,       setAirQ]       = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [error,      setError]      = useState(null);
  const [tempUnit,   setTempUnit]   = useState('C');

  // Page 2 state
  const [rangeStart,   setRangeStart]   = useState(() => { const d = new Date(); d.setFullYear(d.getFullYear() - 1); return d.toISOString().slice(0, 10); });
  const [rangeEnd,     setRangeEnd]     = useState(today);
  const [histData,     setHistData]     = useState(null);
  const [histLoading,  setHistLoading]  = useState(false);

  // ── GPS geolocation ──────────────────────────────────
  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation not supported');
      setLoading(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      pos => {
        const { latitude: lat, longitude: lon } = pos.coords;
        setLoc({ lat, lon });
        fetch(`https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json`)
          .then(r => r.json())
          .then(d => {
            const city    = d.address?.city || d.address?.town || d.address?.village || d.address?.county || 'Unknown';
            const country = d.address?.country_code?.toUpperCase() || '';
            setLocName(`${city}, ${country}`);
          })
          .catch(() => setLocName(`${lat.toFixed(2)}°, ${lon.toFixed(2)}°`));
      },
      () => {
        setLoc({ lat: 28.6139, lon: 77.2090 });
        setLocName('New Delhi, IN');
      },
      { timeout: 8000 }
    );
  }, []);

  // ── Fetch today's weather ────────────────────────────
  const fetchWeather = useCallback(async () => {
    if (!loc) return;
    setLoading(true);
    setError(null);
    try {
      const t0 = performance.now();
      const [wRes, aqRes] = await Promise.all([
        fetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,sunrise,sunset,windspeed_10m_max,precipitation_probability_max,uv_index_max,relative_humidity_2m_max&hourly=temperature_2m,relativehumidity_2m,precipitation,visibility,windspeed_10m,pm10,pm2_5&current_weather=true&timezone=auto&start_date=${date}&end_date=${date}`),
        fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${loc.lat}&longitude=${loc.lon}&hourly=pm10,pm2_5,carbon_monoxide,nitrogen_dioxide,sulphur_dioxide,uv_index&current_weather=true&timezone=auto&start_date=${date}&end_date=${date}`),
      ]);
      const [w, aq] = await Promise.all([wRes.json(), aqRes.json()]);
      setDaily(w);
      setHourly(w.hourly);
      setAirQ(aq.hourly);
      console.log('Loaded in', Math.round(performance.now() - t0), 'ms');
    } catch {
      setError('Failed to fetch weather data. Please try again.');
    }
    setLoading(false);
  }, [loc, date]);

  useEffect(() => { fetchWeather(); }, [fetchWeather]);

  // ── Fetch historical data ────────────────────────────
  const fetchHistory = async () => {
    if (!loc) return;
    const start = new Date(rangeStart), end = new Date(rangeEnd);
    const diffDays = (end - start) / (1000 * 60 * 60 * 24);
    if (diffDays > 730) { alert('Max range is 2 years'); return; }
    setHistLoading(true);
    try {
      const [wRes, aqRes] = await Promise.all([
        fetch(`https://archive-api.open-meteo.com/v1/archive?latitude=${loc.lat}&longitude=${loc.lon}&daily=temperature_2m_max,temperature_2m_min,temperature_2m_mean,sunrise,sunset,precipitation_sum,windspeed_10m_max,winddirection_10m_dominant&timezone=auto&start_date=${rangeStart}&end_date=${rangeEnd}`),
        fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${loc.lat}&longitude=${loc.lon}&hourly=pm10,pm2_5&timezone=auto&start_date=${rangeStart}&end_date=${rangeEnd}`),
      ]);
      const [w, aq] = await Promise.all([wRes.json(), aqRes.json()]);
      setHistData({ weather: w.daily, airq: aq.hourly });
    } catch {
      alert('Failed to fetch historical data');
    }
    setHistLoading(false);
  };

  const toF        = v => v == null ? null : (v * 9 / 5 + 32);
  const tempVal    = v => tempUnit === 'C' ? v : toF(v);
  const tempSuffix = `°${tempUnit}`;

  return (
    <div className="app">
      {/* NAV */}
      <nav className="nav">
        <div className="logo">Weather<span>Lens</span></div>
        <div className="nav-tabs">
          <button className={`nav-tab${page === 1 ? ' active' : ''}`} onClick={() => setPage(1)}>Today</button>
          <button className={`nav-tab${page === 2 ? ' active' : ''}`} onClick={() => setPage(2)}>History</button>
        </div>
        <div className="loc-badge"><span className="loc-dot" />{locName}</div>
      </nav>

      {page === 1 && (
        <Page1
          daily={daily} hourly={hourly} airQ={airQ}
          loading={loading} error={error}
          date={date} setDate={setDate}
          tempVal={tempVal} tempSuffix={tempSuffix}
          tempUnit={tempUnit} setTempUnit={setTempUnit}
        />
      )}
      {page === 2 && (
        <Page2
          histData={histData} histLoading={histLoading} fetchHistory={fetchHistory}
          rangeStart={rangeStart} setRangeStart={setRangeStart}
          rangeEnd={rangeEnd} setRangeEnd={setRangeEnd}
        />
      )}
    </div>
  );
}
