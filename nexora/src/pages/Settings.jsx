import { useState } from 'react';
import { LuUser, LuBell, LuDatabase, LuDownload, LuRotateCcw, LuTrash2, LuCheck } from 'react-icons/lu';
import { USER } from '../data.js';
import { Card, CardHead, Button, Toggle, Field, inputCls, Modal, Tabs } from '../ui.jsx';
import { exportCSV } from './Transactions.jsx';

export default function Settings({ api }) {
  const { settings, setSettings } = api;
  const [tab, setTab] = useState('profile');
  const [name, setName] = useState(settings.name);
  const [email, setEmail] = useState(settings.email);
  const [confirm, setConfirm] = useState(false);
  const dirty = name !== settings.name || email !== settings.email;
  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  return (
    <div className="grid gap-5 max-w-3xl">
      <div><h1 className="text-2xl font-semibold tracking-tight text-white">Settings</h1><p className="text-sm text-slate-400 mt-1">Profile, notifications and your data.</p></div>
      <Tabs value={tab} onChange={setTab} items={[['profile', 'Profile'], ['notif', 'Notifications'], ['data', 'Data']]} className="w-fit" />

      {tab === 'profile' && <Card>
        <CardHead title={<span className="flex items-center gap-2"><LuUser className="size-4 text-brand-400" />Profile</span>} sub="Shown in the sidebar and greeting." />
        <form className="grid gap-4" onSubmit={e => { e.preventDefault(); if (!name.trim() || !emailOk) return; setSettings({ name: name.trim().slice(0, 40), email }); api.notify('Profile saved'); }}>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Full name"><input className={inputCls} value={name} onChange={e => setName(e.target.value)} /></Field>
            <Field label="Email" hint={!emailOk ? 'Enter a valid email address.' : ''}><input type="email" className={inputCls} value={email} onChange={e => setEmail(e.target.value)} /></Field>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Currency" hint="This demo uses euro."><select className={inputCls} disabled><option>EUR — Euro (€)</option></select></Field>
            <Field label="Plan"><input className={inputCls} value={`${USER.plan} (demo)`} disabled /></Field>
          </div>
          <div className="flex justify-end"><Button variant="primary" type="submit" disabled={!dirty || !name.trim() || !emailOk}><LuCheck className="size-4" />Save changes</Button></div>
        </form>
      </Card>}

      {tab === 'notif' && <Card>
        <CardHead title={<span className="flex items-center gap-2"><LuBell className="size-4 text-brand-400" />Notifications</span>} />
        <ul className="divide-y divide-white/[0.06]">
          {[['alerts', 'Budget alerts', 'Warn me when a category passes 85% of its budget.'], ['weekly', 'Weekly summary', 'A short recap of income, spending and goals every Monday.'], ['insights', 'AI insights on Overview', 'Show personalised insights on the dashboard.'], ['round', 'Round-up savings', 'Round card payments up and move the change to your top goal.']].map(([k, l, d]) => (
            <li key={k} className="flex items-center gap-4 py-4 first:pt-0 last:pb-0"><div className="flex-1"><p className="text-sm text-white">{l}</p><p className="text-[13px] text-slate-400">{d}</p></div><Toggle label={l} checked={!!settings[k]} onChange={v => { setSettings({ [k]: v }); api.notify(`${l} ${v ? 'on' : 'off'}`); }} /></li>
          ))}
        </ul>
      </Card>}

      {tab === 'data' && <Card>
        <CardHead title={<span className="flex items-center gap-2"><LuDatabase className="size-4 text-brand-400" />Your data</span>} sub="Everything is stored only in this browser." />
        <ul className="divide-y divide-white/[0.06]">
          <li className="flex flex-wrap items-center gap-4 py-4 first:pt-0"><div className="flex-1 min-w-[200px]"><p className="text-sm text-white">Export transactions</p><p className="text-[13px] text-slate-400">Download all {api.tx.length} transactions as a CSV file.</p></div><Button size="sm" onClick={() => { exportCSV(api.tx); api.notify('CSV exported'); }}><LuDownload className="size-4" />Export CSV</Button></li>
          <li className="flex flex-wrap items-center gap-4 py-4"><div className="flex-1 min-w-[200px]"><p className="text-sm text-white">Restore demo data</p><p className="text-[13px] text-slate-400">Bring back the sample transactions, budgets and goals.</p></div><Button size="sm" onClick={api.reset}><LuRotateCcw className="size-4" />Restore</Button></li>
          <li className="flex flex-wrap items-center gap-4 py-4 last:pb-0"><div className="flex-1 min-w-[200px]"><p className="text-sm text-white">Start empty</p><p className="text-[13px] text-slate-400">Remove all transactions, budgets and goals to see the empty states.</p></div><Button size="sm" variant="danger" onClick={() => setConfirm(true)}><LuTrash2 className="size-4" />Clear data</Button></li>
        </ul>
      </Card>}

      <Modal open={confirm} onClose={() => setConfirm(false)} title="Clear all data?">
        <p className="text-sm text-slate-300">This removes every transaction, budget and goal from this browser. You can bring the demo data back any time with “Restore demo data”.</p>
        <div className="flex justify-end gap-3 mt-6"><Button onClick={() => setConfirm(false)}>Cancel</Button><Button variant="danger" onClick={() => { api.clearAll(); setConfirm(false); api.notify('All data cleared'); }}>Clear data</Button></div>
      </Modal>
    </div>
  );
}
