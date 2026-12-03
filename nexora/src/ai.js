// Demo "AI" engine: no external API. Every answer is computed from the user's data.
import { CUR_MONTH, TODAY, monthStats, lastMonths, shiftMonth, daysInMonth, eur, eur0, monthKey, parseISO, CATEGORIES } from './data.js';

const pct = (a, b) => b ? Math.round(a / b * 100) : 0;

export function analyze(api) {
  const { tx, budgets, goals } = api;
  const cur = monthStats(tx, CUR_MONTH);
  const prev3 = lastMonths(3, shiftMonth(CUR_MONTH, -1)).map(k => monthStats(tx, k));
  const avgInc = prev3.reduce((s, m) => s + m.income, 0) / 3;
  const avgExp = prev3.reduce((s, m) => s + m.expenses, 0) / 3;
  const avgCat = {}; for (const m of prev3) for (const [c, v] of Object.entries(m.byCat)) avgCat[c] = (avgCat[c] || 0) + v / 3;
  const day = TODAY.getDate(), dim = daysInMonth(CUR_MONTH), left = dim - day;
  // recurring: same merchant in each of the last 3 full months
  const months3 = lastMonths(3, shiftMonth(CUR_MONTH, -1));
  const seen = {};
  for (const t of tx) if (t.amount < 0 && months3.includes(monthKey(t.date))) (seen[t.merchant] ||= { months: new Set(), amt: 0, day: 0, cat: t.category, n: 0 }), seen[t.merchant].months.add(monthKey(t.date)), seen[t.merchant].amt -= t.amount, seen[t.merchant].n++, seen[t.merchant].day = parseISO(t.date).getDate();
  const recurring = Object.entries(seen).filter(([, v]) => v.months.size === 3 && v.n === 3).map(([m, v]) => ({ merchant: m, amount: Math.round(v.amt / 3), day: v.day, cat: v.cat }));
  const paidThisMonth = new Set(tx.filter(t => monthKey(t.date) === CUR_MONTH).map(t => t.merchant));
  const upcoming = recurring.filter(r => !paidThisMonth.has(r.merchant) && r.day > day);
  const upcomingSum = upcoming.reduce((s, r) => s + r.amount, 0);
  const fixedSum = recurring.reduce((s, r) => s + r.amount, 0);
  const variableAvg = Math.max(0, avgExp - fixedSum);
  const variablePerDay = variableAvg / 30;
  const projectedVar = Math.round(variablePerDay * left);
  const expectedIncome = Math.max(cur.income, Math.round(avgInc * 0.9));
  const projectedSurplus = expectedIncome - cur.expenses - upcomingSum - projectedVar;
  const subs = recurring.filter(r => r.cat === 'Subscriptions');
  return { cur, avgInc, avgExp, avgCat, day, dim, left, recurring, upcoming, upcomingSum, projectedVar, expectedIncome, projectedSurplus, subs, budgets, goals, savingsRate: pct(cur.income - cur.expenses, cur.income) };
}

export function insights(api) {
  const a = analyze(api), out = [];
  const over = Object.entries(a.cur.byCat).map(([c, v]) => [c, v, a.avgCat[c] || 0]).filter(([, v, avg]) => avg > 0).map(([c, v, avg]) => [c, v, avg, v / (avg * a.day / a.dim)]).sort((x, y) => y[3] - x[3]);
  if (over[0] && over[0][3] > 1.15) out.push({ tone: 'warn', title: `${over[0][0]} is running ${Math.round((over[0][3] - 1) * 100)}% above your usual pace`, text: `You've spent ${eur0(over[0][1])} so far. At your normal pace it would be about ${eur0(over[0][2] * a.day / a.dim)} by today.`, q: 'Where am I overspending this month?' });
  out.push({ tone: a.projectedSurplus > 0 ? 'pos' : 'neg', title: a.projectedSurplus > 0 ? `On track to save about ${eur0(a.projectedSurplus)} this month` : `You may end the month ${eur0(-a.projectedSurplus)} short`, text: `${a.upcomingSum ? `Includes ${eur0(a.upcomingSum)} in bills still due` : 'All regular bills are already paid'} and your typical day-to-day spending for the remaining ${a.left} days.`, q: 'Can I afford to spend €300 on a new phone this month?' });
  const subY = a.subs.reduce((s, r) => s + r.amount, 0) * 12;
  if (a.subs.length) out.push({ tone: 'brand', title: `${a.subs.length} subscriptions cost you ${eur0(subY)} a year`, text: `Your largest is ${a.subs.sort((x, y) => y.amount - x.amount)[0].merchant} at ${eur(a.subs[0].amount)} per month. Worth a quick review.`, q: 'Review my subscriptions' });
  return out.slice(0, 3);
}

export const SUGGESTED = [
  'Can I afford to spend €300 on a new phone this month?',
  'Where am I overspending this month?',
  'How can I save €200 more per month?',
  'Review my subscriptions',
  'Am I on track for my Japan trip?',
  'How are my budgets doing?',
];

const amountIn = q => { const m = q.replace(/,(?=\d{3}\b)/g, '').match(/(?:€|eur\s?)\s?(\d+(?:[.,]\d{1,2})?)|(\d+(?:[.,]\d{1,2})?)\s?(?:€|eur|euro)/i) || q.match(/(\d{2,6}(?:[.,]\d{1,2})?)/); return m ? Math.round(parseFloat((m[1] || m[2]).replace(',', '.')) * 100) : null; };

export function answer(q, api) {
  const s = q.toLowerCase(), a = analyze(api);
  if (/afford|buy|purchase|spend .*on|can i get/.test(s)) return afford(q, a);
  if (/subscri|netflix|spotify|recurring/.test(s)) return subscriptions(a);
  if (/overspend|spending|where.*money|analy|categor/.test(s)) return spending(a);
  if (/save|saving|cut|reduce/.test(s)) return save(q, a);
  if (/goal|trip|japan|macbook|emergency/.test(s)) return goalsA(q, a);
  if (/budget|limit/.test(s)) return budgetsA(a);
  return {
    text: `Here's a quick snapshot of ${monthName()} so far. I can go deeper on any of these: try one of the suggestions below.`,
    blocks: [{ type: 'metrics', items: [['Income', eur0(a.cur.income), 'pos'], ['Spent', eur0(a.cur.expenses)], ['Projected surplus', eur0(a.projectedSurplus), a.projectedSurplus >= 0 ? 'pos' : 'neg']] }],
  };
}
const monthName = () => ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][TODAY.getMonth()];

function afford(q, a) {
  const amt = amountIn(q) || 30000;
  const item = (q.match(/on (?:a |an )?(?:new )?([a-z ]{3,30}?)(?: this| next|\?|$)/i) || [])[1]?.trim() || 'this purchase';
  const after = a.projectedSurplus - amt;
  const buffer = Math.round(a.expectedIncome * 0.1);
  const shop = a.budgets.Shopping, shopUsed = a.cur.byCat.Shopping || 0;
  let verdict;
  if (after >= buffer) verdict = { tone: 'pos', title: `Yes — you can afford the ${item}`, text: `After paying ${eur(amt)}, you'd still finish ${monthName()} about ${eur0(after)} ahead, which keeps your savings habit intact.` };
  else if (after >= 0) verdict = { tone: 'warn', title: `Yes, but it will be tight`, text: `You'd end the month only ${eur0(after)} ahead. Consider waiting until your salary on the 1st, or trimming dining this month.` };
  else verdict = { tone: 'neg', title: `I'd wait with the ${item}`, text: `Buying it now would leave you about ${eur0(-after)} short by month-end. Setting aside ${eur0(Math.ceil(amt / 2 / 100) * 100)} per month gets you there in 2 months without stress.` };
  const tips = [];
  if (shop) tips.push(shopUsed + amt > shop ? `It would push Shopping to ${eur0(shopUsed + amt)}, over its ${eur0(shop)} budget. You could book it under a one-off category or raise the limit this month.` : `It fits inside your Shopping budget: ${eur0(shop - shopUsed - amt)} would remain.`);
  if (a.upcoming.length) tips.push(`Still to pay this month: ${a.upcoming.slice(0, 3).map(r => `${r.merchant} ${eur0(r.amount)}`).join(', ')}${a.upcoming.length > 3 ? '…' : ''}.`);
  tips.push(`Tip: check refurbished or last-year models — they're often 20–30% cheaper.`);
  return {
    text: `I looked at your income, what you've already spent this month, bills that are still due and your usual day-to-day spending.`,
    blocks: [
      { type: 'verdict', ...verdict },
      { type: 'flow', rows: [['Expected income', a.expectedIncome], ['Spent so far', -a.cur.expenses], ['Upcoming bills', -a.upcomingSum], [`Typical spending, next ${a.left} days`, -a.projectedVar], [`The ${item}`, -amt]], total: ['Left at month-end', after] },
      { type: 'tips', items: tips },
    ],
  };
}

function spending(a) {
  const rows = Object.entries(a.cur.byCat).map(([c, v]) => { const exp = (a.avgCat[c] || 0) * a.day / a.dim; return { c, v, exp, d: v - exp }; }).filter(r => r.c !== 'Housing').sort((x, y) => y.d - x.d);
  const top = rows.filter(r => r.d > 1000).slice(0, 3);
  return {
    text: top.length ? `Compared with your usual pace for day ${a.day} of the month, these categories stand out:` : `Good news — nothing is running noticeably above your usual pace this month.`,
    blocks: [
      { type: 'bars', items: rows.slice(0, 6).map(r => ({ label: r.c, value: r.v, ref: r.exp, color: CATEGORIES[r.c]?.color })) },
      top.length && { type: 'tips', items: top.map(r => `${r.c}: ${eur0(r.v)} so far vs. about ${eur0(r.exp)} normally — ${eur0(r.d)} over pace.`) },
    ].filter(Boolean),
  };
}

function save(q, a) {
  const target = amountIn(q) || 20000;
  const ideas = [];
  const dining = a.avgCat.Dining || 0; if (dining) ideas.push([`Cook two more dinners a week instead of eating out`, Math.round(dining * 0.35)]);
  const subs = a.subs.slice().sort((x, y) => x.amount - y.amount); if (subs.length > 1) ideas.push([`Cancel or pause ${subs.slice(0, 2).map(s => s.merchant).join(' and ')}`, subs[0].amount + subs[1].amount]);
  const shop = a.avgCat.Shopping || 0; if (shop) ideas.push([`Use a 48-hour rule for non-essential shopping`, Math.round(shop * 0.25)]);
  const tr = a.avgCat.Transport || 0; if (tr) ideas.push([`Swap a few Uber rides for public transport`, Math.round(tr * 0.15)]);
  const groc = a.avgCat.Groceries || 0; if (groc) ideas.push([`Plan groceries weekly and buy store brands`, Math.round(groc * 0.1)]);
  const total = ideas.reduce((s, i) => s + i[1], 0);
  return {
    text: `Based on your last 3 months, here's a realistic plan to free up ${eur0(target)} a month without big sacrifices:`,
    blocks: [
      { type: 'plan', items: ideas, total, target },
      { type: 'tips', items: [total >= target ? `Together these add up to ${eur0(total)} per month — ${eur0(total - target)} more than your target.` : `These add up to ${eur0(total)}. To reach ${eur0(target)}, also look at Travel or set a lower Shopping budget.`, `Move the savings to a goal on payday so you don't spend them by accident.`] },
    ],
  };
}

function subscriptions(a) {
  const subs = a.subs.slice().sort((x, y) => y.amount - x.amount), m = subs.reduce((s, r) => s + r.amount, 0);
  return {
    text: subs.length ? `I found ${subs.length} active subscriptions that charge you every month:` : `I couldn't find any recurring subscriptions in the last 3 months.`,
    blocks: subs.length ? [
      { type: 'list', items: subs.map(r => [r.merchant, `${eur(r.amount)}/mo`, `${eur0(r.amount * 12)}/yr`]) },
      { type: 'metrics', items: [['Per month', eur(m)], ['Per year', eur0(m * 12), 'warn']] },
      { type: 'tips', items: [`If you haven't used one of them in the last 30 days, cancelling it is the easiest saving you can make.`] },
    ] : [],
  };
}

function goalsA(q, a) {
  const s = q.toLowerCase();
  const g = a.goals.find(g => s.includes(g.name.toLowerCase().split(' ')[0])) || a.goals[0];
  if (!g) return { text: `You don't have any goals yet. Create one in Financial Goals and I'll track it for you.`, blocks: [] };
  const left = g.target - g.saved, end = parseISO(g.deadline);
  const months = Math.max(1, (end.getFullYear() - TODAY.getFullYear()) * 12 + end.getMonth() - TODAY.getMonth());
  const need = Math.ceil(left / months), can = Math.max(0, Math.round(a.avgInc - a.avgExp));
  const ok = need <= can * 0.6;
  return {
    text: `Here's where “${g.name}” stands:`,
    blocks: [
      { type: 'metrics', items: [['Saved', eur0(g.saved), 'pos'], ['Still needed', eur0(left)], ['Per month', eur0(need), ok ? 'pos' : 'warn']] },
      { type: 'verdict', tone: ok ? 'pos' : 'warn', title: ok ? `You're on track` : `It's a stretch at the current pace`, text: ok ? `Saving ${eur0(need)} a month for ${months} months gets you there by ${end.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}. That's about ${pct(need, can)}% of what you usually have left each month.` : `You'd need ${eur0(need)} a month, which is ${pct(need, can)}% of your usual monthly surplus. Moving the date by 2–3 months would make it comfortable.` },
    ],
  };
}

function budgetsA(a) {
  const rows = Object.entries(a.budgets).map(([c, lim]) => ({ c, lim, used: a.cur.byCat[c] || 0 })).sort((x, y) => y.used / y.lim - x.used / x.lim);
  if (!rows.length) return { text: `You haven't set any budgets yet. Add one in Budgets and I'll keep an eye on it.`, blocks: [] };
  const over = rows.filter(r => r.used > r.lim);
  return {
    text: over.length ? `${over.length} of ${rows.length} budgets are already over the limit this month:` : `All ${rows.length} budgets are within their limits. Here's how much of each you've used:`,
    blocks: [{ type: 'bars', items: rows.map(r => ({ label: r.c, value: r.used, ref: r.lim, color: CATEGORIES[r.c]?.color, refLabel: 'budget' })) }],
  };
}
