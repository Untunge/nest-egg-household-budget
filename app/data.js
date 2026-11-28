// Nest Egg — example household data and state helpers.
//
// Everything in this file is fictional example data for one imaginary
// household, the Rivera family, so the site opens with real-looking
// figures instead of empty tables. Nothing here is anyone's real money:
// the amounts were made up for the demo, and the dashboard says so.
// The app keeps the household's own entries in the browser's local
// storage when it can; if storage is unavailable it just uses this
// example data in memory.

export const CATEGORIES = [
  { key: 'housing', label: 'Housing', color: '#2f6f5e' },
  { key: 'groceries', label: 'Groceries', color: '#4c9a6c' },
  { key: 'transport', label: 'Transport', color: '#c98a2e' },
  { key: 'utilities', label: 'Utilities', color: '#4a7ba6' },
  { key: 'dining', label: 'Dining out', color: '#b85c4a' },
  { key: 'fun', label: 'Fun & leisure', color: '#8a6fb8' },
  { key: 'health', label: 'Health', color: '#c25e8a' },
  { key: 'clothing', label: 'Clothing', color: '#6b7f8f' },
  { key: 'school', label: 'School & kids', color: '#7a9e4b' },
  { key: 'savings', label: 'Savings', color: '#2f6f5e' },
  { key: 'other', label: 'Other', color: '#9a9a8a' },
];

export function categoryLabel(key) {
  const found = CATEGORIES.find((c) => c.key === key);
  return found ? found.label : 'Other';
}

export function categoryColor(key) {
  const found = CATEGORIES.find((c) => c.key === key);
  return found ? found.color : '#9a9a8a';
}

// Monthly budget limits for the example household, in dollars.
export const EXAMPLE_BUDGETS = {
  housing: 1450,
  groceries: 620,
  transport: 280,
  utilities: 240,
  dining: 180,
  fun: 150,
  health: 120,
  clothing: 100,
  school: 220,
  savings: 600,
  other: 80,
};

// Six months of totals, for the trend chart (Jun–Nov 2026).
export const EXAMPLE_TREND = [
  { month: 'Jun 2026', income: 5120, spent: 3980 },
  { month: 'Jul 2026', income: 5270, spent: 4210 },
  { month: 'Aug 2026', income: 5195, spent: 3890 },
  { month: 'Sep 2026', income: 5340, spent: 4055 },
  { month: 'Oct 2026', income: 5215, spent: 3103 },
  { month: 'Nov 2026', income: 5335, spent: 3858 },
];

export const EXAMPLE_GOALS = [
  {
    id: 'g1',
    name: 'Emergency fund',
    note: 'Three months of essential spending, kept in a separate savings account.',
    target: 10000,
    saved: 6400,
  },
  {
    id: 'g2',
    name: 'Summer road trip',
    note: 'Two weeks visiting family: fuel, stays and food on the road.',
    target: 2400,
    saved: 1150,
  },
  {
    id: 'g3',
    name: 'New washing machine',
    note: 'The old one leaks; replacing it before it floods the laundry room.',
    target: 650,
    saved: 480,
  },
];

// One entry: { id, date, kind: 'income' | 'expense', category, note, amount }.
// Dates are ISO strings; amounts are dollars.
function tx(id, date, kind, category, note, amount) {
  return { id, date, kind, category, note, amount };
}

export const EXAMPLE_TRANSACTIONS = [
  // ---- November 2026 income ----
  tx('t01', '2026-11-01', 'income', 'other', 'Payday — Mara (nurse, day shift)', 2850),
  tx('t02', '2026-11-01', 'income', 'other', 'Payday — Luis (delivery driver)', 1980),
  tx('t03', '2026-11-14', 'income', 'other', 'Weekend market stall — jam & preserves', 420),
  tx('t04', '2026-11-21', 'income', 'other', 'Refund — returned online order', 85),
  // ---- November 2026 expenses ----
  tx('t05', '2026-11-01', 'expense', 'housing', 'Rent — November', 1450),
  tx('t06', '2026-11-02', 'expense', 'groceries', 'Weekly shop — GreenMart', 148),
  tx('t07', '2026-11-03', 'expense', 'transport', 'Fuel — family car', 52),
  tx('t08', '2026-11-03', 'expense', 'utilities', 'Electricity bill', 96),
  tx('t09', '2026-11-04', 'expense', 'school', 'School lunches — Sofia & Ben', 64),
  tx('t10', '2026-11-05', 'expense', 'dining', 'Pizza night — family treat', 38),
  tx('t11', '2026-11-06', 'expense', 'groceries', 'Weekly shop — GreenMart', 132),
  tx('t12', '2026-11-07', 'expense', 'fun', 'Cinema — two adults, two kids', 46),
  tx('t13', '2026-11-08', 'expense', 'transport', 'Bus passes — monthly top-up', 88),
  tx('t14', '2026-11-09', 'expense', 'utilities', 'Water bill', 41),
  tx('t15', '2026-11-10', 'expense', 'groceries', 'Weekly shop — GreenMart', 156),
  tx('t16', '2026-11-11', 'expense', 'health', 'Pharmacy — allergy medicine', 27),
  tx('t17', '2026-11-12', 'expense', 'clothing', 'Winter coats — kids', 74),
  tx('t18', '2026-11-13', 'expense', 'dining', 'Lunch out with friends', 24),
  tx('t19', '2026-11-14', 'expense', 'savings', 'Auto-transfer to emergency fund', 300),
  tx('t20', '2026-11-15', 'expense', 'transport', 'Fuel — family car', 48),
  tx('t21', '2026-11-16', 'expense', 'groceries', 'Weekly shop — GreenMart', 141),
  tx('t22', '2026-11-17', 'expense', 'utilities', 'Internet & phone', 89),
  tx('t23', '2026-11-18', 'expense', 'school', 'School trip — science museum', 52),
  tx('t24', '2026-11-19', 'expense', 'fun', 'Board game for family night', 32),
  tx('t25', '2026-11-20', 'expense', 'health', 'Dentist check-up — Ben', 65),
  tx('t26', '2026-11-21', 'expense', 'groceries', 'Weekly shop + Thanksgiving extras', 187),
  tx('t27', '2026-11-22', 'expense', 'dining', 'Takeaway — busy Saturday', 41),
  tx('t28', '2026-11-23', 'expense', 'transport', 'Car service — oil & filters', 96),
  tx('t29', '2026-11-24', 'expense', 'savings', 'Auto-transfer to road trip fund', 150),
  tx('t30', '2026-11-25', 'expense', 'other', 'Gift — birthday present for aunt', 35),
  tx('t31', '2026-11-26', 'expense', 'groceries', 'Weekly shop — GreenMart', 129),
  tx('t32', '2026-11-27', 'expense', 'fun', 'Streaming subscription — monthly', 15),
  tx('t33', '2026-11-28', 'expense', 'clothing', 'Shoes — Sofia', 42),
  // ---- October 2026 (so the month switcher has a second month) ----
  tx('t40', '2026-10-01', 'income', 'other', 'Payday — Mara (nurse, day shift)', 2850),
  tx('t41', '2026-10-01', 'income', 'other', 'Payday — Luis (delivery driver)', 1980),
  tx('t42', '2026-10-15', 'income', 'other', 'Weekend market stall — jam & preserves', 385),
  tx('t43', '2026-10-01', 'expense', 'housing', 'Rent — October', 1450),
  tx('t44', '2026-10-03', 'expense', 'groceries', 'Weekly shop — GreenMart', 152),
  tx('t45', '2026-10-06', 'expense', 'transport', 'Fuel — family car', 55),
  tx('t46', '2026-10-07', 'expense', 'utilities', 'Electricity bill', 102),
  tx('t47', '2026-10-10', 'expense', 'groceries', 'Weekly shop — GreenMart', 138),
  tx('t48', '2026-10-12', 'expense', 'dining', 'Birthday dinner out', 67),
  tx('t49', '2026-10-14', 'expense', 'savings', 'Auto-transfer to emergency fund', 300),
  tx('t50', '2026-10-16', 'expense', 'school', 'School supplies — new term', 88),
  tx('t51', '2026-10-18', 'expense', 'groceries', 'Weekly shop — GreenMart', 144),
  tx('t52', '2026-10-21', 'expense', 'transport', 'Bus passes — monthly top-up', 88),
  tx('t53', '2026-10-24', 'expense', 'fun', 'Zoo tickets — family day out', 58),
  tx('t54', '2026-10-26', 'expense', 'groceries', 'Weekly shop — GreenMart', 149),
  tx('t55', '2026-10-28', 'expense', 'health', 'Eye test — Mara', 45),
  tx('t56', '2026-10-29', 'expense', 'savings', 'Auto-transfer to road trip fund', 150),
  tx('t57', '2026-10-30', 'expense', 'utilities', 'Internet & phone', 89),
  tx('t58', '2026-10-31', 'expense', 'other', 'Halloween pumpkins & sweets', 28),
];

const STORAGE_KEY = 'nest-egg-household-v1';

function freshState() {
  return {
    budgets: { ...EXAMPLE_BUDGETS },
    goals: EXAMPLE_GOALS.map((g) => ({ ...g })),
    transactions: EXAMPLE_TRANSACTIONS.map((t) => ({ ...t })),
    month: '2026-11',
    example: true,
  };
}

export function loadState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.transactions)) return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the site still works in memory.
  }
}

export function resetExample() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Nothing to clear.
  }
  return freshState();
}

// ---- Small money helpers shared by the views ----

export function money(amount) {
  const sign = amount < 0 ? '-' : '';
  const value = Math.abs(amount);
  return sign + '$' + value.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function monthLabel(isoMonth) {
  const [year, month] = isoMonth.split('-').map(Number);
  return new Date(year, month - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

export function monthOf(dateIso) {
  return dateIso.slice(0, 7);
}

export function prettyDate(dateIso) {
  const [year, month, day] = dateIso.split('-').map(Number);
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function sumBy(transactions, kind, month) {
  return transactions
    .filter((t) => t.kind === kind && (!month || monthOf(t.date) === month))
    .reduce((total, t) => total + t.amount, 0);
}

export function spentByCategory(transactions, month) {
  const totals = {};
  for (const t of transactions) {
    if (t.kind !== 'expense') continue;
    if (month && monthOf(t.date) !== month) continue;
    totals[t.category] = (totals[t.category] || 0) + t.amount;
  }
  return totals;
}

export function availableMonths(transactions) {
  const months = [...new Set(transactions.map((t) => monthOf(t.date)))];
  months.sort().reverse();
  return months;
}
