import { useMemo, useState, useEffect } from 'react';
import { LuSearch, LuDownload, LuPlus, LuTrash2, LuArrowUp, LuArrowDown, LuSearchX } from 'react-icons/lu';
import { CUR_MONTH, TODAY, iso, monthKey, signed, eur, fmtDate, CATEGORIES } from '../data.js';
import { Card, Button, Tabs, CatIcon, Empty, inputCls, fieldCls, cx } from '../ui.jsx';

export function exportCSV(tx) {
  const q = v => /[",\n]/.test(v) ? `"${String(v).replace(/"/g, '""')}"` : v;
  const rows = [['Date', 'Merchant', 'Category', 'Account', 'Amount (EUR)'], ...tx.map(t => [t.date, t.merchant, t.category, t.account, (t.amount / 100).toFixed(2)])];
  const blob = new Blob(['﻿' + rows.map(r => r.map(q).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `nexora-transactions-${iso(TODAY)}.csv`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

const PERIODS = [['month', 'This month'], ['30', 'Last 30 days'], ['90', 'Last 3 months'], ['all', 'All time']];

export default function Transactions({ api }) {
  const { tx, query, setQuery } = api;
  const [type, setType] = useState('all');
  const [cat, setCat] = useState('');
  const [period, setPeriod] = useState('90');
  const [sort, setSort] = useState(['date', -1]);
  const [limit, setLimit] = useState(25);
  useEffect(() => setLimit(25), [type, cat, period, query]);

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    const from = period === 'all' ? '' : period === 'month' ? CUR_MONTH + '-01' : (() => { const d = new Date(TODAY); d.setDate(d.getDate() - Number(period) + 1); return iso(d); })();
    const r = tx.filter(t => (type === 'all' || (type === 'in' ? t.amount > 0 : t.amount < 0)) && (!cat || t.category === cat) && t.date >= from && (!q || t.merchant.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)));
    const [k, d] = sort;
    return r.sort((a, b) => k === 'date' ? d * a.date.localeCompare(b.date) : d * (Math.abs(a.amount) - Math.abs(b.amount)));
  }, [tx, type, cat, period, query, sort]);
  const tIn = list.reduce((s, t) => s + Math.max(0, t.amount), 0), tOut = list.reduce((s, t) => s - Math.min(0, t.amount), 0);
  const sortBtn = (k, label, right) => (
    <button onClick={() => setSort(([sk, sd]) => [k, sk === k ? -sd : -1])} className={cx('inline-flex items-center gap-1 cursor-pointer hover:text-slate-200', right && 'ml-auto', sort[0] === k && 'text-slate-200')}>
      {label}{sort[0] === k && (sort[1] < 0 ? <LuArrowDown className="size-3" /> : <LuArrowUp className="size-3" />)}
    </button>
  );
  const filtered = type !== 'all' || cat || query || period !== '90';

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-2xl font-semibold tracking-tight text-white">Transactions</h1><p className="text-sm text-slate-400 mt-1">Search, filter and export everything that moved in or out.</p></div>
        <div className="flex gap-2"><Button size="sm" onClick={() => { exportCSV(list); api.notify(`${list.length} transactions exported`); }} disabled={!list.length}><LuDownload className="size-4" />Export</Button><Button size="sm" variant="primary" onClick={api.openAdd}><LuPlus className="size-4" />Add</Button></div>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[220px]">
            <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
            <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search merchant or category" aria-label="Search" className={inputCls + ' pl-10 !h-10 text-sm'} />
          </div>
          <Tabs value={type} onChange={setType} items={[['all', 'All'], ['in', 'Income'], ['out', 'Expenses']]} />
          <select value={cat} onChange={e => setCat(e.target.value)} aria-label="Category" className={fieldCls + ' !h-10 text-sm min-w-[160px] max-sm:flex-1'}>
            <option value="">All categories</option>{Object.keys(CATEGORIES).map(c => <option key={c}>{c}</option>)}
          </select>
          <select value={period} onChange={e => setPeriod(e.target.value)} aria-label="Period" className={fieldCls + ' !h-10 text-sm max-sm:flex-1'}>
            {PERIODS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
        <div className="flex flex-wrap gap-x-6 gap-y-1 mt-4 text-[13px] text-slate-400">
          <span><span className="text-white font-medium num">{list.length}</span> transactions</span>
          <span>In <span className="text-emerald-300 font-medium num">{eur(tIn)}</span></span>
          <span>Out <span className="text-white font-medium num">{eur(tOut)}</span></span>
          {filtered && <button className="text-brand-300 hover:text-brand-200 cursor-pointer ml-auto" onClick={() => { setType('all'); setCat(''); setQuery(''); setPeriod('90'); }}>Clear filters</button>}
        </div>
      </Card>

      <Card className="p-0 overflow-hidden">
        {list.length ? <>
          <div className="hidden md:flex items-center gap-4 px-5 h-11 border-b border-line text-[12px] font-medium text-slate-500 uppercase tracking-wider">
            <span className="w-10" /><span className="flex-1">Merchant</span><span className="w-36">Category</span><span className="w-36">Account</span><span className="w-24">{sortBtn('date', 'Date')}</span><span className="w-32 flex">{sortBtn('amount', 'Amount', true)}</span><span className="w-10" />
          </div>
          <ul>
            {list.slice(0, limit).map(t => (
              <li key={t.id} className="group flex items-center gap-3 md:gap-4 px-4 md:px-5 py-3 border-b border-line last:border-0 hover:bg-white/[0.025] transition-colors">
                <CatIcon cat={t.category} />
                <div className="flex-1 min-w-0"><p className="text-sm text-white truncate">{t.merchant}</p><p className="text-[12px] text-slate-500 md:hidden">{t.category} · {fmtDate(t.date)}</p></div>
                <span className="hidden md:flex w-36 items-center gap-2 text-[13px] text-slate-300"><i className="size-2 rounded-full" style={{ background: CATEGORIES[t.category]?.color }} />{t.category}</span>
                <span className="hidden md:block w-36 text-[13px] text-slate-400 truncate">{t.account}</span>
                <span className="hidden md:block w-24 text-[13px] text-slate-400 num">{fmtDate(t.date)}</span>
                <span className={cx('md:w-32 text-right text-sm font-medium num whitespace-nowrap', t.amount > 0 ? 'text-emerald-300' : 'text-slate-100')}>{signed(t.amount)}</span>
                <button onClick={() => api.deleteTx(t.id)} aria-label={`Delete ${t.merchant}`} className="size-9 grid place-items-center rounded-lg text-slate-500 hover:text-rose-300 hover:bg-rose-400/10 md:opacity-0 group-hover:opacity-100 focus:opacity-100 transition cursor-pointer"><LuTrash2 className="size-4" /></button>
              </li>
            ))}
          </ul>
          {list.length > limit && <div className="p-4 text-center border-t border-line"><Button size="sm" onClick={() => setLimit(l => l + 25)}>Show {Math.min(25, list.length - limit)} more</Button></div>}
        </> : <Empty icon={LuSearchX} title="No transactions match" text={tx.length ? 'Try a different search term, category or period.' : 'You have no transactions yet.'} action={tx.length ? <Button size="sm" onClick={() => { setType('all'); setCat(''); setQuery(''); setPeriod('all'); }}>Clear filters</Button> : <Button size="sm" variant="primary" onClick={api.openAdd}>Add transaction</Button>} />}
      </Card>
    </div>
  );
}
