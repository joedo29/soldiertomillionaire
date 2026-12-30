'use strict';

// ── Data ─────────────────────────────────────────────────────────────────────

const CATEGORIES = {
  expense: ['Food & Dining','Groceries','Transportation','Housing','Utilities','Healthcare','Entertainment','Shopping','Education','Travel','Subscriptions','Personal Care','Gifts','Other'],
  income:  ['Salary','Freelance','Investments','Rental','Business','Bonus','Gift','Refund','Other'],
};

const ASSET_TYPE_LABELS = {
  cash: 'Cash & Bank', investment: 'Investment', property: 'Property',
  vehicle: 'Vehicle', liability: 'Liability', other: 'Other',
};

// /family is the private copy two people share. Its entries come from a database (shared.js)
// and are never written to this browser's storage, which belongs to the public tracker.
const SHARED = location.pathname.replace(/\/$/, '') === '/family';

function loadData() {
  if (SHARED) return { transactions: [], assets: [], history: [], plans: emptyPlans() };
  return {
    transactions: JSON.parse(localStorage.getItem('ft_transactions') || '[]'),
    assets: JSON.parse(localStorage.getItem('ft_assets') || '[]'),
    history: JSON.parse(localStorage.getItem('ft_history') || '[]'),
    plans: JSON.parse(localStorage.getItem('ft_plans') || 'null') || emptyPlans(),
  };
}

// Budgets, subscriptions, recurring entries and the goal, in the same shape as the Money Muster app's.
function emptyPlans() { return { subscriptions: [], recurring: [], budgets: {}, goal: null }; }

function saveData(data) {
  if (SHARED) return Shared.save(); // resolves to whether the database has it
  localStorage.setItem('ft_transactions', JSON.stringify(data.transactions));
  localStorage.setItem('ft_assets', JSON.stringify(data.assets));
  localStorage.setItem('ft_plans', JSON.stringify(data.plans));
  recordMonth(data);
}

// Keeps one total per month of what is owned and owed, always the latest for the current month.
// The shared tracker's database does this itself.
function recordMonth(data) {
  const month = today().slice(0, 7) + '-01';
  // The samples' made-up past goes once none of the sample assets are left.
  const samples = data.history.some(h => h.sample) && findSamples().assets.length > 0;
  const past = data.history.filter(h => h.month !== month && (samples || !h.sample));
  const total = debt => data.assets.filter(a => isLiability(a) === debt).reduce((sum, a) => sum + (Number(a.value) || 0), 0);
  data.history = data.assets.length ? [...past, { month, owned: total(false), owed: total(true) }].sort((a, b) => a.month.localeCompare(b.month)) : past;
  localStorage.setItem('ft_history', JSON.stringify(data.history));
}

let data = loadData();

// ── Utilities ─────────────────────────────────────────────────────────────────


const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

// The date where the user is; toISOString() would give the date in London.
function today() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ── Navigation ───────────────────────────────────────────────────────────────

function showPage(id) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.nav-item, .mobile-nav-item').forEach(n => n.classList.remove('active'));
  document.getElementById('page-' + id).classList.add('active');
  document.querySelector(`.nav-item[data-page="${id}"]`)?.classList.add('active');
  document.querySelector(`.mobile-nav-item[data-page="${id}"]`)?.classList.add('active');
  document.querySelector('.main').scrollTop = 0;
  document.querySelectorAll('.nav-item, .mobile-nav-item').forEach(n => {
    if (n.dataset.page === id) n.setAttribute('aria-current', 'page'); else n.removeAttribute('aria-current');
  });
  if (id === 'dashboard') renderDashboard();
  if (id === 'transactions') renderTransactions();
  if (id === 'assets') renderAssets();
  if (id === 'summary') renderSummary();
  if (id === 'plan') renderPlan();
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

function fillSelect(sel, options) {
  sel.innerHTML = options.map(([value, label]) => `<option value="${escHtml(value)}">${escHtml(label)}</option>`).join('');
}

// `keep` stays selected when it exists for this type; imported data may use its own categories.
function populateCategorySelect(type, keep = '', force = false) {
  const sel = document.getElementById('tx-category');
  const cats = type === 'investment' ? investAccounts() : [...CATEGORIES[type]];
  if (force && keep && !cats.includes(keep)) cats.push(keep);
  fillSelect(sel, [...cats.map(c => [c, c]), ...(type === 'investment' ? [[NEW_ACCOUNT, 'Another account…']] : [])]);
  if (cats.includes(keep)) sel.value = keep;
  else if (type === 'investment') {
    const last = data.transactions.filter(t => t.type === type).reduce((x, y) => (!x || y.date >= x.date ? y : x), null);
    if (last && cats.includes(last.category)) sel.value = last.category;
  }
}

// Where money can be invested. The public tracker offers common account types, then any others the
// person has used since last year. The shared one offers the accounts on its Assets screen instead.
const ACCOUNT_TYPES = ['Personal Roth IRA', 'Personal traditional IRA', 'Employer Roth 401(k)', 'Employer 401(k)',
  'TSP', 'HSA', 'Brokerage account', '529 college savings', 'Cash savings'];
const NEW_ACCOUNT = '__new';
function investAccounts() {
  const since = String(new Date().getFullYear() - 1);
  const used = data.transactions.filter(t => t.type === 'investment' && t.date >= since).sort((x, y) => y.date.localeCompare(x.date));
  const names = data.assets.filter(x => !['property', 'vehicle', 'liability'].includes(x.type)).map(x => x.name.trim());
  return [...new Set([...(SHARED ? names.sort() : ACCOUNT_TYPES), ...used.map(t => t.category)])].filter(Boolean);
}

// Rebuilds the month and category filters from the data, keeping the current choice.
function populateFilters() {
  const months = [...new Set(data.transactions.map(t => t.date.slice(0, 7)))].sort().reverse();
  const cats = [...new Set(data.transactions.map(t => t.category))].sort();
  [['filter-month', [['', 'All months'], ...months.map(m => [m, monthName(m)])]],
   ['filter-category', [['', 'All categories'], ...cats.map(c => [c, c])]]].forEach(([id, options]) => {
    const sel = document.getElementById(id);
    const current = sel.value;
    fillSelect(sel, options);
    sel.value = options.some(o => o[0] === current) ? current : '';
  });
}

function populateYearSelects() {
  const years = [...new Set(data.transactions.map(t => t.date.slice(0,4)))];
  if (!years.length) years.push(String(new Date().getFullYear()));
  years.sort((a,b) => b-a);

  const sel = document.getElementById('summary-year');
  const cur = sel.value;
  fillSelect(sel, years.map(y => [y, y]));
  if (cur && years.includes(cur)) sel.value = cur;
}

// ── Modal: Add / Edit Transaction ─────────────────────────────────────────────

const txModal = document.getElementById('add-modal');
let txType = 'expense';
let txModalOpener = null;

function setTxType(type, category, force) {
  txType = type;
  const editing = !!document.getElementById('edit-id').value;
  document.getElementById('modal-title').textContent = `${editing ? 'Edit' : 'Add'} ${type}`;
  document.getElementById('tx-desc').placeholder = type === 'income' ? 'e.g. Monthly salary' : 'e.g. Grocery shopping';
  document.getElementById('save-tx-btn').textContent = editing ? 'Save changes' : `Add ${type}`;
  txModal.classList.toggle('is-green', type === 'income');
  txModal.classList.toggle('is-teal', type === 'investment');
  // An investment is named after its account, so it needs no description.
  const investing = type === 'investment';
  document.getElementById('tx-desc-row').hidden = investing;
  document.getElementById('tx-desc').required = !investing;
  document.getElementById('tx-category-label').textContent = investing ? 'Account' : 'Category';
  populateCategorySelect(type, category, force);
  showCategoryIcon();
  txModal.querySelectorAll('[data-tx-type]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.txType === type)));
}

// The chosen category's own icon and colour, as in the transaction list.
function showCategoryIcon() {
  const [icon, color] = txLook({ type: txType, category: document.getElementById('tx-category').value });
  fillIcon('tx-category-icon', icon, color);
  const adding = txType === 'investment' && document.getElementById('tx-category').value === NEW_ACCOUNT;
  document.getElementById('tx-account-row').hidden = !adding;
  document.getElementById('tx-account').required = adding;
}

// --len lets the CSS shrink a long amount so it always fits.
function fitAmount(id) {
  const input = document.getElementById(id);
  input.parentElement.style.setProperty('--len', Math.max(input.value.length + 1, 7));
}

function fillIcon(id, icon, color = '') {
  const tile = document.getElementById(id);
  tile.style.background = color;
  tile.innerHTML = lineIcon(icon);
}

function openModal(tx = null, type = 'expense') {
  closeAdded();
  txModalOpener = document.activeElement;
  document.getElementById('transaction-form').reset();
  document.getElementById('edit-id').value = tx ? tx.id : '';
  document.getElementById('delete-tx-btn').hidden = !tx;
  document.getElementById('tx-date').value = tx ? tx.date : today();
  if (tx) {
    document.getElementById('tx-desc').value = tx.description;
    document.getElementById('tx-amount').value = tx.amount;
    document.getElementById('tx-notes').value = tx.notes || '';
  }
  setTxType(tx ? tx.type : type, tx?.category, true);
  fitAmount('tx-amount');
  txModal.classList.add('open');
  txModal.querySelector('.entry-scroll').scrollTop = 0;
  // On touch screens, leave the keyboard down so the whole sheet is visible first.
  if (!tx && matchMedia('(hover: hover) and (pointer: fine)').matches) document.getElementById('tx-amount').focus();
}

function closeModal() {
  txModal.classList.remove('open');
  if (txModalOpener?.isConnected) txModalOpener.focus({ preventScroll: true });
}

document.getElementById('open-add-modal').addEventListener('click', () => openModal());
document.getElementById('open-add-modal-2').addEventListener('click', () => openModal());
document.getElementById('close-modal').addEventListener('click', closeModal);
document.getElementById('tx-category').addEventListener('change', showCategoryIcon);
document.getElementById('tx-amount').addEventListener('input', () => fitAmount('tx-amount'));
txModal.addEventListener('click', e => {
  if (e.target === txModal) return closeModal();
  const typeBtn = e.target.closest('[data-tx-type]');
  if (typeBtn) setTxType(typeBtn.dataset.txType, document.getElementById('tx-category').value);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && txModal.classList.contains('open')) closeModal();
});

document.getElementById('transaction-form').addEventListener('submit', e => {
  e.preventDefault();
  const id = document.getElementById('edit-id').value;
  let category = document.getElementById('tx-category').value;
  if (category === NEW_ACCOUNT) {
    const typed = document.getElementById('tx-account').value.trim();
    if (!typed) return document.getElementById('tx-account').focus();
    category = investAccounts().find(n => n.toLowerCase() === typed.toLowerCase()) || typed;
  }
  const tx = {
    id: id || uid(),
    type: txType,
    date: document.getElementById('tx-date').value,
    description: txType === 'investment' ? category : document.getElementById('tx-desc').value.trim(),
    amount: parseFloat(document.getElementById('tx-amount').value),
    category,
    notes: document.getElementById('tx-notes').value.trim(),
  };
  const before = overBudget();
  if (id) {
    const idx = data.transactions.findIndex(t => String(t.id) === id);
    if (idx !== -1) data.transactions[idx] = tx;
    else data.transactions.push(tx);
  } else {
    data.transactions.push(tx);
  }
  const saving = saveData(data);
  closeModal();
  refreshAll();
  const warn = budgetWarning(before);
  celebrate(() => ({ ...addedTx(tx), warn }), !id, saving);
});

document.getElementById('delete-tx-btn').addEventListener('click', () => {
  const id = document.getElementById('edit-id').value;
  const tx = data.transactions.find(t => String(t.id) === id);
  if (!tx) return;
  const [icon, color] = txLook(tx);
  const day = new Date(tx.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  askDelete({ kind: tx.type, icon, color, name: tx.description, meta: `${day} · ${txKind(tx)}`, amount: txAmount(tx), tone: txTone(tx) }, () => {
    data.transactions = data.transactions.filter(t => t.id !== tx.id);
    saveData(data);
    closeModal();
    refreshAll();
  });
});

// ── "Added" and "Changes saved" pop-up ────────────────────────────────────────────────────────────

const added = document.getElementById('added');
let addedTimer;
let addedTurn = 0;

// Says so only once the entry is really saved. If the shared tracker can't save it,
// that page's own red message explains, and nothing here claims otherwise.
async function celebrate(describe, isNew, saving) {
  const turn = ++addedTurn;
  if (saving) {
    const slow = setTimeout(() => toast('Saving…'), 500);
    const saved = await saving;
    clearTimeout(slow);
    document.getElementById('toast').classList.remove('open');
    // Another entry was started meanwhile, so don't pop up over it.
    if (!saved || turn !== addedTurn || document.querySelector('.modal-overlay.open')) return;
  }
  const { kind, icon, color, name, meta, amount, tone, total, note, warn } = describe();
  // Confetti is for something new; a corrected entry just gets the check.
  const bits = !isNew ? '' : Array.from({ length: 18 }, (_, i) => `<i style="--a:${i * 20 + (i % 3) * 6}deg;--d:${100 + (i * 37) % 70}px;--c:${['#C9A84C', color, '#E8C86A', '#5E8A45'][i % 4]};--w:${(i % 3) * 30}ms"></i>`).join('');
  added.className = `added ${tone}`;
  added.innerHTML = `
    <div class="added-card">
      <div class="added-burst" aria-hidden="true">${bits}
        <svg class="added-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path pathLength="1" d="M6.5 12.5l3.7 3.7 7.3-8"/></svg>
      </div>
      <h2>${isNew ? `${kind[0].toUpperCase() + kind.slice(1)} added!` : 'Changes saved!'}</h2>
      <div class="confirm-item">
        <span class="ledger-icon" style="background:${color}">${lineIcon(icon)}</span>
        <span class="ledger-main">
          <span class="ledger-text"><span class="ledger-name">${escHtml(name)}</span><span class="ledger-meta">${escHtml(meta)}</span></span>
          <span class="ledger-amount ${tone}">${amount}</span>
        </span>
      </div>
      <p><strong>${money(total)}</strong> ${note}</p>
      ${warn ? `<p class="added-warn">${escHtml(warn)}</p>` : ''}
    </div>`;
  void added.offsetWidth; // restart the animation when entries follow each other quickly
  added.classList.add('open');
  clearTimeout(addedTimer);
  addedTimer = setTimeout(closeAdded, warn ? 6000 : 3500);
}

function addedTx(tx) {
  const [icon, color] = txLook(tx);
  const day = new Date(tx.date + 'T00:00:00');
  const year = day.getFullYear() === new Date().getFullYear() ? {} : { year: 'numeric' };
  const verb = { income: 'earned', expense: 'spent', investment: 'invested' }[tx.type];
  return {
    kind: tx.type, icon, color, name: tx.description, amount: txAmount(tx), tone: txTone(tx),
    meta: `${day.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...year })} · ${txKind(tx)}`,
    total: data.transactions.filter(t => t.type === tx.type && t.date.slice(0, 7) === tx.date.slice(0, 7)).reduce((sum, t) => sum + (Number(t.amount) || 0), 0),
    note: `${verb} in ${day.toLocaleDateString('en-US', { month: 'long', ...year })}`,
  };
}

function addedAsset(asset) {
  const owed = isLiability(asset);
  return {
    kind: owed ? 'liability' : 'asset', icon: owed ? debtIcon(asset.name) : assetType(asset), color: owed ? DEBT_COLORS[0] : ASSET_COLORS[assetType(asset)],
    name: asset.name, meta: owed ? 'Something you owe' : ASSET_TYPE_LABELS[assetType(asset)], amount: money(amountOf(asset)), tone: owed ? 'is-out' : 'is-in',
    total: data.assets.reduce((sum, a) => sum + (isLiability(a) ? -amountOf(a) : amountOf(a)), 0), note: 'net worth now',
  };
}

function closeAdded() {
  clearTimeout(addedTimer);
  added.classList.remove('open');
}

added.addEventListener('click', closeAdded);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAdded(); });

// iPhone Safari scrolls the whole page to clear the keyboard and can leave it there.
// Only the main panel is meant to scroll, so put the page back once typing ends.
document.addEventListener('focusout', () => setTimeout(() => {
  if (!document.activeElement?.matches('input, select, textarea')) window.scrollTo(0, 0);
}, 60));

// ── Modal: Delete confirmation ────────────────────────────────────────────────

const deleteModal = document.getElementById('delete-modal');
let onDelete = null;
let deleteOpener = null;
let deleteDone = '';

function askDelete(item, onYes) {
  onDelete = onYes;
  deleteOpener = document.activeElement;
  deleteDone = item.done || 'Deleted.';
  document.getElementById('delete-title').textContent = item.title || `Delete this ${item.kind}?`;
  document.getElementById('delete-text').textContent = item.text || "This can't be undone.";
  document.getElementById('delete-yes').textContent = item.yes || 'Delete';
  document.getElementById('delete-no').textContent = item.no || 'Keep it';
  document.getElementById('delete-item').innerHTML = `
    <span class="ledger-icon" style="background:${item.color}">${lineIcon(item.icon)}</span>
    <span class="ledger-main">
      <span class="ledger-text"><span class="ledger-name">${escHtml(item.name)}</span><span class="ledger-meta">${escHtml(item.meta)}</span></span>
      <span class="ledger-amount ${item.tone || (item.isIn ? 'is-in' : 'is-out')}">${item.amount}</span>
    </span>`;
  deleteModal.classList.add('open');
  document.getElementById('delete-no').focus({ preventScroll: true });
}

function closeDelete() {
  deleteModal.classList.remove('open');
  onDelete = null;
  if (deleteOpener?.isConnected) deleteOpener.focus({ preventScroll: true });
}

document.getElementById('delete-no').addEventListener('click', closeDelete);
document.getElementById('delete-yes').addEventListener('click', () => {
  const run = onDelete;
  closeDelete();
  run?.();
  toast(deleteDone);
});
deleteModal.addEventListener('click', e => { if (e.target === deleteModal) closeDelete(); });
// Runs before the edit sheet's own handler, so Escape closes only this one.
document.addEventListener('keydown', e => {
  if (!deleteModal.classList.contains('open')) return;
  if (e.key === 'Escape') { e.stopImmediatePropagation(); closeDelete(); }
}, true);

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
  document.getElementById('asset-value-label').textContent = owed ? 'What you owe' : "What it's worth";
  document.getElementById('save-asset-btn').textContent = editing ? 'Save changes' : `Add ${kind}`;
  document.getElementById('asset-type-group').hidden = owed;
  assetModal.classList.toggle('is-green', !owed);
  showAssetIcons();
  assetModal.querySelectorAll('[data-kind]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === kind)));
}

// A debt has no type, so its icon follows the name: card, car, home, school or a plain bill.
function showAssetIcons() {
  const owed = assetKind === 'liability';
  const type = document.getElementById('asset-type').value;
  document.getElementById('asset-name-row').classList.toggle('is-colored', owed);
  if (owed) fillIcon('asset-name-icon', debtIcon(document.getElementById('asset-name').value), DEBT_COLORS[0]);
  else fillIcon('asset-name-icon', 'lines');
  fillIcon('asset-type-icon', type, ASSET_COLORS[type]);
}

function openAssetModal(asset = null, kind = 'asset') {
  closeAdded();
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
  fitAmount('asset-value');
  assetModal.classList.add('open');
  assetModal.querySelector('.entry-scroll').scrollTop = 0;
  // On touch screens, leave the keyboard down so the whole sheet is visible first.
  if (!asset && matchMedia('(hover: hover) and (pointer: fine)').matches) document.getElementById('asset-value').focus();
}

function closeAssetModal() {
  assetModal.classList.remove('open');
  if (assetModalOpener?.isConnected) assetModalOpener.focus({ preventScroll: true });
}

document.getElementById('open-asset-modal').addEventListener('click', () => openAssetModal(null, 'asset'));
document.getElementById('open-liability-modal').addEventListener('click', () => openAssetModal(null, 'liability'));
document.getElementById('close-asset-modal').addEventListener('click', closeAssetModal);
document.getElementById('asset-name').addEventListener('input', showAssetIcons);
document.getElementById('asset-type').addEventListener('change', showAssetIcons);
document.getElementById('asset-value').addEventListener('input', () => fitAmount('asset-value'));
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
    else data.assets.push(asset);
  } else {
    data.assets.push(asset);
  }
  const saving = saveData(data);
  closeAssetModal();
  renderAssets();
  updateSidebarNetWorth();
  celebrate(() => addedAsset(asset), !id, saving);
});

document.getElementById('delete-asset-btn').addEventListener('click', () => {
  const id = document.getElementById('asset-edit-id').value;
  const asset = data.assets.find(a => String(a.id) === id);
  if (!asset) return;
  const owed = isLiability(asset);
  askDelete({
    kind: owed ? 'liability' : 'asset', icon: owed ? debtIcon(asset.name) : assetType(asset), color: owed ? DEBT_COLORS[0] : ASSET_COLORS[assetType(asset)],
    name: asset.name, meta: owed ? 'Something you owe' : ASSET_TYPE_LABELS[assetType(asset)], amount: money(amountOf(asset)), isIn: !owed,
  }, () => {
    data.assets = data.assets.filter(a => a.id !== asset.id);
    saveData(data);
    closeAssetModal();
    renderAssets();
    updateSidebarNetWorth();
  });
});

// ── Render: Dashboard ─────────────────────────────────────────────────────────

let pickedMonth = null;     // 0–11, or null for the month being shown (or the latest with entries)
let pickedCategory = null;  // index into the category list, or null for the total
let pickedRate = null;      // index into the savings rate's months, or null for the whole period

// What the Dashboard covers: one month, or one year. Null means the current one.
let byYear = false, dashMonth = null, dashYear = null;
const dashPeriod = () => (byYear ? dashYear || today().slice(0, 4) : dashMonth || today().slice(0, 7));
const periodName = p => (p.length === 7 ? monthName(p) : p);

function renderDashboard() {
  pickedMonth = pickedCategory = pickedRate = null;
  renderSampleNote();
  document.getElementById('balances-note').hidden = !balancesAreOld();
  renderPeriod();
  renderRecentTransactions();
}

// Goes no further back than the first entry, and no further ahead than now or the last entry.
function periodStep(by) {
  const now = today().slice(0, 7), months = [now, ...data.transactions.map(t => t.date.slice(0, 7))].sort();
  const size = byYear ? 4 : 7, first = months[0].slice(0, size), last = months[months.length - 1].slice(0, size);
  const next = byYear ? String(Number(dashPeriod()) + by) : ymOf(ymNo(dashPeriod()) + by);
  return next >= first && next <= last ? next : null;
}

function renderPeriod() {
  const period = dashPeriod();
  document.querySelectorAll('#period-switch button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.period === 'year') === byYear)));
  document.getElementById('period-name').textContent = periodName(period);
  [['period-back', -1, 'before'], ['period-next', 1, 'after']].forEach(([id, by, word]) => {
    const btn = document.getElementById(id);
    btn.disabled = !periodStep(by);
    btn.setAttribute('aria-label', `${byYear ? 'Year' : 'Month'} ${word}`);
  });
  renderPeriodStats(period);
  renderMonthlyChart();
  renderCategoryChart();
  renderSavings();
}

document.getElementById('period-switch').addEventListener('click', e => {
  const btn = e.target.closest('[data-period]');
  if (!btn) return;
  byYear = btn.dataset.period === 'year';
  pickedMonth = pickedCategory = pickedRate = null;
  renderPeriod();
});
[['period-back', -1], ['period-next', 1]].forEach(([id, by]) => document.getElementById(id).addEventListener('click', () => {
  const next = periodStep(by);
  if (!next) return;
  if (byYear) dashYear = next; else dashMonth = next;
  pickedMonth = pickedCategory = pickedRate = null;
  renderPeriod();
}));

function renderPeriodStats(period) {
  const txs = data.transactions.filter(t => t.date.startsWith(period));
  const income = sumType(txs, 'income'), expense = sumType(txs, 'expense'), invested = sumType(txs, 'investment');
  setFigure('stat-income', money(income));
  setFigure('stat-expense', money(expense));
  setFigure('stat-invested', money(invested));
  setFigure('stat-assets', money(sumOf(data.assets.filter(a => !isLiability(a)))));
  renderYear('dash', period, income, expense, invested);
  updateSidebarNetWorth();
}

// A tile opens the entries behind it.
document.getElementById('page-dashboard').addEventListener('click', e => {
  const tile = e.target.closest('[data-go]');
  if (!tile) return;
  if (tile.dataset.go === 'assets') return showPage('assets');
  showType = tile.dataset.go;
  ['filter-category', 'filter-search'].forEach(id => { document.getElementById(id).value = ''; });
  showPage('transactions');
  const sel = document.getElementById('filter-month'), period = dashPeriod();
  sel.value = !byYear && [...sel.options].some(o => o.value === period) ? period : '';
  applyFilters();
});

const chartYear = () => dashPeriod().slice(0, 4);

// Rounds up to a tidy top for the scale, e.g. 6,400 → 8,000.
function niceTop(v) {
  const p = 10 ** Math.floor(Math.log10(v));
  return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].find(n => n * p >= v * 0.9999) * p;
}

const shortMoney = n => amountsHidden ? '' : new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: n < 10 ? 2 : 1 }).format(n);

function renderMonthlyChart() {
  const year = chartYear();
  const months = MONTHS.map((_, m) => {
    const txs = data.transactions.filter(t => t.date.startsWith(`${year}-${String(m + 1).padStart(2, '0')}`));
    return { m, count: txs.length, income: sumType(txs, 'income'), expense: sumType(txs, 'expense'), invested: sumType(txs, 'investment') };
  });
  const active = months.filter(r => r.count);
  const peak = Math.max(...months.flatMap(r => [r.income, r.expense, r.invested]));
  const invests = months.some(r => r.invested);
  const empty = !(peak > 0);
  document.getElementById('mc-year').hidden = empty;
  document.getElementById('mc-body').hidden = empty;
  document.getElementById('mc-none').hidden = !empty;
  document.getElementById('mc-none').textContent = `No entries in ${year} yet. Your months will show up here.`;
  if (empty) return;

  document.getElementById('mc-year').textContent = year;
  const now = months[pickedMonth ?? (byYear ? active[active.length - 1].m : Number(dashPeriod().slice(5)) - 1)];
  document.getElementById('mc-when').textContent = `${longMonth(now.m)} ${year}`;
  setFigure('mc-net', signed(now.income - now.expense));
  document.getElementById('mc-net').classList.toggle('is-out', now.income < now.expense);
  document.getElementById('mc-in').textContent = `${money(now.income)} in`;
  document.getElementById('mc-out').textContent = `${money(now.expense)} out`;
  document.getElementById('mc-invested').textContent = `${money(now.invested)} invested`;
  document.getElementById('mc-invested').hidden = !invests;

  const top = niceTop(peak);
  document.getElementById('mc-top').textContent = shortMoney(top);
  document.getElementById('mc-mid').textContent = shortMoney(top / 2);
  const bar = (cls, v) => `<i class="${cls}" style="height:${(v / top) * 100}%"${v > 0 ? '' : ' hidden'}></i>`;
  document.getElementById('mc-cols').innerHTML = months.map(r => `
    <button type="button" class="mc-col" data-month="${r.m}" aria-pressed="${r.m === now.m}" aria-label="${longMonth(r.m)}: ${money(r.income)} in, ${money(r.expense)} out${invests ? `, ${money(r.invested)} invested` : ''}">
      <span class="mc-bars">${bar('is-in', r.income)}${bar('is-out', r.expense)}${bar('is-invest', r.invested)}</span>
      <span class="mc-name">${MONTHS[r.m][0]}<span>${MONTHS[r.m].slice(1)}</span></span>
    </button>`).join('');
}

document.getElementById('mc-cols').addEventListener('click', e => {
  const col = e.target.closest('[data-month]');
  if (!col) return;
  pickedMonth = Number(col.dataset.month);
  renderMonthlyChart();
  document.querySelector(`[data-month="${pickedMonth}"]`).focus({ preventScroll: true });
});

const CATEGORY_ROWS = 6;

function renderCategoryChart() {
  const period = dashPeriod();
  const byName = new Map();
  data.transactions.filter(t => t.type === 'expense' && t.date.startsWith(period))
    .forEach(t => byName.set(t.category, (byName.get(t.category) || 0) + t.amount));
  const sorted = [...byName].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  const total = sorted.reduce((s, [, v]) => s + v, 0);

  document.getElementById('cc-body').hidden = !sorted.length;
  document.getElementById('cc-none').hidden = !!sorted.length;
  document.getElementById('cc-none').textContent = `No spending in ${periodName(period)} yet.`;
  if (!sorted.length) return;

  // Small categories are grouped so the ring always adds up to everything spent.
  const shown = sorted.length > CATEGORY_ROWS ? sorted.slice(0, CATEGORY_ROWS - 1) : sorted;
  const rows = shown.map(([name, value]) => {
    const [icon, color] = txLook({ type: 'expense', category: name });
    return { name, value, icon, color };
  });
  const rest = sorted.slice(shown.length);
  if (rest.length) rows.push({ name: `${rest.length} more`, value: rest.reduce((s, [, v]) => s + v, 0), icon: 'other', color: '#A9AD9C' });

  const picked = rows[pickedCategory];
  document.getElementById('cc-label').textContent = picked ? picked.name : `Spent in ${periodName(period)}`;
  setFigure('cc-total', money(picked ? picked.value : total));
  document.getElementById('cc-share').textContent = picked ? percent(picked.value, total) : '';

  const gap = rows.length > 1 ? 1.2 : 0;
  let at = 0;
  document.getElementById('cc-svg').innerHTML = rows.map((r, i) => {
    const size = (r.value / total) * 100;
    const arc = `<circle cx="60" cy="60" r="50" pathLength="100" stroke="${r.color}" stroke-dasharray="${Math.max(size - gap, 0.5)} 100" stroke-dashoffset="${-(at + gap / 2)}" data-cat="${i}"${picked && picked !== r ? ' class="is-dim"' : ''}/>`;
    at += size;
    return arc;
  }).join('');

  document.getElementById('cc-list').innerHTML = rows.map((r, i) => `
    <button type="button" class="cc-row" data-cat="${i}" aria-pressed="${picked === r}">
      <span class="cc-icon" style="background:${r.color}">${lineIcon(r.icon)}</span>
      <span class="cc-name">${escHtml(r.name)}</span>
      <span class="cc-amount">${money(r.value)}</span>
      <span class="cc-pct">${percent(r.value, total)}</span>
    </button>`).join('');
}

document.getElementById('cc-body').addEventListener('click', e => {
  const hit = e.target.closest('[data-cat]');
  if (!hit) return;
  const i = Number(hit.dataset.cat);
  pickedCategory = pickedCategory === i ? null : i;
  renderCategoryChart();
  document.querySelector(`.cc-row[data-cat="${i}"]`).focus({ preventScroll: true });
});

function renderRecentTransactions() {
  const recent = [...data.transactions].sort((a,b) => b.date.localeCompare(a.date)).slice(0, 8);
  document.getElementById('recent-list').innerHTML = recent.length
    ? recent.map(txRow).join('')
    : '<p class="ledger-empty">No transactions yet. Add your first one.</p>';
}

// ── Savings rate: the part of income that wasn't spent. Money you invest counts as saved. ──

function savingsMonths(period) {
  const now = today();
  const last = ymNo(period.length === 7 ? period : period === now.slice(0, 4) ? now : `${period}-12`);
  return Array.from({ length: 12 }, (_, i) => savingsOf(ymOf(last - 11 + i)));
}
function savingsOf(period) {
  const txs = data.transactions.filter(t => t.date.startsWith(period));
  const income = sumType(txs, 'income'), kept = income - sumType(txs, 'expense');
  return { key: period, income, kept, rate: income > 0 ? kept / income : null };
}
function rateText(rate) {
  if (rate === null) return 'No income';
  const p = Math.round(rate * 100);
  return p < 0 ? `−${-p}%` : `${p}%`;
}
const savingsLine = m => m.rate === null ? 'Add income to see how much of it you keep.'
  : m.kept < -0.004 ? `You spent ${money(-m.kept)} more than you earned.` : `You saved or invested ${money(m.kept)} of ${money(m.income)}.`;

function renderSavings() {
  const period = dashPeriod(), months = savingsMonths(period), rates = months.filter(m => m.rate !== null).map(m => m.rate);
  document.getElementById('sr-body').hidden = !rates.length;
  document.getElementById('sr-none').hidden = !!rates.length;
  if (!rates.length) return;
  const now = pickedRate === null ? savingsOf(period) : months[pickedRate];
  document.getElementById('sr-when').textContent = periodName(now.key);
  document.getElementById('sr-rate').textContent = rateText(now.rate);
  document.getElementById('sr-rate').classList.toggle('is-out', now.rate !== null && now.rate < 0);
  document.getElementById('sr-line').textContent = savingsLine(now);
  // Months far below zero are cut off at −100%, so they don't flatten the others.
  const top = Math.max(0.25, Math.min(1, Math.ceil(Math.max(...rates) * 4) / 4)), low = Math.min(0, Math.max(-1, Math.floor(Math.min(...rates) * 4) / 4));
  const place = v => ((top - v) / (top - low)) * 100;
  const plot = document.getElementById('sr-plot');
  plot.style.setProperty('--zero', `${place(0)}%`);
  document.getElementById('sr-scale').innerHTML = (low < 0 ? [top, 0, low] : [top, top / 2, 0]).map(v => `<span style="top:${place(v)}%">${rateText(v)}</span>`).join('');
  document.getElementById('sr-cols').innerHTML = months.map((m, i) => {
    const v = Math.max(low, m.rate ?? 0), a = place(Math.max(v, 0)), b = place(Math.min(v, 0));
    const name = MONTHS[Number(m.key.slice(5)) - 1];
    return `
    <button type="button" class="mc-col" data-rate="${i}" aria-pressed="${pickedRate === i || (pickedRate === null && m.key === period)}" aria-label="${monthName(m.key)}: ${rateText(m.rate)}">
      <span class="sr-track"><i class="${v < 0 ? 'is-out' : ''}" style="top:${a}%;height:${b - a}%"${v ? '' : ' hidden'}></i></span>
      <span class="mc-name">${name[0]}<span>${name.slice(1)}</span></span>
    </button>`;
  }).join('');
  document.getElementById('sr-note').textContent = `The last 12 months${byYear ? ' of the year' : ''}. Savings rate is income minus spending, divided by income. Money you invest counts as saved.`;
}

document.getElementById('sr-cols').addEventListener('click', e => {
  const col = e.target.closest('[data-rate]');
  if (!col) return;
  const i = Number(col.dataset.rate);
  pickedRate = pickedRate === i ? null : i;
  renderSavings();
  document.querySelector(`[data-rate="${i}"]`).focus({ preventScroll: true });
});

// ── Render: Transactions ──────────────────────────────────────────────────────

let showType = '';

function renderTransactions() {
  populateFilters();
  applyFilters();
}

const sumType = (list, type) => list.filter(t => t.type === type).reduce((s, t) => s + t.amount, 0);
const signed = n => (n > 0 ? '+' : '') + money(n);

function monthName(ym) {
  const [y, m] = ym.split('-').map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
}

function applyFilters() {
  const month = document.getElementById('filter-month').value;
  const cat = document.getElementById('filter-category').value;
  const search = document.getElementById('filter-search').value.trim().toLowerCase();
  const filtered = !!(month || cat || search || showType);

  const txs = data.transactions.filter(t =>
    (!month || t.date.startsWith(month)) &&
    (!showType || t.type === showType) &&
    (!cat || t.category === cat) &&
    (!search || [t.description, t.category, t.notes].some(v => String(v || '').toLowerCase().includes(search)))
  ).sort((a, b) => b.date.localeCompare(a.date));

  document.querySelectorAll('#filter-type button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.show === showType)));
  ['filter-month', 'filter-category'].forEach(id => {
    const sel = document.getElementById(id);
    sel.classList.toggle('is-on', !!sel.value);
  });
  document.getElementById('clear-filters').hidden = !filtered;
  renderTxHero(txs, month, filtered);

  const byMonth = new Map();
  txs.forEach(t => {
    const key = t.date.slice(0, 7);
    if (!byMonth.has(key)) byMonth.set(key, []);
    byMonth.get(key).push(t);
  });
  document.getElementById('transactions-list').innerHTML = txs.length
    ? [...byMonth].map(monthHTML).join('')
    : `<p class="ledger-empty tx-none">${filtered ? 'Nothing matches these filters.' : 'No transactions yet. Add your first one.'}</p>`;
}

function renderTxHero(txs, month, filtered) {
  const income = sumType(txs, 'income');
  const expense = sumType(txs, 'expense');
  const invested = sumType(txs, 'investment');
  const net = income - expense;
  const hero = document.getElementById('tx-hero');
  // Filtering to one account leaves only investments, so total those.
  const show = showType || (invested && txs.every(t => t.type === 'investment') ? 'investment' : '');
  const what = { '': 'Net balance', income: 'Income', expense: 'Expenses', investment: 'Invested' }[show];
  document.getElementById('tx-hero-label').textContent = `${what} · ${month ? monthName(month) : 'All months'}`;
  setFigure('tx-net', money({ expense, investment: invested }[show] ?? net));
  hero.classList.toggle('is-negative', net < 0);
  // The bar compares money in with money out, so it needs both.
  setSplit(hero, income, show ? 0 : income + expense);
  document.getElementById('tx-hero-key').innerHTML =
    `<span class="yours">${money(income)} in</span><span class="owed">${money(expense)} out</span>${invested ? `<span class="invested">${money(invested)} invested</span>` : ''}`;
  const total = data.transactions.length;
  document.getElementById('tx-hero-line').textContent =
    `${filtered ? `${txs.length} of ` : ''}${total} ${total === 1 ? 'transaction' : 'transactions'}`;
}

function monthHTML([ym, txs]) {
  const income = sumType(txs, 'income');
  const expense = sumType(txs, 'expense');
  const net = income - expense;
  const invested = sumType(txs, 'investment');
  const parts = [income && `${money(income)} in`, expense && `${money(expense)} out`, invested && `${money(invested)} invested`].filter(Boolean).join(' · ');
  const only = invested && !income && !expense;
  return `
    <section class="tx-month">
      <header class="tx-month-head">
        <div><h2>${monthName(ym)}</h2><p>${only ? 'Invested' : parts}</p></div>
        <span class="tx-month-net ${only ? 'is-invest' : net < 0 ? 'is-out' : 'is-in'}">${only ? money(invested) : signed(net)}</span>
      </header>
      <div class="ledger-list">${txs.map(txRow).join('')}</div>
    </section>`;
}

['filter-month', 'filter-category', 'filter-search'].forEach(id => {
  document.getElementById(id).addEventListener('input', applyFilters);
});

document.getElementById('filter-type').addEventListener('click', e => {
  const btn = e.target.closest('[data-show]');
  if (!btn) return;
  showType = btn.dataset.show;
  applyFilters();
});

document.getElementById('clear-filters').addEventListener('click', () => {
  showType = '';
  ['filter-month', 'filter-category', 'filter-search'].forEach(id => { document.getElementById(id).value = ''; });
  applyFilters();
});

// Category → [icon, colour]. Income is green, spending uses warm and neutral tones.
const TX_LOOKS = {
  'Food & Dining': ['food', '#B4462F'], 'Groceries': ['basket', '#8C6D2A'], 'Transportation': ['vehicle', '#5C6B4E'],
  'Housing': ['property', '#8C3420'], 'Utilities': ['bolt', '#B8862B'], 'Healthcare': ['health', '#C0503A'],
  'Entertainment': ['play', '#7A4A2A'], 'Shopping': ['bag', '#C96A3F'], 'Education': ['school', '#5C4A1E'],
  'Travel': ['plane', '#A8703A'], 'Subscriptions': ['repeat', '#6E5A48'], 'Personal Care': ['heart', '#B0604A'],
  'Gifts': ['gift', '#9C3A25'],
  'Salary': ['work', '#2D4A1E'], 'Freelance': ['laptop', '#4F7A3A'], 'Investments': ['investment', '#3F7D5A'],
  'Rental': ['property', '#5E8A45'], 'Business': ['shop', '#3D6B2A'], 'Bonus': ['star', '#6E8F2F'],
  'Gift': ['gift', '#5E8A45'], 'Refund': ['refund', '#4A7566'],
};

const INVEST_COLORS = ['#1F5C57', '#3E8E86', '#2F746C', '#5FA39A', '#174844', '#7FB5AC'];
function investLook(name) {
  const icon = /529|college|school/i.test(name) ? 'school' : /hsa|health/i.test(name) ? 'health'
    : /cash|saving/i.test(name) ? 'cash' : /401|403|tsp|employer/i.test(name) ? 'work' : 'investment';
  return [icon, '#2F746C'];
}
// Invested money is neither income nor spending, so it carries no plus or minus.
const txAmount = t => ({ income: '+', expense: '-' }[t.type] || '') + money(t.amount);
const txTone = t => ({ income: 'is-in', expense: 'is-out' }[t.type] || 'is-invest');
const txKind = t => (t.type === 'investment' ? 'Investment' : t.category);

const txLook = t => t.type === 'investment' ? investLook(t.category) : TX_LOOKS[t.category] || (t.type === 'income' ? ['cash', '#5E8A45'] : ['bill', '#7A8471']);
const lineIcon = icon => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LINE_ICONS[icon]}</svg>`;

// One transaction; tapping it opens the edit sheet.
function txRow(t) {
  const [icon, color] = txLook(t);
  const day = new Date(t.date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const amount = txAmount(t);
  return `
    <button type="button" class="ledger-row" data-tx="${escHtml(t.id)}" aria-label="Edit ${escHtml(t.description)}, ${amount}, ${day}">
      <span class="ledger-icon" style="background:${color}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LINE_ICONS[icon]}</svg></span>
      <span class="ledger-main">
        <span class="ledger-text">
          <span class="ledger-name">${escHtml(t.description)}</span>
          <span class="ledger-meta">${day} · ${escHtml(txKind(t))}${isAuto(t.id) ? ' · Recurring' : SHARED ? ' · ' + escHtml(Shared.addedBy(t.id)) : ''}${t.notes ? ' · ' + escHtml(t.notes) : ''}</span>
        </span>
        <span class="ledger-amount ${txTone(t)}">${amount}</span>
      </span>
      ${CHEVRON}
    </button>`;
}

['transactions-list', 'recent-list'].forEach(id => {
  document.getElementById(id).addEventListener('click', e => {
    const row = e.target.closest('[data-tx]');
    if (row) openModal(data.transactions.find(t => String(t.id) === row.dataset.tx));
  });
});

// ── Render: Assets & Liabilities ──────────────────────────────────────────────

const ASSET_COLORS = { investment: '#2D4A1E', property: '#3F7D5A', cash: '#5E8A45', vehicle: '#7A9A4E', other: '#7A8471' };
const DEBT_COLORS = ['#B4462F', '#C96A3F', '#8C3420', '#A8703A'];

const LINE_ICONS = {
  lines: '<path d="M5 7h14M5 12h14M5 17h8"/>',
  cash: '<rect x="3" y="6" width="18" height="12" rx="2.5"/><circle cx="12" cy="12" r="2.5"/><path d="M6.5 12h.01M17.5 12h.01"/>',
  investment: '<path d="M4 17l5.5-5.5 4 4L20 9"/><path d="M15 9h5v5"/>',
  property: '<path d="M4 11.5L12 5l8 6.5"/><path d="M6.5 10v9h11v-9"/><path d="M10.5 19v-4.5h3V19"/>',
  vehicle: '<path d="M4 16v-3.5l2-5h12l2 5V16z"/><path d="M4.5 12.5h15"/><path d="M6.5 16v2M17.5 16v2"/>',
  other: '<path d="M12 4l7.5 4v8L12 20l-7.5-4V8z"/><path d="M4.5 8L12 12l7.5-4M12 12v8"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M3 10h18M7 14.5h3"/>',
  school: '<path d="M12 5l9 4.5-9 4.5-9-4.5z"/><path d="M7 11.7V16c2.8 2 7.2 2 10 0v-4.3"/>',
  bill: '<path d="M6.5 4h11v16l-2.75-1.8L12 20l-2.75-1.8L6.5 20z"/><path d="M9.5 9h5M9.5 13h5"/>',
  food: '<path d="M7 4v16M4.5 4v4.5a2.5 2.5 0 0 0 5 0V4"/><path d="M17 20v-6.5M17 13.5c-2 0-3-1.7-3-4.5s1.2-5 3-5z"/>',
  basket: '<path d="M3 5h2.5l2 10.5h10L19.5 8H6.2"/><path d="M9 19.5h.01M16 19.5h.01"/>',
  bolt: '<path d="M13 3L5.5 13.5H12L11 21l7.5-10.5H12z"/>',
  health: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8.5v7M8.5 12h7"/>',
  play: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M10.5 9.3v5.4l4.3-2.7z"/>',
  bag: '<path d="M5.5 8.5h13l1 11.5h-15z"/><path d="M9 11V7a3 3 0 0 1 6 0v4"/>',
  plane: '<path d="M20.5 3.5L3.5 10.5l6.5 3.5 3.5 6.5z"/><path d="M10 14l4.5-4.5"/>',
  repeat: '<path d="M5 11V9.5A2.5 2.5 0 0 1 7.5 7H19M16 4l3 3-3 3"/><path d="M19 13v1.5a2.5 2.5 0 0 1-2.5 2.5H5M8 20l-3-3 3-3"/>',
  heart: '<path d="M12 19.5S4 15 4 9.3A4.2 4.2 0 0 1 12 7.4a4.2 4.2 0 0 1 8 1.9c0 5.7-8 10.2-8 10.2z"/>',
  gift: '<path d="M4 9h16v3.5H4zM5.5 12.5V20h13v-7.5M12 9v11"/><path d="M12 9C9 9 7.5 7.8 7.5 6.2S10.500 4 12 9c1.500-5 4.500-4.400 4.500-2.800S15 9 12 9z"/>',
  work: '<rect x="3.5" y="8" width="17" height="11.5" rx="2.5"/><path d="M9 8V6.5A1.500 1.500 0 0 1 10.500 5h3A1.500 1.500 0 0 1 15 6.500V8M3.500 13h17"/>',
  laptop: '<rect x="5" y="5" width="14" height="10" rx="2"/><path d="M3 18.500h18"/>',
  shop: '<path d="M5 11v8.500h14V11"/><path d="M4 9.500L5.500 4.500h13L20 9.500a2.600 2.600 0 0 1-5.300 0 2.700 2.700 0 0 1-5.400 0 2.600 2.600 0 0 1-5.300 0z"/><path d="M10 19.500V15h4v4.500"/>',
  star: '<path d="M12 4l2.500 5.100 5.600.8-4 4 .9 5.600-5-2.700-5 2.700.9-5.600-4-4 5.600-.8z"/>',
  flag: '<path d="M6 20.500V4.500"/><path d="M6 5c4-2 7 2 12 0v8.500c-5 2-8-2-12 0"/>',
  calendar: '<rect x="4" y="5.500" width="16" height="14.500" rx="3"/><path d="M4 10.500h16M8.500 3.500v4M15.500 3.500v4"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>',
  moon: '<path d="M19.500 14.500A8 8 0 0 1 9.500 4.500a8 8 0 1 0 10 10z"/>',
  eye: '<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeOff: '<path d="M4 4l16 16M9.500 5.900A9 9 0 0 1 12 5.500c6 0 9.500 6.500 9.500 6.500a16 16 0 0 1-3 3.700M6.300 7.800A15.500 15.500 0 0 0 2.500 12S6 18.500 12 18.500a9 9 0 0 0 4-.9M10 10a3 3 0 0 0 4 4"/>',
  refund: '<path d="M8.500 5L4.500 9l4 4"/><path d="M4.500 9H15a4.750 4.750 0 0 1 0 9.500H9"/>',
};

const CHEVRON = '<svg class="ledger-chevron" viewBox="0 0 8 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1.5 1.5L7 7l-5.5 5.5"/></svg>';

const isLiability = a => a.type === 'liability';
const assetType = a => (ASSET_COLORS[a.type] ? a.type : 'other');
const amountOf = a => Number(a.value) || 0;
const sumOf = list => list.reduce((s, a) => s + amountOf(a), 0);

// Hidden amounts show as $•••. Typing, reports and backups always have the real ones.
let amountsHidden = localStorage.getItem('ft_hide') === '1';
const money = n => (amountsHidden ? '$•••' : plainMoney(n));

// Whole dollars stay short; cents only show when there are any.
function plainMoney(n) {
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
  tile.querySelector('.nw-hero-split').hidden = !(whole > 0);
  [['.is-yours', part], ['.is-owed', Math.max(0, whole - part)]].forEach(([cls, size]) => {
    const el = tile.querySelector(`.nw-hero-bar ${cls}`);
    el.style.flexGrow = size;
    el.hidden = size <= 0;
  });
}

// The dark tile on the Dashboard and Monthly Summary: the same lines every month or year, which add up from
// top to bottom. The bar is always that period's income: spent, then invested, then what stayed uninvested.
function renderYear(id, period, income, expense, invested) {
  const month = period.length === 7, name = periodName(period);
  const el = part => document.getElementById(`${id}-${part}`);
  const left = income - expense, rest = left - invested;
  el('hero').classList.toggle('is-negative', left < 0);
  el('label').textContent = left < 0 ? `Overspent in ${name}` : `Left after spending in ${name}`;
  setFigure(`${id}-left`, money(Math.abs(left)));

  const spent = Math.min(expense, income), put = Math.min(invested, Math.max(0, left));
  el('split').hidden = !(income > 0);
  el('split-label').textContent = `Where your ${month ? '' : name + ' '}income went`;
  el('bar').innerHTML = [['is-owed', spent], ['is-invested', put], ['is-yours', income - spent - put]]
    .filter(([, size]) => size > 0.004).map(([cls, size]) => `<span class="${cls}" style="flex-grow:${size / income}"></span>`).join('');

  const line = (cls, name, amount) => `<div class="${cls}"><dt>${name}</dt><dd>${amount}</dd></div>`;
  const minus = v => (v ? '−' : '') + money(v);
  el('lines').innerHTML = !income && !expense && !invested
    ? line('is-note', `Add income and expenses to see how your ${month ? 'month' : 'year'} adds up.`, '')
    : line('', 'Income', money(income)) + line('is-out', 'Spent', minus(expense)) + (invested ? line('is-invest', 'Invested', minus(invested))
      + (rest < -0.004 ? line('is-end', 'Came from other money', money(-rest)) : line('is-end is-left', 'Not invested', money(Math.max(0, rest)))) : '');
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
      ${CHEVRON}
    </button>`).join('') : `<p class="ledger-empty">${emptyMsg}</p>`;
}

function renderAssets() {
  const assets = data.assets.filter(a => !isLiability(a));
  const debts = data.assets.filter(isLiability);
  const owned = sumOf(assets);
  const owed = sumOf(debts);
  const netWorth = owned - owed;
  el('open-balances').hidden = !data.assets.length;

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
  renderHistory();
  renderInvesting();
}

// ── What you own, over time ──
let histPick = null, histDot = null, histGlide = 0;
const monthNo = h => Number(h.month.slice(0, 4)) * 12 + Number(h.month.slice(5, 7)) - 1;

function renderHistory() {
  const points = data.history.map(h => ({ at: monthNo(h), owned: Number(h.owned), owed: Number(h.owed) }));
  while (points.length && !points[0].owned) points.shift();
  document.getElementById('hist').hidden = points.length < 2;
  document.getElementById('hist-soon').hidden = points.length !== 1;
  if (points.length < 2) return;
  const n = points.length, last = n - 1;
  const start = points[0].at, span = points[last].at - start;
  const top = niceTop(Math.max(...points.map(p => p.owned)));
  const X = points.map(p => ((p.at - start) / span) * 100), Y = points.map(p => 100 - (p.owned / top) * 100);

  // A smooth curve that passes through every point and never dips or bulges between two of them.
  const rise = X.slice(1).map((v, i) => (Y[i + 1] - Y[i]) / (v - X[i]));
  const lean = X.map((_, i) => {
    if (i === 0) return rise[0];
    if (i === last) return rise[last - 1];
    const a = rise[i - 1], b = rise[i];
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  });
  const heightAt = x => {
    let i = 0;
    while (i < last - 1 && x > X[i + 1]) i++;
    const w = X[i + 1] - X[i], t = (x - X[i]) / w, u = 1 - t;
    return u * u * u * Y[i] + 3 * u * u * t * (Y[i] + lean[i] * w / 3) + 3 * u * t * t * (Y[i + 1] - lean[i + 1] * w / 3) + t * t * t * Y[i + 1];
  };
  const f = v => v.toFixed(2);
  const line = X.slice(1).reduce((d, x, i) => {
    const w = (x - X[i]) / 3;
    return `${d}C${f(X[i] + w)} ${f(Y[i] + lean[i] * w)} ${f(x - w)} ${f(Y[i + 1] - lean[i + 1] * w)} ${f(x)} ${f(Y[i + 1])}`;
  }, `M${f(X[0])} ${f(Y[0])}`);
  ['hist-line', 'hist-ahead'].forEach(id => document.getElementById(id).setAttribute('d', line));
  document.getElementById('hist-area').setAttribute('d', `${line}L100 100L0 100Z`);
  document.getElementById('hist-top').textContent = shortMoney(top);
  document.getElementById('hist-mid').textContent = shortMoney(top / 2);
  // Years along the bottom, or months while there is less than a year and a half to show.
  const short = span < 18, marks = [];
  for (let m = short ? start : Math.ceil(start / 12) * 12; m <= start + span; m += short ? 1 : 12) marks.push(m);
  const every = Math.ceil(marks.length / (short ? 6 : 7));
  document.getElementById('hist-years').innerHTML = marks.filter((_, i) => (marks.length - 1 - i) % every === 0)
    .map(m => `<span style="left:${((m - start) / span) * 100}%">${short ? MONTHS[m % 12] : m / 12}</span>`).join('');

  const range = document.getElementById('hist-range'), plot = document.getElementById('hist-plot');
  range.max = last;
  const near = at => points.reduce((best, p, i) => (Math.abs(p.at - at) < Math.abs(points[best].at - at) ? i : best), 0);
  const nameOf = p => `${longMonth(p.at % 12)} ${Math.floor(p.at / 12)}`;

  const place = x => {
    histDot = x;
    plot.style.setProperty('--x', `${x}%`);
    plot.style.setProperty('--y', `${heightAt(x)}%`);
  };
  // Once let go, the dot glides along the curve to the closest month.
  const glideTo = x => {
    cancelAnimationFrame(histGlide);
    if (histDot === null || matchMedia('(prefers-reduced-motion: reduce)').matches) return place(x);
    let before = performance.now();
    const step = now => {
      const gap = x - histDot;
      if (Math.abs(gap) < 0.05) return place(x);
      place(histDot + gap * (1 - Math.exp(Math.min(0, before - now) / 55)));
      before = now;
      histGlide = requestAnimationFrame(step);
    };
    histGlide = requestAnimationFrame(step);
  };

  let shown = -1;
  const figures = i => {
    if (i === shown) return;
    shown = i;
    const p = points[i], grown = p.owned - points[0].owned;
    document.getElementById('hist-when').textContent = nameOf(p);
    setFigure('hist-value', money(p.owned));
    // Older months in the shared tracker were recorded without debts, so a zero there means unknown.
    document.getElementById('hist-net').textContent = p.owed ? `${money(p.owned - p.owed)} after debts` : SHARED ? 'Debts not recorded' : 'Nothing owed';
    document.getElementById('hist-grown').textContent = i ? `${grown < 0 ? '−' : '+'}${money(Math.abs(grown))}` : 'Starting point';
    document.getElementById('hist-grown').classList.toggle('is-down', grown < 0);
    document.getElementById('hist-since').textContent = i ? `since ${nameOf(points[0])}` : '';
    range.value = i;
    range.setAttribute('aria-valuetext', `${nameOf(p)}: ${money(p.owned)}`);
  };
  const show = () => {
    const i = histPick === null ? last : near(histPick);
    figures(i);
    glideTo(X[i]);
  };

  // The dot follows the cursor or finger; the figures show the closest month on record.
  let before = histPick;
  const follow = e => {
    const box = plot.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - box.left) / box.width) * 100));
    histPick = start + (x / 100) * span;
    plot.classList.add('is-sliding');
    cancelAnimationFrame(histGlide);
    place(x); // no easing here, so the dot stays right under the cursor or finger
    figures(near(histPick));
  };
  const settle = () => {
    if (!plot.classList.contains('is-sliding')) return;
    plot.classList.remove('is-sliding');
    histPick = points[near(histPick)].at;
    show();
  };
  plot.onpointerdown = e => { if (e.button) return; before = histPick; plot.setPointerCapture(e.pointerId); follow(e); };
  plot.onpointermove = e => { if (e.pointerType === 'mouse' || e.buttons) follow(e); };
  plot.onpointerup = e => { if (e.pointerType !== 'mouse') settle(); };
  // The finger turned out to be scrolling the page: put the dot back.
  plot.onpointercancel = () => { plot.classList.remove('is-sliding'); histPick = before; show(); };
  plot.onpointerleave = e => { if (e.pointerType === 'mouse') settle(); };
  range.oninput = () => { histPick = points[Number(range.value)].at; show(); };
  if (!plot.classList.contains('is-sliding')) show();
}

// ── Investing: what went into each account ──

let investYear = null;  // a year, 'all', or null for the latest year with entries
let investPick = null;  // index of the picked month or year, or null for the latest

function renderInvesting() {
  const all = data.transactions.filter(t => t.type === 'investment');
  const years = [...new Set(all.map(t => t.date.slice(0, 4)))].sort().reverse();
  const none = !all.length;
  if (investYear !== 'all' && !years.includes(investYear)) investYear = years[0] || null;
  const sel = document.getElementById('invest-year');
  fillSelect(sel, [...years.map(y => [y, y]), ['all', 'All years']]);
  sel.value = investYear || 'all';
  sel.hidden = none;
  document.getElementById('invest-body').hidden = none;
  document.getElementById('invest-none').hidden = !none;
  if (none) return;

  const every = investYear === 'all';
  const list = every ? all : all.filter(t => t.date.startsWith(investYear));
  const total = sumType(list, 'investment');
  setFigure('invest-total', money(total));
  document.getElementById('invest-when').textContent = every ? 'Invested in all years' : `Invested in ${investYear}`;

  const spans = every
    ? Array.from({ length: years[0] - years[years.length - 1] + 1 }, (_, i) => String(+years[years.length - 1] + i)).map(y => ({ key: y, name: y, label: y }))
    : MONTHS.map((m, i) => ({ key: `${investYear}-${String(i + 1).padStart(2, '0')}`, name: `${m[0]}<span>${m.slice(1)}</span>`, label: `${longMonth(i)} ${investYear}` }));
  spans.forEach(s => { s.value = sumType(list.filter(t => t.date.startsWith(s.key)), 'investment'); });
  const latest = spans.reduce((last, s, i) => (s.value ? i : last), 0);
  const now = spans[investPick ?? latest] || spans[latest];
  document.getElementById('invest-pick').innerHTML = `${now.label} <strong>${money(now.value)}</strong>`;
  const top = niceTop(Math.max(...spans.map(s => s.value), 1));
  document.getElementById('invest-top').textContent = shortMoney(top);
  document.getElementById('invest-mid').textContent = shortMoney(top / 2);
  const cols = document.getElementById('invest-cols');
  cols.style.gridTemplateColumns = `repeat(${spans.length}, minmax(0, 1fr))`;
  cols.innerHTML = spans.map((s, i) => `
    <button type="button" class="mc-col" data-span="${i}" aria-pressed="${s === now}" aria-label="${s.label}: ${money(s.value)} invested">
      <span class="mc-bars"><i class="is-invest" style="height:${(s.value / top) * 100}%"${s.value ? '' : ' hidden'}></i></span>
      <span class="mc-name">${s.name}</span>
    </button>`).join('');

  const byAccount = new Map();
  list.forEach(t => byAccount.set(t.category, (byAccount.get(t.category) || 0) + t.amount));
  const rows = [...byAccount].sort((x, y) => y[1] - x[1]).map(([name, value], i) => ({ name, value, icon: investLook(name)[0], color: INVEST_COLORS[i % INVEST_COLORS.length] }));
  document.getElementById('invest-bar').innerHTML = rows.filter(r => r.value > 0).map(r => `<span style="flex-grow:${r.value};background:${r.color}"></span>`).join('');
  document.getElementById('invest-list').innerHTML = rows.map(r => `
    <button type="button" class="ledger-row" data-account="${escHtml(r.name)}" aria-label="${escHtml(r.name)}, ${money(r.value)}. Show entries">
      <span class="ledger-icon" style="background:${r.color}">${lineIcon(r.icon)}</span>
      <span class="ledger-main">
        <span class="ledger-text"><span class="ledger-name">${escHtml(r.name)}</span><span class="ledger-meta">${percent(r.value, total)} of total</span></span>
        <span class="ledger-amount">${money(r.value)}</span>
      </span>
      ${CHEVRON}
    </button>`).join('');
}

document.getElementById('invest-year').addEventListener('change', e => { investYear = e.target.value; investPick = null; renderInvesting(); });
document.getElementById('open-invest-modal').addEventListener('click', () => openModal(null, 'investment'));
document.getElementById('invest-cols').addEventListener('click', e => {
  const col = e.target.closest('[data-span]');
  if (!col) return;
  investPick = Number(col.dataset.span);
  renderInvesting();
  document.querySelector(`[data-span="${investPick}"]`).focus({ preventScroll: true });
});
// An account opens on the Transactions screen with only its entries showing.
document.getElementById('invest-list').addEventListener('click', e => {
  const row = e.target.closest('[data-account]');
  if (!row) return;
  showType = '';
  ['filter-month', 'filter-search'].forEach(id => { document.getElementById(id).value = ''; });
  showPage('transactions');
  document.getElementById('filter-category').value = row.dataset.account;
  applyFilters();
});

document.getElementById('page-assets').addEventListener('click', e => {
  const row = e.target.closest('.ledger-row[data-id]');
  if (row) openAssetModal(data.assets.find(a => String(a.id) === row.dataset.id));
});

// ── Render: Monthly Summary ───────────────────────────────────────────────────

function renderSummary() {
  populateYearSelects();
  buildSummary();
}

// [0,1,2,5] → "January – March, June"
function monthRanges(indexes) {
  const runs = [];
  indexes.forEach(m => {
    const last = runs[runs.length - 1];
    if (last && m === last[1] + 1) last[1] = m; else runs.push([m, m]);
  });
  return runs.map(([a, b]) => (a === b ? longMonth(a) : `${longMonth(a)} – ${longMonth(b)}`)).join(', ');
}

const longMonth = m => new Date(2000, m, 1).toLocaleDateString('en-US', { month: 'long' });

function buildSummary() {
  const year = document.getElementById('summary-year').value || String(new Date().getFullYear());
  const yearTx = data.transactions.filter(t => t.date.startsWith(year));
  const months = MONTHS.map((_, m) => {
    const key = `${year}-${String(m + 1).padStart(2, '0')}`;
    const txs = yearTx.filter(t => t.date.startsWith(key));
    const income = sumType(txs, 'income');
    const expense = sumType(txs, 'expense');
    return { m, key, income, expense, invested: sumType(txs, 'investment'), net: income - expense, count: txs.length };
  });
  const active = months.filter(r => r.count);

  const income = sumType(yearTx, 'income');
  const expense = sumType(yearTx, 'expense');
  const invested = sumType(yearTx, 'investment');
  renderYear('sum', year, income, expense, invested);
  document.getElementById('sum-count').textContent = `${yearTx.length} ${yearTx.length === 1 ? 'transaction' : 'transactions'}`;
  document.getElementById('sum-legend-invested').hidden = !invested;

  document.getElementById('sum-body').hidden = !active.length;
  document.getElementById('sum-none').hidden = !!active.length;
  if (!active.length) return;

  const best = active.reduce((a, b) => (b.net > a.net ? b : a));
  const most = active.reduce((a, b) => (b.expense > a.expense ? b : a));
  const when = m => `<span class="sum-when">${longMonth(m)}</span>`;
  document.getElementById('sum-best-label').innerHTML = `Best month ${when(best.m)}`;
  setFigure('sum-best', signed(best.net));
  document.getElementById('sum-most-label').innerHTML = `Most spent ${most.expense ? when(most.m) : ''}`;
  setFigure('sum-most', money(most.expense));
  // Averaged over months that have entries, in whole dollars.
  setFigure('sum-avg', signed(Math.round((income - expense) / active.length)));

  const top = Math.max(...active.flatMap(r => [r.income, r.expense, r.invested]), 1);
  const bar = (cls, amount) => `
        <span class="sum-bar ${cls}"><span class="sum-track">${amount ? `<i style="width:${(amount / top) * 100}%"></i>` : ''}</span><b>${money(amount)}</b></span>`;
  // Same column widths in every row, so bar lengths compare across months.
  const list = document.getElementById('sum-list');
  const longest = texts => Math.max(...texts.map(t => t.length));
  list.style.setProperty('--amt', longest(active.flatMap(r => [money(r.income), money(r.expense), money(r.invested)])));
  list.style.setProperty('--net', longest(active.map(r => signed(r.net))));
  list.innerHTML = [...active].reverse().map(r => `
    <button type="button" class="ledger-row sum-row" data-month="${r.key}" aria-label="${longMonth(r.m)}: ${money(r.income)} in, ${money(r.expense)} out${invested ? `, ${money(r.invested)} invested` : ''}, net ${signed(r.net)}. Show transactions">
      <span class="sum-name"><span class="ledger-name">${longMonth(r.m)}</span><span class="ledger-meta">${r.count} ${r.count === 1 ? 'transaction' : 'transactions'}</span></span>
      <span class="sum-bars">${bar('is-in', r.income)}${bar('is-out', r.expense)}${invested ? bar('is-invest', r.invested) : ''}</span>
      <span class="sum-net ${r.net < 0 ? 'is-out' : 'is-in'}">${signed(r.net)}</span>
      ${CHEVRON}
    </button>`).join('');

  // Months still ahead aren't missing anything yet.
  const now = today().slice(0, 7);
  const quiet = months.filter(r => !r.count && r.key <= now).map(r => r.m);
  document.getElementById('sum-quiet').hidden = !quiet.length;
  document.getElementById('sum-quiet').textContent = `No entries for ${monthRanges(quiet)}.`;
}

document.getElementById('summary-year').addEventListener('change', buildSummary);

// A month opens on the Transactions screen with only that month showing.
document.getElementById('sum-list').addEventListener('click', e => {
  const row = e.target.closest('[data-month]');
  if (!row) return;
  showType = '';
  ['filter-category', 'filter-search'].forEach(id => { document.getElementById(id).value = ''; });
  showPage('transactions');
  document.getElementById('filter-month').value = row.dataset.month;
  applyFilters();
});

// ── Helpers ───────────────────────────────────────────────────────────────────

function updateSidebarNetWorth() {
  const owned = sumOf(data.assets.filter(a => !isLiability(a)));
  const owed = sumOf(data.assets.filter(isLiability));
  const tile = document.getElementById('side-worth');
  const under = owned < owed;
  const whole = under ? owed : owned;
  const first = Math.max(0, under ? owned : owned - owed);
  setFigure('sidebar-net-worth', money(owned - owed));
  tile.classList.toggle('is-negative', under);
  setSplit(tile, first, whole);
  document.getElementById('side-worth-key').innerHTML = under
    ? `<span class="owed">${percent(whole - first, whole)} not covered</span>`
    : `<span class="yours">${percent(first, whole)} is yours</span>`;
}

document.getElementById('side-worth').addEventListener('click', () => showPage('assets'));

function escHtml(s) {
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function refreshAll() {
  const activePage = document.querySelector('.page.active').id.replace('page-','');
  if (activePage === 'dashboard') renderDashboard();
  if (activePage === 'transactions') renderTransactions();
  if (activePage === 'assets') renderAssets();
  if (activePage === 'summary') renderSummary();
  if (activePage === 'plan') renderPlan();
  updateSidebarNetWorth();
}

// ── Sample entries (added on the first visit only) ───────────────────────────────────────────

function sampleEntries() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const pm = String(now.getMonth() || 12).padStart(2, '0');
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
    { id: uid(), type: 'investment', date: `${y}-${m}-15`, description: 'Employer Roth 401(k)', amount: 500, category: 'Employer Roth 401(k)', notes: '' },
    { id: uid(), type: 'investment', date: `${y}-${m}-16`, description: 'Brokerage account', amount: 250, category: 'Brokerage account', notes: '' },
    { id: uid(), type: 'investment', date: `${py}-${pm}-15`, description: 'Employer Roth 401(k)', amount: 500, category: 'Employer Roth 401(k)', notes: '' },
    { id: uid(), type: 'investment', date: `${py}-${pm}-16`, description: 'Brokerage account', amount: 200, category: 'Brokerage account', notes: '' },
  ];

  const assets = [
    { id: uid(), name: 'Checking Account', type: 'cash',       value: 4200  },
    { id: uid(), name: 'Savings Account',  type: 'cash',       value: 18500 },
    { id: uid(), name: '401k',             type: 'investment', value: 52000 },
    { id: uid(), name: 'Stock Portfolio',  type: 'investment', value: 12000 },
    { id: uid(), name: 'Student Loan',     type: 'liability',  value: 22000 },
    { id: uid(), name: 'Credit Card',      type: 'liability',  value: 1800  },
  ];

  // The eleven months before this one, oldest first.
  const past = [[64100, 29600], [65300, 29100], [67200, 28500], [68000, 28200], [70400, 27500], [72900, 26900],
    [73600, 26400], [76800, 25800], [79500, 25300], [81200, 24700], [84100, 24200]];
  const history = past.map(([owned, owed], i) => {
    const d = new Date(y, now.getMonth() - past.length + i, 1);
    return { month: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`, owned, owed, sample: true };
  });

  return { txs, assets, history };
}

function seedDemoData() {
  if (localStorage.getItem('ft_seeded')) return;
  const { txs, assets, history } = sampleEntries();
  data.transactions = txs;
  data.assets = assets;
  data.history = history;
  saveData(data);
  localStorage.setItem('ft_seeded', '1');
}

// The sample entries still in the tracker, unchanged. An entry counts only if its details match a
// sample and it was created in the same moment as the others (ids start with the time), so anything
// a person added or edited is never included.
function findSamples() {
  if (localStorage.getItem('ft_samples_gone')) return { txs: [], assets: [] };
  const txKey = t => [t.type, t.date.slice(8), t.description, t.amount, t.category, t.notes || ''].join('|');
  const assetKey = a => [a.type, a.name, a.value].join('|');
  const list = sampleEntries();
  // On its first day the investment samples were named after accounts; those still count as samples.
  const firstNames = { 'Employer Roth 401(k)': '401k', 'Brokerage account': 'Stock Portfolio' };
  const txKeys = new Set([...list.txs, ...list.txs.filter(t => t.type === 'investment').map(t => ({ ...t, description: firstNames[t.category], category: firstNames[t.category] }))].map(txKey));
  const assetKeys = new Set(list.assets.map(assetKey));
  const txs = data.transactions.filter(t => txKeys.has(txKey(t)));
  const assets = data.assets.filter(a => assetKeys.has(assetKey(a)));
  const madeAt = e => parseInt(String(e.id).slice(0, 8), 36);
  const first = Math.min(...[...txs, ...assets].map(madeAt));
  const together = e => madeAt(e) - first < 2000;
  return { txs: txs.filter(together), assets: assets.filter(together) };
}

function renderSampleNote() {
  if (SHARED) return;
  const { txs, assets } = findSamples();
  const count = txs.length + assets.length;
  // Once they're gone, stop looking, so a real entry that happens to match a sample is never offered.
  if (!count) localStorage.setItem('ft_samples_gone', '1');
  document.getElementById('sample-note').hidden = !count;
  document.getElementById('sample-title').textContent = count === data.transactions.length + data.assets.length
    ? 'These are sample entries' : 'Sample entries are mixed in with yours';
}

document.getElementById('clear-samples').addEventListener('click', () => {
  const { txs, assets } = findSamples();
  const debts = assets.filter(isLiability).length;
  const parts = [[txs.length, 'transaction', 'transactions'], [assets.length - debts, 'asset', 'assets'], [debts, 'liability', 'liabilities']]
    .filter(p => p[0]).map(p => plural(...p));
  askDelete({
    title: 'Clear the sample entries?', text: "Anything you added or changed stays. This can't be undone.", yes: 'Clear samples', no: 'Keep them',
    done: txs.length + assets.length === data.transactions.length + data.assets.length ? 'Samples cleared. Add your first entry.' : 'Samples cleared.',
    icon: 'other', color: '#6B5212', name: 'Sample entries', meta: parts.join(', '), amount: '',
  }, () => {
    const gone = new Set([...txs, ...assets]);
    data.transactions = data.transactions.filter(t => !gone.has(t));
    data.assets = data.assets.filter(a => !gone.has(a));
    localStorage.setItem('ft_samples_gone', '1');
    saveData(data);
    refreshAll();
    document.getElementById('open-add-modal').focus({ preventScroll: true });
  });
});

// ── Plans: the rules ──────────────────────────────────────────────────────────
// Budgets, subscriptions, recurring entries and the Freedom Goal. The same rules as Core/Plans.swift
// in the Money Muster app, so a backup or the shared database gives the same answers in both.

// name, times a year
const CYCLES = {
  week: ['Every week', 52], twoWeeks: ['Every 2 weeks', 26], twiceMonth: ['Twice a month', 24], month: ['Every month', 12],
  quarter: ['Every 3 months', 4], halfYear: ['Every 6 months', 2], year: ['Every year', 1],
};
const SUBSCRIPTION_CYCLES = ['week', 'month', 'quarter', 'halfYear', 'year'];
const RECURRING_CYCLES = ['week', 'twoWeeks', 'twiceMonth', 'month', 'quarter', 'year'];

// Months counted as one number, and back: 2026-12 ↔ 24323.
function ymNo(date) { return Number(date.slice(0, 4)) * 12 + Number(date.slice(5, 7)) - 1; }
function ymOf(n) { return `${Math.floor(n / 12)}-${String((n % 12) + 1).padStart(2, '0')}`; }
const dayOf = date => Number(date.slice(8));
function addDays(date, n) {
  const d = new Date(Date.UTC(Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, dayOf(date) + n));
  return d.toISOString().slice(0, 10);
}
const daysBetween = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
// A day in a month, or the month's last day when it's shorter.
function onDay(day, n) {
  const length = new Date(Date.UTC(Math.floor(n / 12), (n % 12) + 1, 0)).getUTCDate();
  return `${ymOf(n)}-${String(Math.max(1, Math.min(day, length))).padStart(2, '0')}`;
}
const isDate = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) && addDays(v, 0) === v;
function shortDate(date, year = false) {
  return new Date(date + 'T00:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(year && { year: 'numeric' }) });
}
function soon(date) {
  const now = today(), days = daysBetween(now, date);
  return days === 0 ? 'Today' : days === 1 ? 'Tomorrow' : shortDate(date, date.slice(0, 4) !== now.slice(0, 4) && days > 180);
}

// The next date after `date`. `day` is the day it started on, so the 31st comes back after a shorter month.
function cycleAfter(cycle, date, day, second = 15) {
  const n = ymNo(date);
  if (cycle === 'week') return addDays(date, 7);
  if (cycle === 'twoWeeks') return addDays(date, 14);
  if (cycle === 'twiceMonth') return [n, n + 1].flatMap(m => [onDay(day, m), onDay(second, m)].sort()).find(d => d > date);
  return onDay(day, n + { month: 1, quarter: 3, halfYear: 6, year: 12 }[cycle]);
}

const plansEmpty = p => !p.subscriptions.length && !p.recurring.length && !Object.keys(p.budgets).length && !p.goal;

// One item with exactly the fields the app expects, always in the same order.
const PLAN_FIELDS = {
  subscription: v => ({ id: String(v.id), name: String(v.name), price: Number(v.price), cycle: v.cycle, next: v.next, day: Number(v.day), review: v.review === true }),
  recurring: v => ({ id: String(v.id), kind: v.kind, name: String(v.name), amount: Number(v.amount), category: String(v.category), cycle: v.cycle, next: v.next, day: Number(v.day), second: Number(v.second), paused: v.paused === true }),
  goal: v => ({ amount: Number(v.amount), monthly: Number(v.monthly), yearlyReturn: Number(v.yearlyReturn) }),
};

// Clean plans from a backup, or null if any part can't be used.
function readPlans(p) {
  const fine = v => typeof v === 'number' && Number.isFinite(v) && v >= 0 && v < 1e12;
  const day = v => Number.isInteger(v) && v >= 1 && v <= 31;
  const unique = list => new Set(list.map(x => String(x.id))).size === list.length;
  const base = x => x && x.id != null && typeof x.name === 'string' && x.cycle in CYCLES && isDate(x.next) && day(x.day);
  const subscriptions = p?.subscriptions, recurring = p?.recurring, budgets = p?.budgets, goal = p?.goal ?? null;
  if (!Array.isArray(subscriptions) || !Array.isArray(recurring) || !budgets || typeof budgets !== 'object' || Array.isArray(budgets)) return null;
  if (!subscriptions.every(x => base(x) && fine(x.price)) || !unique(subscriptions)) return null;
  if (!recurring.every(x => base(x) && fine(x.amount) && day(x.second) && typeof x.category === 'string' && ['income', 'expense', 'investment'].includes(x.kind)) || !unique(recurring)) return null;
  if (!Object.values(budgets).every(fine)) return null;
  if (goal && !(fine(goal.amount) && fine(goal.monthly) && Number.isFinite(goal.yearlyReturn) && Math.abs(goal.yearlyReturn) <= 100)) return null;
  return { subscriptions: subscriptions.map(PLAN_FIELDS.subscription), recurring: recurring.map(PLAN_FIELDS.recurring), budgets: { ...budgets }, goal: goal && PLAN_FIELDS.goal(goal) };
}

// Entries that added themselves have an id made from what repeats and the date. Two devices that
// add the same one therefore make the same entry, not two.
const isAuto = id => String(id).startsWith('auto-');

// Adds every recurring entry that has come due, each on its own date, and moves subscriptions on to
// their next charge. Doing it twice adds nothing twice. Returns what it added.
function catchUp() {
  const now = today(), plans = data.plans, more = [], known = new Set(data.transactions.map(t => String(t.id)));
  for (const r of plans.recurring) {
    while (r.next <= now && more.length < 5000) {
      const id = `auto-${r.id}-${r.next}`;
      if (!r.paused && !known.has(id)) more.push({ id, type: r.kind, date: r.next, description: r.name || r.category, amount: r.amount, category: r.category, notes: '' });
      r.next = cycleAfter(r.cycle, r.next, r.day, r.second);
    }
  }
  for (const s of plans.subscriptions) while (s.next < now) s.next = cycleAfter(s.cycle, s.next, s.day);
  if (more.length) {
    const before = overBudget();
    data.transactions.push(...more);
    const names = [...new Set(more.map(t => t.description))];
    const text = `${more.length === 1 ? 'Recurring entry added' : `${more.length} recurring entries added`}: ${names.slice(0, 3).join(', ')}${names.length > 3 ? ' and more' : ''}.`;
    const warn = budgetWarning(before);
    toast(warn ? `${text} ${warn}` : text);
  }
  return more;
}
// A page left open overnight still adds what comes due.
let lastDay = today();
document.addEventListener('visibilitychange', () => {
  if (document.hidden || SHARED || today() === lastDay) return; // shared.js catches up after each load
  lastDay = today();
  catchUp();
  saveData(data);
  if (!document.querySelector('.modal-overlay.open')) refreshAll();
});

// Budgets, fullest first. Gold from 80% of the limit; a tiny leftover from adding cents isn't "over".
function budgetRows(month = today().slice(0, 7)) {
  const spent = new Map();
  data.transactions.forEach(t => { if (t.type === 'expense' && t.date.startsWith(month)) spent.set(t.category, (spent.get(t.category) || 0) + t.amount); });
  return Object.entries(data.plans.budgets).map(([name, limit]) => budgetRow(name, spent.get(name) || 0, limit))
    .sort((a, b) => b.part - a.part || a.name.localeCompare(b.name));
}
function budgetRow(name, spent, limit) {
  const part = limit > 0 ? spent / limit : spent > 0 ? 1 : 0;
  return { name, spent, limit, part, state: spent - limit > 0.004 ? 'over' : part >= 0.8 ? 'near' : 'fine' };
}
const budgetText = r => (r.state === 'over' ? `Over by ${money(r.spent - r.limit)}` : `${money(Math.max(0, r.limit - r.spent))} left`);
function overBudget() { return new Set(budgetRows().filter(r => r.state === 'over').map(r => r.name)); }
// Speaks up once, when a budget goes from fine to over.
function budgetWarning(before) {
  const more = budgetRows().filter(r => r.state === 'over' && !before.has(r.name));
  return more.length ? `Over your ${more.map(r => r.name).join(' and ')} budget${more.length > 1 ? 's' : ''} for ${longMonth(new Date().getMonth())}.` : '';
}

const perYear = s => s.price * CYCLES[s.cycle][1];

const MILESTONES = [0, 1e3, 5e3, 1e4, 2.5e4, 5e4, 1e5, 2.5e5, 5e5, 1e6, 2.5e6, 5e6, 1e7, 2.5e7, 5e7, 1e8];

// An estimate: the return is added a month at a time, then the month's investing.
function goalFigures(start, goal) {
  const rate = (1 + Math.max(goal.yearlyReturn, -99) / 100) ** (1 / 12) - 1;
  let value = start, put = start, months = start >= goal.amount ? 0 : null, points = [{ month: 0, value, put }];
  for (let m = 1; months === null && m <= 1200; m++) {
    // A return is only earned on money you have, so debt doesn't grow here.
    value += Math.max(0, value) * rate + goal.monthly;
    put += goal.monthly;
    points.push({ month: m, value, put });
    if (value >= goal.amount) months = m;
  }
  const needsNumbers = months === null && goal.monthly === 0 && (goal.yearlyReturn === 0 || start <= 0);
  // A nearer amount to aim for when the goal is more than 100 years away. Always within 50 years.
  let milestone = null;
  if (months === null) {
    const aim = MILESTONES.find(v => v > start && v < goal.amount);
    const hit = aim === undefined ? undefined : points.slice(0, 601).find(p => p.value >= aim);
    if (hit) { milestone = { month: hit.month, value: aim }; points = points.slice(0, hit.month + 1); }
  }
  const step = Math.max(1, Math.floor(points.length / 60)), last = points.length - 1;
  points = points.filter(p => p.month % step === 0 || p.month === last);

  const first = ymNo(today()), when = m => monthName(ymOf(first + m));
  const span = m => {
    const y = Math.floor(m / 12), rest = m % 12;
    return 'In about ' + [y && plural(y, 'year', 'years'), rest && plural(rest, 'month', 'months')].filter(Boolean).join(' and ');
  };
  let label = 'Your goal is set', head = money(goal.amount), wait;
  if (months === 0) { label = 'You’ve reached'; wait = 'You’re already there.'; }
  else if (months !== null) { label = 'Estimated date'; head = when(months); wait = span(months); }
  else if (needsNumbers) wait = goal.monthly === 0 && goal.yearlyReturn > 0 ? 'Add what you invest every month to see your estimated date.' : 'Add what you invest every month and the return you expect to see your estimated date.';
  else if (milestone) {
    label = 'Your next milestone'; head = milestone.value === 0 ? 'Out of debt' : money(milestone.value);
    wait = `${span(milestone.month)}, around ${when(milestone.month)}. Your full goal comes later, and investing more each month brings it closer.`;
  } else wait = 'Every dollar you add counts. Investing more each month brings your date into view.';
  const note = goal.yearlyReturn === 0 && months !== 0 && !needsNumbers ? 'This counts no yearly return. Add one to include growth.' : '';
  return { start, goal, months, points, milestone, needsNumbers, label, head, wait, note, when, part: goal.amount > 0 ? Math.min(1, Math.max(0, start / goal.amount)) : 0 };
}

// ── Plans: the screen ─────────────────────────────────────────────────────────

const el = id => document.getElementById(id);
const netWorth = () => data.assets.reduce((sum, a) => sum + (isLiability(a) ? -amountOf(a) : amountOf(a)), 0);

function planRow(attr, id, icon, color, name, meta, amount) {
  return `
    <button type="button" class="ledger-row" data-${attr}="${escHtml(id)}" aria-label="Edit ${escHtml(name)}, ${escHtml(meta)}, ${amount}">
      <span class="ledger-icon" style="background:${color}">${lineIcon(icon)}</span>
      <span class="ledger-main">
        <span class="ledger-text"><span class="ledger-name">${escHtml(name)}</span><span class="ledger-meta">${escHtml(meta)}</span></span>
        <span class="ledger-amount">${amount}</span>
      </span>
      ${CHEVRON}
    </button>`;
}

function renderPlan() {
  renderBudgets();
  renderSubscriptions();
  renderRecurring();
  if (!el('goal-form').contains(document.activeElement)) fillGoal();
  renderGoal();
}

function renderBudgets() {
  const rows = budgetRows(), month = monthName(today().slice(0, 7));
  const all = budgetRow('', rows.reduce((s, r) => s + r.spent, 0), rows.reduce((s, r) => s + r.limit, 0));
  el('budget-body').hidden = !rows.length;
  el('budget-none').hidden = !!rows.length;
  el('budget-label').textContent = !rows.length ? 'A monthly limit for each category' : all.state === 'over' ? `Over budget in ${month}` : `Left to spend in ${month}`;
  if (!rows.length) return;
  setFigure('budget-total', money(Math.abs(all.limit - all.spent)));
  el('budget-line').textContent = `${money(all.spent)} spent of ${money(all.limit)}`;
  el('budget-list').innerHTML = rows.map(r => {
    const [icon, color] = txLook({ type: 'expense', category: r.name });
    return `
    <button type="button" class="ledger-row budget-row is-${r.state}" data-budget="${escHtml(r.name)}" aria-label="Edit the ${escHtml(r.name)} budget: ${budgetText(r)}, ${money(r.spent)} of ${money(r.limit)} spent">
      <span class="ledger-icon" style="background:${color}">${lineIcon(icon)}</span>
      <span class="budget-main">
        <span class="budget-top"><span class="ledger-name">${escHtml(r.name)}</span><span class="budget-left">${r.state === 'fine' ? '' : '<b aria-hidden="true">!</b>'}${budgetText(r)}</span></span>
        <span class="budget-track"><i style="width:${Math.min(1, r.part) * 100}%"${r.spent > 0 ? '' : ' hidden'}></i></span>
        <span class="ledger-meta">${money(r.spent)} of ${money(r.limit)}</span>
      </span>
      ${CHEVRON}
    </button>`;
  }).join('');
}

function renderSubscriptions() {
  const all = [...data.plans.subscriptions].sort((a, b) => a.next.localeCompare(b.next));
  const review = all.filter(s => s.review), keep = all.filter(s => !s.review), year = all.reduce((s, x) => s + perYear(x), 0);
  el('subs-body').hidden = !all.length;
  el('subs-none').hidden = !!all.length;
  el('subs-label').textContent = all.length ? 'Every month' : 'What they cost, all together';
  if (!all.length) return;
  setFigure('subs-total', money(year / 12));
  el('subs-line').textContent = `${money(year)} a year`;
  const saved = review.reduce((s, x) => s + perYear(x), 0);
  const row = s => `<div class="plan-row">${planRow('sub', s.id, 'repeat', '#6E5A48', s.name, `${CYCLES[s.cycle][0]} · ${soon(s.next)}`, money(s.price))}
      <button type="button" class="plan-flag" data-flag="${escHtml(s.id)}" aria-pressed="${s.review}" aria-label="${s.review ? 'Keep' : 'Review'} ${escHtml(s.name)}">${lineIcon('flag')}</button></div>`;
  el('subs-list').innerHTML = (review.length ? `<h3>To review</h3><p class="plan-save">Cancel ${review.length === 1 ? 'this' : `these ${review.length}`} and save ${money(saved)} a year</p><div class="ledger-list">${review.map(row).join('')}</div>` : '')
    + (keep.length ? `${review.length ? '<h3>Keeping</h3>' : ''}<div class="ledger-list">${keep.map(row).join('')}</div>` : '');
}

function renderRecurring() {
  const all = [...data.plans.recurring].sort((a, b) => a.next.localeCompare(b.next)), next = all.find(r => !r.paused);
  el('rec-body').hidden = !all.length;
  el('rec-none').hidden = !!all.length;
  el('rec-label').textContent = !all.length ? 'Paychecks, rent and bills' : next ? `Next: ${next.name}, ${soon(next.next)}` : 'All paused';
  el('rec-list').innerHTML = [['income', 'Money in'], ['expense', 'Bills'], ['investment', 'Investing']].map(([kind, title]) => {
    const list = all.filter(r => r.kind === kind);
    return list.length ? `<h3>${title}</h3><div class="ledger-list">${list.map(r => {
      const [icon, color] = txLook({ type: r.kind, category: r.category });
      return planRow('rec', r.id, icon, color, r.name, `${CYCLES[r.cycle][0]} · ${r.paused ? 'Paused' : soon(r.next)}`, money(r.amount));
    }).join('')}</div>` : '';
  }).join('');
}

el('page-plan').addEventListener('click', e => {
  const hit = e.target.closest('[data-budget], [data-sub], [data-rec], [data-flag], [data-add-plan]');
  if (!hit) return;
  const { budget, sub, rec, flag, addPlan } = hit.dataset;
  if (addPlan) openPlan(addPlan);
  else if (budget !== undefined) openPlan('budget', { name: budget, limit: data.plans.budgets[budget] });
  else if (sub !== undefined) openPlan('subscription', data.plans.subscriptions.find(s => s.id === sub));
  else if (rec !== undefined) openPlan('recurring', data.plans.recurring.find(r => r.id === rec));
  else {
    const s = data.plans.subscriptions.find(x => x.id === flag);
    s.review = !s.review;
    saveData(data);
    renderSubscriptions();
    toast(s.review ? `Marked to review. Canceling saves ${money(perYear(s))} a year.` : `Keeping ${s.name}.`);
    document.querySelector(`[data-flag="${CSS.escape(flag)}"]`).focus({ preventScroll: true });
  }
});

// ── Plans: the add / edit sheet ──

const planModal = el('plan-modal');
let planKind = 'budget', planEditing = null, planType = 'income', planOpener = null;

function openPlan(kind, item = null) {
  closeAdded();
  planKind = kind; planEditing = item; planOpener = document.activeElement;
  el('plan-form').reset();
  planModal.classList.toggle('is-green', kind === 'budget');
  planModal.classList.toggle('is-brown', kind === 'subscription');
  const word = { budget: 'budget', subscription: 'subscription', recurring: 'recurring' }[kind];
  el('plan-title').textContent = item && kind === 'budget' ? `${item.name} budget` : `${item ? 'Edit' : 'Add'} ${word}`;
  el('plan-delete').hidden = !item;
  const show = (id, on) => { el(id).hidden = !on; };
  show('plan-type', kind === 'recurring');
  show('plan-category-row', kind === 'recurring' || (kind === 'budget' && !item));
  show('plan-cycle-row', kind !== 'budget');
  show('plan-date-row', kind !== 'budget');
  show('plan-review-row', kind === 'subscription');
  show('plan-paused-row', kind === 'recurring' && !!item);
  el('plan-list').hidden = kind === 'budget' && !!item;
  el('plan-amount-label').textContent = { budget: 'Monthly limit', subscription: 'Price', recurring: 'Amount' }[kind];
  el('plan-amount').value = item ? item.limit ?? item.price ?? item.amount : '';
  el('plan-date-label').textContent = kind === 'subscription' ? 'Next charge' : item ? 'Next one from' : 'Starting';
  fillSelect(el('plan-cycle'), (kind === 'subscription' ? SUBSCRIPTION_CYCLES : RECURRING_CYCLES).map(c => [c, CYCLES[c][0]]));
  const days = Array.from({ length: 31 }, (_, i) => [i + 1, i === 30 ? 'Last day' : String(i + 1)]);
  fillSelect(el('plan-day'), days);
  fillSelect(el('plan-second'), days);
  el('plan-cycle').value = item?.cycle || 'month';
  el('plan-day').value = item?.cycle === 'twiceMonth' ? item.day : 1;
  el('plan-second').value = item?.cycle === 'twiceMonth' ? item.second : 15;
  el('plan-date').min = today();
  el('plan-date').value = item?.next || today();
  el('plan-name').value = item?.name || '';
  el('plan-review').checked = !!item?.review;
  el('plan-paused').checked = !!item?.paused;
  if (kind === 'recurring') setPlanType(item?.kind || 'income', item?.category);
  else if (kind === 'budget' && !item) {
    const used = new Set(data.transactions.filter(t => t.type === 'expense').map(t => t.category));
    const free = [...new Set([...CATEGORIES.expense, ...used])].filter(c => !(c in data.plans.budgets));
    fillSelect(el('plan-category'), free.map(c => [c, c]));
  }
  fitAmount('plan-amount');
  updatePlan();
  planModal.classList.add('open');
  planModal.querySelector('.entry-scroll').scrollTop = 0;
  if (!item && matchMedia('(hover: hover) and (pointer: fine)').matches) el('plan-amount').focus();
}

function setPlanType(type, category = '') {
  planType = type;
  const names = type === 'investment' ? investAccounts() : [...CATEGORIES[type]];
  if (category && !names.includes(category)) names.push(category);
  if (!names.length) names.push('Other');
  fillSelect(el('plan-category'), names.map(c => [c, c]));
  if (category) el('plan-category').value = category;
  el('plan-category-label').textContent = type === 'investment' ? 'Account' : 'Category';
  planModal.classList.toggle('is-green', type === 'income');
  planModal.classList.toggle('is-teal', type === 'investment');
  planModal.querySelectorAll('[data-plan-type]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.planType === type)));
}

// What the form describes right now.
function planDraft() {
  const amount = parseFloat(el('plan-amount').value) || 0, category = el('plan-category').value, item = planEditing;
  const cycle = el('plan-cycle').value, start = el('plan-date').value || today(), name = el('plan-name').value.trim();
  // The 31st stays the 31st, even when the next one falls on a shorter month's last day.
  const day = start === item?.next && item?.cycle !== 'twiceMonth' ? item.day : dayOf(start);
  if (planKind === 'budget') return { name: item?.name || category, limit: amount };
  if (planKind === 'subscription') return { id: item?.id || uid(), name, price: amount, cycle, next: start, day, review: el('plan-review').checked };
  const twice = cycle === 'twiceMonth', first = Number(el('plan-day').value), second = Number(el('plan-second').value);
  return {
    id: item?.id || uid(), kind: planType, name: planType === 'investment' ? category : name || category, amount, category, cycle,
    next: twice ? cycleAfter('twiceMonth', addDays(start, -1), first, second) : start, day: twice ? first : day, second: twice ? second : 15, paused: el('plan-paused').checked,
  };
}

function updatePlan() {
  const editing = !!planEditing, twice = planKind === 'recurring' && el('plan-cycle').value === 'twiceMonth', d = planDraft();
  el('plan-days-row').hidden = !twice;
  el('plan-name-row').hidden = planKind === 'budget' || (planKind === 'recurring' && planType === 'investment');
  el('plan-name').required = planKind === 'subscription';
  el('plan-name-label').textContent = planKind === 'subscription' ? 'Name' : 'Description';
  el('plan-name').placeholder = planKind === 'subscription' ? 'e.g. Netflix' : planType === 'income' ? 'e.g. Paycheck' : 'e.g. Rent';
  if (planKind !== 'subscription') {
    const [icon, color] = txLook({ type: planKind === 'budget' ? 'expense' : planType, category: el('plan-category').value });
    fillIcon('plan-category-icon', icon, color);
  }
  let text = '';
  if (planKind === 'budget') {
    const now = ymNo(today()), spent = n => money(sumType(data.transactions.filter(t => t.category === d.name && t.date.startsWith(ymOf(n))), 'expense'));
    text = `${d.name}: ${spent(now)} spent this month, ${spent(now - 1)} last month. The limit is for a whole month.`;
  } else if (planKind === 'subscription') text = d.price > 0 ? `That’s ${plainMoney(perYear(d))} a year. Subscriptions here don’t count as spending; add one as recurring too if you want that.` : 'Subscriptions here don’t count as spending; add one as recurring too if you want that.';
  else if (twice && d.day === d.second) text = 'Pick two different days.';
  else if (d.next) {
    const dates = [d.next];
    while (dates.length < 3) dates.push(cycleAfter(d.cycle, dates[dates.length - 1], d.day, d.second));
    text = `Adds itself on ${dates.map(x => shortDate(x)).join(', ').replace(/, ([^,]*)$/, ' and $1')}, and so on.`;
  }
  el('plan-note').textContent = text;
  el('plan-save').disabled = twice && d.day === d.second;
  el('plan-save').textContent = editing ? 'Save changes' : planKind === 'recurring' ? `Add recurring ${planType}` : `Add ${planKind}`;
}

function closePlan() {
  planModal.classList.remove('open', 'is-green', 'is-teal', 'is-brown');
  if (planOpener?.isConnected) planOpener.focus({ preventScroll: true });
}

el('close-plan').addEventListener('click', closePlan);
el('plan-form').addEventListener('input', () => { fitAmount('plan-amount'); updatePlan(); });
planModal.addEventListener('click', e => {
  if (e.target === planModal) return closePlan();
  const btn = e.target.closest('[data-plan-type]');
  if (btn) { setPlanType(btn.dataset.planType); updatePlan(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && planModal.classList.contains('open')) closePlan(); });

// Saves a change to the plans, then adds anything that is already due.
function savePlans(text) {
  const added = catchUp();
  const saving = saveData(data);
  refreshAll();
  if (added.length) return;
  if (!saving) return toast(text);
  saving.then(ok => { if (ok && !document.getElementById('toast').classList.contains('open')) toast(text); });
}

el('plan-form').addEventListener('submit', e => {
  e.preventDefault();
  const d = planDraft(), isNew = !planEditing;
  const put = list => { const i = list.findIndex(x => x.id === d.id); if (i === -1) list.push(d); else list[i] = d; };
  let text;
  if (planKind === 'budget') { if (!d.name) return; data.plans.budgets[d.name] = d.limit; text = `${money(d.limit)} a month for ${d.name}.`; }
  else if (planKind === 'subscription') { put(data.plans.subscriptions); text = `${isNew ? 'Subscription added' : 'Changes saved'}: ${money(perYear(d))} a year for ${d.name}.`; }
  else { put(data.plans.recurring); text = d.paused ? `${d.name} is paused.` : `${isNew ? 'Recurring entry set up' : 'Changes saved'}. Next: ${d.name}, ${shortDate(d.next)}.`; }
  closePlan();
  savePlans(text);
});

el('plan-delete').addEventListener('click', () => {
  const item = planEditing, kind = planKind;
  const [icon, color] = kind === 'subscription' ? ['repeat', '#6E5A48'] : txLook({ type: kind === 'budget' ? 'expense' : item.kind, category: kind === 'budget' ? item.name : item.category });
  askDelete({
    kind: { budget: 'budget', subscription: 'subscription', recurring: 'recurring entry' }[kind], icon, color, name: item.name,
    text: kind === 'recurring' ? 'Entries it already added stay.' : undefined,
    meta: kind === 'budget' ? 'Monthly limit' : CYCLES[item.cycle][0], amount: money(item.limit ?? item.price ?? item.amount), tone: 'is-plain',
  }, () => {
    if (kind === 'budget') delete data.plans.budgets[item.name];
    else { const key = kind === 'subscription' ? 'subscriptions' : 'recurring'; data.plans[key] = data.plans[key].filter(x => x.id !== item.id); }
    saveData(data);
    closePlan();
    refreshAll();
  });
});

// ── Plans: Freedom Goal. The numbers save when a box is left. ──

let goalPick = null;
const goalBoxes = { amount: ['goal-amount', 1e11], monthly: ['goal-monthly', 1e9], yearlyReturn: ['goal-return', 30] };
const grouped = v => (v > 0 ? v.toLocaleString('en-US', { maximumFractionDigits: 2 }) : '');

function fillGoal() {
  for (const [key, [id]] of Object.entries(goalBoxes)) el(id).value = data.plans.goal ? grouped(data.plans.goal[key]) : '';
}
function typedGoal() {
  const read = ([id, most]) => Math.min(most, Math.max(0, parseFloat(el(id).value.replace(/[^\d.]/g, '')) || 0));
  const goal = { amount: read(goalBoxes.amount), monthly: read(goalBoxes.monthly), yearlyReturn: read(goalBoxes.yearlyReturn) };
  return goal.amount > 0 ? goal : null;
}

function renderGoal() {
  const goal = typedGoal();
  el('goal-from').textContent = `You start from your net worth on the Assets screen, ${money(netWorth())} today.`;
  el('goal-chart').hidden = true;
  el('goal-bar').hidden = !goal;
  if (!goal) {
    el('goal-label').textContent = 'Estimated date';
    setFigure('goal-head', 'Set your goal');
    el('goal-wait').textContent = 'Type your numbers to see when you might get there.';
    return;
  }
  const f = goalFigures(netWorth(), goal);
  el('goal-label').textContent = f.label;
  setFigure('goal-head', f.head);
  el('goal-wait').textContent = [f.wait, f.note].filter(Boolean).join(' ').replace(/([a-z])( This counts)/, '$1.$2');
  el('goal-bar').innerHTML = `<span style="flex-grow:${f.part}"${f.part ? '' : ' hidden'}></span><span class="is-rest" style="flex-grow:${1 - f.part}"${f.part < 1 ? '' : ' hidden'}></span>`;
  el('goal-part').textContent = `${percent(f.start, goal.amount)} of the way to ${money(goal.amount)}`;
  if (f.points.length < 2 || (f.months === null && !f.milestone)) return;

  el('goal-chart').hidden = false;
  const last = f.points[f.points.length - 1], aim = f.milestone ? f.milestone.value : goal.amount;
  const high = Math.max(aim, ...f.points.map(p => p.value), 1), top = niceTop(high), low = Math.min(0, ...f.points.map(p => p.value)), base = low < 0 ? -niceTop(-low) : 0;
  const x = p => (p.month / last.month) * 100, y = v => ((top - v) / (top - base)) * 100;
  const line = key => 'M' + f.points.map(p => `${x(p).toFixed(2)} ${y(p[key]).toFixed(2)}`).join('L');
  el('goal-area').setAttribute('d', `${line('value')}L100 ${y(0)}L0 ${y(0)}Z`);
  el('goal-value').setAttribute('d', line('value'));
  el('goal-put').setAttribute('d', line('put'));
  el('goal-aim').setAttribute('d', `M0 ${y(aim)}H100`);
  el('goal-top').textContent = shortMoney(top);
  el('goal-end').textContent = f.when(last.month);
  el('goal-aim-name').textContent = f.milestone ? 'Next milestone' : 'Goal';
  const range = el('goal-range');
  range.max = f.points.length - 1;
  const show = i => {
    const p = f.points[i], name = p.month ? f.when(p.month) : 'Today';
    range.value = i;
    range.setAttribute('aria-valuetext', `${name}: ${money(Math.round(p.value))}`);
    el('goal-when').textContent = name;
    el('goal-now').textContent = money(Math.round(p.value));
    el('goal-without').textContent = `${money(Math.round(p.put))} without any return`;
    el('goal-plot').style.setProperty('--x', `${x(p)}%`);
    el('goal-plot').style.setProperty('--y', `${y(p.value)}%`);
  };
  show(Math.min(goalPick ?? range.max, f.points.length - 1));
  range.oninput = () => { goalPick = Number(range.value); show(goalPick); };
  const follow = e => {
    const box = el('goal-plot').getBoundingClientRect(), m = ((e.clientX - box.left) / box.width) * last.month;
    goalPick = f.points.reduce((best, p, i) => (Math.abs(p.month - m) < Math.abs(f.points[best].month - m) ? i : best), 0);
    show(goalPick);
  };
  el('goal-plot').onpointerdown = follow;
  el('goal-plot').onpointermove = e => { if (e.pointerType === 'mouse' || e.buttons) follow(e); };
}

el('goal-form').addEventListener('submit', e => { e.preventDefault(); document.activeElement.blur(); });
el('goal-form').addEventListener('input', () => { goalPick = null; renderGoal(); });
el('goal-form').addEventListener('change', () => {
  const goal = typedGoal();
  if (JSON.stringify(goal) === JSON.stringify(data.plans.goal)) return;
  data.plans.goal = goal;
  saveData(data);
});
el('goal-form').addEventListener('focusout', e => { if (!el('goal-form').contains(e.relatedTarget)) { fillGoal(); renderGoal(); } });

// ── Hide amounts ──────────────────────────────────────────────────────────────

function showEyes() {
  document.querySelectorAll('.eye-btn').forEach(b => {
    b.innerHTML = lineIcon(amountsHidden ? 'eyeOff' : 'eye');
    b.setAttribute('aria-pressed', String(amountsHidden));
  });
}
document.querySelectorAll('.eye-btn').forEach(b => b.addEventListener('click', () => {
  amountsHidden = !amountsHidden;
  localStorage.setItem('ft_hide', amountsHidden ? '1' : '');
  showEyes();
  refreshAll();
  toast(amountsHidden ? 'Amounts are hidden.' : 'Amounts are showing.');
}));
showEyes();

// ── Dark mode ──
function showLook() {
  const dark = document.documentElement.classList.contains('is-dark');
  document.querySelectorAll('.look-btn').forEach(b => {
    b.querySelector('.look-icon').innerHTML = lineIcon('moon');
    b.setAttribute('aria-checked', String(dark));
  });
}
document.querySelectorAll('.look-btn').forEach(b => b.addEventListener('click', () => {
  localStorage.setItem('ft_dark', document.documentElement.classList.toggle('is-dark') ? '1' : '');
  showLook();
}));
showLook();

// ── Update every balance at once ──────────────────────────────────────────────

const balancesModal = el('balances-modal');
let balancesOpener = null;

// True from the first of a month until the balances have been looked over.
function balancesAreOld() {
  const month = today().slice(0, 7);
  if (!data.assets.length || localStorage.getItem('ft_balances_month') === month) return false;
  if (SHARED) return !data.history.some(h => h.month.startsWith(month));
  if (localStorage.getItem('ft_balances_month')) return true;
  localStorage.setItem('ft_balances_month', month); // first visit since this was added
  return false;
}
function balancesChecked() { localStorage.setItem('ft_balances_month', today().slice(0, 7)); }

function openBalances() {
  balancesOpener = document.activeElement;
  const row = a => {
    const owed = isLiability(a);
    return `
      <div class="balance-row">
        <span class="ledger-icon" style="background:${owed ? DEBT_COLORS[0] : ASSET_COLORS[assetType(a)]}">${lineIcon(owed ? debtIcon(a.name) : assetType(a))}</span>
        <label for="bal-${escHtml(a.id)}">${escHtml(a.name)}<small hidden>Was ${plainMoney(amountOf(a))}</small></label>
        <span class="balance-box"><span aria-hidden="true">$</span><input type="number" step="0.01" inputmode="decimal" id="bal-${escHtml(a.id)}" data-bal="${escHtml(a.id)}" value="${amountOf(a)}" required /></span>
      </div>`;
  };
  const group = (title, list) => (list.length ? `<h3>${title}</h3><div class="entry-list">${[...list].sort((a, b) => amountOf(b) - amountOf(a)).map(row).join('')}</div>` : '');
  el('balances-list').innerHTML = group('Assets', data.assets.filter(a => !isLiability(a))) + group('Liabilities', data.assets.filter(isLiability));
  balancesModal.classList.add('open');
  balancesModal.querySelector('.entry-scroll').scrollTop = 0;
}
function closeBalances() {
  balancesModal.classList.remove('open');
  if (balancesOpener?.isConnected) balancesOpener.focus({ preventScroll: true });
}
['open-balances', 'balances-note-go'].forEach(id => el(id).addEventListener('click', openBalances));
el('close-balances').addEventListener('click', closeBalances);
balancesModal.addEventListener('click', e => { if (e.target === balancesModal) closeBalances(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && balancesModal.classList.contains('open')) closeBalances(); });
el('balances-list').addEventListener('focusin', e => { if (e.target.matches('input')) e.target.select(); });
el('balances-list').addEventListener('input', e => {
  const a = data.assets.find(x => String(x.id) === e.target.dataset.bal);
  e.target.closest('.balance-row').querySelector('small').hidden = !a || parseFloat(e.target.value) === amountOf(a);
});
el('balances-form').addEventListener('submit', e => {
  e.preventDefault();
  // Only what was typed over changes, so a balance the other person just updated stays.
  el('balances-list').querySelectorAll('input').forEach(input => {
    const i = data.assets.findIndex(a => String(a.id) === input.dataset.bal), value = parseFloat(input.value);
    if (i !== -1 && value !== parseFloat(input.defaultValue)) data.assets[i] = { ...data.assets[i], value };
  });
  balancesChecked();
  const saving = saveData(data);
  closeBalances();
  refreshAll();
  const done = () => toast(`Balances updated. ${money(netWorth())} net worth now.`);
  if (saving) saving.then(ok => ok && done()); else done();
});

// ── Reports: a month or year as a CSV file, or a page to print or save as a PDF ──

const reportModal = el('report-modal');
let reportYear = true, reportOpener = null;

function openReport() {
  reportOpener = document.activeElement;
  reportYear = true;
  fillReport(el('summary-year').value);
  reportModal.classList.add('open');
}
function fillReport(keep) {
  const size = reportYear ? 4 : 7, now = today().slice(0, size);
  const list = [...new Set([now, ...data.transactions.map(t => t.date.slice(0, size))])].sort().reverse();
  fillSelect(el('report-period'), list.map(p => [p, periodName(p)]));
  el('report-period').value = list.includes(keep) ? keep : list.find(p => p.startsWith(String(keep).slice(0, 4))) || now;
  reportModal.querySelectorAll('[data-report]').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.report === 'year') === reportYear)));
  showReport();
}
function reportEntries() {
  const period = el('report-period').value;
  return { period, txs: data.transactions.filter(t => t.date.startsWith(period)).sort((a, b) => a.date.localeCompare(b.date)) };
}
function showReport() {
  const { period, txs } = reportEntries();
  const line = (name, value) => `<div><dt>${name}</dt><dd>${value}</dd></div>`;
  el('report-facts').innerHTML = line('Transactions', txs.length.toLocaleString('en-US')) + line('Income', money(sumType(txs, 'income'))) + line('Spent', money(sumType(txs, 'expense'))) + line('Invested', money(sumType(txs, 'investment')));
  ['report-pdf', 'report-csv'].forEach(id => { el(id).disabled = !txs.length; });
  el('report-note').textContent = txs.length ? 'The PDF opens your print window: choose “Save as PDF”. The CSV opens in Numbers, Excel and Google Sheets. Both show your real amounts, even while amounts are hidden.' : `There’s nothing in ${periodName(period)} to export.`;
}
function closeReport() {
  reportModal.classList.remove('open');
  if (reportOpener?.isConnected) reportOpener.focus({ preventScroll: true });
}

// Expenses are below zero, so a spreadsheet can add up the column.
function reportCSV(txs) {
  const cell = v => {
    let text = String(v);
    if (/^[=+@\t]/.test(text)) text = `'${text}`; // a spreadsheet would run it as a formula
    return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const rows = txs.map(t => [t.date, t.type[0].toUpperCase() + t.type.slice(1), cell(t.description), cell(t.category), (t.type === 'expense' ? -t.amount : t.amount).toFixed(2), cell(t.notes || '')].join(','));
  return '\uFEFF' + ['Date,Type,Description,Category,Amount,Notes', ...rows].join('\r\n') + '\r\n';
}

function reportHTML(period, txs) {
  const income = sumType(txs, 'income'), expense = sumType(txs, 'expense'), invested = sumType(txs, 'investment'), left = income - expense, m = plainMoney;
  const facts = [['Income', m(income)], ['Spent', m(expense)], ['Invested', m(invested)], [left < -0.004 ? 'Overspent' : 'Left after spending', m(Math.abs(left))], ...(income > 0 ? [['Savings rate', rateText(left / income)]] : [])];
  const groups = new Map();
  txs.filter(t => t.type === 'expense').forEach(t => groups.set(t.category, (groups.get(t.category) || 0) + t.amount));
  const table = (heads, rows) => `<table><thead><tr>${heads.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => `<td>${escHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const months = period.length === 4 ? MONTHS.map((_, i) => [longMonth(i), txs.filter(t => Number(t.date.slice(5, 7)) === i + 1)]).filter(([, list]) => list.length) : [];
  return `
    <header><p>Soldier to Millionaire</p><h1>${periodName(period)} report</h1></header>
    <dl>${facts.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>
    ${groups.size ? `<h2>Spending by category</h2>${table(['Category', 'Share', 'Amount'], [...groups].sort((a, b) => b[1] - a[1]).map(([n, v]) => [n, percent(v, expense), m(v)]))}` : ''}
    ${months.length ? `<h2>Month by month</h2>${table(['Month', 'Income', 'Spent', 'Invested', 'Left'], months.map(([n, list]) => { const i = sumType(list, 'income'), e = sumType(list, 'expense'); return [n, m(i), m(e), m(sumType(list, 'investment')), m(i - e)]; }))}` : ''}
    <h2>Transactions</h2>${table(['Date', 'Description', 'Category', 'Amount'], txs.map(t => [shortDate(t.date), t.description, txKind(t), ({ income: '+', expense: '-' }[t.type] || '') + m(t.amount)]))}
    <footer>Made on ${shortDate(today(), true)}. A personal record, not financial advice.</footer>`;
}

el('open-report').addEventListener('click', openReport);
el('close-report').addEventListener('click', closeReport);
el('report-period').addEventListener('change', showReport);
reportModal.addEventListener('click', e => {
  if (e.target === reportModal) return closeReport();
  const btn = e.target.closest('[data-report]');
  if (!btn) return;
  const before = el('report-period').value;
  reportYear = btn.dataset.report === 'year';
  fillReport(reportYear ? before.slice(0, 4) : before);
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && reportModal.classList.contains('open')) closeReport(); });
el('report-csv').addEventListener('click', () => {
  const { period, txs } = reportEntries();
  const url = URL.createObjectURL(new Blob([reportCSV(txs)], { type: 'text/csv;charset=utf-8' }));
  Object.assign(document.createElement('a'), { href: url, download: `soldier-to-millionaire-${period}.csv` }).click();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  closeReport();
  toast('Your CSV file is ready.');
});
el('report-pdf').addEventListener('click', () => {
  const { period, txs } = reportEntries(), title = document.title;
  el('print-report').innerHTML = reportHTML(period, txs);
  document.title = `soldier-to-millionaire-${period}`; // becomes the file's name
  addEventListener('afterprint', () => { document.title = title; }, { once: true });
  closeReport();
  print();
});

// ── Export / Import ───────────────────────────────────────────────────────────

let toastTimer;
function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('open');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('open'), 4000);
}

function exportBackup() {
  const { transactions, assets, history, plans } = data;
  const payload = JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), transactions, assets, history, ...(plansEmpty(plans) ? {} : { moneyMuster: plans }) }, null, 2);
  const url = URL.createObjectURL(new Blob([payload], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `soldier-to-millionaire-backup-${today()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 60000); // Safari may still be reading it
  toast('Your backup file is ready. Keep it somewhere safe.');
}

// Returns clean data, or null if anything in the file could not be used.
// Checked before saving, so a damaged file never replaces good entries.
function readBackup(text) {
  let file;
  try { file = JSON.parse(text); } catch { return null; }
  if (!Array.isArray(file?.transactions) || !Array.isArray(file?.assets)) return null;
  const number = v => (v === null || v === '' || typeof v === 'boolean' ? NaN : Number(v));
  const text_ = v => (v == null ? '' : String(v));
  const okTx = t => t && ['income', 'expense', 'investment'].includes(t.type) && /^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(t.date) && Number.isFinite(number(t.amount));
  const okAsset = a => a && Number.isFinite(number(a.value));
  // Backups made before the monthly history existed don't have one.
  const past = file.history ?? [];
  const okMonth = h => h && /^\d{4}-(0[1-9]|1[0-2])-01$/.test(h.month) && Number.isFinite(number(h.owned)) && Number.isFinite(number(h.owed));
  if (!file.transactions.every(okTx) || !file.assets.every(okAsset) || !Array.isArray(past) || !past.every(okMonth)) return null;
  // Older backups have no plans, and then the ones here stay.
  const plans = file.moneyMuster == null ? null : readPlans(file.moneyMuster);
  if (file.moneyMuster != null && !plans) return null;
  return {
    plans,
    exportedAt: file.exportedAt,
    add: file.add === true, // a file of extra entries, which joins what is there and replaces nothing
    transactions: file.transactions.map(t => ({ ...t, id: t.id ?? uid(), amount: number(t.amount), description: text_(t.description), category: text_(t.category) || 'Other', notes: text_(t.notes) })),
    assets: file.assets.map(a => ({ ...a, id: a.id ?? uid(), value: number(a.value), name: text_(a.name), type: text_(a.type) || 'other' })),
    history: past.map(h => ({ month: h.month, owned: number(h.owned), owed: number(h.owed), ...(h.sample === true && { sample: true }) })),
  };
}

const importModal = document.getElementById('import-modal');
const importInput = document.getElementById('import-file-input');
let pendingImport = null;

function plural(n, one, many) { return `${n.toLocaleString('en-US')} ${n === 1 ? one : many}`; }

function openImport(backup) {
  pendingImport = backup;
  const ok = !!backup;
  const show = (id, on) => { document.getElementById(id).hidden = !on; };
  show('import-pair', ok);
  const add = ok && backup.add;
  show('import-save-first', ok && !add && data.transactions.length + data.assets.length > 0);
  document.getElementById('import-title').textContent = add ? 'Add these entries?' : ok ? 'Replace everything?' : "This file won't work";
  document.getElementById('import-text').textContent = add
    ? 'They join what’s already in your tracker. Nothing is replaced or removed.'
    : ok
    ? `The backup takes the place of everything in your tracker${SHARED ? ', for both of you' : ''}. This can't be undone.`
    : "It isn't a tracker backup, or it's damaged. Nothing in your tracker was changed.";
  document.getElementById('import-go').textContent = add ? 'Add these entries' : ok ? 'Replace with this backup' : 'Choose another file';
  if (ok) {
    const fill = (id, d) => {
      document.getElementById(id).textContent = plural(d.transactions.length, 'transaction', 'transactions');
      const debts = d.assets.filter(isLiability).length;
      document.getElementById(id + '-more').textContent = `${plural(d.assets.length - debts, 'asset', 'assets')}, ${plural(debts, 'liability', 'liabilities')}`;
    };
    fill('import-now', data);
    fill('import-new', backup);
    const made = new Date(backup.exportedAt);
    document.getElementById('import-new-title').textContent = add ? 'To be added' : backup.exportedAt && !isNaN(made)
      ? `Backup from ${made.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}` : 'In this backup';
  }
  importModal.classList.add('open');
  document.getElementById('close-import').focus({ preventScroll: true });
}

function closeImport() {
  importModal.classList.remove('open');
  pendingImport = null;
  document.getElementById('import-btn').focus({ preventScroll: true });
}

document.getElementById('export-btn').addEventListener('click', exportBackup);
document.getElementById('import-save-first').addEventListener('click', exportBackup);
document.getElementById('import-btn').addEventListener('click', () => importInput.click());
document.getElementById('close-import').addEventListener('click', closeImport);
document.getElementById('cancel-import').addEventListener('click', closeImport);
importModal.addEventListener('click', e => { if (e.target === importModal) closeImport(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && importModal.classList.contains('open')) closeImport();
});

importInput.addEventListener('change', async () => {
  const file = importInput.files[0];
  if (!file) return;
  const text = await file.text().catch(() => '');
  importInput.value = ''; // so the same file can be picked again
  openImport(readBackup(text));
});

document.getElementById('import-go').addEventListener('click', () => {
  if (!pendingImport) { closeImport(); importInput.click(); return; }
  const { add } = pendingImport;
  // Entries that are already here are skipped, so adding the same file twice changes nothing.
  const join = (now, more) => { const ids = new Set(now.map(e => String(e.id))); return [...now, ...more.filter(e => !ids.has(String(e.id)))]; };
  data.transactions = add ? join(data.transactions, pendingImport.transactions) : pendingImport.transactions;
  data.assets = add ? join(data.assets, pendingImport.assets) : pendingImport.assets;
  if (!add && pendingImport.plans) data.plans = pendingImport.plans;
  if (!SHARED) {
    if (!add) data.history = pendingImport.history;
    localStorage.setItem('ft_seeded', '1'); // prevent re-seeding
    localStorage.removeItem('ft_samples_gone'); // an old backup can still hold samples
  }
  catchUp();
  saveData(data);
  closeImport();
  refreshAll();
  toast(add ? 'Your entries are added.' : 'Your backup is loaded.');
});

// ── Disclaimer / Help Modal ───────────────────────────────────────────────────

const helpModal = document.getElementById('help-modal');
let helpOpener = null;

function openHelpModal() {
  helpOpener = document.activeElement;
  document.getElementById('dismiss-help-modal').textContent = SHARED || localStorage.getItem('ft_help_seen') ? 'Done' : 'Get started';
  helpModal.classList.add('open');
  const scroller = helpModal.querySelector('.help-scroll');
  scroller.scrollTop = 0;
  scroller.focus({ preventScroll: true });
}

function closeHelpModal() {
  helpModal.classList.remove('open');
  if (!SHARED) localStorage.setItem('ft_help_seen', '1');
  if (helpOpener?.isConnected) helpOpener.focus({ preventScroll: true });
}

document.querySelectorAll('[data-open-help]').forEach(b => b.addEventListener('click', openHelpModal));
document.getElementById('close-help-modal').addEventListener('click', closeHelpModal);
document.getElementById('dismiss-help-modal').addEventListener('click', closeHelpModal);

helpModal.addEventListener('click', (e) => {
  if (e.target === helpModal) closeHelpModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && helpModal.classList.contains('open')) closeHelpModal();
});

// ── Init ──────────────────────────────────────────────────────────────────────

if (SHARED) {
  const load = src => new Promise((ok, no) => document.body.append(Object.assign(document.createElement('script'), { src, onload: ok, onerror: no })));
  (async () => {
    await load('/finance-app/shared-config.js?v=2');
    await load('/finance-app/supabase-2.118.0.js');
    await load('/finance-app/shared.js?v=9');
  })().catch(() => { document.getElementById('signin-error').textContent = 'This page didn’t load fully. Refresh to try again.'; });
} else {
  seedDemoData();
  data = loadData();
  catchUp();
  saveData(data); // so a month without changes still gets its point
  renderDashboard();
  populateYearSelects();

  // Show welcome modal on first visit
  if (!localStorage.getItem('ft_help_seen')) setTimeout(openHelpModal, 400);
}
