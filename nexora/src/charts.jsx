import { useId, useMemo, useState } from 'react';
import { area, line, arc, pie, curveMonotoneX } from 'd3-shape';
import { scaleLinear, scaleBand } from 'd3-scale';
import { useSize } from './ui.jsx';
import { eur0 } from './data.js';

function Tip({ x, y, w, children }) {
  const left = Math.min(Math.max(x, 70), w - 70);
  return (
    <div className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-xl border border-white/10 bg-[#141829f2] px-3 py-2 text-[12px] shadow-xl backdrop-blur" style={{ left, top: y - 10 }}>
      {children}
    </div>
  );
}

// Area chart with crosshair + tooltip
export function AreaChart({ data, height = 240, color = '#8b5cf6', format = eur0, labelFmt = d => d.label, every, zero = true }) {
  const [ref, { w }] = useSize();
  const [hi, setHi] = useState(null);
  const gid = useId().replace(/:/g, '');
  const m = { t: 12, r: 8, b: 26, l: 62 };
  const W = Math.max(w, 10), H = height;
  const { x, y, ticks, path, fill } = useMemo(() => {
    const vals = data.map(d => d.value), mn = Math.min(...vals), hi2 = Math.max(...vals, 1), lo = zero ? Math.min(0, mn) : mn - (hi2 - mn) * 0.15;
    const x = scaleLinear().domain([0, Math.max(1, data.length - 1)]).range([m.l, W - m.r]);
    const y = scaleLinear().domain([lo, zero ? hi2 * 1.08 : hi2 + (hi2 - mn) * 0.1]).nice(4).range([H - m.b, m.t]);
    const path = line().x((_, i) => x(i)).y(d => y(d.value)).curve(curveMonotoneX)(data);
    const fill = area().x((_, i) => x(i)).y0(y(y.domain()[0])).y1(d => y(d.value)).curve(curveMonotoneX)(data);
    return { x, y, ticks: y.ticks(4), path, fill };
  }, [data, W, H]);
  const step = every || Math.ceil(data.length / Math.max(2, Math.floor(W / 70)));
  const move = e => { const r = e.currentTarget.getBoundingClientRect(); const i = Math.round(x.invert(e.clientX - r.left)); setHi(Math.max(0, Math.min(data.length - 1, i))); };
  return (
    <div ref={ref} className="relative w-full" style={{ height: H }}>
      {w > 0 && (
        <svg width={W} height={H} onPointerMove={move} onPointerLeave={() => setHi(null)} className="block touch-pan-y" role="img" aria-label="Chart">
          <defs><linearGradient id={gid} x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor={color} stopOpacity=".35" /><stop offset="100%" stopColor={color} stopOpacity="0" /></linearGradient></defs>
          {ticks.map(t => <g key={t}><line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="#ffffff0d" /><text x={m.l - 10} y={y(t)} dy="0.32em" textAnchor="end" fontSize="11" fill="#7c829c">{format(t)}</text></g>)}
          <path d={fill} fill={`url(#${gid})`} />
          <path d={path} fill="none" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
          {data.map((d, i) => i % step === 0 && <text key={i} x={x(i)} y={H - 6} textAnchor="middle" fontSize="11" fill="#7c829c">{labelFmt(d)}</text>)}
          {hi != null && <g><line x1={x(hi)} x2={x(hi)} y1={m.t} y2={H - m.b} stroke="#ffffff26" strokeDasharray="3 3" /><circle cx={x(hi)} cy={y(data[hi].value)} r="5" fill={color} stroke="#0b0d17" strokeWidth="2.5" /></g>}
        </svg>
      )}
      {hi != null && w > 0 && <Tip x={x(hi)} y={y(data[hi].value)} w={W}><div className="text-slate-400">{data[hi].tip || labelFmt(data[hi])}</div><div className="font-semibold text-white num">{format(data[hi].value)}</div></Tip>}
    </div>
  );
}

// Grouped bars: income vs expenses
export function BarsChart({ data, height = 260, series = [['income', 'Income', '#34d399'], ['expenses', 'Expenses', '#8b5cf6']], every = 1 }) {
  const [ref, { w }] = useSize();
  const [hi, setHi] = useState(null);
  const m = { t: 12, r: 8, b: 26, l: 62 };
  const W = Math.max(w, 10), H = height;
  const x = scaleBand().domain(data.map(d => d.key || d.label)).range([m.l, W - m.r]).padding(series.length > 1 ? 0.32 : 0.28);
  const X = d => x(d.key || d.label);
  const max = Math.max(1, ...data.flatMap(d => series.map(s => d[s[0]])));
  const y = scaleLinear().domain([0, max * 1.1]).nice(4).range([H - m.b, m.t]);
  const bw = x.bandwidth() / series.length;
  return (
    <div ref={ref} className="relative w-full" style={{ height: H }}>
      {w > 0 && <svg width={W} height={H} className="block" role="img" aria-label="Income and expenses by month">
        {y.ticks(4).map(t => <g key={t}><line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="#ffffff0d" /><text x={m.l - 10} y={y(t)} dy="0.32em" textAnchor="end" fontSize="11" fill="#7c829c">{eur0(t)}</text></g>)}
        {data.map((d, i) => <g key={d.key || d.label} onPointerEnter={() => setHi(i)} onPointerLeave={() => setHi(null)}>
          <rect x={X(d) - 6} y={m.t} width={x.bandwidth() + 12} height={H - m.b - m.t} rx="8" fill={hi === i ? '#ffffff08' : 'transparent'} />
          {series.map(([k, , c], j) => { const h = H - m.b - y(d[k]); return <rect key={k} x={X(d) + j * bw + 2} y={y(d[k])} width={Math.max(2, bw - 4)} height={Math.max(0, h)} rx={Math.min(6, bw / 3)} fill={c} opacity={hi == null || hi === i ? 1 : .45} className="transition-opacity" />; })}
          {(hi === i || (i % every === 0 && (hi == null || Math.abs(hi - i) * x.step() > 44))) && <text x={X(d) + x.bandwidth() / 2} y={H - 6} textAnchor="middle" fontSize="11" fill={hi === i ? '#fff' : '#7c829c'}>{d.label}</text>}
        </g>)}
      </svg>}
      {hi != null && w > 0 && <Tip x={X(data[hi]) + x.bandwidth() / 2} y={y(Math.max(...series.map(s => data[hi][s[0]])))} w={W}>
        <div className="text-slate-400 mb-1">{data[hi].tip || data[hi].label}</div>
        {series.map(([k, l, c]) => <div key={k} className="flex items-center gap-2 num"><i className="size-2 rounded-full" style={{ background: c }} /><span className="text-slate-300">{l}</span><span className="ml-auto pl-4 font-semibold text-white">{eur0(data[hi][k])}</span></div>)}
      </Tip>}
    </div>
  );
}

// Donut with hover
export function Donut({ parts, size = 180, thickness = 18, center, active, onActive }) {
  const [own, setOwn] = useState(null);
  const hi = active !== undefined ? active : own;
  const set = onActive || setOwn;
  const r = size / 2;
  const arcs = pie().value(d => d.value).sort(null).padAngle(0.025)(parts);
  const a = arc().innerRadius(r - thickness).outerRadius(r).cornerRadius(4);
  const aH = arc().innerRadius(r - thickness - 2).outerRadius(r + 3).cornerRadius(5);
  const cur = hi != null ? parts[hi] : null;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`${-r - 4} ${-r - 4} ${size + 8} ${size + 8}`} role="img" aria-label="Category breakdown">
        <circle r={r - thickness / 2} fill="none" stroke="#ffffff08" strokeWidth={thickness} />
        {arcs.map((d, i) => <path key={i} d={(hi === i ? aH : a)(d)} fill={d.data.color} opacity={hi == null || hi === i ? 1 : .35} onPointerEnter={() => set(i)} onPointerLeave={() => set(null)} className="transition-opacity cursor-pointer" />)}
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center pointer-events-none">
        <div>{cur ? <><div className="text-[12px] text-slate-400">{cur.label}</div><div className="text-lg font-semibold text-white num">{eur0(cur.value)}</div></> : center}</div>
      </div>
    </div>
  );
}

export function Sparkline({ data, color = '#a78bfa', width = 120, height = 36 }) {
  const x = scaleLinear().domain([0, data.length - 1]).range([2, width - 2]);
  const ext = [Math.min(...data), Math.max(...data)];
  const y = scaleLinear().domain(ext[0] === ext[1] ? [ext[0] - 1, ext[1] + 1] : ext).range([height - 3, 3]);
  const d = line().x((_, i) => x(i)).y(v => y(v)).curve(curveMonotoneX)(data);
  return <svg width={width} height={height} aria-hidden="true"><path d={d} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" /></svg>;
}

export function Ring({ value, size = 56, stroke = 6, color = '#8b5cf6', children }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, p = Math.min(1, Math.max(0, value));
  return (
    <div className="relative grid place-items-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90"><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ffffff10" strokeWidth={stroke} /><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - p)} className="transition-[stroke-dashoffset] duration-700" /></svg>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  );
}
