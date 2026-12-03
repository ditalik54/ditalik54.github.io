// Demo data for NEXORA. Deterministic (seeded) so every visitor sees the same believable story.
const pad = n => String(n).padStart(2, '0');
export const iso = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseISO = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const monthKey = s => s.slice(0, 7);

// The demo "today": the real date, or the 26th of last month early in a month so the month view has substance.
const real = new Date();
export const TODAY = real.getDate() >= 15 ? new Date(real.getFullYear(), real.getMonth(), real.getDate()) : new Date(real.getFullYear(), real.getMonth() - 1, 26);
export const TODAY_ISO = iso(TODAY);
export const CUR_MONTH = monthKey(TODAY_ISO);

export const CATEGORIES = {
  Income:        { color: '#34d399' },
  Housing:       { color: '#8b5cf6' },
  Groceries:     { color: '#22d3ee' },
  Dining:        { color: '#f472b6' },
  Transport:     { color: '#fbbf24' },
  Shopping:      { color: '#60a5fa' },
  Subscriptions: { color: '#a78bfa' },
  Utilities:     { color: '#2dd4bf' },
  Health:        { color: '#f87171' },
  Entertainment: { color: '#fb923c' },
  Travel:        { color: '#818cf8' },
};
export const EXPENSE_CATS = Object.keys(CATEGORIES).filter(c => c !== 'Income');

function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function makeTransactions() {
  const r = rng(20261203);
  const pick = a => a[Math.floor(r() * a.length)];
  const between = (a, b) => Math.round((a + r() * (b - a)) * 100);
  const out = [];
  let id = 1;
  const add = (date, merchant, category, amount, account = 'Main account') => {
    if (date > TODAY) return;
    out.push({ id: String(id++), date: iso(date), merchant, category, amount, account });
  };
  for (let k = 5; k >= 0; k--) {
    const y = TODAY.getFullYear(), m = TODAY.getMonth() - k;
    const D = d => new Date(y, m, d);
    const days = new Date(y, m + 1, 0).getDate();
    add(D(1), 'Northwind Labs — Salary', 'Income', 385000);
    if (k % 2 === 0) add(D(15), 'Freelance — Brightside Studio', 'Income', between(420, 880));
    add(D(1), 'Rent — Keizersgracht 41', 'Housing', -115000);
    add(D(3), 'BasicFit membership', 'Health', -3900, 'Card •• 4821');
    add(D(5), 'Vodafone', 'Utilities', -3500);
    add(D(8), 'Vattenfall Energy', 'Utilities', -between(78, 112));
    add(D(10), 'Netflix', 'Subscriptions', -1399, 'Card •• 4821');
    add(D(12), 'Spotify', 'Subscriptions', -1099, 'Card •• 4821');
    add(D(14), 'iCloud+', 'Subscriptions', -299, 'Card •• 4821');
    add(D(18), 'ChatGPT Plus', 'Subscriptions', -2000, 'Card •• 4821');
    add(D(2), 'NS Transit pass', 'Transport', -4900);
    for (let d = 2; d <= days; d += 3 + Math.floor(r() * 3)) add(D(d), pick(['Lidl', 'Albert Heijn', 'Aldi', 'Jumbo']), 'Groceries', -between(18, 92), 'Card •• 4821');
    for (let i = 0; i < 6 + Math.floor(r() * 4); i++) add(D(1 + Math.floor(r() * days)), pick(['Starbucks', 'Deliveroo', 'Sushi Kō', 'Bar Botanique', 'Five Guys', 'Café de Klos']), 'Dining', -between(6, 58), 'Card •• 4821');
    for (let i = 0; i < 3; i++) add(D(1 + Math.floor(r() * days)), 'Uber', 'Transport', -between(9, 26), 'Card •• 4821');
    add(D(9 + Math.floor(r() * 12)), 'Shell', 'Transport', -between(52, 74), 'Card •• 4821');
    for (let i = 0; i < 2 + Math.floor(r() * 3); i++) add(D(1 + Math.floor(r() * days)), pick(['Zara', 'Amazon', 'IKEA', 'Bol.com', 'Uniqlo']), 'Shopping', -between(19, 165), 'Card •• 4821');
    for (let i = 0; i < 2; i++) add(D(1 + Math.floor(r() * days)), pick(['Pathé Cinema', 'Steam', 'Ticketmaster', 'Bowling Plaza']), 'Entertainment', -between(11, 62), 'Card •• 4821');
    if (r() < .45) add(D(6 + Math.floor(r() * 18)), 'Etos Pharmacy', 'Health', -between(8, 34), 'Card •• 4821');
    if (k === 3) { add(D(11), 'Ryanair', 'Travel', -18640, 'Card •• 4821'); add(D(12), 'Booking.com — Lisbon', 'Travel', -32400, 'Card •• 4821'); }
    if (k === 1) add(D(20), 'KLM — Christmas flights', 'Travel', -27800, 'Card •• 4821');
  }
  return out.sort((a, b) => b.date.localeCompare(a.date) || Number(b.id) - Number(a.id));
}

export const OPENING_BALANCE = 642000;

export const DEFAULT_BUDGETS = { Groceries: 52000, Dining: 22000, Transport: 22000, Shopping: 25000, Subscriptions: 5500, Entertainment: 10000, Utilities: 16000, Health: 8000 };

export const DEFAULT_GOALS = [
  { id: 'g1', name: 'Emergency fund', target: 1200000, saved: 845000, deadline: '2027-06-30', color: '#34d399', icon: 'shield' },
  { id: 'g2', name: 'Japan trip', target: 450000, saved: 178000, deadline: '2027-04-15', color: '#a78bfa', icon: 'plane' },
  { id: 'g3', name: 'New MacBook', target: 240000, saved: 96000, deadline: '2027-02-28', color: '#60a5fa', icon: 'laptop' },
];

export const USER = { name: 'Alex Morgan', first: 'Alex', email: 'alex@example.com', plan: 'Pro' };

// ---------- helpers ----------
const nf = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' });
const nf0 = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
export const eur = c => nf.format(c / 100);
export const eur0 = c => nf0.format(Math.round(c / 100));
export const signed = c => (c > 0 ? '+' : c < 0 ? '−' : '') + eur(Math.abs(c));
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const monthLabel = k => MONTHS[Number(k.slice(5)) - 1];
export const shiftMonth = (k, n) => { const d = new Date(Number(k.slice(0, 4)), Number(k.slice(5)) - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
export const lastMonths = (n, end = CUR_MONTH) => Array.from({ length: n }, (_, i) => shiftMonth(end, i - n + 1));
export const fmtDate = s => { const d = parseISO(s); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
export const daysInMonth = k => new Date(Number(k.slice(0, 4)), Number(k.slice(5)), 0).getDate();

export function monthStats(tx, k) {
  let income = 0, expenses = 0; const byCat = {};
  for (const t of tx) if (monthKey(t.date) === k) {
    if (t.amount > 0) income += t.amount; else { expenses -= t.amount; byCat[t.category] = (byCat[t.category] || 0) - t.amount; }
  }
  return { income, expenses, net: income - expenses, byCat };
}
export const balanceOf = tx => OPENING_BALANCE + tx.reduce((s, t) => s + t.amount, 0);
export function balanceSeries(tx, days) {
  // end-of-day balance for the last `days` days
  const byDay = {}; for (const t of tx) byDay[t.date] = (byDay[t.date] || 0) + t.amount;
  let bal = balanceOf(tx); const out = [];
  for (let i = 0; i < days; i++) { const d = new Date(TODAY); d.setDate(d.getDate() - i); const k = iso(d); out.push({ date: k, value: bal }); bal -= byDay[k] || 0; }
  return out.reverse();
}
export function dailySpend(tx, days) {
  const byDay = {}; for (const t of tx) if (t.amount < 0 && t.category !== 'Housing') byDay[t.date] = (byDay[t.date] || 0) - t.amount;
  return Array.from({ length: days }, (_, i) => { const d = new Date(TODAY); d.setDate(d.getDate() - (days - 1 - i)); const k = iso(d); return { date: k, value: byDay[k] || 0 }; });
}
