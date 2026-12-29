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
    plans: r => ({ id: r.id, kind: r.kind, data: r.kind === 'budget' ? { name: String(r.data.name), limit: Number(r.data.limit) } : PLAN_FIELDS[r.kind](r.data) }),
  };

  // Until the database has a table for plans, the Plan screen stays hidden and everything else works.
  let hasPlans = true;
  const kinds = () => Object.keys(KINDS).filter(k => k !== 'plans' || hasPlans);

  // The page keeps its plans as one object; the database has a row for each.
  function read(kind) {
    if (kind !== 'plans') return data[kind];
    const p = data.plans;
    return [
      ...p.subscriptions.map(x => ({ id: x.id, kind: 'subscription', data: x })),
      ...p.recurring.map(x => ({ id: x.id, kind: 'recurring', data: x })),
      ...Object.entries(p.budgets).map(([name, limit]) => ({ id: `budget:${name}`, kind: 'budget', data: { name, limit } })),
      ...(p.goal ? [{ id: 'goal', kind: 'goal', data: p.goal }] : []),
    ];
  }
  function write(kind, rows) {
    if (kind !== 'plans') { data[kind] = rows; return; }
    const of = k => rows.filter(r => r.kind === k).map(r => r.data);
    data.plans = { subscriptions: of('subscription'), recurring: of('recurring'), budgets: Object.fromEntries(of('budget').map(b => [b.name, b.limit])), goal: of('goal')[0] || null };
  }

  let db, channel, userId = null;
  let names = {};
  // What the database has, as far as this page knows. Anything that differs is still to be saved.
  let known, authors, newest;
  let working = null, wantSync = false, retryTimer;
  const recheck = new Set(); // entries to load again, however old they are

  function reset() {
    known = { transactions: new Map(), assets: new Map(), plans: new Map() };
    authors = new Map();
    newest = { transactions: null, assets: null, plans: null };
    data.transactions = [];
    data.assets = [];
    data.history = [];
    data.plans = emptyPlans();
    histPick = histDot = null;
  }

  // ── Saving ──
  function unsaved(kind) {
    const rows = [];
    const here = new Set();
    for (const e of read(kind)) {
      const row = KINDS[kind](e);
      here.add(row.id);
      if (known[kind].get(row.id) !== JSON.stringify(row)) rows.push({ ...row, deleted: false });
    }
    for (const [id, json] of known[kind]) if (!here.has(id)) rows.push({ ...JSON.parse(json), deleted: true });
    // Additions first, so an interrupted backup import can only leave extra entries, never lose any.
    return rows.sort((a, b) => a.deleted - b.deleted);
  }
  const hasUnsaved = () => userId && kinds().some(k => unsaved(k).length);

  async function push() {
    for (const kind of kinds()) {
      let rows;
      while ((rows = unsaved(kind)).length) {
        // A recurring entry that added itself may already be there from the other device, perhaps
        // changed or deleted since. Theirs stays, and the next load brings it here.
        const fresh = kind === 'transactions' ? rows.filter(r => isAuto(r.id) && !r.deleted && !known[kind].has(r.id)) : [];
        rows = (fresh.length ? fresh : rows).slice(0, 500);
        const { error } = await db.from(kind).upsert(rows, { ignoreDuplicates: !!fresh.length });
        if (error) throw error;
        if (fresh.length) { rows.forEach(r => recheck.add(r.id)); wantSync = true; }
        for (const { deleted, ...row } of rows) {
          if (deleted) known[kind].delete(row.id);
          else known[kind].set(row.id, JSON.stringify(row));
        }
      }
    }
  }

  // ── Loading ──
  // Whether a person changed this here. What the tracker does by itself on a date (adding a recurring
  // entry, moving a plan to its next date) gives way to whatever the other device saved.
  function changedHere(kind, id, mine, saved) {
    if (mine === saved) return false;
    if (kind === 'transactions' && isAuto(id) && !saved) return false;
    if (kind === 'plans' && mine && saved) {
      const at = json => { const row = JSON.parse(json); delete row.data.next; return JSON.stringify(row); };
      return at(mine) !== at(saved);
    }
    return true;
  }

  async function pull() {
    let changed = false;
    for (const kind of kinds()) {
      // Look back a little, in case two saves finished out of order.
      const since = newest[kind] && new Date(new Date(newest[kind]) - 10000).toISOString();
      const rows = [];
      for (let from = 0; ; from += 1000) {
        let q = db.from(kind).select('*').order('updated_at').order('id').range(from, from + 999);
        q = since ? q.gte('updated_at', since) : q.eq('deleted', false);
        const { data: page, error } = await q;
        if (error && kind === 'plans' && ['PGRST205', '42P01'].includes(error.code)) {
          hasPlans = false;
          document.documentElement.classList.add('no-plans');
          break;
        }
        if (error) throw error;
        rows.push(...page);
        if (page.length < 1000) break;
      }
      if (kind === 'plans' && !hasPlans) continue;
      const again = kind === 'transactions' ? [...recheck] : [];
      for (let i = 0; i < again.length; i += 100) {
        const { data: page, error } = await db.from(kind).select('*').in('id', again.slice(i, i + 100));
        if (error) throw error;
        rows.push(...page);
      }
      again.forEach(id => recheck.delete(id));
      let list = read(kind);
      const at = new Map(list.map((e, i) => [String(e.id), i]));
      const gone = new Set();
      for (const r of rows) {
        const row = KINDS[kind](r);
        if (kind === 'plans' && !row.data) continue; // saved by a newer version in a form this page can't read
        const json = JSON.stringify(row);
        const i = at.get(row.id);
        const mine = i === undefined ? undefined : JSON.stringify(KINDS[kind](list[i]));
        const edited = changedHere(kind, row.id, mine, known[kind].get(row.id)); // not saved yet: keep it
        if (r.created_by && authors.get(row.id) !== r.created_by) { authors.set(row.id, r.created_by); changed = true; }
        if (r.deleted) known[kind].delete(row.id); else known[kind].set(row.id, json);
        if (!newest[kind] || new Date(r.updated_at) > new Date(newest[kind])) newest[kind] = r.updated_at;
        if (edited || (r.deleted ? mine === undefined : mine === json)) continue;
        changed = true;
        if (r.deleted) gone.add(row.id);
        else if (i === undefined) { at.set(row.id, list.length); list.push(row); }
        else list[i] = row;
      }
      if (gone.size) list = list.filter(e => !gone.has(String(e.id)));
      write(kind, list);
    }
    const { data: months, error } = await db.from('net_worth_history').select('month, owned, owed').order('month').limit(1000);
    if (error) throw error;
    if (JSON.stringify(months) !== JSON.stringify(data.history)) { data.history = months; changed = true; }
    return changed;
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
          if (wantSync) {
            wantSync = false;
            try {
              const changed = await pull();
              // Only with everything loaded, so nothing already added is added again.
              if (who === userId && (changed + catchUp().length)) refreshAll();
            }
            catch (e) { wantSync = true; throw e; }
          }
          await push();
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
    for (const table of kinds()) channel.on('postgres_changes', { event: '*', schema: 'public', table }, () => run(true));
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

  return { start, save: () => run(), addedBy: id => names[authors.get(String(id)) || userId] || '' };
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
