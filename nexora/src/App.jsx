import { useCallback, useEffect, useMemo, useState } from 'react';
import { LuLayoutDashboard, LuArrowLeftRight, LuChartPie, LuWallet, LuTarget, LuSparkles, LuSettings, LuSearch, LuBell, LuPlus, LuMenu, LuX, LuTriangleAlert, LuCircleCheck } from 'react-icons/lu';
import { makeTransactions, DEFAULT_BUDGETS, DEFAULT_GOALS, USER, TODAY_ISO, CUR_MONTH, monthStats, EXPENSE_CATS, eur } from './data.js';
import { Button, Modal, Field, inputCls, cx, Tabs } from './ui.jsx';
import Overview from './pages/Overview.jsx';
import Transactions from './pages/Transactions.jsx';
import Analytics from './pages/Analytics.jsx';
import Budgets from './pages/Budgets.jsx';
import Goals from './pages/Goals.jsx';
import Assistant from './pages/Assistant.jsx';
import Settings from './pages/Settings.jsx';

export const NAV = [
  ['overview', 'Overview', LuLayoutDashboard, Overview],
  ['transactions', 'Transactions', LuArrowLeftRight, Transactions],
  ['analytics', 'Analytics', LuChartPie, Analytics],
  ['budgets', 'Budgets', LuWallet, Budgets],
  ['goals', 'Financial Goals', LuTarget, Goals],
  ['assistant', 'AI Assistant', LuSparkles, Assistant],
  ['settings', 'Settings', LuSettings, Settings],
];
const KEY = 'nexora-demo-v1';
const fresh = () => ({ tx: makeTransactions(), budgets: { ...DEFAULT_BUDGETS }, goals: DEFAULT_GOALS.map(g => ({ ...g })), settings: { name: USER.name, email: USER.email, weekly: true, alerts: true, insights: true, round: false, compact: false } });
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && Array.isArray(s.tx)) return { ...fresh(), ...s }; } catch (e) { } return fresh(); }

const pageFromHash = () => { const h = location.hash.slice(1); return NAV.some(n => n[0] === h) ? h : 'overview'; };

export default function App() {
  const [state, setState] = useState(load);
  const [page, setPage] = useState(pageFromHash);
  const [drawer, setDrawer] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [bell, setBell] = useState(false);
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState(null);

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { } }, [state]);
  useEffect(() => { const f = () => setPage(pageFromHash()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3500); return () => clearTimeout(t); }, [toast]);

  const go = useCallback(p => { location.hash = p; setPage(p); setDrawer(false); window.scrollTo({ top: 0 }); }, []);
  const api = useMemo(() => ({
    ...state, go, setQuery, query,
    openAdd: () => setAddOpen(true),
    notify: (msg, undo) => setToast({ msg, undo }),
    addTx: t => setState(s => ({ ...s, tx: [{ ...t, id: 'u' + Date.now() }, ...s.tx].sort((a, b) => b.date.localeCompare(a.date)) })),
    deleteTx: id => { let removed; setState(s => { removed = s.tx.find(t => t.id === id); return { ...s, tx: s.tx.filter(t => t.id !== id) }; }); setToast({ msg: 'Transaction deleted', undo: () => removed && setState(s => ({ ...s, tx: [...s.tx, removed].sort((a, b) => b.date.localeCompare(a.date)) })) }); },
    setBudget: (cat, cents) => setState(s => { const b = { ...s.budgets }; if (cents > 0) b[cat] = cents; else delete b[cat]; return { ...s, budgets: b }; }),
    addGoal: g => setState(s => ({ ...s, goals: [...s.goals, { ...g, id: 'g' + Date.now() }] })),
    fundGoal: (id, c) => setState(s => ({ ...s, goals: s.goals.map(g => g.id === id ? { ...g, saved: Math.max(0, g.saved + c) } : g) })),
    deleteGoal: id => setState(s => ({ ...s, goals: s.goals.filter(g => g.id !== id) })),
    setSettings: p => setState(s => ({ ...s, settings: { ...s.settings, ...p } })),
    reset: () => { setState(fresh()); setToast({ msg: 'Demo data restored' }); },
    clearAll: () => setState(s => ({ ...s, tx: [], goals: [], budgets: {} })),
  }), [state, go, query]);

  const alerts = useMemo(() => {
    const st = monthStats(state.tx, CUR_MONTH), out = [];
    for (const [c, lim] of Object.entries(state.budgets)) { const u = st.byCat[c] || 0; if (u > lim) out.push(['neg', `${c} is over budget by ${eur(u - lim)}`]); else if (u > lim * .85) out.push(['warn', `${c} has used ${Math.round(u / lim * 100)}% of its budget`]); }
    if (!out.length) out.push(['pos', 'All budgets are on track this month']);
    return out;
  }, [state]);

  const Page = NAV.find(n => n[0] === page)[3];
  const name = state.settings.name || USER.name;
  const initials = name.split(/\s+/).map(s => s[0]).slice(0, 2).join('').toUpperCase();

  const sidebar = (
    <nav className="flex flex-col h-full" aria-label="Main">
      <div className="flex items-center gap-2.5 px-3 h-16">
        <span className="size-8 rounded-[10px] grid place-items-center bg-gradient-to-br from-brand-500 to-indigo-600 shadow-[0_6px_20px_-6px_#7c3aed]"><svg viewBox="0 0 32 32" className="size-5"><path d="M10 22V10l12 12V10" stroke="white" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg></span>
        <span className="font-semibold tracking-[0.14em] text-white text-[15px]">NEXORA</span>
      </div>
      <div className="px-3 pt-2 pb-2 text-[11px] font-medium uppercase tracking-wider text-slate-500">Menu</div>
      <ul className="px-2 grid gap-0.5">
        {NAV.map(([k, label, I]) => (
          <li key={k}><a href={'#' + k} onClick={e => { e.preventDefault(); go(k); }} aria-current={page === k ? 'page' : undefined}
            className={cx('group flex items-center gap-3 h-10 px-3 rounded-xl text-sm transition-colors', page === k ? 'bg-white/[0.07] text-white' : 'text-slate-400 hover:text-white hover:bg-white/[0.04]')}>
            <I className={cx('size-[18px]', page === k ? 'text-brand-400' : 'text-slate-500 group-hover:text-slate-300')} />{label}
            {k === 'assistant' && <span className="ml-auto text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-brand-500/20 text-brand-300">AI</span>}
          </a></li>
        ))}
      </ul>
      <div className="mt-auto p-3">
        <div className="glow p-4">
          <div className="flex items-center gap-2 text-white text-sm font-medium"><LuSparkles className="size-4 text-brand-400" />Ask NEXORA</div>
          <p className="text-[12px] text-slate-400 mt-1 mb-3">Check if a purchase fits your budget before you buy.</p>
          <Button variant="primary" size="sm" className="w-full" onClick={() => go('assistant')}>Open assistant</Button>
        </div>
        <div className="flex items-center gap-3 px-1 pt-4">
          <span className="size-9 rounded-full grid place-items-center bg-gradient-to-br from-fuchsia-500/80 to-brand-600 text-white text-[13px] font-semibold">{initials}</span>
          <div className="min-w-0"><div className="text-sm text-white truncate">{name}</div><div className="text-[12px] text-slate-500">{USER.plan} plan · demo</div></div>
        </div>
      </div>
    </nav>
  );

  return (
    <div className="min-h-screen bg-ink-950 bg-[radial-gradient(1200px_600px_at_80%_-10%,#7c3aed1c,transparent_60%),radial-gradient(900px_500px_at_-10%_110%,#4f46e512,transparent_60%)]">
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-[248px] border-r border-line bg-ink-900/70 backdrop-blur-xl z-30">{sidebar}</aside>
      {drawer && <div className="lg:hidden fixed inset-0 z-40"><div className="absolute inset-0 bg-black/60 animate-fade" onClick={() => setDrawer(false)} /><aside className="absolute inset-y-0 left-0 w-[272px] bg-ink-900 border-r border-line animate-fade">{sidebar}<Button variant="subtle" size="icon" className="absolute top-3 right-3" onClick={() => setDrawer(false)} aria-label="Close menu"><LuX className="size-5" /></Button></aside></div>}

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-20 border-b border-line bg-ink-950/75 backdrop-blur-xl">
          <div className="flex items-center gap-3 h-16 px-4 sm:px-6 lg:px-8 max-w-[1400px] mx-auto">
            <Button variant="subtle" size="icon" className="lg:hidden -ml-2" onClick={() => setDrawer(true)} aria-label="Open menu"><LuMenu className="size-5" /></Button>
            <form className="relative flex-1 max-w-md" onSubmit={e => { e.preventDefault(); go('transactions'); }}>
              <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-slate-500" />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search transactions, merchants…" aria-label="Search transactions"
                className="h-10 w-full rounded-xl bg-white/[0.04] border border-line pl-10 pr-3 text-sm text-white placeholder:text-slate-500 outline-none focus:border-brand-400/50 focus:bg-white/[0.06] transition" />
            </form>
            <span className="hidden md:inline-flex ml-auto text-[12px] text-slate-500 border border-line rounded-lg px-2 py-1 whitespace-nowrap">Demo data</span>
            <div className="relative max-md:ml-auto">
              <Button variant="ghost" size="icon" aria-label="Notifications" aria-expanded={bell} onClick={() => setBell(b => !b)}>
                <LuBell className="size-[18px]" />{alerts[0][0] !== 'pos' && <span className="absolute top-2 right-2.5 size-2 rounded-full bg-rose-400 ring-2 ring-ink-950" />}
              </Button>
              {bell && <><div className="fixed inset-0 z-10" onClick={() => setBell(false)} /><div className="absolute right-0 mt-2 w-80 max-w-[85vw] z-20 rounded-2xl border border-line bg-ink-800 shadow-2xl p-2 animate-fade">
                <div className="px-3 py-2 text-[13px] font-medium text-white">Notifications</div>
                {alerts.map(([t, m], i) => <button key={i} onClick={() => { setBell(false); go('budgets'); }} className="w-full text-left flex gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.05] cursor-pointer">
                  {t === 'pos' ? <LuCircleCheck className="size-4 mt-0.5 text-emerald-400 shrink-0" /> : <LuTriangleAlert className={cx('size-4 mt-0.5 shrink-0', t === 'neg' ? 'text-rose-400' : 'text-amber-400')} />}<span className="text-[13px] text-slate-300">{m}</span></button>)}
              </div></>}
            </div>
            <Button variant="primary" onClick={() => setAddOpen(true)} className="max-sm:size-10 max-sm:px-0"><LuPlus className="size-4" /><span className="max-sm:hidden">Add transaction</span></Button>
          </div>
        </header>
        <main className="px-4 sm:px-6 lg:px-8 py-6 lg:py-8 max-w-[1400px] mx-auto" key={page}>
          <div className="animate-fade"><Page api={api} /></div>
        </main>
      </div>

      <AddTx open={addOpen} onClose={() => setAddOpen(false)} onSave={t => { api.addTx(t); setAddOpen(false); setToast({ msg: `${t.amount > 0 ? 'Income' : 'Expense'} of ${eur(Math.abs(t.amount))} added` }); }} />
      {toast && <div role="status" className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 rounded-xl border border-line bg-ink-700/95 backdrop-blur px-4 py-2.5 text-sm text-white shadow-2xl animate-fade">
        <LuCircleCheck className="size-4 text-emerald-400" />{toast.msg}
        {toast.undo && <button className="ml-2 text-brand-300 hover:text-brand-200 font-medium cursor-pointer" onClick={() => { toast.undo(); setToast(null); }}>Undo</button>}
      </div>}
    </div>
  );
}

function AddTx({ open, onClose, onSave }) {
  const [type, setType] = useState('expense');
  const [amount, setAmount] = useState('');
  const [merchant, setMerchant] = useState('');
  const [cat, setCat] = useState('Groceries');
  const [date, setDate] = useState(TODAY_ISO);
  const [err, setErr] = useState('');
  useEffect(() => { if (open) { setAmount(''); setMerchant(''); setErr(''); setDate(TODAY_ISO); } }, [open]);
  const submit = e => {
    e.preventDefault();
    const v = Math.round(parseFloat(String(amount).replace(',', '.')) * 100);
    if (!(v > 0)) return setErr('Enter an amount greater than zero.');
    if (!merchant.trim()) return setErr('Add a merchant or description.');
    onSave({ date, merchant: merchant.trim().slice(0, 60), category: type === 'income' ? 'Income' : cat, amount: type === 'income' ? v : -v, account: 'Main account' });
  };
  return (
    <Modal open={open} onClose={onClose} title="Add transaction">
      <form onSubmit={submit} className="grid gap-4" noValidate>
        <Tabs value={type} onChange={setType} items={[['expense', 'Expense'], ['income', 'Income']]} className="w-full [&>button]:flex-1" />
        <div className="grid grid-cols-2 gap-3">
          <Field label="Amount (€)"><input autoFocus inputMode="decimal" className={inputCls + ' num'} placeholder="0.00" value={amount} onChange={e => setAmount(e.target.value)} /></Field>
          <Field label="Date"><input type="date" className={inputCls} value={date} max={TODAY_ISO} onChange={e => setDate(e.target.value)} /></Field>
        </div>
        <Field label={type === 'income' ? 'Source' : 'Merchant'}><input className={inputCls} placeholder={type === 'income' ? 'e.g. Freelance project' : 'e.g. Albert Heijn'} value={merchant} onChange={e => setMerchant(e.target.value)} /></Field>
        {type === 'expense' && <Field label="Category"><select className={inputCls} value={cat} onChange={e => setCat(e.target.value)}>{EXPENSE_CATS.map(c => <option key={c}>{c}</option>)}</select></Field>}
        {err && <p className="text-[13px] text-rose-300" role="alert">{err}</p>}
        <div className="flex gap-3 justify-end pt-1"><Button type="button" onClick={onClose}>Cancel</Button><Button variant="primary" type="submit">Save transaction</Button></div>
      </form>
    </Modal>
  );
}
