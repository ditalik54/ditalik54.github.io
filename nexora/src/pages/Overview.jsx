import { useMemo, useState } from 'react';
import { LuArrowUpRight, LuArrowDownRight, LuPlus, LuSparkles, LuTarget, LuWallet, LuChevronRight, LuTriangleAlert, LuCircleCheck, LuLightbulb, LuDownload, LuPiggyBank } from 'react-icons/lu';
import { CUR_MONTH, TODAY, monthStats, shiftMonth, balanceOf, balanceSeries, dailySpend, lastMonths, monthLabel, eur, eur0, signed, fmtDate, CATEGORIES, MONTHS, parseISO } from '../data.js';
import { Card, CardHead, Button, Badge, Progress, Tabs, CatIcon, GOAL_ICONS, Empty, cx } from '../ui.jsx';
import { BarsChart, Donut, Sparkline, Ring } from '../charts.jsx';
import { insights } from '../ai.js';
import { exportCSV } from './Transactions.jsx';

const delta = (a, b) => b ? Math.round((a - b) / b * 100) : 0;

export default function Overview({ api }) {
  const { tx, budgets, goals, go, settings } = api;
  const cur = monthStats(tx, CUR_MONTH), prev = monthStats(tx, shiftMonth(CUR_MONTH, -1));
  const bal = balanceOf(tx), series = balanceSeries(tx, 30), b30 = series[0].value;
  const [range, setRange] = useState('30d');
  const [hiCat, setHiCat] = useState(null);

  const chart = useMemo(() => {
    if (range === '6m') return lastMonths(6).map(k => ({ label: monthLabel(k), value: monthStats(tx, k).expenses, tip: `${monthLabel(k)} ${k.slice(0, 4)}${k === CUR_MONTH ? ' (to date)' : ''}` }));
    const d = dailySpend(tx, range === '7d' ? 7 : 30);
    return d.map(x => ({ ...x, label: range === '7d' ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][parseISO(x.date).getDay()] : fmtDate(x.date), tip: fmtDate(x.date) }));
  }, [tx, range]);
  const chartTotal = chart.reduce((s, d) => s + d.value, 0);

  const cats = Object.entries(cur.byCat).sort((a, b) => b[1] - a[1]);
  const parts = cats.map(([c, v]) => ({ label: c, value: v, color: CATEGORIES[c]?.color || '#94a3b8' }));
  const ins = settings.insights ? insights(api) : [];
  const h = new Date().getHours();
  const greet = h < 5 ? 'Good evening' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  const first = (settings.name || 'there').split(' ')[0];
  const saveRate = cur.income ? Math.round((cur.income - cur.expenses) / cur.income * 100) : 0;
  const prevRate = prev.income ? Math.round((prev.income - prev.expenses) / prev.income * 100) : 0;

  const quick = [
    [LuPlus, 'Add transaction', api.openAdd],
    [LuPiggyBank, 'Fund a goal', () => go('goals')],
    [LuWallet, 'Set budgets', () => go('budgets')],
    [LuDownload, 'Export CSV', () => { exportCSV(tx); api.notify('CSV exported'); }],
  ];

  return (
    <div className="grid gap-5 lg:gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[13px] text-slate-400">{TODAY.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight text-white mt-1">{greet}, {first}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {quick.map(([I, l, f]) => <Button key={l} onClick={f} size="sm"><I className="size-4 text-brand-300" />{l}</Button>)}
          <Button variant="primary" size="sm" onClick={() => go('assistant')}><LuSparkles className="size-4" />Ask AI</Button>
        </div>
      </div>

      {/* KPI row */}
      <div className="grid gap-4 lg:gap-5 grid-cols-2 xl:grid-cols-12">
        <section className="glow p-6 col-span-2 xl:col-span-5 relative overflow-hidden">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[13px] text-slate-400">Total balance</p>
              <p className="mt-2 text-[34px] sm:text-[40px] leading-none font-semibold tracking-tight text-white num">{eur(bal)}</p>
              <div className="mt-3 flex items-center gap-2 text-[13px]">
                <Badge tone={bal >= b30 ? 'pos' : 'neg'}>{bal >= b30 ? <LuArrowUpRight className="size-3.5" /> : <LuArrowDownRight className="size-3.5" />}{Math.abs(delta(bal, b30))}%</Badge>
                <span className="text-slate-400">{signed(bal - b30)} in the last 30 days</span>
              </div>
            </div>
            <div className="hidden sm:block opacity-90"><Sparkline data={series.map(s => s.value)} width={140} height={56} /></div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3">
            {[['Main account', bal - 41280, '•• 0192'], ['Savings vault', 41280, '2.4% AER']].map(([n, v, s]) => (
              <div key={n} className="rounded-xl bg-white/[0.04] border border-white/[0.06] px-4 py-3"><p className="text-[12px] text-slate-400">{n} <span className="text-slate-500">{s}</span></p><p className="text-white font-medium num mt-0.5">{eur(v)}</p></div>
            ))}
          </div>
        </section>
        {[
          ['Income', cur.income, prev.income, 'pos', `vs ${eur0(prev.income)} last month`],
          ['Expenses', cur.expenses, prev.expenses, 'neg', `vs ${eur0(prev.expenses)} last month`],
        ].map(([l, v, p, tone, sub]) => {
          const d = delta(v, p), good = tone === 'pos' ? d >= 0 : d <= 0;
          return (
            <Card key={l} className="xl:col-span-2 flex flex-col">
              <div className="flex items-center justify-between"><p className="text-[13px] text-slate-400">{l}</p><span className={cx('size-8 rounded-lg grid place-items-center', tone === 'pos' ? 'bg-emerald-400/10 text-emerald-300' : 'bg-rose-400/10 text-rose-300')}>{tone === 'pos' ? <LuArrowDownRight className="size-4" /> : <LuArrowUpRight className="size-4" />}</span></div>
              <p className="mt-auto pt-6 text-2xl font-semibold text-white num">{eur0(v)}</p>
              <p className="text-[12px] mt-1 flex flex-wrap gap-x-1.5"><span className={good ? 'text-emerald-300' : 'text-rose-300'}>{d > 0 ? '+' : ''}{d}%</span><span className="text-slate-500">{sub}</span></p>
            </Card>
          );
        })}
        <Card className="col-span-2 xl:col-span-3 flex items-center gap-5">
          <Ring value={Math.max(0, saveRate) / 100} size={84} stroke={8} color="#a78bfa"><span className="text-lg font-semibold text-white num">{saveRate}%</span></Ring>
          <div>
            <p className="text-[13px] text-slate-400">Savings rate</p>
            <p className="text-white font-medium mt-1">{eur0(Math.max(0, cur.income - cur.expenses))} kept this month</p>
            <p className="text-[12px] mt-1"><span className={saveRate >= prevRate ? 'text-emerald-300' : 'text-rose-300'}>{saveRate >= prevRate ? '▲' : '▼'} {Math.abs(saveRate - prevRate)} pts</span> <span className="text-slate-500">vs last month</span></p>
          </div>
        </Card>
      </div>

      {/* Analytics row */}
      <div className="grid gap-4 lg:gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardHead title="Spending analytics" sub={<><span className="text-white font-medium num">{eur0(chartTotal)}</span> {range === '6m' ? 'spent in the last 6 months' : `day-to-day spending in the last ${range === '7d' ? 7 : 30} days (excl. rent)`}</>}
            right={<Tabs value={range} onChange={setRange} items={[['7d', '7D'], ['30d', '30D'], ['6m', '6M']]} />} />
          <BarsChart data={chart.map(d => ({ ...d, key: d.date || d.label }))} height={300} series={[['value', 'Spent', '#8b5cf6']]} every={range === '30d' ? 5 : 1} />
        </Card>
        <Card className="xl:col-span-4">
          <CardHead title="Where it went" sub={`${MONTHS[TODAY.getMonth()]} by category`} right={<Button size="sm" variant="subtle" onClick={() => go('analytics')}>Details<LuChevronRight className="size-4" /></Button>} />
          {parts.length ? <div className="flex flex-col sm:flex-row xl:flex-col 2xl:flex-row items-center gap-5">
            <Donut parts={parts} size={168} active={hiCat} onActive={setHiCat} center={<><div className="text-[12px] text-slate-400">Spent</div><div className="text-lg font-semibold text-white num">{eur0(cur.expenses)}</div></>} />
            <ul className="w-full grid gap-1.5">
              {parts.slice(0, 6).map((p, i) => <li key={p.label} onPointerEnter={() => setHiCat(i)} onPointerLeave={() => setHiCat(null)} className={cx('flex items-center gap-2.5 text-[13px] rounded-lg px-2 py-1 transition-colors', hiCat === i && 'bg-white/[0.05]')}>
                <i className="size-2.5 rounded-full shrink-0" style={{ background: p.color }} /><span className="text-slate-300 truncate">{p.label}</span><span className="ml-auto text-slate-400 num">{Math.round(p.value / cur.expenses * 100)}%</span></li>)}
            </ul>
          </div> : <Empty title="No spending yet" text="Expenses you add this month will show up here." />}
        </Card>
      </div>

      {/* Transactions + insights */}
      <div className="grid gap-4 lg:gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHead title="Recent transactions" right={<Button size="sm" variant="subtle" onClick={() => go('transactions')}>View all<LuChevronRight className="size-4" /></Button>} />
          {tx.length ? <ul className="-mx-2">
            {tx.slice(0, 6).map(t => (
              <li key={t.id} className="flex items-center gap-3 px-2 py-2.5 rounded-xl hover:bg-white/[0.03] transition-colors">
                <CatIcon cat={t.category} />
                <div className="min-w-0 flex-1"><p className="text-sm text-white truncate">{t.merchant}</p><p className="text-[12px] text-slate-500">{t.category} · {fmtDate(t.date)}</p></div>
                <span className={cx('text-sm font-medium num whitespace-nowrap', t.amount > 0 ? 'text-emerald-300' : 'text-slate-200')}>{signed(t.amount)}</span>
              </li>
            ))}
          </ul> : <Empty title="No transactions yet" text="Add your first transaction to get started." action={<Button variant="primary" size="sm" onClick={api.openAdd}><LuPlus className="size-4" />Add transaction</Button>} />}
        </Card>
        <section className="glow p-5 xl:col-span-5">
          <CardHead title={<span className="flex items-center gap-2"><LuSparkles className="size-4 text-brand-400" />AI insights</span>} sub="Generated from your last 3 months" />
          {ins.length ? <div className="grid gap-3">
            {ins.map((n, i) => {
              const I = n.tone === 'pos' ? LuCircleCheck : n.tone === 'brand' ? LuLightbulb : LuTriangleAlert;
              const col = { pos: 'text-emerald-300 bg-emerald-400/10', neg: 'text-rose-300 bg-rose-400/10', warn: 'text-amber-300 bg-amber-400/10', brand: 'text-brand-300 bg-brand-500/15' }[n.tone];
              return (
                <button key={i} onClick={() => { sessionStorage.setItem('nexora-q', n.q); go('assistant'); }} className="text-left flex gap-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] p-3.5 transition-colors cursor-pointer group">
                  <span className={cx('size-8 rounded-lg grid place-items-center shrink-0', col)}><I className="size-4" /></span>
                  <span className="min-w-0"><span className="block text-sm text-white font-medium">{n.title}</span><span className="block text-[12.5px] text-slate-400 mt-0.5">{n.text}</span><span className="inline-flex items-center gap-1 text-[12px] text-brand-300 mt-1.5 group-hover:gap-1.5 transition-all">Ask about this<LuChevronRight className="size-3.5" /></span></span>
                </button>
              );
            })}
          </div> : <Empty icon={LuSparkles} title="Insights are turned off" text="Turn them back on in Settings." />}
        </section>
      </div>

      {/* Budgets + goals */}
      <div className="grid gap-4 lg:gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-7">
          <CardHead title="Budgets" sub={`${MONTHS[TODAY.getMonth()]} · ${new Date(TODAY.getFullYear(), TODAY.getMonth() + 1, 0).getDate() - TODAY.getDate()} days left`} right={<Button size="sm" variant="subtle" onClick={() => go('budgets')}>Manage<LuChevronRight className="size-4" /></Button>} />
          {Object.keys(budgets).length ? <div className="grid sm:grid-cols-2 gap-x-8 gap-y-5">
            {Object.entries(budgets).map(([c, lim]) => ({ c, lim, used: cur.byCat[c] || 0 })).sort((a, b) => b.used / b.lim - a.used / a.lim).slice(0, 6).map(({ c, lim, used }) => {
              const p = used / lim * 100, tone = p > 100 ? 'neg' : p > 85 ? 'warn' : null;
              return (
                <div key={c}>
                  <div className="flex items-center justify-between gap-2 mb-2"><span className="flex items-center gap-2 text-sm text-slate-200"><i className="size-2 rounded-full" style={{ background: CATEGORIES[c]?.color }} />{c}</span><span className="text-[12px] text-slate-400 num"><span className={cx(tone === 'neg' ? 'text-rose-300' : 'text-white')}>{eur0(used)}</span> / {eur0(lim)}</span></div>
                  <Progress value={p} color={CATEGORIES[c]?.color} tone={tone} />
                </div>
              );
            })}
          </div> : <Empty icon={LuWallet} title="No budgets yet" action={<Button size="sm" onClick={() => go('budgets')}>Create a budget</Button>} />}
        </Card>
        <Card className="xl:col-span-5">
          <CardHead title="Financial goals" right={<Button size="sm" variant="subtle" onClick={() => go('goals')}>All goals<LuChevronRight className="size-4" /></Button>} />
          {goals.length ? <div className="grid gap-3">
            {goals.slice(0, 3).map(g => { const I = GOAL_ICONS[g.icon] || LuTarget, p = g.saved / g.target; return (
              <div key={g.id} className="flex items-center gap-4 rounded-xl bg-white/[0.03] border border-white/[0.05] p-3">
                <Ring value={p} size={48} stroke={5} color={g.color}><I className="size-4" style={{ color: g.color }} /></Ring>
                <div className="min-w-0 flex-1"><p className="text-sm text-white truncate">{g.name}</p><p className="text-[12px] text-slate-500 num">{eur0(g.saved)} of {eur0(g.target)}</p></div>
                <span className="text-sm font-medium text-white num">{Math.round(p * 100)}%</span>
              </div>); })}
          </div> : <Empty icon={LuTarget} title="No goals yet" action={<Button size="sm" onClick={() => go('goals')}>Create a goal</Button>} />}
        </Card>
      </div>
      <p className="text-center text-[12px] text-slate-600 pb-2">NEXORA is a portfolio demo. All names, accounts and amounts are sample data.</p>
    </div>
  );
}
