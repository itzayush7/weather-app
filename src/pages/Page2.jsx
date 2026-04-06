import LineChart from '../components/LineChart';
import BarChart from '../components/BarChart';

export default function Page2({ histData, histLoading, fetchHistory, rangeStart, setRangeStart, rangeEnd, setRangeEnd }) {
  const d  = histData?.weather;
  const aq = histData?.airq;

  const labels = d?.time || [];

  const groupByDay = (times, vals) => {
    const map = {};
    (times || []).forEach((t, i) => {
      const day = t.slice(0, 10);
      if (!map[day]) map[day] = [];
      if (vals[i] != null) map[day].push(vals[i]);
    });
    return Object.entries(map).map(([day, arr]) => ({
      day,
      val: arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null,
    }));
  };

  const pmDays   = aq ? groupByDay(aq.time, aq.pm10)  : [];
  const pm25Days = aq ? groupByDay(aq.time, aq.pm2_5) : [];

  return (
    <>
      <div className="range-picker">
        <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 12 }}>Select date range (max 2 years)</div>
        <div className="range-row">
          <span className="range-label">From</span>
          <input type="date" className="date-input" value={rangeStart} onChange={e => setRangeStart(e.target.value)} />
          <span className="range-sep">→</span>
          <input type="date" className="date-input" value={rangeEnd} max={new Date().toISOString().slice(0, 10)} onChange={e => setRangeEnd(e.target.value)} />
          <button className="fetch-btn" onClick={fetchHistory} disabled={histLoading}>
            {histLoading ? 'Loading…' : 'Fetch Data'}
          </button>
        </div>
      </div>

      {histLoading && (
        <div className="loading">
          <div className="spinner" />
          <div className="load-text">Fetching historical data…</div>
        </div>
      )}

      {!histLoading && !d && (
        <div style={{ textAlign: 'center', color: 'var(--text3)', padding: 40 }}>
          Select a date range and click Fetch Data
        </div>
      )}

      {!histLoading && d && (
        <>
          <div className="section-title">Historical Charts — {rangeStart} to {rangeEnd}</div>
          <p style={{ fontSize: 12, color: 'var(--text3)', marginBottom: 16 }}>
            Scroll horizontally inside charts · Pinch or wheel to zoom
          </p>

          <div className="hist-chart-card">
            <div className="chart-title"><span className="chart-dot" style={{ background: '#3B9EFF' }} />Temperature (°C) — Mean / Max / Min</div>
            <LineChart id="hst1" labels={labels}
              datasets={[
                { label: 'Mean', data: d.temperature_2m_mean, borderColor: '#3B9EFF', backgroundColor: '#3B9EFF10' },
                { label: 'Max',  data: d.temperature_2m_max,  borderColor: '#FF6B8A', backgroundColor: 'transparent' },
                { label: 'Min',  data: d.temperature_2m_min,  borderColor: '#00D4AA', backgroundColor: 'transparent' },
              ]} height={250} />
          </div>

          <div className="hist-chart-card">
            <div className="chart-title"><span className="chart-dot" style={{ background: '#F5A623' }} />Sunrise &amp; Sunset (local time)</div>
            <LineChart id="hst2" labels={labels}
              datasets={[
                { label: 'Sunrise (h)', data: (d.sunrise || []).map(s => { if (!s) return null; const d2 = new Date(s); return +(d2.getHours() + d2.getMinutes() / 60).toFixed(2); }), borderColor: '#F5A623', backgroundColor: '#F5A62310' },
                { label: 'Sunset (h)',  data: (d.sunset  || []).map(s => { if (!s) return null; const d2 = new Date(s); return +(d2.getHours() + d2.getMinutes() / 60).toFixed(2); }), borderColor: '#FF6B8A', backgroundColor: '#FF6B8A10' },
              ]} height={250} />
          </div>

          <div className="hist-chart-card">
            <div className="chart-title"><span className="chart-dot" style={{ background: '#5DB8FF' }} />Precipitation (mm)</div>
            <BarChart id="hst3" labels={labels}
              datasets={[{ label: 'Precipitation mm', data: d.precipitation_sum, backgroundColor: '#5DB8FF60', borderColor: '#5DB8FF', borderWidth: 1 }]}
              height={250} />
          </div>

          <div className="hist-chart-card">
            <div className="chart-title"><span className="chart-dot" style={{ background: '#00D4AA' }} />Max Wind Speed (km/h)</div>
            <LineChart id="hst4" labels={labels}
              datasets={[{ label: 'Max Wind km/h', data: d.windspeed_10m_max, borderColor: '#00D4AA', backgroundColor: '#00D4AA10' }]}
              height={250} />
          </div>

          <div className="hist-chart-card">
            <div className="chart-title"><span className="chart-dot" style={{ background: '#7DCEFF' }} />Dominant Wind Direction (°)</div>
            <BarChart id="hst5" labels={labels}
              datasets={[{ label: 'Wind Dir °', data: d.winddirection_10m_dominant, backgroundColor: '#7DCEFF50', borderColor: '#7DCEFF', borderWidth: 1 }]}
              height={250} />
          </div>

          {pmDays.length > 0 && (
            <div className="hist-chart-card">
              <div className="chart-title"><span className="chart-dot" style={{ background: '#FF6B8A' }} />PM10 &amp; PM2.5 (μg/m³) Daily Mean</div>
              <LineChart id="hst6" labels={pmDays.map(x => x.day)}
                datasets={[
                  { label: 'PM10',  data: pmDays.map(x   => x.val?.toFixed(1)),   borderColor: '#FF6B8A', backgroundColor: '#FF6B8A10' },
                  { label: 'PM2.5', data: pm25Days.map(x => x.val?.toFixed(1)), borderColor: '#FFB84D', backgroundColor: '#FFB84D10' },
                ]} height={250} />
            </div>
          )}
        </>
      )}
    </>
  );
}
