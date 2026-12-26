/* What is saved in this browser, plus levels, grades and the day streak worked out from it. */
(function () {
  'use strict';
  const KT = window.KT, STORE = KT.STORE = 'keyboard-gaming-trainer';
  const two = n => String(n).padStart(2, '0');
  const dayOf = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`;
  const isMap = o => !!o && typeof o === 'object' && !Array.isArray(o);

  const fresh = () => ({
    v: 2, game: 'cs2', mode: 'keys', set: KT.defaults(), presets: [], routine: {}, picks: {}, variant: {},
    keys: {}, runs: [], edits: {}, own: [], xp: 0, days: []
  });

  // The first version kept a speed from 1 to 5 and on/off switches; carry them over with every run
  function upgrade(db, old) {
    const set = KT.defaults();
    if (typeof old.dur === 'number') set.dur = old.dur;
    if (old.hints === false) set.hints = 'off';
    if (old.sound === false) set.vol = 0;
    KT.setLevel(set, ['easy', 'normal', 'hard', 'pro', 'pro'][(old.speed || 2) - 1] || 'normal');
    db.set = set;
    db.xp = Math.round(db.runs.reduce((a, r) => a + (r.d || 0) * (.4 + (r.a || 0) / 200), 0));
    db.days = [...new Set(db.runs.map(r => dayOf(new Date(r.t))))];
    db.v = 2;
    for (const k of ['dur', 'speed', 'hints', 'sound']) delete db[k];
  }

  // Keeps only the parts with the right shape, so a save that was damaged or edited by hand still opens
  const num = v => typeof v === 'number' && isFinite(v), text = v => typeof v === 'string', known = c => c in KT.KEYS;
  const texts = l => (Array.isArray(l) ? l.filter(text) : []);
  const only = (o, good) => Object.fromEntries(Object.entries(isMap(o) ? o : {}).filter(([k, v]) => good(v, k)));
  function clean(db) {
    db.runs = db.runs.filter(r => isMap(r) && r.m in KT.MODES && [r.t, r.s, r.a, r.d].every(num));
    db.own = db.own.filter(o => isMap(o) && text(o.id) && text(o.name));
    db.presets = db.presets.filter(p => isMap(p) && text(p.name) && p.mode in KT.MODES && isMap(p.set));
    for (const p of db.presets) { p.picks = texts(p.picks).filter(known); if ('combos' in p) p.combos = texts(p.combos); }
    db.days = texts(db.days);
    db.routine = only(db.routine, num); db.variant = only(db.variant, num);
    for (const id in db.picks) db.picks[id] = texts(db.picks[id]).filter(known);
    for (const id in db.keys) db.keys[id] = only(db.keys[id], (s, c) => known(c) && isMap(s) && [s.n, s.e, s.ms].every(num));
    for (const id in db.edits) {
      const e = isMap(db.edits[id]) ? db.edits[id] : {};
      db.edits[id] = {
        map: only(e.map, (to, c) => known(c) && known(to)), keys: only(e.keys, (v, c) => known(c) && text(v)), fingers: only(e.fingers, (f, c) => known(c) && f in KT.FINGERS),
        off: texts(e.off).filter(known), combos: texts(e.combos).filter(t => !KT.parseCombo(t).error), skip: texts(e.skip)
      };
    }
  }

  KT.load = () => {
    let old = null;
    try { old = JSON.parse(localStorage.getItem(STORE)); } catch (e) { /* unreadable: start fresh */ }
    const db = fresh();
    if (!isMap(old)) return db;
    for (const k in old) {
      // Ignore a saved value of the wrong shape rather than fail on it later
      if (k in db && (Array.isArray(db[k]) !== Array.isArray(old[k]) || typeof db[k] !== typeof old[k] || old[k] === null)) continue;
      db[k] = old[k];
    }
    clean(db);
    if (old.v !== 2) upgrade(db, old);
    db.set = KT.tidy(db.set);
    return db;
  };
  KT.save = db => { try { localStorage.setItem(STORE, JSON.stringify(db)); } catch (e) { /* storage off or full: the drills still work */ } };

  /* ---------- Per-key history ---------- */
  KT.record = (db, id, code, ok, ms) => {
    const all = db.keys[id] = db.keys[id] || {};
    const s = all[code] = all[code] || { n: 0, e: 0, ms: 0 };
    if (ok) s.n++; else s.e++;
    // A moving average, so old habits fade as you improve. Very long gaps are pauses, not reactions.
    if (ok && ms && ms < 4000) s.ms = s.ms ? s.ms * .85 + ms * .15 : ms;
  };
  // How much a key needs practice: 1 is fine, higher is weaker
  KT.weigher = (db, id) => {
    const all = db.keys[id] = db.keys[id] || {}; // the same list that record() fills, so it already works in the first run
    const timed = Object.values(all).filter(s => s.ms), mean = timed.reduce((a, s) => a + s.ms, 0) / (timed.length || 1);
    return code => {
      const s = all[code];
      if (!s || s.n + s.e < 3) return 1.6;
      const slow = s.ms && mean ? Math.max(0, Math.min(1, s.ms / mean - 1)) : 0;
      return 1 + 4 * s.e / (s.n + s.e) + 2 * slow;
    };
  };

  /* ---------- Grades, levels and streak ---------- */
  // A drill rates itself from 0 to 100
  KT.gradeOf = q => (q >= 90 ? 'S' : q >= 75 ? 'A' : q >= 58 ? 'B' : q >= 40 ? 'C' : 'D');
  KT.bestGrade = list => ['S', 'A', 'B', 'C', 'D'].find(g => list.some(r => r.gr === g)) || '';
  KT.xpFor = (secs, q) => Math.round(secs * (.4 + q / 100));
  KT.rank = xp => {
    let lv = 1, need = 200, left = xp;
    while (left >= need) { left -= need; lv++; need = 160 + lv * 40; }
    return { lv, left, need };
  };
  KT.today = () => dayOf(new Date());
  KT.streak = days => {
    const d = new Date(), have = new Set(days);
    let n = 0;
    if (!have.has(dayOf(d))) d.setDate(d.getDate() - 1); // today is still to come
    while (have.has(dayOf(d))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  };
})();
