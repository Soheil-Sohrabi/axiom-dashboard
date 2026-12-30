import { useId, useState } from 'react';

const fmt = (n: number) => '£' + (n >= 1000 ? (n / 1000).toFixed(n % 1000 ? 1 : 0) + 'k' : n);

function smooth(pts: [number, number][]) {
  return pts.reduce((d, [x, y], i, a) => {
    if (!i) return `M${x},${y}`;
    const [px, py] = a[i - 1], cx = (px + x) / 2;
    return `${d} C${cx},${py} ${cx},${y} ${x},${y}`;
  }, '');
}

export function AreaChart({ data, labels, height = 280, money = true }: { data: number[]; labels: string[]; height?: number; money?: boolean }) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  const W = 800, H = height, pl = 44, pb = 28, pt = 12;
  const max = Math.ceil(Math.max(...data) / 2000) * 2000 || 1;
  const x = (i: number) => pl + (i / (data.length - 1)) * (W - pl - 8);
  const y = (v: number) => pt + (1 - v / max) * (H - pt - pb);
  const pts = data.map((v, i) => [x(i), y(v)] as [number, number]);
  const line = smooth(pts);
  const ticks = [0, .25, .5, .75, 1].map(t => t * max);
  const step = Math.ceil(labels.length / 7);
  const show = (v: number) => (money ? fmt(v) : v.toLocaleString('en-GB'));
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Area chart, ${data.length} points, from ${show(data[0])} to ${show(data.at(-1)!)}`}
        onMouseLeave={() => setHover(null)}
        onMouseMove={e => { const r = e.currentTarget.getBoundingClientRect(); const px = ((e.clientX - r.left) / r.width) * W; setHover(Math.max(0, Math.min(data.length - 1, Math.round(((px - pl) / (W - pl - 8)) * (data.length - 1))))); }}>
        <defs><linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--acc)" stopOpacity=".35" /><stop offset="1" stopColor="var(--acc)" stopOpacity="0" /></linearGradient></defs>
        {ticks.map(t => <g key={t}><line x1={pl} x2={W} y1={y(t)} y2={y(t)} className="grid" /><text x={pl - 8} y={y(t) + 4} className="ax" textAnchor="end">{show(t)}</text></g>)}
        {labels.map((l, i) => i % step === 0 && <text key={i} x={x(i)} y={H - 6} className="ax" textAnchor="middle">{l}</text>)}
        <path d={`${line} L${x(data.length - 1)},${H - pb} L${pl},${H - pb} Z`} fill={`url(#${id})`} />
        <path d={line} fill="none" stroke="var(--acc)" strokeWidth="2.5" className="draw" pathLength={1} />
        {hover !== null && <g><line x1={x(hover)} x2={x(hover)} y1={pt} y2={H - pb} className="cross" /><circle cx={x(hover)} cy={y(data[hover])} r="5" fill="var(--acc)" stroke="var(--card)" strokeWidth="2" /></g>}
      </svg>
      {hover !== null && <div className="tip" style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(data[hover]) / H) * 100}%` }}><b>{show(data[hover])}</b><span>{labels[hover]}</span></div>}
    </div>
  );
}

export function BarChart({ data, labels }: { data: number[]; labels: string[] }) {
  const id = useId();
  const [hover, setHover] = useState<number | null>(null);
  const W = 640, H = 260, pl = 40, pb = 26;
  const max = Math.ceil(Math.max(...data) / 2000) * 2000;
  const bw = (W - pl) / data.length;
  const top = [...data].sort((a, b) => b - a).slice(0, 5);
  return (
    <div className="chart">
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Monthly revenue bar chart" onMouseLeave={() => setHover(null)}>
        <defs>
          <linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="var(--acc)" /><stop offset="1" stopColor="var(--acc)" stopOpacity="0" /></linearGradient>
          <linearGradient id={id + 'g'} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3a3a3a" /><stop offset="1" stopColor="#3a3a3a" stopOpacity="0" /></linearGradient>
        </defs>
        {[0, .5, 1].map(t => <g key={t}><line x1={pl} x2={W} y1={8 + (1 - t) * (H - pb - 8)} y2={8 + (1 - t) * (H - pb - 8)} className="grid" /><text x={pl - 6} y={12 + (1 - t) * (H - pb - 8)} className="ax" textAnchor="end">{fmt(t * max)}</text></g>)}
        {data.map((v, i) => {
          const h = (v / max) * (H - pb - 8);
          return <g key={i} onMouseEnter={() => setHover(i)}>
            <rect x={pl + i * bw} y={0} width={bw} height={H} fill="transparent" />
            <rect x={pl + i * bw + bw * .18} y={H - pb - h} width={bw * .64} height={h} rx="6" fill={`url(#${top.includes(v) ? id : id + 'g'})`} className="bar" style={{ opacity: hover === null || hover === i ? 1 : .45 }} />
            <text x={pl + i * bw + bw / 2} y={H - 6} className="ax" textAnchor="middle">{labels[i]}</text>
          </g>;
        })}
      </svg>
      {hover !== null && <div className="tip" style={{ left: `${((pl + hover * bw + bw / 2) / W) * 100}%`, top: `${((H - pb - (data[hover] / max) * (H - pb - 8)) / H) * 100}%` }}><b>{fmt(data[hover])}</b><span>{labels[hover]}</span></div>}
    </div>
  );
}

export function Heatmap({ data, rows, cols }: { data: number[][]; rows: string[]; cols: string[] }) {
  const [hover, setHover] = useState<string | null>(null);
  const lvl = (v: number) => (v >= 2000 ? 4 : v >= 1000 ? 3 : v >= 500 ? 2 : v >= 200 ? 1 : 0);
  return (
    <div className="heat">
      <div className="heat-legend"><i className="l1" />200+<i className="l2" />500+<i className="l3" />1,000+<i className="l4" />2,000+</div>
      <div className="heat-grid" style={{ gridTemplateColumns: `48px repeat(${cols.length}, 1fr)` }} role="table" aria-label="Orders by hour and weekday">
        {data.map((row, r) => [
          <span key={'r' + r} className="ax">{rows[r]}</span>,
          ...row.map((v, c) => <button key={r + '-' + c} className={`cell l${lvl(v)}`} aria-label={`${cols[c]} ${rows[r]}: ${v.toLocaleString('en-GB')} orders`} onMouseEnter={() => setHover(`${cols[c]} ${rows[r]} · ${v.toLocaleString('en-GB')} orders`)} onFocus={() => setHover(`${cols[c]} ${rows[r]} · ${v.toLocaleString('en-GB')} orders`)} onMouseLeave={() => setHover(null)} />),
        ])}
        <span />{cols.map(c => <span key={c} className="ax c">{c}</span>)}
      </div>
      <p className="heat-tip" aria-live="polite">{hover ?? 'Hover a cell for the count'}</p>
    </div>
  );
}

export function Spark({ up }: { up: boolean }) {
  return <svg viewBox="0 0 120 20" className="spark" aria-hidden="true"><path d={up ? 'M0,16 C30,15 50,12 70,10 S100,4 120,3' : 'M0,4 C30,6 50,8 70,11 S100,15 120,16'} fill="none" stroke={up ? 'var(--acc)' : 'var(--bad)'} strokeWidth="2" /></svg>;
}
