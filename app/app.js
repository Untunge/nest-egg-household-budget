// Nest Egg — the household budget app itself.
//
// One page, six views reached by the sidebar links (hash routes):
// Dashboard, Transactions, Categories, Goals, Planner and Guide.
// All figures come from app/data.js; every control on the page works:
// add, edit and delete entries, set monthly limits, fund goals, and
// plan a month with the 50/30/20 split. Nothing here talks to a server.

import {
  CATEGORIES,
  EXAMPLE_TREND,
  availableMonths,
  categoryColor,
  categoryLabel,
  loadState,
  money,
  monthLabel,
  monthOf,
  prettyDate,
  resetExample,
  saveState,
  spentByCategory,
  sumBy,
} from './data.js';
import { drawBars, drawDonut } from './charts.js';

const state = loadState();
const root = document.getElementById('view');
const monthSelect = document.getElementById('month-select');
let editingId = null;

function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function route() {
  const hash = window.location.hash || '#/dashboard';
  const name = hash.replace(/^#\//, '').split('/')[0];
  return ['dashboard', 'transactions', 'categories', 'goals', 'planner', 'guide'].includes(name)
    ? name
    : 'dashboard';
}

function monthTransactions() {
  return state.transactions.filter((t) => monthOf(t.date) === state.month);
}

function fillMonthSelect() {
  const months = availableMonths(state.transactions);
  monthSelect.innerHTML = months
    .map((m) => `<option value="${m}"${m === state.month ? ' selected' : ''}>${monthLabel(m)}</option>`)
    .join('');
}

function setMonth(month) {
  if (availableMonths(state.transactions).includes(month)) {
    state.month = month;
    saveState(state);
  }
}

function budgetStatus(spent, limit) {
  if (limit <= 0) return { pct: 0, tone: '' };
  const pct = Math.round((spent / limit) * 100);
  return { pct, tone: pct > 100 ? 'over' : pct >= 80 ? 'near' : '' };
}

function progressBar(spent, limit) {
  const { pct, tone } = budgetStatus(spent, limit);
  const shown = Math.min(pct, 100);
  return `<div class="bar-track" role="img" aria-label="${pct}% of budget used">
      <div class="bar-fill ${tone}" style="width:${shown}%"></div>
    </div>
    <div class="bar-row"><span class="spent">${money(spent)}</span>
    <span class="muted">of ${money(limit)} · ${pct}%</span></div>`;
}

// ---------------- Dashboard ----------------

function viewDashboard() {
  const txs = monthTransactions();
  const income = sumBy(txs, 'income');
  const spent = sumBy(txs, 'expense');
  const left = income - spent;
  const rate = income > 0 ? Math.round(((income - spent) / income) * 100) : 0;
  const byCat = spentByCategory(txs);
  const top = Object.entries(byCat)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  const recent = [...txs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const over = CATEGORIES.filter((c) => (byCat[c.key] || 0) > (state.budgets[c.key] || 0));

  return `
  <div class="section-head"><div>
    <h1>Dashboard — ${monthLabel(state.month)}</h1>
    <p>How the household's money is doing this month, at a glance.</p>
  </div></div>

  <div class="grid grid-4">
    <div class="card"><div class="stat-label">Money in</div>
      <div class="stat-value good">${money(income)}</div>
      <div class="stat-sub">${txs.filter((t) => t.kind === 'income').length} paydays &amp; income entries</div></div>
    <div class="card"><div class="stat-label">Money out</div>
      <div class="stat-value bad">${money(spent)}</div>
      <div class="stat-sub">${txs.filter((t) => t.kind === 'expense').length} spending entries</div></div>
    <div class="card"><div class="stat-label">Left over</div>
      <div class="stat-value ${left >= 0 ? 'good' : 'bad'}">${money(left)}</div>
      <div class="stat-sub">${rate}% of income kept this month</div></div>
    <div class="card"><div class="stat-label">Savings rate</div>
      <div class="stat-value ${rate >= 20 ? 'good' : 'warn'}">${rate}%</div>
      <div class="stat-sub">${rate >= 20 ? 'On track — 20% or more is the goal' : 'Below the 20% goal — see the Planner'}</div></div>
  </div>

  <div class="grid grid-2">
    <section class="card" aria-label="Spending by category">
      <h2>Where the money went</h2>
      <div class="chart-box"><canvas id="donut" class="chart" height="240" role="img"
        aria-label="Donut chart of spending by category"></canvas></div>
      <ul class="legend">${top.map(([key, value]) => `
        <li><span class="dot" style="background:${categoryColor(key)}"></span>
        ${categoryLabel(key)} — ${money(value)}</li>`).join('')}</ul>
    </section>
    <section class="card" aria-label="Income and spending trend">
      <h2>Six-month trend</h2>
      <div class="chart-box wide"><canvas id="bars" class="chart" height="260" role="img"
        aria-label="Bar chart of income and spending for the last six months"></canvas></div>
      <p class="muted" style="margin-top:0.6rem">
        <span class="dot" style="background:#2f6f5e"></span> Income &nbsp;
        <span class="dot" style="background:#c98a2e"></span> Spending — income stays
        steady month to month while spending moves with the season.</p>
    </section>
  </div>

  <div class="grid grid-2">
    <section class="card" aria-label="Budget check">
      <h2>Budget check</h2>
      ${over.length === 0
        ? '<p class="good"><strong>All categories inside their limits.</strong> Nothing is over budget this month.</p>'
        : `<p class="bad"><strong>Over budget:</strong> ${over.map((c) => categoryLabel(c.key)).join(', ')}.
           Small trims there free up money for savings.</p>`}
      ${CATEGORIES.filter((c) => (byCat[c.key] || 0) > 0)
        .sort((a, b) => (byCat[b.key] || 0) - (byCat[a.key] || 0))
        .slice(0, 4)
        .map((c) => `<div style="margin-bottom:0.7rem"><div class="bar-row">
          <span><strong>${categoryLabel(c.key)}</strong></span></div>
          ${progressBar(byCat[c.key] || 0, state.budgets[c.key] || 0)}</div>`)
        .join('')}
      <p><a href="#/categories">See all category budgets →</a></p>
    </section>
    <section class="card" aria-label="Recent transactions">
      <h2>Latest entries</h2>
      ${recent.length === 0
        ? '<p class="empty">No entries this month yet.</p>'
        : `<table><thead><tr><th>Date</th><th>What</th><th class="amount">Amount</th></tr></thead><tbody>
          ${recent.map((t) => `<tr class="${t.kind}-amount">
            <td>${prettyDate(t.date)}</td><td>${escapeHtml(t.note)}</td>
            <td class="amount">${t.kind === 'expense' ? '−' : '+'}${money(t.amount)}</td></tr>`).join('')}
          </tbody></table>`}
      <p><a href="#/transactions">All transactions →</a></p>
    </section>
  </div>`;
}

function paintDashboard() {
  const donut = document.getElementById('donut');
  if (donut) {
    const byCat = spentByCategory(monthTransactions(), state.month);
    const slices = Object.entries(byCat)
      .map(([key, value]) => ({ label: categoryLabel(key), value, color: categoryColor(key) }))
      .sort((a, b) => b.value - a.value);
    drawDonut(donut, slices);
  }
  const bars = document.getElementById('bars');
  if (bars) {
    drawBars(bars, EXAMPLE_TREND.map((r) => ({ label: r.month.split(' ')[0], income: r.income, spent: r.spent })));
  }
}

// ---------------- Transactions ----------------

function transactionRow(t) {
  return `<tr class="${t.kind}-amount">
    <td>${prettyDate(t.date)}</td>
    <td>${escapeHtml(t.note)}<br><span class="cat">${categoryLabel(t.category)}</span></td>
    <td class="amount">${t.kind === 'expense' ? '−' : '+'}${money(t.amount)}</td>
    <td><button class="btn ghost small" data-edit="${t.id}">Edit</button>
        <button class="btn danger small" data-delete="${t.id}">Delete</button></td>
  </tr>`;
}

function viewTransactions() {
  const filterKind = document.getElementById('flt-kind')?.value || 'all';
  const filterCat = document.getElementById('flt-cat')?.value || 'all';
  const query = (document.getElementById('flt-q')?.value || '').toLowerCase();
  let txs = [...monthTransactions()].sort((a, b) => b.date.localeCompare(a.date));
  if (filterKind !== 'all') txs = txs.filter((t) => t.kind === filterKind);
  if (filterCat !== 'all') txs = txs.filter((t) => t.category === filterCat);
  if (query) txs = txs.filter((t) => t.note.toLowerCase().includes(query));
  const income = sumBy(monthTransactions(), 'income');
  const spent = sumBy(monthTransactions(), 'expense');
  const editing = editingId ? state.transactions.find((t) => t.id === editingId) : null;

  return `
  <div class="section-head"><div>
    <h1>Transactions — ${monthLabel(state.month)}</h1>
    <p>${monthTransactions().length} entries · ${money(income)} in, ${money(spent)} out.</p>
  </div></div>

  <section class="card" aria-label="Add a transaction">
    <h2>${editing ? 'Edit entry' : 'Add an entry'}</h2>
    <form id="tx-form">
      <div class="row">
        <div class="field"><label for="f-date">Date</label>
          <input id="f-date" type="date" required value="${editing ? editing.date : state.month + '-28'}"></div>
        <div class="field"><label for="f-kind">Type</label>
          <select id="f-kind">
            <option value="expense"${editing && editing.kind === 'expense' ? ' selected' : ''}>Spending</option>
            <option value="income"${editing && editing.kind === 'income' ? ' selected' : ''}>Income</option>
          </select></div>
        <div class="field"><label for="f-cat">Category</label>
          <select id="f-cat">${CATEGORIES.map((c) =>
            `<option value="${c.key}"${editing && editing.category === c.key ? ' selected' : ''}>${c.label}</option>`).join('')}
          </select></div>
        <div class="field"><label for="f-amount">Amount ($)</label>
          <input id="f-amount" type="number" min="0.01" step="0.01" required
            value="${editing ? editing.amount : ''}" placeholder="0.00"></div>
      </div>
      <div class="row">
        <div class="field"><label for="f-note">What was it?</label>
          <input id="f-note" type="text" required maxlength="120"
            value="${editing ? escapeHtml(editing.note) : ''}" placeholder="e.g. Weekly shop — GreenMart"></div>
      </div>
      <button class="btn" type="submit">${editing ? 'Save changes' : 'Add entry'}</button>
      ${editing ? '<button class="btn ghost" type="button" id="cancel-edit">Cancel</button>' : ''}
    </form>
  </section>

  <section class="card" aria-label="Filter transactions">
    <div class="toolbar">
      <div class="field"><label for="flt-kind">Show</label>
        <select id="flt-kind">
          <option value="all">Everything</option>
          <option value="income"${filterKind === 'income' ? ' selected' : ''}>Income only</option>
          <option value="expense"${filterKind === 'expense' ? ' selected' : ''}>Spending only</option>
        </select></div>
      <div class="field"><label for="flt-cat">Category</label>
        <select id="flt-cat"><option value="all">All categories</option>
          ${CATEGORIES.map((c) => `<option value="${c.key}"${filterCat === c.key ? ' selected' : ''}>${c.label}</option>`).join('')}
        </select></div>
      <div class="field"><label for="flt-q">Search</label>
        <input id="flt-q" type="search" value="${escapeHtml(document.getElementById('flt-q')?.value || '')}" placeholder="Search notes…"></div>
    </div>
    <div class="table-scroll">
    ${txs.length === 0
      ? '<p class="empty">No entries match these filters.</p>'
      : `<table><thead><tr><th>Date</th><th>What</th><th class="amount">Amount</th><th>Actions</th></tr></thead>
        <tbody>${txs.map(transactionRow).join('')}</tbody></table>`}
    </div>
  </section>`;
}

function bindTransactions() {
  const form = document.getElementById('tx-form');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const date = document.getElementById('f-date').value;
      const kind = document.getElementById('f-kind').value;
      const category = document.getElementById('f-cat').value;
      const amount = Number(document.getElementById('f-amount').value);
      const note = document.getElementById('f-note').value.trim();
      if (!date || !note || !(amount > 0)) return;
      if (editingId) {
        const entry = state.transactions.find((t) => t.id === editingId);
        if (entry) Object.assign(entry, { date, kind, category, amount, note });
        editingId = null;
      } else {
        state.transactions.push({
          id: 'u' + Date.now().toString(36),
          date, kind, category, amount, note,
        });
        state.month = monthOf(date);
      }
      state.example = false;
      saveState(state);
      fillMonthSelect();
      render();
    });
  }
  const cancel = document.getElementById('cancel-edit');
  if (cancel) cancel.addEventListener('click', () => { editingId = null; render(); });
  for (const button of document.querySelectorAll('[data-edit]')) {
    button.addEventListener('click', () => { editingId = button.dataset.edit; render(); });
  }
  for (const button of document.querySelectorAll('[data-delete]')) {
    button.addEventListener('click', () => {
      state.transactions = state.transactions.filter((t) => t.id !== button.dataset.delete);
      state.example = false;
      saveState(state);
      fillMonthSelect();
      render();
    });
  }
  for (const id of ['flt-kind', 'flt-cat']) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', render);
  }
  const q = document.getElementById('flt-q');
  if (q) q.addEventListener('input', () => {
    // Re-render the list only, keeping the search box focused.
    const pos = q.selectionStart;
    render();
    const again = document.getElementById('flt-q');
    if (again) { again.focus(); again.setSelectionRange(pos, pos); }
  });
}

// ---------------- Categories ----------------

function viewCategories() {
  const byCat = spentByCategory(monthTransactions(), state.month);
  const totalLimit = CATEGORIES.reduce((s, c) => s + (state.budgets[c.key] || 0), 0);
  const totalSpent = Object.values(byCat).reduce((s, v) => s + v, 0);
  return `
  <div class="section-head"><div>
    <h1>Category budgets — ${monthLabel(state.month)}</h1>
    <p>Monthly limits for each part of household spending. ${money(totalSpent)} of
    ${money(totalLimit)} budgeted so far this month.</p>
  </div></div>
  <div class="grid grid-2">
    ${CATEGORIES.map((c) => {
      const spent = byCat[c.key] || 0;
      const limit = state.budgets[c.key] || 0;
      const { pct, tone } = budgetStatus(spent, limit);
      return `<section class="card" aria-label="${c.label} budget">
        <div class="goal-head"><h2>${c.label}</h2>
        <span class="goal-pct ${tone === 'over' ? 'bad' : ''}">${pct}%</span></div>
        ${progressBar(spent, limit)}
        <p class="muted">${tone === 'over'
          ? `Over by ${money(spent - limit)} — trim next week or move money from another category.`
          : pct === 100
            ? 'Right at the limit — no room left in this category this month.'
            : tone === 'near'
            ? 'Near the limit — a few careful days will keep it inside.'
            : `${money(limit - spent)} still available this month.`}</p>
        <form class="budget-form" data-cat="${c.key}">
          <div class="row">
            <div class="field"><label for="limit-${c.key}">Monthly limit ($)</label>
              <input id="limit-${c.key}" name="limit" type="number" min="0" step="1" value="${limit}"></div>
            <div class="field" style="flex:0 0 auto; justify-content:flex-end">
              <button class="btn ghost small" type="submit">Save limit</button></div>
          </div>
        </form>
      </section>`;
    }).join('')}
  </div>
  <section class="card"><h2>How limits work</h2>
    <p>A limit is a promise to your future self, not a punishment. Set each category
    from last month's real spending, then shave a little where it hurts least.
    If one category runs over, move money from another — never from savings —
    and write down why, so next month's limit is smarter.</p></section>`;
}

function bindCategories() {
  for (const form of document.querySelectorAll('.budget-form')) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = Number(form.limit.value);
      if (Number.isFinite(value) && value >= 0) {
        state.budgets[form.dataset.cat] = value;
        state.example = false;
        saveState(state);
        render();
      }
    });
  }
}

// ---------------- Goals ----------------

function viewGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return `
  <div class="section-head"><div>
    <h1>Savings goals</h1>
    <p>${money(totalSaved)} saved toward ${money(totalTarget)} of goals — every dollar
    here is money already set aside, not money still to find.</p>
  </div></div>
  <div class="grid grid-2">
    ${state.goals.map((g) => {
      const pct = g.target > 0 ? Math.round((g.saved / g.target) * 100) : 0;
      return `<section class="card" aria-label="Goal: ${escapeHtml(g.name)}">
        <div class="goal-head"><h2>${escapeHtml(g.name)}</h2><span class="goal-pct">${pct}%</span></div>
        <p class="goal-note">${escapeHtml(g.note)}</p>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.min(pct, 100)}%"></div></div>
        <div class="bar-row"><span class="spent">${money(g.saved)} saved</span>
        <span class="muted">target ${money(g.target)} · ${money(g.target - g.saved)} to go</span></div>
        <form class="fund-form" data-goal="${g.id}">
          <div class="row">
            <div class="field"><label for="add-${g.id}">Add money ($)</label>
              <input id="add-${g.id}" name="amount" type="number" min="1" step="1" placeholder="50"></div>
            <div class="field" style="flex:0 0 auto; justify-content:flex-end">
              <button class="btn small" type="submit">Add to goal</button></div>
          </div>
        </form>
      </section>`;
    }).join('')}
  </div>
  <section class="card" aria-label="Add a savings goal">
    <h2>Start a new goal</h2>
    <form id="goal-form">
      <div class="row">
        <div class="field"><label for="g-name">Goal name</label>
          <input id="g-name" type="text" required maxlength="60" placeholder="e.g. New bike for Ben"></div>
        <div class="field"><label for="g-target">Target amount ($)</label>
          <input id="g-target" type="number" min="1" step="1" required placeholder="500"></div>
        <div class="field"><label for="g-saved">Already saved ($)</label>
          <input id="g-saved" type="number" min="0" step="1" value="0"></div>
      </div>
      <div class="row"><div class="field"><label for="g-note">Why this goal? (optional)</label>
        <input id="g-note" type="text" maxlength="140" placeholder="What it is for"></div></div>
      <button class="btn" type="submit">Create goal</button>
    </form>
  </section>`;
}

function bindGoals() {
  for (const form of document.querySelectorAll('.fund-form')) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Number(form.amount.value);
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      if (goal && amount > 0) {
        goal.saved += amount;
        state.example = false;
        saveState(state);
        render();
      }
    });
  }
  const form = document.getElementById('goal-form');
  if (form) {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = document.getElementById('g-name').value.trim();
      const target = Number(document.getElementById('g-target').value);
      const saved = Number(document.getElementById('g-saved').value) || 0;
      const note = document.getElementById('g-note').value.trim();
      if (!name || !(target > 0)) return;
      state.goals.push({ id: 'g' + Date.now().toString(36), name, target, saved, note });
      state.example = false;
      saveState(state);
      render();
    });
  }
}

// ---------------- Planner ----------------

function planRows(pay) {
  return [
    { name: 'Needs — rent, groceries, bills, transport', share: 50, amount: pay * 0.5,
      detail: 'The must-pays. If needs pass 50%, look for a cheaper bill before cutting fun.' },
    { name: 'Wants — eating out, fun, treats', share: 30, amount: pay * 0.3,
      detail: 'The nice-to-haves. This is the easiest place to trim when a goal matters more.' },
    { name: 'Savings & extra debt payments', share: 20, amount: pay * 0.2,
      detail: 'Future you first: emergency fund, then goals, then extra debt payments.' },
  ];
}

function planResultsHtml(pay) {
  if (!(pay > 0)) return '<p class="empty">Enter your take-home pay to see the split.</p>';
  const rows = planRows(pay);
  return `<div class="grid grid-3">
      ${rows.map((r) => `<div class="card" style="margin-bottom:0">
        <div class="stat-label">${r.share}% · ${r.name.split(' — ')[0]}</div>
        <div class="stat-value">${money(r.amount)}</div>
        <p class="muted">${r.name.split(' — ')[1] || ''}</p>
        <p>${r.detail}</p></div>`).join('')}
    </div>`;
}

function viewPlanner() {
  const pay = sumBy(monthTransactions(), 'income');
  return `
  <div class="section-head"><div>
    <h1>Monthly planner — the 50/30/20 rule</h1>
    <p>A simple split for take-home pay: half for needs, three tenths for wants,
    two tenths for savings. Adjust it to your household — the habit matters more than the exact numbers.</p>
  </div></div>
  <section class="card" aria-label="Plan your pay">
    <div class="row">
      <div class="field"><label for="plan-pay">Monthly take-home pay ($)</label>
        <input id="plan-pay" type="number" min="0" step="1" value="${pay}"
          placeholder="e.g. ${pay}"></div>
      <div class="field" style="flex:0 0 auto; justify-content:flex-end">
        <button class="btn" type="button" id="plan-use">Use this month's income</button></div>
    </div>
    <div id="plan-result">${planResultsHtml(pay)}</div>
  </section>
  <section class="card"><h2>A month that works, in five steps</h2>
    <ol class="tip-list">
      <li><strong>Pay yourself first.</strong> Move the savings share out on payday, before spending starts.</li>
      <li><strong>Give every dollar a job.</strong> Set a limit for each category on the Categories page.</li>
      <li><strong>Check in weekly.</strong> Ten minutes on Sunday beats a nasty surprise on the 28th.</li>
      <li><strong>Keep one small treat.</strong> A budget with zero fun is a budget nobody keeps.</li>
      <li><strong>Review monthly.</strong> One category always surprises — fix next month's limit, not yourself.</li>
    </ol></section>`;
}

function bindPlanner() {
  const input = document.getElementById('plan-pay');
  const result = document.getElementById('plan-result');
  if (input && result) {
    // Update only the results, so typing never loses focus.
    input.addEventListener('input', () => {
      result.innerHTML = planResultsHtml(Number(input.value) || 0);
    });
  }
  const use = document.getElementById('plan-use');
  if (use) {
    use.addEventListener('click', () => {
      const inputNow = document.getElementById('plan-pay');
      const resultNow = document.getElementById('plan-result');
      const income = sumBy(monthTransactions(), 'income');
      if (inputNow) inputNow.value = income;
      if (resultNow) resultNow.innerHTML = planResultsHtml(income);
    });
  }
}

// ---------------- Guide ----------------

function viewGuide() {
  return `
  <div class="section-head"><div>
    <h1>How to run a household budget</h1>
    <p>Short, practical guidance — no jargon, no lectures. Built for a family
    keeping track of real money in a real month.</p>
  </div></div>
  <section class="card"><h2>Start here</h2>
    <ol class="tip-list">
      <li><strong>Write down what comes in.</strong> Paydays first, then anything extra — market stalls, refunds, side work.</li>
      <li><strong>Write down what goes out.</strong> Every coffee counts for the first month; you cannot fix what you cannot see.</li>
      <li><strong>Sort spending into categories</strong> — housing, groceries, transport, and the rest — and give each a monthly limit.</li>
      <li><strong>Check the Dashboard weekly.</strong> The budget check shows which categories are close to their limit.</li>
      <li><strong>Save for named goals</strong> — an emergency fund first, then the things the family wants.</li>
    </ol></section>
  <section class="card"><h2>Common traps</h2>
    <ul class="tip-list">
      <li><strong>The forgotten yearly bills.</strong> Car insurance, school fees, holidays — divide yearly costs by 12 and save monthly.</li>
      <li><strong>Two budgets, one household.</strong> If two people spend from the same money, both need to see the same page.</li>
      <li><strong>Guessing instead of measuring.</strong> “About $400 on food” is usually $550. Track one month honestly first.</li>
      <li><strong>All-or-nothing thinking.</strong> One bad week does not ruin a budget — adjust the limit and carry on.</li>
    </ul></section>
  <section class="card"><h2>Your data stays yours</h2>
    <p>Everything you add is saved only in this browser, on this device — nothing
    is sent anywhere. Use <button class="btn danger small" type="button" id="reset-data">Reset to the example data</button>
    any time to start over with the fictional Rivera household figures.</p></section>`;
}

function bindGuide() {
  const reset = document.getElementById('reset-data');
  if (reset) {
    reset.addEventListener('click', () => {
      const fresh = resetExample();
      state.transactions = fresh.transactions;
      state.budgets = fresh.budgets;
      state.goals = fresh.goals;
      state.month = fresh.month;
      editingId = null;
      fillMonthSelect();
      render();
    });
  }
}

// ---------------- Render ----------------

const VIEWS = {
  dashboard: { html: viewDashboard, paint: paintDashboard },
  transactions: { html: viewTransactions, bind: bindTransactions },
  categories: { html: viewCategories, bind: bindCategories },
  goals: { html: viewGoals, bind: bindGoals },
  planner: { html: viewPlanner, bind: bindPlanner },
  guide: { html: viewGuide, bind: bindGuide },
};

function render() {
  const name = route();
  const view = VIEWS[name];
  root.innerHTML = view.html();
  document.querySelectorAll('.nav a').forEach((link) => {
    if (link.getAttribute('href') === '#/' + name) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (view.bind) view.bind();
  if (view.paint) view.paint();
  const banner = document.getElementById('example-banner');
  if (banner) banner.hidden = !state.example;
}

monthSelect.addEventListener('change', () => { setMonth(monthSelect.value); render(); });
window.addEventListener('hashchange', render);
window.addEventListener('resize', () => { if (route() === 'dashboard') paintDashboard(); });
fillMonthSelect();
render();
