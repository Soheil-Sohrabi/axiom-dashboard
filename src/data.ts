export type Plan = 'Starter' | 'Pro' | 'Enterprise';
export type Status = 'Active' | 'Trial' | 'Inactive';
export interface Customer { id: number; name: string; email: string; plan: Plan; status: Status; mrr: number; joined: string; avatar?: string }
export interface Txn { id: string; who: string; avatar?: string; what: string; amount: number; date: string; state: 'Paid' | 'Pending' | 'Refunded' }

export const PRICE: Record<Plan, number> = { Starter: 49, Pro: 244, Enterprise: 890 };

const named: [string, string, Plan, Status, string][] = [
  ['Arjun Mehta', 'arjun@brightloop.io', 'Enterprise', 'Active', 'a1'],
  ['Marcus Chen', 'm.chen@startup.io', 'Pro', 'Active', 'a2'],
  ['Tom Ellery', 'tom@fieldnotes.co', 'Starter', 'Trial', 'a3'],
  ['Priya Patel', 'priya@ventures.io', 'Pro', 'Inactive', 'a4'],
  ['Rafael Ortiz', 'rafa@latintech.com', 'Enterprise', 'Active', 'a5'],
  ['Lisa Park', 'lisa@growthco.com', 'Pro', 'Active', 'a6'],
  ['Hannah Weiss', 'hannah@eurostartup.eu', 'Starter', 'Trial', 'a7'],
  ['David Miller', 'd.miller@saasify.com', 'Enterprise', 'Active', 'a8'],
  ['Paolo Greco', 'paolo@studiogreco.it', 'Pro', 'Active', 'a9'],
  ['Amara Okafor', 'amara@kitepay.ng', 'Starter', 'Active', 'a10'],
  ['Leon Fischer', 'leon@cloudbase.de', 'Pro', 'Inactive', 'a11'],
  ['Freya Lund', 'freya@nordhaus.se', 'Enterprise', 'Active', 'a12'],
];
const extra = ['Noah Grant', 'Sofia Rossi', 'Ethan Clarke', 'Mia Novak', 'Oliver Byrne', 'Zara Khan', 'Lucas Moreau', 'Ella Hughes', 'Ravi Shah', 'Chloe Martin', 'Isaac Cohen', 'Nina Petrov', 'Sam Wright', 'Aisha Bello', 'Jack Turner', 'Yuki Tanaka', 'Ben Adler', 'Lara Silva'];
const plans: Plan[] = ['Starter', 'Pro', 'Enterprise'];
const states: Status[] = ['Active', 'Active', 'Active', 'Trial', 'Inactive'];
const day = (i: number) => new Date(Date.UTC(2026, 2, 15) + i * 5 * 864e5).toISOString().slice(0, 10);

export const SEED: Customer[] = [
  ...named.map(([name, email, plan, status, avatar], i) => ({ id: i + 1, name, email, plan, status, mrr: status === 'Inactive' ? 0 : PRICE[plan], joined: day(i), avatar })),
  ...extra.map((name, i) => {
    const plan = plans[(i * 7) % 3], status = states[(i * 3) % 5];
    const [f, l] = name.toLowerCase().split(' ');
    return { id: 13 + i, name, email: `${f[0]}.${l}@${['acme.com', 'nimbus.io', 'orbit.dev', 'tidal.co'][i % 4]}`, plan, status, mrr: status === 'Inactive' ? 0 : PRICE[plan], joined: day(12 + i) };
  }),
];

export const TXNS: Txn[] = [
  { id: 'INV-2048', who: 'Freya Lund', avatar: 'a12', what: 'Enterprise · annual', amount: 10680, date: '2026-12-07', state: 'Paid' },
  { id: 'INV-2047', who: 'Marcus Chen', avatar: 'a2', what: 'Pro · monthly', amount: 244, date: '2026-12-07', state: 'Paid' },
  { id: 'INV-2046', who: 'Hannah Weiss', avatar: 'a7', what: 'Starter · monthly', amount: 49, date: '2026-12-06', state: 'Pending' },
  { id: 'INV-2045', who: 'Rafael Ortiz', avatar: 'a5', what: 'Enterprise · monthly', amount: 890, date: '2026-12-05', state: 'Paid' },
  { id: 'INV-2044', who: 'Leon Fischer', avatar: 'a11', what: 'Pro · monthly', amount: -244, date: '2026-12-04', state: 'Refunded' },
  { id: 'INV-2043', who: 'Paolo Greco', avatar: 'a9', what: 'Pro · monthly', amount: 244, date: '2026-12-03', state: 'Paid' },
];

// daily revenue for 90 days, deterministic
export const DAILY: { d: string; v: number }[] = Array.from({ length: 90 }, (_, i) => {
  const base = 1900 + i * 26 + Math.sin(i / 6) * 420 + Math.sin(i * 1.7) * 160;
  return { d: new Date(Date.UTC(2026, 8, 10) + i * 864e5).toISOString().slice(0, 10), v: Math.round(base) };
});
export const MONTHLY = [2300, 3300, 3800, 6200, 2500, 5700, 7300, 6600, 600, 4700, 3800, 8100];
export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// orders heat: rows 9am..3pm, cols Mon..Sun
export const HEAT = [
  [80, 120, 150, 300, 140, 90, 60],
  [140, 220, 260, 700, 260, 180, 120],
  [220, 650, 700, 1200, 680, 620, 260],
  [260, 720, 1100, 2400, 900, 760, 640],
  [700, 800, 1300, 2300, 1400, 1250, 300],
  [200, 260, 760, 1500, 640, 260, 220],
  [120, 140, 200, 900, 160, 120, 90],
];
export const GROWTH = Array.from({ length: 12 }, (_, i) => Math.round(900 + i * 420 + Math.sin(i / 1.5) * 300));
