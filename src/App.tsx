import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react';
import { AreaChart, BarChart, Heatmap, Spark } from './charts';
import { DAILY, GROWTH, HEAT, MONTHLY, MONTHS, PRICE, SEED, TXNS, type Customer, type Plan, type Status } from './data';

const ICONS: Record<string, string> = {
  home: 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
  chart: 'M4 20V10M10 20V4M16 20v-8M22 20H2',
  users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8',
  cog: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2V21a2 2 0 1 1-4 0v-.1A1.7 1.7 0 0 0 7.2 19.7l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3.2 14H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.2-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 3.1V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 2.9 1.2l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 20.9 10H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  bell: 'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.9 1.9 0 0 0 3.4 0',
  pound: 'M18 7c0-2.2-1.8-4-4-4s-4 1.8-4 4v10M6 13h8M6 21h12',
  trend: 'M22 7l-8.5 8.5-5-5L2 17M16 7h6v6',
  down: 'M22 17l-8.5-8.5-5 5L2 7M16 17h6v-6',
  cart: 'M6 6h15l-2 9H7L5 3H2M9 20h.01M18 20h.01',
  plus: 'M12 5v14M5 12h14',
  filter: 'M22 3H2l8 9.5V19l4 2v-8.5z',
  upload: 'M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12',
  menu: 'M3 6h18M3 12h18M3 18h18',
  out: 'M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9',
  x: 'M18 6 6 18M6 6l12 12',
};
const Icon = ({ n, s = 18 }: { n: string; s?: number }) => <svg viewBox="0 0 24 24" width={s} height={s} className="ic" aria-hidden="true"><path d={ICONS[n]} /></svg>;
const money = (n: number) => '£' + n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const date = (d: string) => new Date(d + 'T12:00').toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
const initials = (n: string) => n.split(' ').map(p => p[0]).join('').slice(0, 2);
const Avatar = ({ name, src, size = 32 }: { name: string; src?: string; size?: number }) =>
  src ? <img className="av" src={`/av/${src}.webp`} alt="" width={size} height={size} /> : <span className="av ini" style={{ width: size, height: size }}>{initials(name)}</span>;

type Page = 'dashboard' | 'analytics' | 'customers' | 'settings';
const NAV: [Page, string, string][] = [['dashboard', 'Dashboard', 'home'], ['analytics', 'Analytics', 'chart'], ['customers', 'Customers', 'users'], ['settings', 'Settings', 'cog']];

function useStore<T>(key: string, init: T) {
  const [v, setV] = useState<T>(() => { try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; } catch { return init; } });
  useEffect(() => { localStorage.setItem(key, JSON.stringify(v)); }, [key, v]);
  return [v, setV] as const;
}
const useHash = (): [Page, (p: Page) => void] => {
  const read = () => (location.hash.slice(2) || 'dashboard') as Page;
  const [p, setP] = useState<Page>(read);
  useEffect(() => { const f = () => setP(read()); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  return [NAV.some(n => n[0] === p) ? p : 'dashboard', (n: Page) => { location.hash = '/' + n; }];
};

export default function App() {
  const [user, setUser] = useStore<{ name: string; email: string } | null>('axiom-user', null);
  const [customers, setCustomers] = useStore<Customer[]>('axiom-customers', SEED);
  const [page, go] = useHash();
  const [menu, setMenu] = useState(false);
  const [q, setQ] = useState('');
  useEffect(() => { document.title = `${NAV.find(n => n[0] === page)![1]} – Axiom`; setMenu(false); }, [page]);
  if (!user) return <SignIn onIn={setUser} />;
  return (
    <div className="shell">
      <aside className={`side ${menu ? 'open' : ''}`}>
        <div className="brand">Axiom</div>
        <nav aria-label="Main">{NAV.map(([id, label, ic]) => <a key={id} href={`#/${id}`} aria-current={page === id ? 'page' : undefined}><Icon n={ic} />{label}</a>)}</nav>
        <button className="out" onClick={() => setUser(null)}><Icon n="out" />Sign out</button>
        <p className="cred">UI: “Axiom — Dark SaaS Dashboard UI Kit” by Oleksandr Sytnyk, <a href="https://www.figma.com/community/file/1659008222145838223" rel="noopener">Figma Community</a>, CC BY 4.0. Demo by Soheil Sohrabi.</p>
      </aside>
      {menu && <div className="scrim" onClick={() => setMenu(false)} />}
      <div className="main">
        <header className="top">
          <button className="burger" aria-label="Open menu" onClick={() => setMenu(true)}><Icon n="menu" s={22} /></button>
          <form className="search" role="search" onSubmit={e => { e.preventDefault(); go('customers'); }}>
            <Icon n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search customers…" aria-label="Search customers" />
          </form>
          <button className="bell" aria-label="Notifications, 2 new"><Icon n="bell" /><i /></button>
          <div className="me"><span><b>{user.name}</b><small>Admin</small></span><Avatar name={user.name} /></div>
        </header>
        <main className="content" id="main">
          {page === 'dashboard' && <Dashboard customers={customers} />}
          {page === 'analytics' && <Analytics customers={customers} />}
          {page === 'customers' && <Customers list={customers} setList={setCustomers} q={q} setQ={setQ} />}
          {page === 'settings' && <Settings user={user} setUser={setUser} reset={() => setCustomers(SEED)} />}
        </main>
      </div>
    </div>
  );
}

function SignIn({ onIn }: { onIn: (u: { name: string; email: string }) => void }) {
  const [email, setEmail] = useState('alex@axiom.example');
  const [err, setErr] = useState('');
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Enter a valid email.');
    const n = email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    onIn({ name: n.length > 2 ? n : 'Alex', email });
  };
  return (
    <main className="signin">
      <form className="card auth" onSubmit={submit}>
        <p className="brand">Axiom</p>
        <h1>Welcome back</h1>
        <label>Email<input type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></label>
        <p className="hint">Demo dashboard: no password needed, nothing leaves your browser.</p>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn full">Open the demo</button>
      </form>
    </main>
  );
}

function Kpi({ label, value, delta, icon }: { label: string; value: string; delta: number; icon: string }) {
  const up = delta >= 0;
  return (
    <article className="card kpi">
      <header><span>{label}</span><i className="kic"><Icon n={icon} s={16} /></i></header>
      <b>{value}</b>
      <p><span className={up ? 'up' : 'dn'}><Icon n={up ? 'trend' : 'down'} s={12} />{Math.abs(delta)}%</span> vs last month</p>
      <Spark up={up} />
    </article>
  );
}

function Range({ v, set }: { v: number; set: (n: number) => void }) {
  return <div className="seg" role="group" aria-label="Range">{[7, 30, 90].map(n => <button key={n} aria-pressed={v === n} onClick={() => set(n)}>{n}D</button>)}</div>;
}

function Dashboard({ customers }: { customers: Customer[] }) {
  const [range, setRange] = useState(90);
  const slice = DAILY.slice(-range);
  const total = slice.reduce((a, d) => a + d.v, 0);
  const active = customers.filter(c => c.status === 'Active').length;
  return (
    <>
      <div className="ph"><div><h1>Dashboard</h1><p>Welcome back. Here’s how the business is doing today.</p></div></div>
      <section className="kpis">
        <Kpi label="Total revenue" value={money(total).slice(0, -3)} delta={12.5} icon="pound" />
        <Kpi label="Active customers" value={String(active)} delta={8.2} icon="users" />
        <Kpi label="Conversion rate" value="3.24%" delta={-2.4} icon="trend" />
        <Kpi label="Total orders" value="1,234" delta={15.3} icon="cart" />
      </section>
      <section className="card">
        <header className="ch"><div><h2>Revenue overview</h2><p>Daily revenue, last {range} days</p></div><Range v={range} set={setRange} /></header>
        <AreaChart key={range} data={slice.map(d => d.v)} labels={slice.map(d => new Date(d.d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }))} />
      </section>
      <section className="card">
        <header className="ch"><div><h2>Recent transactions</h2><p>Latest customer payments and refunds</p></div></header>
        <div className="tw"><table>
          <thead><tr><th>Customer</th><th>Invoice</th><th>Item</th><th>Date</th><th>Status</th><th className="r">Amount</th></tr></thead>
          <tbody>{TXNS.map(t => <tr key={t.id}><td><span className="who"><Avatar name={t.who} src={t.avatar} />{t.who}</span></td><td className="mut">{t.id}</td><td>{t.what}</td><td className="mut">{date(t.date)}</td><td><span className={`pill ${t.state}`}>{t.state}</span></td><td className="r">{money(t.amount)}</td></tr>)}</tbody>
        </table></div>
      </section>
    </>
  );
}

function Analytics({ customers }: { customers: Customer[] }) {
  const mrr = customers.reduce((a, c) => a + c.mrr, 0);
  const churn = (customers.filter(c => c.status === 'Inactive').length / customers.length) * 100;
  return (
    <>
      <div className="ph"><div><h1>Analytics</h1><p>Recurring revenue, churn and usage. MRR updates as you edit customers.</p></div></div>
      <section className="kpis">
        <Kpi label="MRR" value={money(mrr).slice(0, -3)} delta={25} icon="pound" />
        <Kpi label="ARR" value={money(mrr * 12).slice(0, -3)} delta={12.5} icon="trend" />
        <Kpi label="Churn rate" value={churn.toFixed(1) + '%'} delta={-1.5} icon="down" />
        <Kpi label="Active users" value="2,543" delta={10} icon="users" />
      </section>
      <div className="two">
        <section className="card"><header className="ch"><h2>Orders by time</h2></header><Heatmap data={HEAT} rows={['9 am', '10 am', '11 am', '12 pm', '1 pm', '2 pm', '3 pm']} cols={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} /></section>
        <section className="card"><header className="ch"><h2>Monthly revenue</h2></header><BarChart data={MONTHLY} labels={MONTHS} /></section>
      </div>
      <section className="card"><header className="ch"><div><h2>User growth</h2><p>Signed-up users per month, 2026</p></div></header><AreaChart data={GROWTH} labels={MONTHS} height={240} money={false} /></section>
    </>
  );
}

const PAGE = 10;
function Customers({ list, setList, q, setQ }: { list: Customer[]; setList: (f: (l: Customer[]) => Customer[]) => void; q: string; setQ: (s: string) => void }) {
  const [status, setStatus] = useState<'All' | Status>('All');
  const [sort, setSort] = useState<{ k: keyof Customer; d: 1 | -1 }>({ k: 'joined', d: 1 });
  const [pg, setPg] = useState(0);
  const [adding, setAdding] = useState(false);
  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return list.filter(c => (status === 'All' || c.status === status) && (!s || c.name.toLowerCase().includes(s) || c.email.toLowerCase().includes(s)))
      .sort((a, b) => (a[sort.k]! > b[sort.k]! ? 1 : a[sort.k]! < b[sort.k]! ? -1 : 0) * sort.d);
  }, [list, q, status, sort]);
  useEffect(() => setPg(0), [q, status]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const view = rows.slice(pg * PAGE, pg * PAGE + PAGE);
  const th = (k: keyof Customer, label: string, cls = '') => (
    <th className={cls} aria-sort={sort.k === k ? (sort.d === 1 ? 'ascending' : 'descending') : 'none'}>
      <button onClick={() => setSort(s => ({ k, d: s.k === k ? (-s.d as 1 | -1) : 1 }))}>{label}{sort.k === k ? (sort.d === 1 ? ' ↑' : ' ↓') : ''}</button>
    </th>);
  const exportCsv = () => {
    const csv = ['Name,Email,Plan,Status,MRR,Joined', ...rows.map(c => [c.name, c.email, c.plan, c.status, c.mrr, c.joined].join(','))].join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'customers.csv'; a.click();
  };
  const cycle = (c: Customer) => {
    const next: Status = c.status === 'Active' ? 'Inactive' : c.status === 'Inactive' ? 'Trial' : 'Active';
    setList(l => l.map(x => x.id === c.id ? { ...x, status: next, mrr: next === 'Inactive' ? 0 : PRICE[x.plan] } : x));
  };
  return (
    <>
      <div className="ph"><div><h1>Customers</h1><p>{list.length} accounts · click a status to change it</p></div><button className="btn" onClick={() => setAdding(true)}><Icon n="plus" s={16} />Add customer</button></div>
      <div className="tools">
        <label className="search sm"><Icon n="search" s={16} /><input value={q} onChange={e => setQ(e.target.value)} placeholder="Search customers…" aria-label="Search customers" /></label>
        <label className="sel"><Icon n="filter" s={14} /><select value={status} onChange={e => setStatus(e.target.value as 'All' | Status)} aria-label="Filter by status"><option>All</option><option>Active</option><option>Trial</option><option>Inactive</option></select></label>
        <button className="btn ghost" onClick={exportCsv}><Icon n="upload" s={14} />Export</button>
      </div>
      <section className="card flush">
        <div className="tw"><table>
          <thead><tr>{th('name', 'Name')}{th('email', 'Email')}{th('plan', 'Plan')}{th('status', 'Status')}{th('mrr', 'MRR', 'r')}{th('joined', 'Joined')}</tr></thead>
          <tbody>
            {view.map(c => <tr key={c.id}><td><span className="who"><Avatar name={c.name} src={c.avatar} />{c.name}</span></td><td className="mut">{c.email}</td><td>{c.plan}</td>
              <td><button className={`pill ${c.status}`} onClick={() => cycle(c)} aria-label={`${c.status}, change status for ${c.name}`}>{c.status}</button></td>
              <td className="r">{money(c.mrr)}</td><td className="mut">{date(c.joined)}</td></tr>)}
            {!view.length && <tr><td colSpan={6} className="empty">No customers match.</td></tr>}
          </tbody>
        </table></div>
        <footer className="pager"><span>Showing {rows.length ? pg * PAGE + 1 : 0}–{Math.min(rows.length, (pg + 1) * PAGE)} of {rows.length}</span>
          <div><button aria-label="Previous page" disabled={pg === 0} onClick={() => setPg(pg - 1)}>‹</button><button aria-label="Next page" disabled={pg >= pages - 1} onClick={() => setPg(pg + 1)}>›</button></div></footer>
      </section>
      {adding && <AddCustomer close={() => setAdding(false)} add={c => setList(l => [{ ...c, id: Math.max(...l.map(x => x.id)) + 1 }, ...l])} />}
    </>
  );
}

function Modal({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  useEffect(() => { const f = (e: KeyboardEvent) => e.key === 'Escape' && close(); addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, [close]);
  return <div className="modal" onClick={e => e.target === e.currentTarget && close()}><div className="card dlg" role="dialog" aria-modal="true" aria-label={title}><header className="ch"><h2>{title}</h2><button className="x" aria-label="Close" onClick={close}><Icon n="x" /></button></header>{children}</div></div>;
}

function AddCustomer({ close, add }: { close: () => void; add: (c: Omit<Customer, 'id'>) => void }) {
  const [err, setErr] = useState('');
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    if (f.name.trim().length < 2) return setErr('Add a name.');
    if (!/^\S+@\S+\.\S+$/.test(f.email)) return setErr('Add a valid email.');
    const plan = f.plan as Plan, status = f.status as Status;
    add({ name: f.name.trim(), email: f.email.trim(), plan, status, mrr: status === 'Inactive' ? 0 : PRICE[plan], joined: new Date().toISOString().slice(0, 10) });
    close();
  };
  return (
    <Modal title="Add customer" close={close}>
      <form className="form" onSubmit={submit}>
        <label>Name<input name="name" autoFocus /></label>
        <label>Email<input name="email" type="email" /></label>
        <label>Plan<select name="plan"><option>Starter</option><option>Pro</option><option>Enterprise</option></select></label>
        <label>Status<select name="status"><option>Trial</option><option>Active</option></select></label>
        {err && <p className="err" role="alert">{err}</p>}
        <button className="btn full">Add customer</button>
      </form>
    </Modal>
  );
}

function Settings({ user, setUser, reset }: { user: { name: string; email: string }; setUser: (u: { name: string; email: string }) => void; reset: () => void }) {
  const [prefs, setPrefs] = useStore('axiom-prefs', { weekly: true, invoices: true, churn: false, product: true });
  const [saved, setSaved] = useState(false);
  const [done, setDone] = useState(false);
  const save = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault(); const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    setUser({ name: f.name.trim() || user.name, email: f.email.trim() || user.email }); setSaved(true); setTimeout(() => setSaved(false), 2000);
  };
  const toggles: [keyof typeof prefs, string, string][] = [['weekly', 'Weekly report', 'Revenue and churn summary every Monday'], ['invoices', 'Failed payments', 'Email me when a card is declined'], ['churn', 'Churn alerts', 'When an Enterprise account cancels'], ['product', 'Product updates', 'New Axiom features, once a month']];
  return (
    <>
      <div className="ph"><div><h1>Settings</h1><p>Your profile and notifications.</p></div></div>
      <div className="two">
        <section className="card"><header className="ch"><h2>Profile</h2></header>
          <form className="form" onSubmit={save}>
            <div className="who big"><Avatar name={user.name} size={56} /><span><b>{user.name}</b><small className="mut">Admin</small></span></div>
            <label>Full name<input name="name" defaultValue={user.name} /></label>
            <label>Email<input name="email" type="email" defaultValue={user.email} /></label>
            <button className="btn">{saved ? 'Saved' : 'Save changes'}</button>
          </form>
        </section>
        <section className="card"><header className="ch"><h2>Notifications</h2></header>
          <ul className="toggles">{toggles.map(([k, t, d]) => <li key={k}><span><b>{t}</b><small>{d}</small></span><label className="sw"><input type="checkbox" checked={prefs[k]} onChange={e => setPrefs({ ...prefs, [k]: e.target.checked })} aria-label={t} /><i /></label></li>)}</ul>
          <div className="danger"><span><b>Reset demo data</b><small>Restore the original 30 customers.</small></span><button className="btn bad" onClick={() => { reset(); setDone(true); }}>{done ? 'Reset done' : 'Reset'}</button></div>
        </section>
      </div>
    </>
  );
}
