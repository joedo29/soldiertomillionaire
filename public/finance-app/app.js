'use strict';

// ── Data ─────────────────────────────────────────────────────────────────────

const CATEGORIES = {
  expense: ['Food & Dining','Groceries','Transportation','Housing','Utilities','Healthcare','Entertainment','Shopping','Education','Travel','Subscriptions','Personal Care','Gifts','Other'],
  income:  ['Salary','Freelance','Investments','Rental','Business','Bonus','Gift','Refund','Other'],
};

const CAT_COLORS = [
  '#2D4A1E','#C9A84C','#6E8F52','#B4462F','#8C6D2A','#A8BC8F','#1A1F14',
  '#E2CB8B','#4F7A3A','#D98A5F','#7A8471','#5C4A1E','#93B07A','#C9B79A',
];

const ASSET_TYPE_LABELS = {
  cash: 'Cash & Bank', investment: 'Investment', property: 'Property',
  vehicle: 'Vehicle', liability: 'Liability', other: 'Other',
};

function loadData() {
  return {
    transactions: JSON.parse(localStorage.getItem('ft_transactions') || '[]'),
    assets: JSON.parse(localStorage.getItem('ft_assets') || '[]'),
  };
}

function saveData(data) {
  localStorage.setItem('ft_transactions', JSON.stringify(data.transactions));
  localStorage.setItem('ft_assets', JSON.stringify(data.assets));
}

let data = loadData();

// ── Utilities ─────────────────────────────────────────────────────────────────

const fmt = (n) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(n);

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

function today() {
  return new Date().toISOString().slice(0, 10);
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function catIcon(cat) {
  const icons = {
    'Food & Dining':'🍽️','Groceries':'🛒','Transportation':'🚗','Housing':'🏠',
    'Utilities':'💡','Healthcare':'🏥','Entertainment':'🎬','Shopping':'🛍️',
    'Education':'📚','Travel':'✈️','Subscriptions':'📺','Personal Care':'💆',
    'Gifts':'🎁','Salary':'💼','Freelance':'💻','Investments':'📈',
    'Rental':'🏢','Business':'🏪','Bonus':'🎉','Gift':'🎁','Refund':'↩️',
  };
  return icons[cat] || '💰';
}

// ── Navigation ───────────────────────────────────────────────────────────────

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item, .mobile-nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  document.querySelector(`.nav-item[data-page="${id}"]`)?.classList.add('active');
  document.querySelector(`.mobile-nav-item[data-page="${id}"]`)?.classList.add('active');
  if (id === 'dashboard') renderDashboard();
  if (id === 'transactions') renderTransactions();
  if (id === 'assets') renderAssets();
  if (id === 'summary') renderSummary();
}

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', e => {
    if (!item.dataset.page) return; // let real href links (Back to Website) navigate normally
    e.preventDefault();
    showPage(item.dataset.page);
  });
});

document.querySelectorAll('.mobile-nav-item').forEach(item => {
  item.addEventListener('click', e => {
    if (item.dataset.action === 'add') { e.preventDefault(); openModal(); return; }
    if (!item.dataset.page) return; // let real href links navigate normally
    e.preventDefault();
    showPage(item.dataset.page);
  });
});

// ── Category Selects ──────────────────────────────────────────────────────────

function populateCategorySelect(type) {
  const sel = document.getElementById('tx-category');
  sel.innerHTML = '';
  CATEGORIES[type].forEach(c => {
    const o = document.createElement('option');
    o.value = c; o.textContent = c;
    sel.appendChild(o);
  });
}

document.getElementById('tx-type').addEventListener('change', e => {
  populateCategorySelect(e.target.value);
});

function populateFilterCategory() {
  const sel = document.getElementById('filter-category');
  const all = [...new Set(data.transactions.map(t => t.category))].sort();
  sel.innerHTML = '<option value="">All Categories</option>';
  all.forEach(c => { const o = document.createElement('option'); o.value = c; o.textContent = c; sel.appendChild(o); });
}

function populateYearSelects() {
  const years = [...new Set(data.transactions.map(t => t.date.slice(0,4)))];
  if (!years.length) years.push(String(new Date().getFullYear()));
  years.sort((a,b) => b-a);

  ['chart-year-select','summary-year'].forEach(id => {
    const sel = document.getElementById(id);
    const cur = sel.value;
    sel.innerHTML = '';
    years.forEach(y => { const o = document.createElement('option'); o.value = y; o.textContent = y; sel.appendChild(o); });
    if (cur && years.includes(cur)) sel.value = cur;
  });
}

// ── Modal: Add / Edit Transaction ─────────────────────────────────────────────

function openModal(tx = null) {
  const modal = document.getElementById('add-modal');
  const form = document.getElementById('transaction-form');
  form.reset();
  document.getElementById('edit-id').value = '';
  document.getElementById('tx-date').value = today();
  populateCategorySelect('expense');

  if (tx) {
    document.getElementById('modal-title').textContent = 'Edit Transaction';
    document.getElementById('save-btn').textContent = 'Update Transaction';
    document.getElementById('edit-id').value = tx.id;
    document.getElementById('tx-type').value = tx.type;
    populateCategorySelect(tx.type);
    document.getElementById('tx-date').value = tx.date;
    document.getElementById('tx-desc').value = tx.description;
    document.getElementById('tx-amount').value = tx.amount;
    document.getElementById('tx-category').value = tx.category;
    document.getElementById('tx-notes').value = tx.notes || '';
  } else {
    document.getElementById('modal-title').textContent = 'Add Transaction';
    document.getElementById('save-btn').textContent = 'Save Transaction';
  }

  modal.classList.add('open');
}

function closeModal() { document.getElementById('add-modal').classList.remove('open'); }

document.getElementById('open-add-modal').addEventListener('click', () => openModal());
document.getElementById('open-add-modal-2').addEventListener('click', () => openModal());
document.getElementById('close-modal').addEventListener('click', closeModal);
document.getElementById('cancel-modal').addEventListener('click', closeModal);
document.getElementById('add-modal').addEventListener('click', e => { if (e.target === e.currentTarget) closeModal(); });

document.getElementById('transaction-form').addEventListener('submit', e => {
  e.preventDefault();
  const id = document.getElementById('edit-id').value;
  const tx = {
    id: id || uid(),
    type: document.getElementById('tx-type').value,
    date: document.getElementById('tx-date').value,
    description: document.getElementById('tx-desc').value.trim(),
    amount: parseFloat(document.getElementById('tx-amount').value),
    category: document.getElementById('tx-category').value,
    notes: document.getElementById('tx-notes').value.trim(),
  };
  if (id) {
    const idx = data.transactions.findIndex(t => t.id === id);
    if (idx !== -1) data.transactions[idx] = tx;
  } else {
    data.transactions.push(tx);
  }
  saveData(data);
  closeModal();
  refreshAll();
});

function deleteTransaction(id) {
  if (!confirm('Delete this transaction?')) return;
  data.transactions = data.transactions.filter(t => t.id !== id);
  saveData(data);
  refreshAll();
}

// iPhone Safari scrolls the whole page to clear the keyboard and can leave it there.
// Only the main panel is meant to scroll, so put the page back once typing ends.
document.addEventListener('focusout', () => setTimeout(() => {
  if (!document.activeElement?.matches('input, select, textarea')) window.scrollTo(0, 0);
}, 60));

// ── Modal: Asset / Liability ──────────────────────────────────────────────────

const assetModal = document.getElementById('asset-modal');
let assetKind = 'asset';
let assetModalOpener = null;

function setAssetKind(kind) {
  assetKind = kind;
  const owed = kind === 'liability';
  const editing = !!document.getElementById('asset-edit-id').value;
  document.getElementById('asset-modal-title').textContent = `${editing ? 'Edit' : 'Add'} ${kind}`;
  document.getElementById('asset-name').placeholder = owed ? 'e.g. Car loan' : 'e.g. Savings account';
  document.getElementById('asset-value-label').textContent = owed ? 'Amount owed ($)' : 'Value ($)';
  document.getElementById('asset-type-group').hidden = owed;
  document.getElementById('asset-fields').classList.toggle('is-single', owed);
  assetModal.querySelectorAll('[data-kind]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === kind)));
}

function openAssetModal(asset = null, kind = 'asset') {
  assetModalOpener = document.activeElement;
  document.getElementById('asset-form').reset();
  document.getElementById('asset-edit-id').value = asset ? asset.id : '';
  document.getElementById('delete-asset-btn').hidden = !asset;
  if (asset) {
    document.getElementById('asset-name').value = asset.name;
    if (!isLiability(asset)) document.getElementById('asset-type').value = assetType(asset);
    document.getElementById('asset-value').value = asset.value;
    kind = isLiability(asset) ? 'liability' : 'asset';
  }
  setAssetKind(kind);
  assetModal.classList.add('open');
  // On touch screens, leave the keyboard down so the whole sheet is visible first.
  if (!asset && matchMedia('(hover: hover) and (pointer: fine)').matches) document.getElementById('asset-name').focus();
}

function closeAssetModal() {
  assetModal.classList.remove('open');
  if (assetModalOpener?.isConnected) assetModalOpener.focus({ preventScroll: true });
}

document.getElementById('open-asset-modal').addEventListener('click', () => openAssetModal(null, 'asset'));
document.getElementById('open-liability-modal').addEventListener('click', () => openAssetModal(null, 'liability'));
document.getElementById('close-asset-modal').addEventListener('click', closeAssetModal);
document.getElementById('cancel-asset-modal').addEventListener('click', closeAssetModal);
assetModal.addEventListener('click', e => {
  if (e.target === assetModal) return closeAssetModal();
  const kindBtn = e.target.closest('[data-kind]');
  if (kindBtn) setAssetKind(kindBtn.dataset.kind);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && assetModal.classList.contains('open')) closeAssetModal();
});

document.getElementById('asset-form').addEventListener('submit', e => {
  e.preventDefault();
  const id = document.getElementById('asset-edit-id').value;
  const asset = {
    id: id || uid(),
    name: document.getElementById('asset-name').value.trim(),
    type: assetKind === 'liability' ? 'liability' : document.getElementById('asset-type').value,
    value: parseFloat(document.getElementById('asset-value').value),
  };
  if (id) {
    const idx = data.assets.findIndex(a => String(a.id) === id);
    if (idx !== -1) data.assets[idx] = asset;
  } else {
    data.assets.push(asset);
  }
  saveData(data);
  closeAssetModal();
  renderAssets();
  updateSidebarNetWorth();
});

document.getElementById('delete-asset-btn').addEventListener('click', () => {
  const id = document.getElementById('asset-edit-id').value;
  const asset = data.assets.find(a => String(a.id) === id);
  if (!asset || !confirm(`Delete "${asset.name}"?`)) return;
  data.assets = data.assets.filter(a => a !== asset);
  saveData(data);
  closeAssetModal();
  renderAssets();
  updateSidebarNetWorth();
});

// ── Render: Dashboard ─────────────────────────────────────────────────────────

let monthlyChart = null;
let categoryChart = null;

function renderDashboard() {
  populateYearSelects();
  const year = document.getElementById('chart-year-select').value || String(new Date().getFullYear());
  renderYearStats(year);
  renderMonthlyChart();
  renderCategoryChart();
  renderRecentTransactions();
}

function renderYearStats(year) {
  const yearTx = data.transactions.filter(t => t.date.startsWith(year));
  const totalIncome  = yearTx.filter(t => t.type === 'income').reduce((s,t) => s+t.amount, 0);
  const totalExpense = yearTx.filter(t => t.type === 'expense').reduce((s,t) => s+t.amount, 0);
  const totalAssets  = data.assets.filter(a => a.type !== 'liability').reduce((s,a) => s+a.value, 0);
  const balance = totalIncome - totalExpense;

  setFigure('stat-income', money(totalIncome));
  setFigure('stat-expense', money(totalExpense));
  setFigure('stat-assets', money(totalAssets));
  setFigure('stat-balance', money(balance));
  document.getElementById('stat-income-label').textContent = `${year} income`;
  document.getElementById('stat-expense-label').textContent = `${year} expenses`;
  document.getElementById('stat-balance-label').textContent = `${year} net balance`;

  // The bar is income split into kept and spent, or, when spending is higher,
  // spending split into the part income covered and the part it didn't.
  const over = balance < 0;
  const whole = over ? totalExpense : totalIncome;
  const first = over ? totalIncome : balance;
  const tile = document.getElementById('dash-balance');
  tile.classList.toggle('is-negative', over);
  setSplit(tile, first, whole);
  document.getElementById('dash-line').hidden = whole > 0;
  document.getElementById('dash-key').innerHTML = over
    ? `<span class="yours">${percent(first, whole)} covered</span><span class="owed">${percent(whole - first, whole)} overspent</span>`
    : `<span class="yours">${percent(first, whole)} kept</span><span class="owed">${percent(whole - first, whole)} spent</span>`;

  updateSidebarNetWorth();
}

function renderMonthlyChart() {
  const year = document.getElementById('chart-year-select').value || String(new Date().getFullYear());
  const monthlyIncome = Array(12).fill(0);
  const monthlyExpense = Array(12).fill(0);

  data.transactions.forEach(t => {
    if (t.date.startsWith(year)) {
      const m = parseInt(t.date.slice(5,7)) - 1;
      if (t.type === 'income') monthlyIncome[m] += t.amount;
      else monthlyExpense[m] += t.amount;
    }
  });

  const ctx = document.getElementById('monthly-chart').getContext('2d');
  if (monthlyChart) monthlyChart.destroy();

  monthlyChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: MONTHS,
      datasets: [
        { label: 'Income', data: monthlyIncome, backgroundColor: 'rgba(45,74,30,0.88)', borderRadius: 6, borderSkipped: false },
        { label: 'Expenses', data: monthlyExpense, backgroundColor: 'rgba(201,168,76,0.9)', borderRadius: 6, borderSkipped: false },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: { legend: { labels: { color: '#4A5240', boxWidth: 12, usePointStyle: true, font: { size: 12, family: 'DM Sans' } } } },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#6B7565', font: { size: 11, family: 'DM Sans' } } },
        y: { grid: { color: 'rgba(26,31,20,0.07)' }, border: { display: false }, ticks: { color: '#6B7565', font: { size: 11, family: 'DM Sans' }, callback: v => '$' + v.toLocaleString() } },
      },
    },
  });
}

function renderCategoryChart() {
  const year = document.getElementById('chart-year-select').value || String(new Date().getFullYear());
  const expenses = data.transactions.filter(t => t.type === 'expense' && t.date.startsWith(year));
  const catMap = {};
  expenses.forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + t.amount; });
  const cats = Object.entries(catMap).sort((a,b) => b[1]-a[1]).slice(0, 8);

  const ctx = document.getElementById('category-chart').getContext('2d');
  if (categoryChart) categoryChart.destroy();

  if (!cats.length) {
    ctx.clearRect(0,0,300,200);
    document.getElementById('category-legend').innerHTML = '<span style="color:var(--text-muted);font-size:12px">No expense data yet</span>';
    return;
  }

  const colors = cats.map((_, i) => CAT_COLORS[i % CAT_COLORS.length]);

  categoryChart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: cats.map(c => c[0]),
      datasets: [{ data: cats.map(c => c[1]), backgroundColor: colors, borderWidth: 3, borderColor: '#F9F5EE', hoverOffset: 6 }],
    },
    options: {
      responsive: true,
      cutout: '68%',
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${fmt(ctx.raw)}` } } },
    },
  });

  document.getElementById('category-legend').innerHTML = cats.map((c, i) =>
    `<div class="legend-item"><div class="legend-dot" style="background:${colors[i]}"></div>${c[0]}</div>`
  ).join('');
}

function renderRecentTransactions() {
  const sorted = [...data.transactions].sort((a,b) => b.date.localeCompare(a.date)).slice(0, 8);
  const container = document.getElementById('recent-list');
  if (!sorted.length) {
    container.innerHTML = emptyState('No transactions yet. Add your first one!');
    return;
  }
  container.innerHTML = sorted.map(txHTML).join('');
}

document.getElementById('chart-year-select').addEventListener('change', () => {
  const year = document.getElementById('chart-year-select').value;
  renderYearStats(year);
  renderMonthlyChart();
  renderCategoryChart();
});

// ── Render: Transactions ──────────────────────────────────────────────────────

function renderTransactions() {
  populateFilterCategory();
  applyFilters();
}

function applyFilters() {
  const month = document.getElementById('filter-month').value;
  const type = document.getElementById('filter-type').value;
  const cat = document.getElementById('filter-category').value;
  const search = document.getElementById('filter-search').value.toLowerCase();

  let txs = [...data.transactions];
  if (month) txs = txs.filter(t => t.date.startsWith(month));
  if (type) txs = txs.filter(t => t.type === type);
  if (cat) txs = txs.filter(t => t.category === cat);
  if (search) txs = txs.filter(t => t.description.toLowerCase().includes(search) || t.category.toLowerCase().includes(search));

  txs.sort((a,b) => b.date.localeCompare(a.date));

  const container = document.getElementById('transactions-list');
  if (!txs.length) {
    container.innerHTML = emptyState('No transactions match your filters.');
    return;
  }
  container.innerHTML = txs.map(txHTML).join('');
}

['filter-month','filter-type','filter-category','filter-search'].forEach(id => {
  document.getElementById(id).addEventListener('input', applyFilters);
  document.getElementById(id).addEventListener('change', applyFilters);
});

document.getElementById('clear-filters').addEventListener('click', () => {
  ['filter-month','filter-type','filter-category','filter-search'].forEach(id => {
    document.getElementById(id).value = '';
  });
  applyFilters();
});

function txHTML(t) {
  const d = new Date(t.date + 'T00:00:00');
  const dateStr = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  return `
    <div class="tx-item">
      <div class="tx-icon ${t.type}">${catIcon(t.category)}</div>
      <div class="tx-details">
        <div class="tx-desc">${escHtml(t.description)}<span class="tx-cat">${escHtml(t.category)}</span></div>
        <div class="tx-meta">${dateStr}${t.notes ? ' · ' + escHtml(t.notes) : ''}</div>
      </div>
      <div class="tx-amount ${t.type}">${t.type === 'income' ? '+' : '-'}${fmt(t.amount)}</div>
      <div class="tx-actions">
        <button class="btn btn-icon" onclick="openModal(data.transactions.find(x=>x.id==='${t.id}'))" title="Edit">✏️</button>
        <button class="btn btn-icon btn-danger" onclick="deleteTransaction('${t.id}')" title="Delete">🗑️</button>
      </div>
    </div>`;
}

// ── Render: Assets & Liabilities ──────────────────────────────────────────────

const ASSET_COLORS = { investment: '#2D4A1E', property: '#3F7D5A', cash: '#5E8A45', vehicle: '#7A9A4E', other: '#7A8471' };
const DEBT_COLORS = ['#B4462F', '#C96A3F', '#8C3420', '#A8703A'];

const LINE_ICONS = {
  cash: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 12h.01M17.5 12h.01"/>',
  investment: '<path d="M4 17l5.5-5.5 4 4L20 9"/><path d="M15 9h5v5"/>',
  property: '<path d="M4 11.5L12 5l8 6.5"/><path d="M6.5 10v9h11v-9"/><path d="M10.5 19v-4.5h3V19"/>',
  vehicle: '<path d="M4 16v-3.5l2-5h12l2 5V16z"/><path d="M4.5 12.5h15"/><path d="M6.5 16v2M17.5 16v2"/>',
  other: '<path d="M12 4l7.5 4v8L12 20l-7.5-4V8z"/><path d="M4.5 8L12 12l7.5-4M12 12v8"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 14.5h3"/>',
  school: '<path d="M12 5l9 4.5-9 4.5-9-4.5z"/><path d="M7 11.7V16c2.8 2 7.2 2 10 0v-4.3"/>',
  bill: '<path d="M6.5 4h11v16l-2.75-1.8L12 20l-2.75-1.8L6.5 20z"/><path d="M9.5 9h5M9.5 13h5"/>',
};

const isLiability = a => a.type === 'liability';
const assetType = a => (ASSET_COLORS[a.type] ? a.type : 'other');
const amountOf = a => Number(a.value) || 0;
const sumOf = list => list.reduce((s, a) => s + amountOf(a), 0);

// Whole dollars stay short; cents only show when there are any.
function money(n) {
  const cents = Math.round(n * 100) % 100 !== 0;
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: cents ? 2 : 0, maximumFractionDigits: cents ? 2 : 0 }).format(n);
}

function percent(part, whole) {
  if (!(whole > 0) || !(part > 0)) return '0%';
  const p = (part / whole) * 100;
  if (p < 1) return '<1%';
  if (p > 99 && p < 100) return '>99%';
  return Math.round(p) + '%';
}

function debtIcon(name) {
  if (/card|visa|amex|mastercard/i.test(name)) return 'card';
  if (/student|school|college|tuition/i.test(name)) return 'school';
  if (/mortgage|home|house|heloc/i.test(name)) return 'property';
  if (/\b(car|auto|truck|vehicle|motorcycle)\b/i.test(name)) return 'vehicle';
  return 'bill';
}

// --len lets the CSS size a figure so that long amounts always fit their tile.
function setFigure(id, text) {
  const el = document.getElementById(id);
  el.textContent = text;
  el.style.setProperty('--len', Math.max(text.length, 7));
}

// Fills a dark tile's two-part bar: `first` out of `whole`. Hidden when there is nothing to show.
function setSplit(tile, first, whole) {
  const part = Math.max(0, first);
  const rest = Math.max(0, whole - part);
  const [a, b] = tile.querySelectorAll('.nw-hero-bar span');
  tile.querySelector('.nw-hero-split').hidden = !(whole > 0);
  a.style.flexGrow = part;
  b.style.flexGrow = rest;
  a.hidden = part <= 0;
  b.hidden = rest <= 0;
}

function renderLedger(prefix, items, total, describe, emptyMsg) {
  const sorted = [...items].sort((a, b) => amountOf(b) - amountOf(a));
  const rows = sorted.map((a, i) => ({ a, ...describe(a, i) }));
  setFigure(`${prefix}-total`, money(total));

  document.getElementById(`${prefix}-bar`).innerHTML = rows
    .filter(r => amountOf(r.a) > 0)
    .map(r => `<span style="flex-grow:${amountOf(r.a)};background:${r.color}"></span>`).join('');

  document.getElementById(`${prefix}-list`).innerHTML = rows.length ? rows.map(r => `
    <button type="button" class="ledger-row" data-id="${escHtml(r.a.id)}" aria-label="Edit ${escHtml(r.a.name)}, ${money(amountOf(r.a))}">
      <span class="ledger-icon" style="background:${r.color}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LINE_ICONS[r.icon]}</svg></span>
      <span class="ledger-main">
        <span class="ledger-text">
          <span class="ledger-name">${escHtml(r.a.name)}</span>
          <span class="ledger-meta">${r.meta}</span>
        </span>
        <span class="ledger-amount">${money(amountOf(r.a))}</span>
      </span>
      <svg class="ledger-chevron" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 1.5L7 7l-5.5 5.5"/></svg>
    </button>`).join('') : `<p class="ledger-empty">${emptyMsg}</p>`;
}

function renderAssets() {
  const assets = data.assets.filter(a => !isLiability(a));
  const debts = data.assets.filter(isLiability);
  const owned = sumOf(assets);
  const owed = sumOf(debts);
  const netWorth = owned - owed;

  renderLedger('asset', assets, owned,
    a => ({ color: ASSET_COLORS[assetType(a)], icon: assetType(a), meta: `${ASSET_TYPE_LABELS[assetType(a)]} · ${percent(amountOf(a), owned)}` }),
    'Add your savings, investments, home or car.');
  renderLedger('liability', debts, owed,
    (a, i) => ({ color: DEBT_COLORS[i % DEBT_COLORS.length], icon: debtIcon(a.name), meta: `${percent(amountOf(a), owed)} of what you owe` }),
    'Nothing owed. Add a loan or credit card if you have one.');

  setFigure('net-worth-total', money(netWorth));
  document.getElementById('nw-hero').classList.toggle('is-negative', netWorth < 0);
  document.getElementById('nw-hero-line').innerHTML = data.assets.length
    ? `You own <strong class="own">${money(owned)}</strong> and owe <strong class="owe">${money(owed)}</strong>.`
    : 'Add what you own and what you owe to see your net worth.';

  // The bar is everything you own, split into the part that is yours and the part still owed.
  // When debts are larger, it is everything you owe, split into covered and not covered.
  const under = netWorth < 0;
  const whole = under ? owed : owned;
  const first = Math.max(0, under ? owned : netWorth);
  setSplit(document.getElementById('nw-hero'), first, whole);
  document.getElementById('nw-hero-key').innerHTML = under
    ? `<span class="yours">${percent(first, whole)} of your debt covered by assets</span><span class="owed">${percent(whole - first, whole)} not covered</span>`
    : `<span class="yours">${percent(first, whole)} is yours</span><span class="owed">${percent(whole - first, whole)} is owed</span>`;
}

document.getElementById('page-assets').addEventListener('click', e => {
  const row = e.target.closest('.ledger-row');
  if (row) openAssetModal(data.assets.find(a => String(a.id) === row.dataset.id));
});

// ── Render: Monthly Summary ───────────────────────────────────────────────────

function renderSummary() {
  populateYearSelects();
  buildSummaryTable();
}

function buildSummaryTable() {
  const year = document.getElementById('summary-year').value || String(new Date().getFullYear());
  const rows = [];

  for (let m = 0; m < 12; m++) {
    const prefix = `${year}-${String(m+1).padStart(2,'0')}`;
    const txs = data.transactions.filter(t => t.date.startsWith(prefix));
    const income = txs.filter(t => t.type === 'income').reduce((s,t) => s+t.amount, 0);
    const expense = txs.filter(t => t.type === 'expense').reduce((s,t) => s+t.amount, 0);
    const net = income - expense;
    rows.push({ month: MONTHS[m], income, expense, net, count: txs.length });
  }

  const totalIncome = rows.reduce((s,r) => s+r.income, 0);
  const totalExpense = rows.reduce((s,r) => s+r.expense, 0);
  const totalNet = totalIncome - totalExpense;

  const wrapper = document.getElementById('summary-table-wrapper');
  wrapper.innerHTML = `
    <table class="summary-table">
      <thead>
        <tr>
          <th>Month</th>
          <th>Income</th>
          <th>Expenses</th>
          <th>Net</th>
          <th>Transactions</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map(r => `
          <tr>
            <td class="month-label">${r.month}</td>
            <td class="${r.income > 0 ? 'amount-positive' : 'amount-neutral'}">${r.income > 0 ? fmt(r.income) : '—'}</td>
            <td class="${r.expense > 0 ? 'amount-negative' : 'amount-neutral'}">${r.expense > 0 ? fmt(r.expense) : '—'}</td>
            <td class="${r.net > 0 ? 'amount-positive' : r.net < 0 ? 'amount-negative' : 'amount-neutral'}">${r.income || r.expense ? fmt(r.net) : '—'}</td>
            <td class="amount-neutral">${r.count || '—'}</td>
          </tr>`).join('')}
      </tbody>
      <tfoot>
        <tr style="border-top:2px solid var(--border)">
          <td style="font-weight:700">Total</td>
          <td class="amount-positive">${totalIncome > 0 ? fmt(totalIncome) : '—'}</td>
          <td class="amount-negative">${totalExpense > 0 ? fmt(totalExpense) : '—'}</td>
          <td class="${totalNet >= 0 ? 'amount-positive' : 'amount-negative'}">${totalIncome || totalExpense ? fmt(totalNet) : '—'}</td>
          <td class="amount-neutral">${rows.reduce((s,r)=>s+r.count,0) || '—'}</td>
        </tr>
      </tfoot>
    </table>`;
}

document.getElementById('summary-year').addEventListener('change', buildSummaryTable);

// ── Helpers ───────────────────────────────────────────────────────────────────

function updateSidebarNetWorth() {
  const totalAssets = data.assets.filter(a => a.type !== 'liability').reduce((s,a) => s+a.value, 0);
  const totalLiab = data.assets.filter(a => a.type === 'liability').reduce((s,a) => s+a.value, 0);
  const nw = totalAssets - totalLiab;
  document.getElementById('sidebar-net-worth').textContent = fmt(nw);
  document.getElementById('sidebar-net-worth').className = 'nw-value ' + (nw >= 0 ? 'text-green' : 'text-red');
}

function emptyState(msg) {
  return `<div class="empty-state">
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
    <p>${msg}</p>
  </div>`;
}

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function refreshAll() {
  const activePage = document.querySelector('.page.active').id.replace('page-','');
  if (activePage === 'dashboard') renderDashboard();
  if (activePage === 'transactions') renderTransactions();
  if (activePage === 'summary') renderSummary();
  updateSidebarNetWorth();
}

// ── Seed data (only on first load) ───────────────────────────────────────────

function seedDemoData() {
  if (localStorage.getItem('ft_seeded')) return;

  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const pm = String(now.getMonth()).padStart(2, '0') || '12';
  const py = now.getMonth() === 0 ? y - 1 : y;

  const txs = [
    { id: uid(), type: 'income',  date: `${y}-${m}-01`, description: 'Monthly Salary',     amount: 5500, category: 'Salary',       notes: '' },
    { id: uid(), type: 'expense', date: `${y}-${m}-02`, description: 'Rent',                amount: 1500, category: 'Housing',      notes: '' },
    { id: uid(), type: 'expense', date: `${y}-${m}-04`, description: 'Whole Foods',         amount: 210,  category: 'Groceries',    notes: '' },
    { id: uid(), type: 'expense', date: `${y}-${m}-06`, description: 'Netflix + Spotify',   amount: 28,   category: 'Subscriptions',notes: '' },
    { id: uid(), type: 'expense', date: `${y}-${m}-09`, description: 'Uber rides',          amount: 65,   category: 'Transportation',notes: '' },
    { id: uid(), type: 'expense', date: `${y}-${m}-12`, description: 'Dinner with friends', amount: 95,   category: 'Food & Dining',notes: '' },
    { id: uid(), type: 'income',  date: `${y}-${m}-15`, description: 'Freelance project',   amount: 900,  category: 'Freelance',    notes: '' },
    { id: uid(), type: 'expense', date: `${y}-${m}-18`, description: 'Electricity bill',    amount: 85,   category: 'Utilities',    notes: '' },
    { id: uid(), type: 'expense', date: `${y}-${m}-20`, description: 'Amazon order',        amount: 134,  category: 'Shopping',     notes: '' },
    { id: uid(), type: 'expense', date: `${y}-${m}-22`, description: 'Doctor visit',        amount: 50,   category: 'Healthcare',   notes: '' },
    { id: uid(), type: 'income',  date: `${py}-${pm}-01`, description: 'Monthly Salary',    amount: 5500, category: 'Salary',       notes: '' },
    { id: uid(), type: 'expense', date: `${py}-${pm}-03`, description: 'Rent',              amount: 1500, category: 'Housing',      notes: '' },
    { id: uid(), type: 'expense', date: `${py}-${pm}-08`, description: 'Groceries',         amount: 185,  category: 'Groceries',    notes: '' },
    { id: uid(), type: 'expense', date: `${py}-${pm}-14`, description: 'Weekend trip',      amount: 420,  category: 'Travel',       notes: '' },
    { id: uid(), type: 'expense', date: `${py}-${pm}-19`, description: 'Gym membership',    amount: 45,   category: 'Personal Care',notes: '' },
  ];

  const assets = [
    { id: uid(), name: 'Checking Account', type: 'cash',       value: 4200  },
    { id: uid(), name: 'Savings Account',  type: 'cash',       value: 18500 },
    { id: uid(), name: '401k',             type: 'investment', value: 52000 },
    { id: uid(), name: 'Stock Portfolio',  type: 'investment', value: 12000 },
    { id: uid(), name: 'Student Loan',     type: 'liability',  value: 22000 },
    { id: uid(), name: 'Credit Card',      type: 'liability',  value: 1800  },
  ];

  data.transactions = txs;
  data.assets = assets;
  saveData(data);
  localStorage.setItem('ft_seeded', '1');
}

// ── Export / Import ───────────────────────────────────────────────────────────

document.getElementById('export-btn').addEventListener('click', () => {
  const payload = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), ...data }, null, 2);
  const blob = new Blob([payload], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `fintrack-backup-${dateStr}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

document.getElementById('import-btn').addEventListener('click', () => {
  document.getElementById('import-file-input').click();
});

document.getElementById('import-file-input').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = evt => {
    try {
      const parsed = JSON.parse(evt.target.result);
      if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.assets)) {
        alert('Invalid backup file — missing transactions or assets.');
        return;
      }
      if (!confirm(`Import ${parsed.transactions.length} transactions and ${parsed.assets.length} assets?\n\nThis will replace all current data.`)) return;
      data.transactions = parsed.transactions;
      data.assets = parsed.assets;
      saveData(data);
      localStorage.setItem('ft_seeded', '1'); // prevent re-seeding
      refreshAll();
      updateSidebarNetWorth();
      alert('Import successful!');
    } catch {
      alert('Could not read the file. Make sure it\'s a valid Fintrack backup.');
    }
  };
  reader.readAsText(file);
  e.target.value = ''; // reset so the same file can be re-imported
});

// ── Disclaimer / Help Modal ───────────────────────────────────────────────────

const helpModal      = document.getElementById('help-modal');
const openHelpBtn    = document.getElementById('open-help-modal');
const closeHelpBtn   = document.getElementById('close-help-modal');
const dismissHelpBtn = document.getElementById('dismiss-help-modal');

function openHelpModal() {
  helpModal.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeHelpModal() {
  helpModal.classList.remove('open');
  document.body.style.overflow = '';
  localStorage.setItem('ft_help_seen', '1');
}

openHelpBtn.addEventListener('click', openHelpModal);
closeHelpBtn.addEventListener('click', closeHelpModal);
dismissHelpBtn.addEventListener('click', closeHelpModal);

helpModal.addEventListener('click', (e) => {
  if (e.target === helpModal) closeHelpModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && helpModal.classList.contains('open')) closeHelpModal();
});

// ── Init ──────────────────────────────────────────────────────────────────────

seedDemoData();
data = loadData();
renderDashboard();
populateYearSelects();

// The chart remembers label widths from its first draw. Rebuild it once the web font is in,
// or the wider letters get cut off at the left edge.
document.fonts?.load('11px "DM Sans"').then(renderMonthlyChart).catch(() => {});

// Show welcome modal on first visit
if (!localStorage.getItem('ft_help_seen')) {
  setTimeout(openHelpModal, 400);
}
