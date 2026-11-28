// Rand & Sense — all interaction for the budget site.
// Plain ES module, no libraries, no network: every figure comes from data.js.
import { IES, PRICES, RULE_503020, PLANNER_CATEGORIES, PRESETS, SOURCES } from './data.js';

const $ = (id) => document.getElementById(id);
const fmtNum = (n, dec) => {
  const [int, frac] = n.toFixed(dec).split('.');
  return int.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (dec ? ',' + frac : '');
};
const rand = (n) => 'R' + fmtNum(Math.round(n), 0);
const rand2 = (n) => 'R' + fmtNum(n, 2);
const pct = (n) => n.toFixed(1).replace('.', ',') + '%';
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/* ---------------- routing ---------------- */
const VIEWS = ['overview', 'planner', 'prices', 'goals', 'debt', 'sources'];
function route() {
  const name = (location.hash.replace(/^#\/?/, '') || 'overview').split('/')[0];
  const view = VIEWS.includes(name) ? name : 'overview';
  for (const v of VIEWS) {
    const el = $('view-' + v);
    if (el) el.hidden = v !== view;
  }
  document.querySelectorAll('nav a').forEach((a) => {
    a.classList.toggle('active', a.dataset.nav === view);
  });
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

/* ---------------- overview charts ---------------- */
const BAR_COLORS = ['#0e6b3a', '#2e8b57', '#c9a227', '#5b8c6a', '#9aa5a0'];
function barChart(container, rows, maxValue) {
  // rows: [{label, value, note}] — horizontal bars with value labels.
  const W = 880, rowH = 44, pad = 8;
  const H = rows.length * rowH + pad * 2;
  const labelW = 250, valueW = 90;
  const barW = W - labelW - valueW - 20;
  let svg = `<svg viewBox="0 0 ${W} ${H}" role="img">`;
  rows.forEach((r, i) => {
    const y = pad + i * rowH;
    const w = Math.max(4, (r.value / maxValue) * barW);
    svg += `<text x="0" y="${y + 22}" font-size="15" fill="#1c2420">${esc(r.label)}</text>`;
    svg += `<rect x="${labelW}" y="${y + 6}" width="${w}" height="24" rx="4" fill="${BAR_COLORS[i % BAR_COLORS.length]}"/>`;
    svg += `<text x="${labelW + w + 10}" y="${y + 24}" font-size="15" font-weight="700" fill="#1c2420">${esc(r.note)}</text>`;
  });
  svg += '</svg>';
  container.innerHTML = svg;
}

function renderOverview() {
  barChart(
    $('ies-chart'),
    IES.topCategories.map((c) => ({
      label: c.label,
      value: c.share,
      note: pct(c.share) + ' · ' + rand(c.month) + '/mo',
    })),
    40,
  );
  barChart(
    $('rule-chart'),
    [
      { label: 'Needs', value: RULE_503020.needs, note: '50%' },
      { label: 'Wants', value: RULE_503020.wants, note: '30%' },
      { label: 'Savings & debt', value: RULE_503020.save, note: '20%' },
    ],
    50,
  );
}

/* ---------------- planner ---------------- */
const STORE_KEY = 'rand-and-sense-budget-v1';
let budget = { income: [], expenses: [] };

function loadBudget() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    if (saved && Array.isArray(saved.income) && Array.isArray(saved.expenses)) {
      budget = saved;
      return;
    }
  } catch { /* a bad save starts fresh */ }
  applyPreset('average', false);
}

function saveBudget() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(budget)); } catch { /* private mode */ }
}

function applyPreset(key, save = true) {
  const p = PRESETS[key];
  budget = {
    income: p.income.map((r) => ({ ...r })),
    expenses: p.expenses.map((r) => ({ ...r })),
  };
  $('preset-note').textContent = p.name + ' — ' + p.note + ' Change any figure; it becomes your budget.';
  if (save) saveBudget();
  renderPlanner();
}

function categoryOf(key) {
  return PLANNER_CATEGORIES.find((c) => c.key === key) || PLANNER_CATEGORIES[PLANNER_CATEGORIES.length - 1];
}

function totals() {
  const income = budget.income.reduce((s, r) => s + (+r.amount || 0), 0);
  const expense = budget.expenses.reduce((s, r) => s + (+r.amount || 0), 0);
  return { income, expense, left: income - expense };
}

function renderPlanner() {
  const t = totals();
  $('income-total').textContent = rand(t.income);
  $('expense-total').textContent = rand(t.expense);

  $('income-rows').innerHTML = budget.income.map((r, i) => `
    <div class="row-line">
      <span>${esc(r.label)}</span>
      <input type="number" min="0" step="1" value="${r.amount}" data-income="${i}" aria-label="Amount for ${esc(r.label)}">
      <button type="button" data-del-income="${i}" aria-label="Remove ${esc(r.label)}">×</button>
    </div>`).join('') || '<p class="fine">No income yet — add some below.</p>';

  $('expense-rows').innerHTML = budget.expenses.map((r, i) => `
    <div class="row-line">
      <span>${esc(r.label)}<span class="cat">${esc(categoryOf(r.category).label)}</span></span>
      <input type="number" min="0" step="1" value="${r.amount}" data-expense="${i}" aria-label="Amount for ${esc(r.label)}">
      <button type="button" data-del-expense="${i}" aria-label="Remove ${esc(r.label)}">×</button>
    </div>`).join('') || '<p class="fine">No expenses yet — add some below.</p>';

  renderVerdict(t);
  renderDonut(t);
  renderRuleCheck(t);
}

function renderVerdict(t) {
  const el = $('verdict');
  if (t.income === 0) {
    el.className = 'verdict';
    el.innerHTML = 'Add your income to see where the month stands.';
    return;
  }
  const left = t.left;
  const saveRate = (t.expense === 0) ? 100 : 0;
  const saved = budget.expenses
    .filter((r) => categoryOf(r.category).kind === 'save')
    .reduce((s, r) => s + (+r.amount || 0), 0);
  const savePct = (saved / t.income) * 100;
  if (left < 0) {
    el.className = 'verdict bad';
    el.innerHTML = `Short by ${rand(-left)} a month — spending is over income.`
      + `<span class="sub">The average household spends R11,974 of R17,030. Look first at the biggest bar in the chart below, and at the "wants" rows.</span>`;
  } else if (savePct >= 20) {
    el.className = 'verdict good';
    el.innerHTML = `${rand(left)} left after everything — and ${pct(savePct)} of income goes to savings and debt.`
      + `<span class="sub">That clears the 20% bar of the 50/30/20 rule. Keep it up: R3,406 a month is the 20% slice of the average take-home.</span>`;
  } else if (left === 0) {
    el.className = 'verdict warn';
    el.innerHTML = 'Exactly balanced — nothing left over.'
      + `<span class="sub">One surprise bill breaks the month. Aim to free up even R200 for savings; the goal calculator shows what small amounts become.</span>`;
  } else {
    el.className = 'verdict warn';
    el.innerHTML = `${rand(left)} left after everything, but only ${pct(savePct)} of income goes to savings and debt.`
      + `<span class="sub">The 50/30/20 rule asks for 20%. Moving ${rand(Math.max(0, t.income * 0.2 - saved))} a month into savings would get you there.</span>`;
  }
  void saveRate;
}

function renderDonut(t) {
  const box = $('donut');
  const legend = $('donut-legend');
  if (t.expense === 0) {
    box.innerHTML = '<p class="fine">Add expenses to see the split.</p>';
    legend.innerHTML = '';
    return;
  }
  const byCat = new Map();
  for (const r of budget.expenses) {
    const c = categoryOf(r.category);
    byCat.set(c.key, { label: c.label, amount: (byCat.get(c.key)?.amount || 0) + (+r.amount || 0) });
  }
  const rows = [...byCat.values()].sort((a, b) => b.amount - a.amount);
  const R = 90, CX = 110, CY = 110;
  let a0 = -Math.PI / 2;
  let svg = `<svg viewBox="0 0 220 220" role="img" aria-label="Donut chart of spending by category">`;
  rows.forEach((r, i) => {
    const frac = r.amount / t.expense;
    const a1 = a0 + frac * Math.PI * 2;
    const large = frac > 0.5 ? 1 : 0;
    const x0 = CX + R * Math.cos(a0), y0 = CY + R * Math.sin(a0);
    const x1 = CX + R * Math.cos(a1), y1 = CY + R * Math.sin(a1);
    svg += `<path d="M ${CX} ${CY} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${R} ${R} 0 ${large} 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z" fill="${BAR_COLORS[i % BAR_COLORS.length]}" stroke="#fff" stroke-width="2"/>`;
    a0 = a1;
  });
  svg += `<circle cx="${CX}" cy="${CY}" r="52" fill="#fff"/><text x="${CX}" y="${CY - 4}" text-anchor="middle" font-size="17" font-weight="700" fill="#1c2420">${rand(t.expense)}</text><text x="${CX}" y="${CY + 16}" text-anchor="middle" font-size="12" fill="#5b6660">spent / month</text></svg>`;
  box.innerHTML = svg;
  legend.innerHTML = rows.map((r, i) =>
    `<span><i class="swatch" style="background:${BAR_COLORS[i % BAR_COLORS.length]}"></i>${esc(r.label)} ${rand(r.amount)} (${pct((r.amount / t.expense) * 100)})</span>`).join('');
}

function renderRuleCheck(t) {
  const el = $('rule-check');
  if (t.income === 0) {
    el.innerHTML = '<p class="fine">Add income to check your month against the rule.</p>';
    return;
  }
  const buckets = { needs: 0, wants: 0, save: 0 };
  for (const r of budget.expenses) buckets[categoryOf(r.category).kind] += +r.amount || 0;
  const targets = { needs: RULE_503020.needs, wants: RULE_503020.wants, save: RULE_503020.save };
  const labels = { needs: 'Needs', wants: 'Wants', save: 'Savings & debt' };
  el.innerHTML = Object.keys(buckets).map((k) => {
    const got = (buckets[k] / t.income) * 100;
    const over = got > targets[k];
    const w = Math.min(100, got);
    return `<div class="rule-line"><span>${labels[k]}</span>
      <span class="bar"><i class="${over ? 'over' : ''}" style="width:${w.toFixed(1)}%"></i></span>
      <span class="pct">${pct(got)} / ${targets[k]}%</span></div>`;
  }).join('');
}

function bindPlanner() {
  const catSel = $('expense-category');
  catSel.innerHTML = PLANNER_CATEGORIES.map((c) => `<option value="${c.key}">${esc(c.label)}</option>`).join('');

  document.querySelectorAll('[data-preset]').forEach((b) =>
    b.addEventListener('click', () => applyPreset(b.dataset.preset)));
  $('btn-clear').addEventListener('click', () => {
    budget = { income: [], expenses: [] };
    $('preset-note').textContent = 'Empty budget — add your income and expenses below.';
    saveBudget();
    renderPlanner();
  });
  $('btn-reset').addEventListener('click', () => applyPreset('average'));
  $('btn-print').addEventListener('click', () => window.print());

  $('btn-add-income').addEventListener('click', () => {
    const label = $('income-label').value.trim() || 'Income';
    const amount = +$('income-amount').value || 0;
    budget.income.push({ label, amount });
    $('income-label').value = '';
    $('income-amount').value = '';
    saveBudget();
    renderPlanner();
  });
  $('btn-add-expense').addEventListener('click', () => {
    const label = $('expense-label').value.trim() || categoryOf(catSel.value).label;
    const amount = +$('expense-amount').value || 0;
    budget.expenses.push({ label, category: catSel.value, amount });
    $('expense-label').value = '';
    $('expense-amount').value = '';
    saveBudget();
    renderPlanner();
  });

  // Edit and delete rows (event delegation — rows are re-rendered).
  $('income-rows').addEventListener('input', (e) => {
    const i = e.target.dataset.income;
    if (i !== undefined) { budget.income[+i].amount = +e.target.value || 0; saveBudget(); renderVerdict(totals()); renderDonut(totals()); renderRuleCheck(totals()); $('income-total').textContent = rand(totals().income); }
  });
  $('expense-rows').addEventListener('input', (e) => {
    const i = e.target.dataset.expense;
    if (i !== undefined) { budget.expenses[+i].amount = +e.target.value || 0; saveBudget(); renderPlanner(); }
  });
  $('income-rows').addEventListener('click', (e) => {
    const i = e.target.dataset.delIncome;
    if (i !== undefined) { budget.income.splice(+i, 1); saveBudget(); renderPlanner(); }
  });
  $('expense-rows').addEventListener('click', (e) => {
    const i = e.target.dataset.delExpense;
    if (i !== undefined) { budget.expenses.splice(+i, 1); saveBudget(); renderPlanner(); }
  });
}

/* ---------------- prices ---------------- */
function renderPrices() {
  $('ies-table').querySelector('tbody').innerHTML = IES.topCategories.map((c) =>
    `<tr><td>${esc(c.label)}</td><td>${pct(c.share)}</td><td>${rand(c.month)}</td><td>${rand(c.year)}</td></tr>`).join('')
    + `<tr><td><strong>Total</strong></td><td><strong>100,0%</strong></td><td><strong>${rand(IES.spendAvgMonth)}</strong></td><td><strong>${rand(IES.spendAvgYear)}</strong></td></tr>`;
}

function fuelCalc() {
  const km = +$('fuel-km').value || 0;
  const use = +$('fuel-use').value || 0;
  const days = +$('fuel-days').value || 0;
  const price = +$('fuel-price').value || 0;
  const litres = (km * days * use) / 100;
  const cost = litres * price;
  $('fuel-result').innerHTML = `${rand2(cost)} a month on fuel`
    + `<span class="sub">${litres.toFixed(1).replace('.', ',')} litres a month at ${rand2(price)} a litre — about ${rand2(cost / Math.max(1, days))} per driving day. The average household spends ${rand(IES.topCategories[2].month)} a month on all transport.</span>`;
}

function bindFuel() {
  ['fuel-km', 'fuel-use', 'fuel-days', 'fuel-price'].forEach((id) =>
    $(id).addEventListener('input', fuelCalc));
  fuelCalc();
}

/* ---------------- goals ---------------- */
function goalCalc() {
  const target = +$('goal-target').value || 0;
  const have = +$('goal-have').value || 0;
  const monthly = +$('goal-monthly').value || 0;
  const rate = +$('goal-rate').value || 0;
  const el = $('goal-result');
  const bar = $('goal-bar');
  if (target <= 0) { el.textContent = 'Set a target amount first.'; bar.innerHTML = ''; return; }
  if (have >= target) {
    el.innerHTML = `Already there — you have ${rand(have)} against a ${rand(target)} target.`
      + `<span class="sub">Pick a bigger goal, or keep the habit going.</span>`;
    barChart(bar, [{ label: 'Saved', value: have, note: rand(have) }], Math.max(have, target));
    return;
  }
  if (monthly <= 0) {
    el.innerHTML = `You still need ${rand(target - have)}.`
      + `<span class="sub">Add a monthly deposit to see how many months it takes.</span>`;
    bar.innerHTML = '';
    return;
  }
  const r = rate / 100 / 12;
  let balance = have, months = 0, paid = 0;
  while (balance < target && months < 1200) {
    balance = balance * (1 + r) + monthly;
    paid += monthly;
    months += 1;
  }
  if (months >= 1200) {
    el.innerHTML = `At ${rand(monthly)} a month this goal takes over 100 years — raise the deposit or lower the target.`;
    bar.innerHTML = '';
    return;
  }
  const interest = Math.max(0, balance - have - paid);
  const years = Math.floor(months / 12), rem = months % 12;
  const when = new Date();
  when.setMonth(when.getMonth() + months);
  const whenStr = when.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' });
  el.innerHTML = `${months} months — about ${years ? years + ' year' + (years > 1 ? 's' : '') + (rem ? ' and ' + rem + ' months' : '') : months + ' months'} — to reach ${rand(target)}.`
    + `<span class="sub">You put in ${rand(paid)} and interest adds about ${rand(interest)}. That lands around ${whenStr} if you start now.</span>`;
  barChart(bar, [
    { label: 'Already saved', value: have, note: rand(have) },
    { label: 'Your deposits', value: paid, note: rand(paid) },
    { label: 'Interest earned', value: Math.max(1, interest), note: rand(interest) },
  ], Math.max(have, paid, interest, 1));
}

function bindGoals() {
  ['goal-target', 'goal-have', 'goal-monthly', 'goal-rate', 'goal-name'].forEach((id) =>
    $(id).addEventListener('input', goalCalc));
  document.querySelectorAll('[data-goal]').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.goal === 'emergency') {
        $('goal-name').value = 'Emergency fund';
        $('goal-target').value = 35922;
        $('goal-have').value = 5000;
        $('goal-monthly').value = 1500;
      } else if (b.dataset.goal === 'deposit') {
        $('goal-name').value = 'Deposit';
        $('goal-target').value = 50000;
        $('goal-have').value = 10000;
        $('goal-monthly').value = 2000;
      } else {
        $('goal-name').value = 'School year';
        $('goal-target').value = 12000;
        $('goal-have').value = 2000;
        $('goal-monthly').value = 1000;
      }
      goalCalc();
    }));
  goalCalc();
}

/* ---------------- debt ---------------- */
function debtCalc() {
  const balance0 = +$('debt-balance').value || 0;
  const rate = +$('debt-rate').value || 0;
  const payment = +$('debt-payment').value || 0;
  const el = $('debt-result');
  const bar = $('debt-bar');
  if (balance0 <= 0) { el.textContent = 'Enter an amount owed.'; bar.innerHTML = ''; return; }
  const r = rate / 100 / 12;
  const firstInterest = balance0 * r;
  if (payment <= 0) {
    el.innerHTML = `Interest alone is ${rand2(firstInterest)} a month on ${rand(balance0)} at ${pct(rate)} a year.`
      + `<span class="sub">Enter a monthly payment to see the payoff time.</span>`;
    bar.innerHTML = '';
    return;
  }
  if (payment <= firstInterest) {
    el.innerHTML = `That payment never clears the debt — the first month's interest alone is ${rand2(firstInterest)}.`
      + `<span class="sub">Pay more than ${rand2(firstInterest)} a month or the balance grows.</span>`;
    bar.innerHTML = '';
    return;
  }
  let balance = balance0, months = 0, interest = 0;
  while (balance > 0 && months < 1200) {
    const i = balance * r;
    interest += i;
    balance = balance + i - payment;
    months += 1;
  }
  const years = Math.floor(months / 12), rem = months % 12;
  const when = new Date();
  when.setMonth(when.getMonth() + months);
  const whenStr = when.toLocaleDateString('en-ZA', { month: 'long', year: 'numeric' });
  el.innerHTML = `Debt-free in ${months} months — about ${years ? years + ' year' + (years > 1 ? 's' : '') + (rem ? ' and ' + rem + ' months' : '') : months + ' months'}.`
    + `<span class="sub">You pay ${rand(balance0 + interest)} in total: ${rand(balance0)} owed plus ${rand(interest)} interest. Done around ${whenStr}.</span>`;
  barChart(bar, [
    { label: 'What you owed', value: balance0, note: rand(balance0) },
    { label: 'Interest you pay', value: Math.max(1, interest), note: rand(interest) },
  ], Math.max(balance0, interest, 1));
}

function bindDebt() {
  ['debt-balance', 'debt-rate', 'debt-payment'].forEach((id) =>
    $(id).addEventListener('input', debtCalc));
  document.querySelectorAll('[data-debt]').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.debt === 'card') {
        $('debt-balance').value = 20000;
        $('debt-rate').value = 21;
        $('debt-payment').value = 1000;
      } else if (b.dataset.debt === 'loan') {
        $('debt-balance').value = 50000;
        $('debt-rate').value = PRICES.repo.prime;
        $('debt-payment').value = 2500;
      } else {
        $('debt-balance').value = 8000;
        $('debt-rate').value = 18;
        $('debt-payment').value = 800;
      }
      debtCalc();
    }));
  debtCalc();
}

/* ---------------- sources ---------------- */
function renderSources() {
  $('sources-table').querySelector('tbody').innerHTML = SOURCES.map((s) =>
    `<tr><td>${esc(s.figure)}</td><td>${esc(s.source)}</td></tr>`).join('');
}

/* ---------------- boot ---------------- */
renderOverview();
loadBudget();
bindPlanner();
renderPrices();
bindFuel();
bindGoals();
bindDebt();
renderSources();
route();
