import LineChart from '../components/LineChart';
import BarChart from '../components/BarChart';
import { fmt, fmtTime, aqiCategory, uvColor } from '../helpers';

export default function Page1({ daily, hourly, airQ, loading, error, date, setDate, tempVal, tempSuffix, tempUnit, setTempUnit }) {
  const d = daily?.daily;
  const cur = daily?.current_weather;

  if (loading) return (
    <div className="loading">
      <div className="spinner" />
      <div className="load-text">Fetching weather data…</div>
    </div>
  );
  if (error) return <div className="error-box">{error}</div>;
  if (!d) return null;

  const hrs = hourly?.time?.map(t => t.slice(11, 16)) || [];

  const mean = arr => {
    if (!arr?.length) return null;
    const v = arr.filter(x => x != null);
    return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
  };

  const pm10m = mean(airQ?.pm10);
  const pm25m = mean(airQ?.pm2_5);
  const com   = mean(airQ?.carbon_monoxide);
  const no2m  = mean(airQ?.nitrogen_dioxide);
  const so2m  = mean(airQ?.sulphur_dioxide);

  const uvi     = d.uv_index_max?.[0];
  const aqiVal  = pm25m ? Math.min(500, Math.round(pm25m * 4.79)) : null;
  const aqiInfo = aqiVal ? aqiCategory(aqiVal) : { label: '—', cls: 'aqi-moderate', pct: 0 };

  return (
    <>
      {/* Date bar */}
      <div className="date-bar">
        <span className="date-label">Date:</span>
        <input
          type="date"
          className="date-input"
          value={date}
          max={new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10)}
          onChange={e => setDate(e.target.value)}
        />
        <button className="today-btn" onClick={() => setDate(new Date().toISOString().slice(0, 10))}>Today</button>
        <button
          className="toggle-btn"
          style={{ marginLeft: 'auto', padding: '8px 14px' }}
          onClick={() => setTempUnit(u => u === 'C' ? 'F' : 'C')}
        >
          °C / °F
        </button>
      </div>

      {/* Temp hero */}
      <div className="temp-hero">
        <div>
          <div className="temp-current">{fmt(tempVal(cur?.temperature), 1)}<sup>{tempSuffix}</sup></div>
          <div className="weather-desc">Wind {fmt(cur?.windspeed, 0)} km/h · WMO {cur?.weathercode}</div>
        </div>
        <div className="temp-range">
          <div className="temp-hi-lo">
            <span style={{ color: '#9BB8D4', fontSize: 13 }}>HIGH</span>
            <span className="t-hi">{fmt(tempVal(d.temperature_2m_max?.[0]), 1)}{tempSuffix}</span>
          </div>
          <div className="temp-hi-lo">
            <span style={{ color: '#9BB8D4', fontSize: 13 }}>LOW&nbsp;</span>
            <span className="t-lo">{fmt(tempVal(d.temperature_2m_min?.[0]), 1)}{tempSuffix}</span>
          </div>
          <div style={{ marginTop: 8, fontSize: 13, color: '#9BB8D4' }}>
            🌅 {fmtTime(d.sunrise?.[0])} &nbsp;🌇 {fmtTime(d.sunset?.[0])}
          </div>
        </div>
      </div>

      {/* Weather cards */}
      <div className="section-title">Weather Parameters</div>
      <div className="cards-grid">
        <div className="card accent">
          <span className="card-icon">💧</span>
          <div className="card-label">Precipitation</div>
          <div className="card-value">{fmt(d.precipitation_sum?.[0], 1)}<span className="card-unit">mm</span></div>
        </div>
        <div className="card gold">
          <span className="card-icon">☀️</span>
          <div className="card-label">UV Index</div>
          <div className="card-value" style={{ color: uvColor(uvi || 0) }}>{fmt(uvi, 0)}</div>
          <div className="card-sub">{uvi < 3 ? 'Low' : uvi < 6 ? 'Moderate' : uvi < 8 ? 'High' : 'Very High'}</div>
        </div>
        <div className="card teal">
          <span className="card-icon">💨</span>
          <div className="card-label">Max Wind</div>
          <div className="card-value">{fmt(d.windspeed_10m_max?.[0], 0)}<span className="card-unit">km/h</span></div>
        </div>
        <div className="card">
          <span className="card-icon">🌧</span>
          <div className="card-label">Precip Prob</div>
          <div className="card-value">{fmt(d.precipitation_probability_max?.[0], 0)}<span className="card-unit">%</span></div>
        </div>
        <div className="card">
          <span className="card-icon">💦</span>
          <div className="card-label">Humidity</div>
          <div className="card-value">{fmt(d.relative_humidity_2m_max?.[0], 0)}<span className="card-unit">%</span></div>
        </div>
        <div className="card">
          <span className="card-icon">🌅</span>
          <div className="card-label">Sunrise</div>
          <div style={{ fontSize: 16, fontFamily: 'var(--mono)', fontWeight: 600 }}>{fmtTime(d.sunrise?.[0])}</div>
        </div>
        <div className="card">
          <span className="card-icon">🌇</span>
          <div className="card-label">Sunset</div>
          <div style={{ fontSize: 16, fontFamily: 'var(--mono)', fontWeight: 600 }}>{fmtTime(d.sunset?.[0])}</div>
        </div>
      </div>

      {/* Air Quality */}
      <div className="section-title">Air Quality</div>
      <div className="aqi-bar-wrap" style={{ marginBottom: 24 }}>
        <div className="aqi-row">
          <span className="aqi-title">AQI {aqiVal || '—'}</span>
          <span className={`aqi-badge ${aqiInfo.cls}`}>{aqiInfo.label}</span>
        </div>
        <div className="aqi-track">
          <div className="aqi-fill" style={{ width: `${aqiInfo.pct}%`, background: 'linear-gradient(90deg,#00D4AA,#F5A623,#FF6B8A)' }} />
        </div>
        <div className="aqi-markers"><span>0 Good</span><span>100 Moderate</span><span>200+ Poor</span></div>
        <div className="poll-grid">
          <div className="poll-card"><div className="poll-name">PM10</div><div className="poll-val">{fmt(pm10m,1)}<span className="poll-unit"> μg/m³</span></div></div>
          <div className="poll-card"><div className="poll-name">PM2.5</div><div className="poll-val">{fmt(pm25m,1)}<span className="poll-unit"> μg/m³</span></div></div>
          <div className="poll-card"><div className="poll-name">CO</div><div className="poll-val">{fmt(com,0)}<span className="poll-unit"> μg/m³</span></div></div>
          <div className="poll-card"><div className="poll-name">CO₂</div><div className="poll-val">—<span className="poll-unit"> ppm</span></div></div>
          <div className="poll-card"><div className="poll-name">NO₂</div><div className="poll-val">{fmt(no2m,1)}<span className="poll-unit"> μg/m³</span></div></div>
          <div className="poll-card"><div className="poll-name">SO₂</div><div className="poll-val">{fmt(so2m,1)}<span className="poll-unit"> μg/m³</span></div></div>
        </div>
      </div>

      {/* Hourly charts */}
      <div className="section-title">Hourly Data — {date}</div>
      <div className="chart-grid">
        <div className="chart-card">
          <div className="chart-title"><span className="chart-dot" style={{ background: '#3B9EFF' }} />Temperature ({tempUnit === 'C' ? '°C' : '°F'})</div>
          <LineChart id="htemp" labels={hrs}
            datasets={[{ label: `Temp ${tempUnit === 'C' ? '°C' : '°F'}`, data: hourly?.temperature_2m?.map(v => tempUnit === 'C' ? +(v?.toFixed(1) || 0) : +((v * 9 / 5 + 32).toFixed(1)) || 0) || [], borderColor: '#3B9EFF', backgroundColor: '#3B9EFF20' }]} />
        </div>
        <div className="chart-card">
          <div className="chart-title"><span className="chart-dot" style={{ background: '#00D4AA' }} />Relative Humidity (%)</div>
          <LineChart id="hhum" labels={hrs}
            datasets={[{ label: 'Humidity %', data: hourly?.relativehumidity_2m || [], borderColor: '#00D4AA', backgroundColor: '#00D4AA20' }]} />
        </div>
        <div className="chart-card">
          <div className="chart-title"><span className="chart-dot" style={{ background: '#5DB8FF' }} />Precipitation (mm)</div>
          <BarChart id="hprecip" labels={hrs}
            datasets={[{ label: 'Precip mm', data: hourly?.precipitation || [], backgroundColor: '#5DB8FF70', borderColor: '#5DB8FF', borderWidth: 1 }]} />
        </div>
        <div className="chart-card">
          <div className="chart-title"><span className="chart-dot" style={{ background: '#7DCEFF' }} />Visibility (m)</div>
          <LineChart id="hvis" labels={hrs}
            datasets={[{ label: 'Visibility m', data: hourly?.visibility || [], borderColor: '#7DCEFF', backgroundColor: '#7DCEFF15' }]} />
        </div>
        <div className="chart-card">
          <div className="chart-title"><span className="chart-dot" style={{ background: '#F5A623' }} />Wind Speed 10m (km/h)</div>
          <LineChart id="hwind" labels={hrs}
            datasets={[{ label: 'Wind km/h', data: hourly?.windspeed_10m || [], borderColor: '#F5A623', backgroundColor: '#F5A62315' }]} />
        </div>
        <div className="chart-card">
          <div className="chart-title"><span className="chart-dot" style={{ background: '#FF6B8A' }} />PM10 &amp; PM2.5 (μg/m³)</div>
          <LineChart id="hpm" labels={hrs}
            datasets={[
              { label: 'PM10',  data: airQ?.pm10  || [], borderColor: '#FF6B8A', backgroundColor: '#FF6B8A15' },
              { label: 'PM2.5', data: airQ?.pm2_5 || [], borderColor: '#FFB84D', backgroundColor: '#FFB84D15' },
            ]} />
        </div>
      </div>
    </>
  );
}
