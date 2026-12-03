import { useState } from 'react';
import { LuPlus, LuTarget, LuTrash2, LuCalendar } from 'react-icons/lu';
import { TODAY, TODAY_ISO, parseISO, eur0, eur } from '../data.js';
import { Card, Button, Badge, Progress, GOAL_ICONS, Empty, Modal, Field, inputCls, cx } from '../ui.jsx';
import { Ring } from '../charts.jsx';

const COLORS = ['#a78bfa', '#34d399', '#60a5fa', '#f472b6', '#fbbf24', '#22d3ee'];
const monthsTo = d => { const e = parseISO(d); return Math.max(1, (e.getFullYear() - TODAY.getFullYear()) * 12 + e.getMonth() - TODAY.getMonth()); };

export default function Goals({ api }) {
  const { goals, fundGoal, deleteGoal } = api;
  const [fund, setFund] = useState(null);
  const [creating, setCreating] = useState(false);
  const totT = goals.reduce((s, g) => s + g.target, 0), totS = goals.reduce((s, g) => s + g.saved, 0);

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-2xl font-semibold tracking-tight text-white">Financial goals</h1><p className="text-sm text-slate-400 mt-1">Save toward what matters, with a clear monthly plan for each goal.</p></div>
        <Button variant="primary" size="sm" onClick={() => setCreating(true)}><LuPlus className="size-4" />New goal</Button>
      </div>
      {goals.length ? <>
        <section className="glow p-6 flex flex-wrap items-center gap-6">
          <div className="flex-1 min-w-[220px]"><p className="text-[13px] text-slate-400">Saved across {goals.length} goal{goals.length > 1 ? 's' : ''}</p><p className="text-3xl font-semibold text-white mt-1 num">{eur0(totS)} <span className="text-base text-slate-400 font-normal">of {eur0(totT)}</span></p><div className="mt-4"><Progress value={totS / totT * 100} /></div></div>
          <div className="text-[13px] text-slate-400 max-w-xs">Putting aside <span className="text-white font-medium num">{eur0(goals.reduce((s, g) => s + Math.max(0, g.target - g.saved) / monthsTo(g.deadline), 0))}</span> a month keeps all of your goals on schedule.</div>
        </section>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {goals.map(g => {
            const I = GOAL_ICONS[g.icon] || LuTarget, p = g.saved / g.target, left = Math.max(0, g.target - g.saved), n = monthsTo(g.deadline), done = p >= 1;
            return (
              <Card key={g.id} className="flex flex-col">
                <div className="flex items-start gap-4">
                  <Ring value={p} size={72} stroke={7} color={g.color}><I className="size-5" style={{ color: g.color }} /></Ring>
                  <div className="flex-1 min-w-0"><p className="text-white font-medium truncate">{g.name}</p><p className="text-2xl font-semibold text-white num mt-1">{Math.round(p * 100)}%</p><p className="text-[12px] text-slate-500 num">{eur0(g.saved)} of {eur0(g.target)}</p></div>
                  {done ? <Badge tone="pos">Reached</Badge> : <Badge tone="brand">{n} mo left</Badge>}
                </div>
                <div className="mt-5 grid grid-cols-2 gap-3 text-[13px]">
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.05] p-3"><p className="text-slate-500">Monthly needed</p><p className="text-white font-medium num mt-0.5">{done ? '—' : eur0(left / n)}</p></div>
                  <div className="rounded-xl bg-white/[0.03] border border-white/[0.05] p-3"><p className="text-slate-500 flex items-center gap-1"><LuCalendar className="size-3.5" />Target date</p><p className="text-white font-medium mt-0.5">{parseISO(g.deadline).toLocaleDateString('en-GB', { month: 'short', year: 'numeric' })}</p></div>
                </div>
                <div className="flex gap-2 mt-auto pt-5">
                  <Button size="sm" variant="primary" className="flex-1" onClick={() => setFund(g)} disabled={done}><LuPlus className="size-4" />Add funds</Button>
                  <Button size="sm" variant="subtle" aria-label={`Delete ${g.name}`} onClick={() => { deleteGoal(g.id); api.notify(`Goal “${g.name}” deleted`); }}><LuTrash2 className="size-4" /></Button>
                </div>
              </Card>
            );
          })}
        </div>
      </> : <Card><Empty icon={LuTarget} title="No goals yet" text="Create a goal and NEXORA will work out how much to save each month." action={<Button variant="primary" size="sm" onClick={() => setCreating(true)}><LuPlus className="size-4" />Create a goal</Button>} /></Card>}

      <FundGoal goal={fund} onClose={() => setFund(null)} onSave={(g, c) => { fundGoal(g.id, c); setFund(null); api.notify(`${eur(c)} added to ${g.name}`); }} />
      <NewGoal open={creating} onClose={() => setCreating(false)} onSave={g => { api.addGoal(g); setCreating(false); api.notify(`Goal “${g.name}” created`); }} />
    </div>
  );
}

function FundGoal({ goal, onClose, onSave }) {
  const [v, setV] = useState(''); const [err, setErr] = useState('');
  if (!goal) return null;
  const left = goal.target - goal.saved;
  return (
    <Modal open onClose={onClose} title={`Add funds to ${goal.name}`}>
      <form className="grid gap-4" noValidate onSubmit={e => { e.preventDefault(); const n = Math.round(parseFloat(String(v).replace(',', '.')) * 100); if (!(n > 0)) return setErr('Enter an amount greater than zero.'); onSave(goal, Math.min(n, left)); setV(''); setErr(''); }}>
        <div className="flex gap-2 flex-wrap">{[50, 100, 250].map(x => <Button key={x} type="button" size="sm" onClick={() => setV(String(x))}>€{x}</Button>)}<Button type="button" size="sm" onClick={() => setV((left / 100).toFixed(2))}>Remaining {eur0(left)}</Button></div>
        <Field label="Amount (€)"><input autoFocus inputMode="decimal" className={inputCls + ' num'} value={v} onChange={e => setV(e.target.value)} placeholder="0.00" /></Field>
        {err && <p className="text-[13px] text-rose-300" role="alert">{err}</p>}
        <div className="flex justify-end gap-3"><Button type="button" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit">Add funds</Button></div>
      </form>
    </Modal>
  );
}

function NewGoal({ open, onClose, onSave }) {
  const nextYear = `${TODAY.getFullYear() + 1}-${TODAY_ISO.slice(5)}`;
  const [f, setF] = useState({ name: '', target: '', saved: '', deadline: nextYear, color: COLORS[0], icon: 'target' });
  const [err, setErr] = useState('');
  const set = p => setF(s => ({ ...s, ...p }));
  return (
    <Modal open={open} onClose={onClose} title="New goal">
      <form className="grid gap-4" noValidate onSubmit={e => {
        e.preventDefault();
        const t = Math.round(parseFloat(f.target.replace(',', '.')) * 100), s = Math.round(parseFloat((f.saved || '0').replace(',', '.')) * 100);
        if (!f.name.trim()) return setErr('Give your goal a name.');
        if (!(t > 0)) return setErr('Enter a target amount greater than zero.');
        if (f.deadline <= TODAY_ISO) return setErr('Pick a target date in the future.');
        onSave({ name: f.name.trim().slice(0, 40), target: t, saved: Math.max(0, Math.min(s || 0, t)), deadline: f.deadline, color: f.color, icon: f.icon });
        setF({ name: '', target: '', saved: '', deadline: nextYear, color: COLORS[0], icon: 'target' }); setErr('');
      }}>
        <Field label="Goal name"><input autoFocus className={inputCls} value={f.name} onChange={e => set({ name: e.target.value })} placeholder="e.g. New car" /></Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Target (€)"><input inputMode="decimal" className={inputCls + ' num'} value={f.target} onChange={e => set({ target: e.target.value })} placeholder="5000" /></Field>
          <Field label="Already saved (€)"><input inputMode="decimal" className={inputCls + ' num'} value={f.saved} onChange={e => set({ saved: e.target.value })} placeholder="0" /></Field>
        </div>
        <Field label="Target date"><input type="date" className={inputCls} value={f.deadline} min={TODAY_ISO} onChange={e => set({ deadline: e.target.value })} /></Field>
        <div className="grid gap-1.5 text-[13px] text-slate-400"><span>Icon and colour</span>
          <div className="flex flex-wrap gap-2">{Object.entries(GOAL_ICONS).map(([k, I]) => <button type="button" key={k} aria-label={k} aria-pressed={f.icon === k} onClick={() => set({ icon: k })} className={cx('size-10 rounded-xl grid place-items-center border cursor-pointer transition', f.icon === k ? 'border-brand-400 bg-brand-500/15 text-white' : 'border-line text-slate-400 hover:text-white')}><I className="size-4" /></button>)}</div>
          <div className="flex flex-wrap gap-2 mt-1">{COLORS.map(c => <button type="button" key={c} aria-label={`Colour ${c}`} aria-pressed={f.color === c} onClick={() => set({ color: c })} className={cx('size-8 rounded-full cursor-pointer ring-offset-2 ring-offset-ink-850 transition', f.color === c && 'ring-2 ring-white/70')} style={{ background: c }} />)}</div>
        </div>
        {err && <p className="text-[13px] text-rose-300" role="alert">{err}</p>}
        <div className="flex justify-end gap-3"><Button type="button" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit">Create goal</Button></div>
      </form>
    </Modal>
  );
}
