import { useMemo, useState } from 'react';
import { LuArrowUpRight, LuArrowDownRight } from 'react-icons/lu';
import { CUR_MONTH, lastMonths, monthStats, monthLabel, balanceSeries, eur0, fmtDate, CATEGORIES, EXPENSE_CATS, monthKey, shiftMonth } from '../data.js';
import { Card, CardHead, Tabs, CatIcon, Badge, Empty, cx } from '../ui.jsx';
import { BarsChart, AreaChart, Donut } from '../charts.jsx';

export default function Analytics({ api }) {
  const { tx } = api;
  const [tab, setTab] = useState('flow');
  const months = lastMonths(6);
  const stats = useMemo(() => months.map(k => ({ k, ...monthStats(tx, k) })), [tx]);
  const full = stats.slice(0, 5);
  const avgIn = full.reduce((s, m) => s + m.income, 0) / 5, avgOut = full.reduce((s, m) => s + m.expenses, 0) / 5;
  const tot6 = {}; for (const m of stats) for (const [c, v] of Object.entries(m.byCat)) tot6[c] = (tot6[c] || 0) + v;
  const topCat = Object.entries(tot6).sort((a, b) => b[1] - a[1])[0];
  const [sel, setSel] = useState('Groceries');

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-2xl font-semibold tracking-tight text-white">Analytics</h1><p className="text-sm text-slate-400 mt-1">Six months of cash flow, categories and merchants.</p></div>
        <Tabs value={tab} onChange={setTab} items={[['flow', 'Cash flow'], ['cats', 'Categories'], ['merch', 'Merchants']]} />
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {[['Avg. monthly income', eur0(avgIn)], ['Avg. monthly spend', eur0(avgOut)], ['Avg. savings rate', Math.round((avgIn - avgOut) / avgIn * 100) + '%'], ['Biggest category', topCat ? topCat[0] : '—']].map(([l, v]) => (
          <Card key={l} className="p-4"><p className="text-[12.5px] text-slate-400">{l}</p><p className="text-xl font-semibold text-white mt-1.5 num truncate">{v}</p></Card>
        ))}
      </div>

      {tab === 'flow' && <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHead title="Income vs. expenses" sub="Last 6 months (current month to date)" right={<div className="flex gap-4 text-[12px] text-slate-400"><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-emerald-400" />Income</span><span className="flex items-center gap-1.5"><i className="size-2 rounded-full bg-brand-500" />Expenses</span></div>} />
          <BarsChart data={stats.map(m => ({ label: monthLabel(m.k), income: m.income, expenses: m.expenses, tip: `${monthLabel(m.k)} ${m.k.slice(0, 4)}` }))} />
        </Card>
        <Card className="xl:col-span-5">
          <CardHead title="Monthly net" sub="What you kept after expenses" />
          <ul className="grid gap-2.5">
            {stats.slice().reverse().map(m => { const mx = Math.max(...stats.map(s => Math.abs(s.net)), 1); return (
              <li key={m.k} className="grid grid-cols-[48px_1fr_92px] items-center gap-3 text-sm">
                <span className="text-slate-400">{monthLabel(m.k)}</span>
                <div className="h-2.5 rounded-full bg-white/[0.05] overflow-hidden"><div className="h-full rounded-full" style={{ width: Math.abs(m.net) / mx * 100 + '%', background: m.net >= 0 ? 'linear-gradient(90deg,#34d39988,#34d399)' : 'linear-gradient(90deg,#fb718588,#fb7185)' }} /></div>
                <span className={cx('text-right num font-medium', m.net >= 0 ? 'text-emerald-300' : 'text-rose-300')}>{m.net >= 0 ? '+' : '−'}{eur0(Math.abs(m.net))}</span>
              </li>); })}
          </ul>
        </Card>
        <Card className="xl:col-span-12">
          <CardHead title="Balance trend" sub="End-of-day balance, last 90 days" />
          <AreaChart data={balanceSeries(tx, 90).map(d => ({ ...d, label: fmtDate(d.date) }))} height={230} color="#a78bfa" every={15} zero={false} />
        </Card>
      </div>}

      {tab === 'cats' && <div className="grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <CardHead title="6-month split" sub="Total spending by category" />
          {Object.keys(tot6).length ? <div className="grid place-items-center py-2"><Donut size={220} thickness={22} parts={Object.entries(tot6).sort((a, b) => b[1] - a[1]).map(([c, v]) => ({ label: c, value: v, color: CATEGORIES[c].color }))} center={<><div className="text-[12px] text-slate-400">6 months</div><div className="text-xl font-semibold text-white num">{eur0(Object.values(tot6).reduce((s, v) => s + v, 0))}</div></>} /></div> : <Empty title="No spending data" />}
        </Card>
        <Card className="xl:col-span-7 p-0 overflow-hidden">
          <div className="p-5 pb-3"><CardHead title="This month vs. your average" sub="Average of the previous 5 months · click a row for its trend" /></div>
          <ul>
            {EXPENSE_CATS.map(c => { const now = stats[5].byCat[c] || 0, avg = full.reduce((s, m) => s + (m.byCat[c] || 0), 0) / 5, d = avg ? Math.round((now - avg) / avg * 100) : 0; return (
              <li key={c}><button onClick={() => setSel(c)} className={cx('w-full flex items-center gap-3 px-5 py-2.5 text-left border-t border-line hover:bg-white/[0.03] cursor-pointer transition-colors', sel === c && 'bg-white/[0.05]')}>
                <CatIcon cat={c} size="sm" /><span className="flex-1 text-sm text-white">{c}</span>
                <span className="w-24 text-right text-sm text-white num">{eur0(now)}</span>
                <span className="w-24 text-right text-[13px] text-slate-400 num hidden sm:block">{eur0(avg)}</span>
                <span className="w-16 text-right"><Badge tone={d > 10 ? 'neg' : d < -10 ? 'pos' : 'neutral'}>{d > 0 ? '+' : ''}{d}%</Badge></span>
              </button></li>); })}
          </ul>
        </Card>
        <Card className="xl:col-span-12">
          <CardHead title={`${sel} by month`} sub="Last 6 months" />
          <AreaChart data={stats.map(m => ({ label: monthLabel(m.k), value: m.byCat[sel] || 0 }))} height={200} color={CATEGORIES[sel].color} every={1} />
        </Card>
      </div>}

      {tab === 'merch' && <Merchants tx={tx} />}
    </div>
  );
}

function Merchants({ tx }) {
  const from = shiftMonth(CUR_MONTH, -2);
  const m = {}; for (const t of tx) if (t.amount < 0 && monthKey(t.date) >= from) { (m[t.merchant] ||= { v: 0, n: 0, c: t.category }); m[t.merchant].v -= t.amount; m[t.merchant].n++; }
  const rows = Object.entries(m).sort((a, b) => b[1].v - a[1].v).slice(0, 10), mx = rows[0]?.[1].v || 1;
  return (
    <Card>
      <CardHead title="Top merchants" sub="Where most of your money went in the last 3 months" />
      {rows.length ? <ul className="grid gap-3">
        {rows.map(([name, r], i) => (
          <li key={name} className="grid grid-cols-[24px_40px_1fr] sm:grid-cols-[24px_40px_200px_1fr_100px] items-center gap-3">
            <span className="text-[13px] text-slate-500 num">{i + 1}</span><CatIcon cat={r.c} />
            <div className="min-w-0"><p className="text-sm text-white truncate">{name}</p><p className="text-[12px] text-slate-500">{r.n} payment{r.n > 1 ? 's' : ''} · {r.c}</p></div>
            <div className="hidden sm:block h-2 rounded-full bg-white/[0.05] overflow-hidden"><div className="h-full rounded-full" style={{ width: r.v / mx * 100 + '%', background: CATEGORIES[r.c].color }} /></div>
            <span className="col-start-3 sm:col-start-auto text-sm font-medium text-white num sm:text-right">{eur0(r.v)}</span>
          </li>
        ))}
      </ul> : <Empty title="No merchants yet" />}
    </Card>
  );
}
