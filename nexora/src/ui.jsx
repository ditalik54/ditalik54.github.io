import { useEffect, useRef, useState } from 'react';
import { LuX, LuHouse, LuShoppingCart, LuUtensils, LuCar, LuShoppingBag, LuRepeat, LuZap, LuHeartPulse, LuClapperboard, LuPlane, LuBriefcase, LuShield, LuLaptop, LuTarget, LuGift, LuInbox } from 'react-icons/lu';
import { CATEGORIES } from './data.js';

export const cx = (...a) => a.filter(Boolean).join(' ');

const CAT_ICONS = { Income: LuBriefcase, Housing: LuHouse, Groceries: LuShoppingCart, Dining: LuUtensils, Transport: LuCar, Shopping: LuShoppingBag, Subscriptions: LuRepeat, Utilities: LuZap, Health: LuHeartPulse, Entertainment: LuClapperboard, Travel: LuPlane };
export const GOAL_ICONS = { shield: LuShield, plane: LuPlane, laptop: LuLaptop, target: LuTarget, gift: LuGift, house: LuHouse };

export function CatIcon({ cat, size = 'md' }) {
  const I = CAT_ICONS[cat] || LuReceiptFallback;
  const c = CATEGORIES[cat]?.color || '#94a3b8';
  const s = size === 'sm' ? 'size-8 rounded-lg' : 'size-10 rounded-xl';
  return <span className={cx('grid place-items-center shrink-0', s)} style={{ background: c + '1f', color: c }}><I className={size === 'sm' ? 'size-4' : 'size-[18px]'} /></span>;
}
function LuReceiptFallback(p) { return <LuInbox {...p} />; }

export function Card({ className, children, ...p }) {
  return <section className={cx('card', /(^|\s)p-\d/.test(className || '') ? '' : 'p-5', className)} {...p}>{children}</section>;
}
export function CardHead({ title, sub, right }) {
  return (
    <div className="flex items-start justify-between gap-3 mb-4">
      <div className="min-w-0"><h3 className="text-[15px] font-semibold text-white">{title}</h3>{sub && <p className="text-[13px] text-slate-400 mt-0.5">{sub}</p>}</div>
      {right}
    </div>
  );
}

export function Button({ variant = 'ghost', size = 'md', className, children, ...p }) {
  const v = {
    primary: 'bg-brand-600 hover:bg-brand-500 text-white shadow-[0_8px_24px_-8px_#7c3aed] border border-brand-400/30',
    ghost: 'bg-white/[0.04] hover:bg-white/[0.08] border border-line text-slate-200',
    subtle: 'hover:bg-white/[0.06] text-slate-300',
    danger: 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-400/20',
  }[variant];
  const s = size === 'sm' ? 'h-9 px-3 text-[13px] rounded-lg' : size === 'icon' ? 'size-10 rounded-xl' : 'h-10 px-4 text-sm rounded-xl';
  return <button className={cx('inline-flex items-center justify-center gap-2 font-medium transition-colors duration-150 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed', v, s, className)} {...p}>{children}</button>;
}

export function Badge({ tone = 'neutral', children }) {
  const t = { neutral: 'bg-white/[0.06] text-slate-300', pos: 'bg-emerald-400/10 text-emerald-300', neg: 'bg-rose-400/10 text-rose-300', warn: 'bg-amber-400/10 text-amber-300', brand: 'bg-brand-500/15 text-brand-300' }[tone];
  return <span className={cx('inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[12px] font-medium whitespace-nowrap', t)}>{children}</span>;
}

export function Progress({ value, color = '#8b5cf6', tone }) {
  const c = tone === 'neg' ? '#fb7185' : tone === 'warn' ? '#fbbf24' : color;
  return <div className="h-2 rounded-full bg-white/[0.06] overflow-hidden"><div className="h-full rounded-full transition-[width] duration-500" style={{ width: Math.min(100, Math.max(0, value)) + '%', background: `linear-gradient(90deg, ${c}aa, ${c})` }} /></div>;
}

export function Tabs({ value, onChange, items, className }) {
  return (
    <div role="tablist" className={cx('inline-flex p-1 rounded-xl bg-white/[0.04] border border-line gap-1', className)}>
      {items.map(([k, label]) => (
        <button key={k} role="tab" aria-selected={value === k} onClick={() => onChange(k)}
          className={cx('h-8 px-3 rounded-lg text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap', value === k ? 'bg-white/[0.1] text-white shadow-sm' : 'text-slate-400 hover:text-slate-200')}>{label}</button>
      ))}
    </div>
  );
}

export function Modal({ open, onClose, title, children, wide }) {
  useEffect(() => {
    if (!open) return;
    const k = e => e.key === 'Escape' && onClose();
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-end sm:place-items-center p-0 sm:p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm animate-fade" onClick={onClose} />
      <div className={cx('relative w-full glow p-6 animate-fade rounded-b-none sm:rounded-[1.1rem] max-h-[92vh] overflow-auto scroll-thin', wide ? 'sm:max-w-xl' : 'sm:max-w-md')} style={{ background: 'linear-gradient(180deg,#171b30,#0f1220)' }}>
        <div className="flex items-center justify-between mb-5"><h2 className="text-lg font-semibold text-white">{title}</h2><Button variant="subtle" size="icon" onClick={onClose} aria-label="Close"><LuX className="size-5" /></Button></div>
        {children}
      </div>
    </div>
  );
}

export function Field({ label, children, hint }) {
  return <label className="grid gap-1.5 text-[13px] text-slate-400"><span>{label}</span>{children}{hint && <span className="text-[12px] text-slate-500">{hint}</span>}</label>;
}
export const fieldCls = 'h-11 rounded-xl bg-ink-900 border border-line px-3.5 text-[15px] text-white outline-none focus:border-brand-400/60 focus:ring-4 focus:ring-brand-500/15 transition';
export const inputCls = 'h-11 w-full rounded-xl bg-ink-900 border border-line px-3.5 text-[15px] text-white placeholder:text-slate-500 outline-none focus:border-brand-400/60 focus:ring-4 focus:ring-brand-500/15 transition';

export function Empty({ icon: I = LuInbox, title, text, action }) {
  return (
    <div className="grid place-items-center text-center py-12 px-6">
      <div className="size-12 rounded-2xl bg-white/[0.04] border border-line grid place-items-center text-slate-400 mb-4"><I className="size-5" /></div>
      <p className="text-white font-medium">{title}</p>
      {text && <p className="text-[13px] text-slate-400 mt-1 max-w-xs">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function useSize() {
  const ref = useRef(null); const [s, set] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const ro = new ResizeObserver(([e]) => set({ w: Math.round(e.contentRect.width), h: Math.round(e.contentRect.height) }));
    ro.observe(el); return () => ro.disconnect();
  }, []);
  return [ref, s];
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cx('relative h-6 w-11 rounded-full transition-colors cursor-pointer shrink-0', checked ? 'bg-brand-600' : 'bg-white/[0.12]')}>
      <span className={cx('absolute top-0.5 size-5 rounded-full bg-white shadow transition-transform', checked ? 'translate-x-[22px]' : 'translate-x-0.5')} />
    </button>
  );
}
