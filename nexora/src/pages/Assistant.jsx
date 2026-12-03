import { useEffect, useRef, useState } from 'react';
import { LuSparkles, LuSend, LuCircleCheck, LuTriangleAlert, LuCircleX, LuLightbulb, LuRotateCcw, LuHistory, LuInfo } from 'react-icons/lu';
import { USER, eur0, eur } from '../data.js';
import { Card, Button, cx } from '../ui.jsx';
import { answer, SUGGESTED, analyze } from '../ai.js';

let memory = []; // survives page switches within the session
let history = [];

export default function Assistant({ api }) {
  const [msgs, setMsgs] = useState(memory);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const end = useRef(null), box = useRef(null);
  useEffect(() => { memory = msgs; end.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [msgs, busy]);

  const ask = q => {
    q = q.trim(); if (!q || busy) return;
    setInput(''); setBusy(true);
    history = [q, ...history.filter(h => h !== q)].slice(0, 6);
    setMsgs(m => [...m, { role: 'user', text: q }]);
    setTimeout(() => { setMsgs(m => [...m, { role: 'ai', ...answer(q, api) }]); setBusy(false); }, 650 + Math.random() * 500);
  };
  useEffect(() => { let q = null; try { q = sessionStorage.getItem('nexora-q'); sessionStorage.removeItem('nexora-q'); } catch (e) { } if (q) ask(q); }, []);
  const a = analyze(api);
  const first = (api.settings.name || USER.first).split(' ')[0];

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_320px]">
      <Card className="p-0 flex flex-col h-[calc(100dvh-120px)] min-h-[520px] lg:h-[calc(100dvh-128px)] overflow-hidden">
        <div className="flex items-center gap-3 px-5 h-16 border-b border-line">
          <span className="size-9 rounded-xl grid place-items-center bg-gradient-to-br from-brand-500 to-indigo-600 shadow-[0_6px_20px_-6px_#7c3aed]"><LuSparkles className="size-[18px] text-white" /></span>
          <div className="flex-1 min-w-0"><p className="text-white font-medium text-sm">NEXORA Assistant</p><p className="text-[12px] text-slate-500 flex items-center gap-1.5"><i className="size-1.5 rounded-full bg-emerald-400" />Analyses your transactions, budgets and goals</p></div>
          {msgs.length > 0 && <Button size="sm" variant="subtle" onClick={() => { setMsgs([]); }}><LuRotateCcw className="size-4" /><span className="max-sm:hidden">New chat</span></Button>}
        </div>

        <div ref={box} className="flex-1 overflow-y-auto scroll-thin px-4 sm:px-6 py-6" aria-live="polite">
          {!msgs.length ? (
            <div className="max-w-xl mx-auto text-center pt-6 sm:pt-12 animate-fade">
              <div className="size-14 mx-auto rounded-2xl grid place-items-center bg-gradient-to-br from-brand-500/30 to-indigo-600/20 border border-brand-400/30 mb-5"><LuSparkles className="size-6 text-brand-300" /></div>
              <h1 className="text-2xl font-semibold text-white tracking-tight">Hi {first}, what would you like to know?</h1>
              <p className="text-sm text-slate-400 mt-2">Ask about your spending, budgets, goals or whether a purchase fits this month.</p>
              <div className="grid sm:grid-cols-2 gap-2.5 mt-8 text-left">
                {SUGGESTED.slice(0, 4).map(q => <button key={q} onClick={() => ask(q)} className="rounded-xl border border-line bg-white/[0.03] hover:bg-white/[0.06] hover:border-brand-400/30 p-3.5 text-[13.5px] text-slate-200 transition cursor-pointer">{q}</button>)}
              </div>
            </div>
          ) : (
            <div className="max-w-2xl mx-auto grid gap-5">
              {msgs.map((m, i) => m.role === 'user'
                ? <div key={i} className="flex justify-end animate-fade"><div className="max-w-[85%] rounded-2xl rounded-br-md bg-brand-600/90 text-white px-4 py-2.5 text-sm shadow-[0_8px_24px_-12px_#7c3aed]">{m.text}</div></div>
                : <AiMsg key={i} m={m} onAsk={ask} />)}
              {busy && <div className="flex gap-3 items-center animate-fade"><Avatar /><div className="flex gap-1.5 rounded-2xl bg-white/[0.04] border border-line px-4 py-3">{[0, 1, 2].map(i => <i key={i} className="size-1.5 rounded-full bg-brand-300 animate-dot" style={{ animationDelay: i * .16 + 's' }} />)}</div></div>}
              <div ref={end} />
            </div>
          )}
        </div>

        <div className="border-t border-line p-3 sm:p-4">
          {msgs.length > 0 && <div className="flex gap-2 overflow-x-auto scroll-thin pb-3 -mx-1 px-1">{SUGGESTED.filter(q => !msgs.some(m => m.text === q)).slice(0, 4).map(q => <button key={q} onClick={() => ask(q)} disabled={busy} className="shrink-0 rounded-full border border-line bg-white/[0.03] hover:bg-white/[0.07] px-3 py-1.5 text-[12.5px] text-slate-300 cursor-pointer transition disabled:opacity-40">{q}</button>)}</div>}
          <form onSubmit={e => { e.preventDefault(); ask(input); }} className="flex gap-2 items-center rounded-2xl border border-line bg-ink-900 focus-within:border-brand-400/50 focus-within:ring-4 focus-within:ring-brand-500/10 transition pl-4 pr-1.5 py-1.5">
            <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about your money…" aria-label="Message" className="flex-1 bg-transparent outline-none text-[15px] text-white placeholder:text-slate-500 h-10" maxLength={200} />
            <Button variant="primary" size="icon" type="submit" disabled={!input.trim() || busy} aria-label="Send"><LuSend className="size-4" /></Button>
          </form>
          <p className="text-[11.5px] text-slate-600 mt-2 flex items-center gap-1.5"><LuInfo className="size-3.5" />Demo mode: answers are calculated from the sample data on this device. No external AI service is used.</p>
        </div>
      </Card>

      <aside className="grid gap-4 content-start">
        <section className="glow p-5">
          <p className="text-[13px] text-slate-400">This month so far</p>
          <div className="grid grid-cols-2 gap-4 mt-3">
            {[['Income', eur0(a.cur.income), 'text-emerald-300'], ['Spent', eur0(a.cur.expenses), 'text-white'], ['Bills due', eur0(a.upcomingSum), 'text-white'], ['Forecast left', eur0(a.projectedSurplus), a.projectedSurplus >= 0 ? 'text-emerald-300' : 'text-rose-300']].map(([l, v, c]) => <div key={l}><p className="text-[12px] text-slate-500">{l}</p><p className={cx('text-lg font-semibold num', c)}>{v}</p></div>)}
          </div>
        </section>
        <Card>
          <p className="text-[13px] font-medium text-white mb-3">Try asking</p>
          <div className="grid gap-1">{SUGGESTED.map(q => <button key={q} onClick={() => ask(q)} disabled={busy} className="text-left text-[13px] text-slate-300 hover:text-white hover:bg-white/[0.05] rounded-lg px-2.5 py-2 cursor-pointer transition disabled:opacity-40">{q}</button>)}</div>
        </Card>
        <Card>
          <p className="text-[13px] font-medium text-white mb-3 flex items-center gap-2"><LuHistory className="size-4 text-slate-400" />Recent questions</p>
          {history.length ? <div className="grid gap-1">{history.map(q => <button key={q} onClick={() => ask(q)} className="text-left text-[13px] text-slate-400 hover:text-white truncate rounded-lg px-2.5 py-1.5 hover:bg-white/[0.05] cursor-pointer">{q}</button>)}</div> : <p className="text-[13px] text-slate-500">Your questions will appear here.</p>}
        </Card>
      </aside>
    </div>
  );
}

function Avatar() { return <span className="size-8 rounded-lg grid place-items-center bg-gradient-to-br from-brand-500 to-indigo-600 shrink-0"><LuSparkles className="size-4 text-white" /></span>; }

function AiMsg({ m, onAsk }) {
  return (
    <div className="flex gap-3 animate-fade">
      <Avatar />
      <div className="min-w-0 flex-1 grid gap-3">
        <p className="text-sm text-slate-200 leading-relaxed">{m.text}</p>
        {m.blocks.map((b, i) => <Block key={i} b={b} />)}
      </div>
    </div>
  );
}

function Block({ b }) {
  if (b.type === 'verdict') {
    const I = b.tone === 'pos' ? LuCircleCheck : b.tone === 'neg' ? LuCircleX : LuTriangleAlert;
    const c = { pos: 'border-emerald-400/25 bg-emerald-400/[0.07] text-emerald-300', warn: 'border-amber-400/25 bg-amber-400/[0.07] text-amber-300', neg: 'border-rose-400/25 bg-rose-400/[0.07] text-rose-300' }[b.tone];
    return <div className={cx('rounded-2xl border p-4 flex gap-3', c)}><I className="size-5 shrink-0 mt-0.5" /><div><p className="font-semibold text-white">{b.title}</p><p className="text-[13.5px] text-slate-300 mt-1">{b.text}</p></div></div>;
  }
  if (b.type === 'metrics') return <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">{b.items.map(([l, v, t]) => <div key={l} className="rounded-xl border border-line bg-white/[0.03] p-3"><p className="text-[12px] text-slate-500">{l}</p><p className={cx('text-lg font-semibold num', t === 'pos' ? 'text-emerald-300' : t === 'neg' ? 'text-rose-300' : t === 'warn' ? 'text-amber-300' : 'text-white')}>{v}</p></div>)}</div>;
  if (b.type === 'flow') return (
    <div className="rounded-2xl border border-line bg-white/[0.03] p-4">
      <p className="text-[12px] font-medium uppercase tracking-wider text-slate-500 mb-2">Month-end forecast</p>
      <ul className="grid gap-2 text-[13.5px]">{b.rows.map(([l, v]) => <li key={l} className="flex justify-between gap-3"><span className="text-slate-400">{l}</span><span className={cx('num whitespace-nowrap', v > 0 ? 'text-emerald-300' : 'text-slate-200')}>{v > 0 ? '+' : v < 0 ? '−' : ''}{eur(Math.abs(v))}</span></li>)}</ul>
      <div className="flex justify-between gap-3 border-t border-line mt-3 pt-3 font-semibold"><span className="text-white">{b.total[0]}</span><span className={cx('num', b.total[1] >= 0 ? 'text-emerald-300' : 'text-rose-300')}>{b.total[1] >= 0 ? '' : '−'}{eur(Math.abs(b.total[1]))}</span></div>
    </div>
  );
  if (b.type === 'tips') return <ul className="grid gap-2">{b.items.map((t, i) => <li key={i} className="flex gap-2.5 text-[13.5px] text-slate-300"><LuLightbulb className="size-4 text-brand-300 shrink-0 mt-0.5" />{t}</li>)}</ul>;
  if (b.type === 'bars') { const mx = Math.max(...b.items.map(r => Math.max(r.value, r.ref || 0)), 1); return (
    <div className="rounded-2xl border border-line bg-white/[0.03] p-4 grid gap-3">
      {b.items.map(r => <div key={r.label}><div className="flex justify-between text-[13px] mb-1.5"><span className="text-slate-300">{r.label}</span><span className="num text-slate-400"><span className="text-white">{eur0(r.value)}</span>{r.ref != null && <> · {r.refLabel || 'usual'} {eur0(r.ref)}</>}</span></div>
        <div className="relative h-2 rounded-full bg-white/[0.06]"><div className="h-full rounded-full" style={{ width: r.value / mx * 100 + '%', background: r.value > (r.ref ?? Infinity) ? '#fb7185' : r.color }} />{r.ref != null && <span className="absolute -top-1 h-4 w-0.5 rounded bg-white/60" style={{ left: `calc(${r.ref / mx * 100}% - 1px)` }} />}</div></div>)}
    </div>); }
  if (b.type === 'plan') return (
    <div className="rounded-2xl border border-line bg-white/[0.03] divide-y divide-white/[0.06]">
      {b.items.map(([t, v]) => <div key={t} className="flex items-center gap-3 px-4 py-3 text-[13.5px]"><LuCircleCheck className="size-4 text-brand-300 shrink-0" /><span className="flex-1 text-slate-200">{t}</span><span className="text-emerald-300 num whitespace-nowrap">+{eur0(v)}/mo</span></div>)}
      <div className="flex justify-between px-4 py-3 font-semibold"><span className="text-white">Potential savings</span><span className={cx('num', b.total >= b.target ? 'text-emerald-300' : 'text-amber-300')}>{eur0(b.total)}/mo</span></div>
    </div>
  );
  if (b.type === 'list') return <div className="rounded-2xl border border-line bg-white/[0.03] divide-y divide-white/[0.06]">{b.items.map(([a, x, y]) => <div key={a} className="flex items-center gap-3 px-4 py-2.5 text-[13.5px]"><span className="flex-1 text-slate-200">{a}</span><span className="text-white num">{x}</span><span className="w-20 text-right text-slate-500 num">{y}</span></div>)}</div>;
  return null;
}
