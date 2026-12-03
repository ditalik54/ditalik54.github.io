import { useState } from 'react';
import { LuPencil, LuPlus, LuCheck, LuWallet } from 'react-icons/lu';
import { CUR_MONTH, TODAY, monthStats, daysInMonth, eur0, EXPENSE_CATS, CATEGORIES } from '../data.js';
import { Card, CardHead, Button, Badge, Progress, CatIcon, Empty, Modal, Field, inputCls, cx } from '../ui.jsx';
import { Ring } from '../charts.jsx';

export default function Budgets({ api }) {
  const { tx, budgets, setBudget } = api;
  const cur = monthStats(tx, CUR_MONTH);
  const day = TODAY.getDate(), dim = daysInMonth(CUR_MONTH), pace = day / dim;
  const [edit, setEdit] = useState(null);
  const [val, setVal] = useState('');
  const [adding, setAdding] = useState(false);
  const rows = Object.entries(budgets).map(([c, lim]) => { const used = cur.byCat[c] || 0, proj = Math.round(used / pace); return { c, lim, used, proj, p: used / lim * 100 }; }).sort((a, b) => b.p - a.p);
  const totL = rows.reduce((s, r) => s + r.lim, 0), totU = rows.reduce((s, r) => s + r.used, 0);
  const free = EXPENSE_CATS.filter(c => !budgets[c]);
  const save = c => { const v = Math.round(parseFloat(String(val).replace(',', '.')) * 100); if (v > 0) { setBudget(c, v); api.notify(`${c} budget set to ${eur0(v)}`); } setEdit(null); };

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-2xl font-semibold tracking-tight text-white">Budgets</h1><p className="text-sm text-slate-400 mt-1">Monthly limits per category, with a forecast for the end of the month.</p></div>
        <Button variant="primary" size="sm" onClick={() => setAdding(true)} disabled={!free.length}><LuPlus className="size-4" />New budget</Button>
      </div>

      {rows.length ? <>
        <section className="glow p-6 grid sm:grid-cols-[auto_1fr] gap-6 items-center">
          <Ring value={totU / totL} size={112} stroke={10} color={totU > totL ? '#fb7185' : '#a78bfa'}><div className="text-center"><div className="text-xl font-semibold text-white num">{Math.round(totU / totL * 100)}%</div><div className="text-[11px] text-slate-400">used</div></div></Ring>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[['Budgeted', eur0(totL)], ['Spent', eur0(totU)], ['Remaining', eur0(Math.max(0, totL - totU))], ['Days left', String(dim - day)]].map(([l, v]) => <div key={l}><p className="text-[12.5px] text-slate-400">{l}</p><p className="text-xl font-semibold text-white mt-1 num">{v}</p></div>)}
            <p className="col-span-2 sm:col-span-4 text-[13px] text-slate-400">You're {Math.round(pace * 100)}% through the month. Budgets spent faster than that are flagged below.</p>
          </div>
        </section>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rows.map(({ c, lim, used, proj, p }) => {
            const tone = p > 100 ? 'neg' : p > pace * 100 + 12 ? 'warn' : null;
            const badge = p > 100 ? <Badge tone="neg">Over budget</Badge> : tone === 'warn' ? <Badge tone="warn">Spending fast</Badge> : <Badge tone="pos">On track</Badge>;
            return (
              <Card key={c} className="hover:border-white/15 transition-colors">
                <div className="flex items-center gap-3 mb-4"><CatIcon cat={c} /><div className="flex-1 min-w-0"><p className="text-white font-medium">{c}</p><p className="text-[12px] text-slate-500">{eur0(lim)} per month</p></div>{badge}</div>
                <div className="flex items-baseline justify-between mb-2"><span className="text-2xl font-semibold text-white num">{eur0(used)}</span><span className="text-[13px] text-slate-400 num">{p > 100 ? `${eur0(used - lim)} over` : `${eur0(lim - used)} left`}</span></div>
                <div className="relative"><Progress value={p} color={CATEGORIES[c].color} tone={tone} /><span className="absolute -top-1 h-4 w-px bg-white/40" style={{ left: pace * 100 + '%' }} title="Today" /></div>
                <p className="text-[12px] text-slate-500 mt-3">Forecast at month-end: <span className={cx('num', proj > lim ? 'text-rose-300' : 'text-slate-300')}>{eur0(proj)}</span></p>
                {edit === c ? (
                  <form className="flex gap-2 mt-4" onSubmit={e => { e.preventDefault(); save(c); }}>
                    <input autoFocus inputMode="decimal" value={val} onChange={e => setVal(e.target.value)} className={inputCls + ' h-9 text-sm num'} aria-label={`New limit for ${c}`} />
                    <Button size="sm" variant="primary" type="submit" aria-label="Save"><LuCheck className="size-4" /></Button>
                    <Button size="sm" type="button" onClick={() => setEdit(null)}>Cancel</Button>
                  </form>
                ) : (
                  <div className="flex gap-2 mt-4">
                    <Button size="sm" onClick={() => { setEdit(c); setVal(String(lim / 100)); }}><LuPencil className="size-3.5" />Edit limit</Button>
                    <Button size="sm" variant="subtle" onClick={() => { setBudget(c, 0); api.notify(`${c} budget removed`); }}>Remove</Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </> : <Card><Empty icon={LuWallet} title="No budgets yet" text="Set a monthly limit for a category and NEXORA will warn you before you overspend." action={<Button variant="primary" size="sm" onClick={() => setAdding(true)}><LuPlus className="size-4" />Create your first budget</Button>} /></Card>}

      <NewBudget open={adding} onClose={() => setAdding(false)} cats={free} avg={c => { let s = 0; for (const t of tx) if (t.category === c && t.amount < 0) s -= t.amount; return s / 6; }} onSave={(c, v) => { setBudget(c, v); setAdding(false); api.notify(`${c} budget created`); }} />
    </div>
  );
}

function NewBudget({ open, onClose, cats, onSave, avg }) {
  const [c, setC] = useState(''); const [v, setV] = useState(''); const [err, setErr] = useState('');
  const cat = c || cats[0];
  return (
    <Modal open={open} onClose={onClose} title="New budget">
      <form className="grid gap-4" noValidate onSubmit={e => { e.preventDefault(); const n = Math.round(parseFloat(String(v).replace(',', '.')) * 100); if (!(n > 0)) return setErr('Enter a monthly limit greater than zero.'); onSave(cat, n); setV(''); setC(''); setErr(''); }}>
        <Field label="Category"><select className={inputCls} value={cat} onChange={e => setC(e.target.value)}>{cats.map(x => <option key={x}>{x}</option>)}</select></Field>
        <Field label="Monthly limit (€)" hint={cat ? `You usually spend about ${eur0(avg(cat))} a month on ${cat}.` : ''}><input autoFocus inputMode="decimal" className={inputCls + ' num'} value={v} onChange={e => setV(e.target.value)} placeholder="0" /></Field>
        {err && <p className="text-[13px] text-rose-300" role="alert">{err}</p>}
        <div className="flex justify-end gap-3"><Button type="button" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit">Create budget</Button></div>
      </form>
    </Modal>
  );
}
