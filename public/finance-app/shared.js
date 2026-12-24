'use strict';

// ── The private tracker at /family ────────────────────────────────────────────
// Same screens as /tracker, but entries live in a database that two people share.
// app.js loads this file only on that page.

window.Shared = (() => {
  const $ = id => document.getElementById(id);
  const root = document.documentElement;

  const KINDS = {
    transactions: r => ({ id: r.id, type: r.type, date: r.date, description: r.description, amount: Number(r.amount), category: r.category, notes: r.notes || '' }),
    assets: r => ({ id: r.id, name: r.name, type: r.type, value: Number(r.value) }),
  };

  let db, channel, userId = null;
  let names = {};
  // What the database has, as far as this page knows. Anything that differs is still to be saved.
  let known, authors, newest;
  let history = [], pickedPoint = null;
  let working = null, wantSync = false, retryTimer;

  function reset() {
    known = { transactions: new Map(), assets: new Map() };
    authors = new Map();
    newest = { transactions: null, assets: null };
    data.transactions = [];
    data.assets = [];
    history = [];
    pickedPoint = null;
  }

  // ── Saving ──
  function unsaved(kind) {
    const rows = [];
    const here = new Set();
    for (const e of data[kind]) {
      const row = KINDS[kind](e);
      here.add(row.id);
      if (known[kind].get(row.id) !== JSON.stringify(row)) rows.push({ ...row, deleted: false });
    }
    for (const [id, json] of known[kind]) if (!here.has(id)) rows.push({ ...JSON.parse(json), deleted: true });
    // Additions first, so an interrupted backup import can only leave extra entries, never lose any.
    return rows.sort((a, b) => a.deleted - b.deleted);
  }
  const hasUnsaved = () => userId && Object.keys(KINDS).some(k => unsaved(k).length);

  async function push() {
    for (const kind of Object.keys(KINDS)) {
      let rows;
      while ((rows = unsaved(kind).slice(0, 500)).length) {
        const { error } = await db.from(kind).upsert(rows);
        if (error) throw error;
        for (const { deleted, ...row } of rows) {
          if (deleted) known[kind].delete(row.id);
          else known[kind].set(row.id, JSON.stringify(row));
        }
      }
    }
  }

  // ── Loading ──
  async function pull() {
    let changed = false;
    for (const kind of Object.keys(KINDS)) {
      // Look back a little, in case two saves finished out of order.
      const since = newest[kind] && new Date(new Date(newest[kind]) - 10000).toISOString();
      const rows = [];
      for (let from = 0; ; from += 1000) {
        let q = db.from(kind).select('*').order('updated_at').order('id').range(from, from + 999);
        q = since ? q.gte('updated_at', since) : q.eq('deleted', false);
        const { data: page, error } = await q;
        if (error) throw error;
        rows.push(...page);
        if (page.length < 1000) break;
      }
      const at = new Map(data[kind].map((e, i) => [String(e.id), i]));
      const gone = new Set();
      for (const r of rows) {
        const row = KINDS[kind](r);
        const json = JSON.stringify(row);
        const i = at.get(row.id);
        const mine = i === undefined ? undefined : JSON.stringify(KINDS[kind](data[kind][i]));
        const edited = mine !== known[kind].get(row.id); // changed here and not saved yet: keep it
        if (r.created_by && authors.get(row.id) !== r.created_by) { authors.set(row.id, r.created_by); changed = true; }
        if (r.deleted) known[kind].delete(row.id); else known[kind].set(row.id, json);
        if (!newest[kind] || new Date(r.updated_at) > new Date(newest[kind])) newest[kind] = r.updated_at;
        if (edited || (r.deleted ? mine === undefined : mine === json)) continue;
        changed = true;
        if (r.deleted) gone.add(row.id);
        else if (i === undefined) { at.set(row.id, data[kind].length); data[kind].push(row); }
        else data[kind][i] = row;
      }
      if (gone.size) data[kind] = data[kind].filter(e => !gone.has(String(e.id)));
    }
    const { data: months, error } = await db.from('net_worth_history').select('month, owned, owed').order('month').limit(1000);
    if (error) throw error;
    if (JSON.stringify(months) !== JSON.stringify(history)) { history = months; changed = true; }
    return changed;
  }

  // ── What you own, over time ──
  const monthNo = h => Number(h.month.slice(0, 4)) * 12 + Number(h.month.slice(5, 7)) - 1;

  function renderHistory() {
    const points = history.map(h => ({ at: monthNo(h), owned: Number(h.owned), owed: Number(h.owed) }));
    while (points.length && !points[0].owned) points.shift();
    $('hist').hidden = points.length < 2;
    if (points.length < 2) return;
    const start = points[0].at, span = points[points.length - 1].at - start;
    const top = niceTop(Math.max(...points.map(p => p.owned)));
    const x = p => ((p.at - start) / span) * 100, y = p => 100 - (p.owned / top) * 100;
    const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(p).toFixed(2)} ${y(p).toFixed(2)}`).join('');
    $('hist-line').setAttribute('d', line);
    $('hist-area').setAttribute('d', `${line}L100 100L0 100Z`);
    $('hist-top').textContent = shortMoney(top);
    $('hist-mid').textContent = shortMoney(top / 2);
    const years = [];
    for (let m = Math.ceil(start / 12) * 12; m <= start + span; m += 12) years.push(m);
    const every = Math.ceil(years.length / 7);
    $('hist-years').innerHTML = years.filter((_, i) => (years.length - 1 - i) % every === 0)
      .map(m => `<span style="left:${((m - start) / span) * 100}%">${m / 12}</span>`).join('');

    const range = $('hist-range');
    range.max = span;
    const show = () => {
      const p = pickedPoint === null ? points[points.length - 1]
        : points.reduce((a, b) => (Math.abs(b.at - pickedPoint) < Math.abs(a.at - pickedPoint) ? b : a));
      const when = `${longMonth(p.at % 12)} ${Math.floor(p.at / 12)}`;
      $('hist-when').textContent = when;
      setFigure('hist-value', money(p.owned));
      // Debts were not recorded before this tracker, so net worth is shown only where it is known.
      $('hist-net').textContent = p.owed ? `${money(p.owned - p.owed)} after debts` : '';
      $('hist-dot').style.left = `${x(p)}%`;
      $('hist-dot').style.top = `${y(p)}%`;
      range.value = p.at - start;
      range.setAttribute('aria-valuetext', `${when}: ${money(p.owned)}`);
    };
    range.oninput = () => {
      const was = pickedPoint, v = Number(range.value) + start;
      // Arrow keys move one month; skip ahead to the next month that has a total.
      pickedPoint = v;
      if (was !== null && Math.abs(v - was) === 1 && !points.some(p => p.at === v)) {
        const next = v > was ? points.find(p => p.at > was) : points.findLast(p => p.at < was);
        if (next && range.matches(':focus-visible')) pickedPoint = next.at;
      }
      show();
      pickedPoint = Number(range.value) + start;
    };
    show();
  }

  // One save or load at a time, so an old answer can never overwrite a newer entry.
  function run(sync) {
    wantSync = wantSync || !!sync;
    if (working || !userId) return working;
    clearTimeout(retryTimer);
    const who = userId;
    working = (async () => {
      try {
        do {
          await push();
          if (wantSync) {
            wantSync = false;
            try { if (await pull() && who === userId) refreshAll(); }
            catch (e) { wantSync = true; throw e; }
          }
        } while (userId && (wantSync || hasUnsaved()));
        status('');
        return true;
      } catch (e) {
        console.error('Shared tracker:', e.message || e);
        if (userId) {
          status(hasUnsaved() ? 'Your last change isn’t saved yet. Keep this page open while it tries again.' : 'Can’t reach the shared tracker. Trying again.');
          retryTimer = setTimeout(() => run(true), 5000);
        }
        return false;
      } finally { working = null; }
    })();
    return working;
  }

  function status(text) {
    $('shared-status').textContent = text;
    $('shared-status').hidden = !text;
  }

  // ── Signing in and out ──
  function showSignIn(message, setup) {
    root.classList.remove('is-in');
    $('signin-error').textContent = message || '';
    $('signin-form').hidden = !!setup;
    $('signin-go').disabled = false;
    $('signin-go').textContent = 'Sign in';
  }

  async function enter(user) {
    if (userId === user.id) return;
    userId = user.id;
    reset();
    const { data: members, error } = await db.from('members').select('user_id, name');
    if (error || !members.some(m => m.user_id === user.id)) {
      userId = null;
      if (!error) await db.auth.signOut({ scope: 'local' });
      return showSignIn(error ? 'Can’t reach the shared tracker. Check your connection and try again.' : 'This account isn’t set up for this tracker.');
    }
    names = Object.fromEntries(members.map(m => [m.user_id, m.name]));
    if (!await run(true)) {
      clearTimeout(retryTimer);
      userId = null;
      status('');
      return showSignIn('Your entries couldn’t be loaded. Check your connection and try again.');
    }
    $('shared-me').textContent = `Signed in as ${names[userId]}`;
    root.classList.add('is-in');
    showPage('dashboard');
    channel = db.channel('entries');
    for (const table of Object.keys(KINDS)) channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => run(true));
    channel.subscribe(s => { if (s === 'SUBSCRIBED') run(true); });
  }

  function leave() {
    if (channel) db.removeChannel(channel);
    channel = null;
    clearTimeout(retryTimer);
    userId = null;
    wantSync = false;
    reset();
    refreshAll();
    status('');
    document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
    showSignIn();
  }

  function start() {
    reset();
    $('signin-form').addEventListener('submit', async e => {
      e.preventDefault();
      $('signin-error').textContent = '';
      $('signin-go').disabled = true;
      $('signin-go').textContent = 'Signing in…';
      const { data: res, error } = await db.auth.signInWithPassword({ email: $('signin-email').value.trim(), password: $('signin-password').value });
      if (error) return showSignIn(error.code === 'invalid_credentials' ? 'That email and password don’t match.' : 'Couldn’t sign in. Check your connection and try again.');
      $('signin-password').value = '';
      await enter(res.user);
    });
    $('sign-out').addEventListener('click', async () => {
      if (hasUnsaved() && !await run()) return toast('Your last change isn’t saved yet, so you’re still signed in.');
      await db.auth.signOut({ scope: 'local' });
      leave();
    });
    // Phones pause pages in the background, so catch up on return.
    document.addEventListener('visibilitychange', () => { if (!document.hidden) run(true); });
    addEventListener('online', () => run(true));
    addEventListener('beforeunload', e => { if (hasUnsaved()) e.preventDefault(); });

    const { url, key } = window.SHARED_CONFIG || {};
    if (!url || !key) return showSignIn('This tracker isn’t set up yet.', true);
    db = supabase.createClient(url, key);
    // Supabase asks that no other call is awaited inside this handler.
    db.auth.onAuthStateChange((event, session) => setTimeout(() => {
      if (event === 'INITIAL_SESSION') { if (session) enter(session.user); else showSignIn(); }
      else if (event === 'SIGNED_OUT' && userId) leave();
    }));
  }

  return { start, renderHistory, save: () => run(), addedBy: id => names[authors.get(String(id)) || userId] || '' };
})();

// Wording that is only true of the public tracker.
(() => {
  const swap = {
    'Your money, on your device.': 'Your money, in one place.',
    'A free tracker for your income, spending and net worth.': 'A private tracker the two of you share.',
    'Send your entries to a server': 'Let anyone else sign in',
    'Sync between devices': 'Appear in Google',
    'You start with sample entries': 'You both see the same entries',
    'Look around, then clear them on the Dashboard.': 'When one of you makes a change, the other sees it within seconds.',
    'Your entries stay in this browser': 'Your entries are saved online',
    'Clearing your browser data erases them, so keep a backup.': 'They’re in your private database. Leave out account numbers and passwords.',
    'Saves a backup file to your device. Use it before you switch phones or computers.': 'Saves a backup file to your device. Do this once a month.',
    'Loads a backup file. It replaces everything in the tracker now.': 'Loads a backup file. It replaces everything, for both of you.',
  };
  const walk = document.createTreeWalker(document.getElementById('help-modal'), NodeFilter.SHOW_TEXT);
  while (walk.nextNode()) { const t = swap[walk.currentNode.data.trim()]; if (t) walk.currentNode.data = t; }
  document.title = 'Our finances';
})();

Shared.start();
