import { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import zoomPlugin from 'chartjs-plugin-zoom';

Chart.register(zoomPlugin);

export default function LineChart({ id, labels, datasets, height = 200, stepped = false, fill = false }) {
  const ref = useRef();
  const inst = useRef();

  useEffect(() => {
    if (!ref.current) return;
    if (inst.current) inst.current.destroy();
    const ctx = ref.current.getContext('2d');
    inst.current = new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: datasets.map(d => ({
          ...d,
          tension: 0.4,
          pointRadius: 2,
          pointHoverRadius: 5,
          fill: fill ? 'origin' : false,
          stepped: stepped || false,
        })),
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: datasets.length > 1, labels: { color: '#9BB8D4', font: { size: 11 }, boxWidth: 10, boxHeight: 10 } },
          tooltip: { backgroundColor: '#0D1F3C', titleColor: '#E8F4FF', bodyColor: '#9BB8D4', borderColor: '#ffffff18', borderWidth: 1 },
          zoom: { wheel: { enabled: true }, pinch: { enabled: true }, mode: 'x' },
        },
        scales: {
          x: { ticks: { color: '#5F83A8', font: { size: 10 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 12 }, grid: { color: '#ffffff08' }, border: { display: false } },
          y: { ticks: { color: '#5F83A8', font: { size: 10 } }, grid: { color: '#ffffff08' }, border: { display: false } },
        },
      },
    });
    return () => { if (inst.current) inst.current.destroy(); };
  }, [labels, datasets]);

  return (
    <div style={{ position: 'relative', height, width: '100%' }}>
      <canvas ref={ref} id={id} />
    </div>
  );
}
