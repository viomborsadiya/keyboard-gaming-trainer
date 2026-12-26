/* The practice screen: pick a drill, run it, see the result, change keys and combos.
   The other pages (library.js, options.js, progress.js, check.js) use this file through KT.app. */
(function () {
  'use strict';
  const KT = window.KT, { KEYS, FINGERS, MODES, say, esc } = KT;
  const $ = s => document.querySelector(s);
  const db = KT.load(), save = () => KT.save(db);

  /* ---------- Games, with the person's own changes applied ---------- */
  const allGames = () => KT.GAMES.concat(db.own.map(KT.buildOwn));
  const findGame = id => allGames().find(g => g.id === id);
  // map: moved keys { default: new }. Everything else uses the keys after the move.
  const blank = () => ({ map: {}, keys: {}, fingers: {}, off: [], combos: [], skip: [] });
  const edit = id => (db.edits[id] = Object.assign(blank(), db.edits[id]));
  const comboId = c => (c.mine === undefined ? '' : '+') + c.name;

  function edited(base) {
    const e = Object.assign(blank(), db.edits[base.id]), g = KT.remap(base, e.map);
    // Assigned keys are permanent: old saved exclusions are restored instead of hiding keys.
    g.fingers = Object.assign({}, base.fingers, e.fingers);
    Object.assign(g.keys, e.keys);
    e.off = []; // keep every assigned key available in every drill
    g.home = g.home.filter(c => c in g.keys);
    const moves = g.move || {}, steer = g.home.filter(c => c in moves).map(c => g.fingers[c]);
    g.home = g.home.filter(c => c in moves || !steer.includes(g.fingers[c]));
    g.combos = g.combos.concat(e.combos.map((t, i) => Object.assign(KT.parseCombo(t), { mine: i })).filter(c => c.steps));
    for (const c of g.combos) if (c.mine !== undefined) for (const k of c.steps.flatMap(s => s.keys)) if (!(k in g.keys) && !e.off.includes(k)) g.keys[k] = ''; // in the game as long as the combo is
    const twice = keys => new Set(keys.map(c => g.fingers[c])).size < keys.length;
    for (const c of g.combos) {
      const gone = c.steps.some(s => s.keys.some(k => !(k in g.keys))), hard = c.steps.some(s => twice(s.keys));
      c.skip = e.skip.includes(comboId(c));
      c.stop = gone || (hard && c.mine === undefined);
      c.note = gone ? 'Uses a key you left out.' : hard ? 'One finger would have to hold two keys. Give one of them another finger.' : '';
    }
    g.holds = g.holds.filter(h => h.every(k => k in g.keys) && !twice(h));
    return g;
  }

  let game;
  function loadGame(id) {
    game = edited(findGame(id) || KT.GAMES[0]);
    db.game = game.id;
    const modes = KT.modesOf(game);
    if (!modes.includes(db.mode)) db.mode = modes[0];
    document.documentElement.style.setProperty('--acc', game.hue);
  }
  const picks = () => (db.picks[game.id] || []).filter(c => c in game.keys);

  // Rewrites own combos and chosen keys after keys have moved
  function follow(e, to) {
    e.combos = e.combos.map(t => { const c = KT.mapCombo(KT.parseCombo(t), to); return `${c.name}: ${KT.comboText(c)}`; });
    db.picks[game.id] = picks().map(to);
    for (const p of db.presets) if (p.game === game.id) {
      // The text of a saved practice names its keys, so it follows too
      for (const l of [p.set.pool === 'pick' && p.picks, (game[MODES[p.mode].variants] || [])[p.variant]]) if (l && l.length && p.about) p.about = `, ${p.about}`.replace(`, ${lanesText(l)}`, () => `, ${lanesText(l.map(to))}`).slice(2);
      p.picks = p.picks.map(to);
    }
  }
  // Puts an action on another key. If that key is in use, the two swap.
  function moveKey(from, to) {
    const e = edit(game.id), swap = c => (c === from ? to : c === to ? from : c), map = {}, move = game.move || {};
    for (const c in KEYS) { const now = swap(e.map[c] || c); if (now !== c) map[c] = now; }
    // Movement takes its finger along while it stays in the same hand (W A S D to E S D F). Any other action gets the finger of its new key.
    // Shift, Ctrl, Alt, Tab, Caps and Space always keep their own finger.
    const f = game.fingers, finger = {}, fixed = c => /^(Shift|Control|Alt|Space|Tab|Caps)/.test(c);
    for (const [a, b] of [[from, to], [to, from]]) if (a in move && f[a][0] === f[b][0] && !fixed(a) && !fixed(b)) finger[b] = f[a]; else if (b in move) finger[b] = null;
    for (const c in finger) if (finger[c]) e.fingers[c] = finger[c]; else delete e.fingers[c];
    e.map = map;
    e.keys = Object.fromEntries(Object.entries(e.keys).map(([c, v]) => [swap(c), v]));
    e.off = e.off.map(swap);
    follow(e, swap);
  }
  function resetKeys() {
    const e = edit(game.id), back = Object.fromEntries(Object.entries(e.map).map(([c, now]) => [now, c]));
    follow(e, c => back[c] || c);
    e.map = {}; e.keys = {}; e.fingers = {}; e.off = [];
  }

  /* ---------- Full screen. Ctrl is only safe there, when the browser hands us every key ---------- */
  const canLock = !!(navigator.keyboard && navigator.keyboard.lock && document.documentElement.requestFullscreen);
  let locked = false, autoFull = false, refused = false;
  // Before a run (strict is off) Ctrl counts if the run will open in full screen
  const usable = (keys, strict) => locked || (!strict && canLock && !refused && db.set.full === 'on') || !keys.some(c => /^Control/.test(c));
  async function goFull() {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      if (canLock && !locked) { await navigator.keyboard.lock(); locked = !!document.fullscreenElement; }
    } catch (e) { /* the browser said no */ }
    refused = canLock && !locked;
  }
  function leaveFull() {
    if (!autoFull) return;
    autoFull = false;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  document.addEventListener('fullscreenchange', () => {
    const on = !!document.fullscreenElement;
    if (!on) { locked = autoFull = false; if (canLock) navigator.keyboard.unlock(); pause(); }
    $('#full').textContent = on ? 'Leave full screen' : 'Full screen';
    // With full screen drills on, the start screen looks the same either way. Leave it alone, so a click on it is not lost.
    if (db.set.full !== 'on') refresh();
  });
  $('#full').addEventListener('click', async () => {
    autoFull = false;
    if (document.fullscreenElement) document.exitFullscreen(); else { await goFull(); refresh(); }
  });

  /* ---------- Sound ---------- */
  let audio;
  // Notes in Hz, seconds each, loudness, wave
  const SOUNDS = {
    ok: [[560], .06, .085], tick: [[900], .025, .05], beat: [[1200], .02, .058], cue: [[620], .07, .1], bad: [[150], .13, .07, 'square'],
    done: [[740, 1110], .07, .09], go: [[520, 780], .1, .1], win: [[523, 659, 784, 1047], .11, .1]
  };
  function sfx(name, streak) {
    if (!db.set.vol) return;
    try {
      audio = audio || new AudioContext();
      const [notes, len, loud, wave] = SOUNDS[name];
      notes.forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * len * .8;
        o.type = wave || 'triangle';
        o.frequency.value = f * 2 ** (Math.min(streak || 0, 24) / 24); // the pitch climbs with a streak
        g.gain.setValueAtTime(loud * db.set.vol / 100, t);
        g.gain.exponentialRampToValueAtTime(.0001, t + len);
        o.connect(g).connect(audio.destination);
        o.start(t); o.stop(t + len);
      });
    } catch (e) { /* no audio device */ }
  }

  /* ---------- What a drill may use ---------- */
  const practice = $('#practice'), stage = $('#stage'), panel = $('#panel'), board = $('#kb'), rig = $('#practice .rig');
  const kb = KT.makeKeyboard(board, clickKey), hands = KT.makeHands($('#hand-l'), $('#hand-r'));
  let run = null, routine = null, starting = false;
  const needsPad = g => [...Object.keys(g.keys), ...g.home].some(c => /^Num/.test(c));
  const lanesText = l => l.map(c => KEYS[c].label).join(' ');
  const slot = m => game.id + '/' + m;
  function variantsOf(m) { const k = MODES[m].variants; return k ? game[k].filter(v => v.every(c => c in game.keys)) : []; }
  function variantOf(m) { const v = variantsOf(m), want = (game[MODES[m].variants] || [])[db.variant[slot(m)] || 0]; return v.includes(want) ? want : v[0]; }

  function poolOf(m) {
    const p = db.set.pool;
    return MODES[m].pool && !((p === 'move' || p === 'action') && (!game.move || m === 'arena')) ? p : 'all';
  }
  const poolsFor = m => KT.OPTIONS.pool.list.filter(([p]) => game.move && m !== 'arena' || !['move', 'action'].includes(p));
  // The weakest third of the keys with some history, two to six of them
  function weakKeys(keys) {
    const st = db.keys[game.id] || {}, w = KT.weigher(db, game.id), known = keys.filter(c => st[c] && st[c].n + st[c].e > 2);
    return known.length < 4 ? [] : known.sort((a, b) => w(b) - w(a)).slice(0, Math.max(2, Math.min(6, Math.round(known.length / 3))));
  }
  function playable(m, strict) {
    const moves = game.move || {}, pool = poolOf(m), mine = picks();
    let keys = Object.keys(game.keys).filter(c => usable([c], strict) && !(m === 'arena' && c in moves));
    if (pool === 'move') keys = keys.filter(c => c in moves);
    if (pool === 'action') keys = keys.filter(c => !(c in moves));
    if (pool === 'pick') keys = keys.filter(c => mine.includes(c));
    if (pool === 'weak') keys = weakKeys(keys);
    return {
      keys,
      combos: game.combos.filter(c => !c.skip && !c.stop && usable(c.steps.flatMap(s => s.keys), strict)),
      holds: game.holds.filter(h => usable(h, strict))
    };
  }
  // Why a drill cannot start, or nothing if it can
  function why(m, strict) {
    const p = playable(m, strict), back = 'Add them back on the keyboard below.';
    if (MODES[m].pool) {
      if (p.keys.length >= (m === 'keys' ? 2 : 1)) return '';
      return { pick: m === 'keys' ? 'Click at least two keys on the keyboard below.' : 'Click at least one key besides movement on the keyboard below.',
        weak: 'Your weak keys show up here after a key drill or two with all keys.' }[poolOf(m)] || 'Click keys on the keyboard below to add them first.';
    }
    if (m === 'combos') return p.combos.length ? '' : game.combos.length ? 'Tick at least one combo below.' : 'No combos yet. Add your own below.';
    if (m === 'hold') return p.holds.length > 1 ? '' : 'This drill needs the movement keys. ' + back;
    if (m === 'strafe') return game.strafe.every(c => c in game.keys) ? '' : 'This drill needs both direction keys. ' + back;
    return MODES[m].variants && !variantsOf(m).length ? 'The keys for this drill are left out. ' + back : '';
  }
  // The keys this drill uses, to light them on the keyboard; null for all of them
  function inPlay(m) {
    if (m === 'words') return null;
    const p = playable(m);
    if (m === 'combos') return p.combos.flatMap(c => c.steps.flatMap(s => s.keys));
    if (m === 'hold') return p.holds.flat();
    if (m === 'strafe') return game.strafe;
    if (MODES[m].variants) return variantOf(m) || [];
    return m === 'arena' && game.move ? p.keys.concat(Object.keys(game.move)) : p.keys;
  }

  /* ---------- Comparing runs ---------- */
  // What else makes a run easier or harder, in words
  const USUAL = KT.defaults();
  // Only keys that would be in this drill count as left out
  function leftOut(m) {
    const e = db.edits[game.id], pool = poolOf(m), moves = game.move || {};
    if (!e || !MODES[m].pool || pool === 'pick') return [];
    const has = KT.remap(findGame(game.id), e.map).keys;
    return e.off.filter(c => c in has && (pool === 'move' ? c in moves : pool !== 'action' || !(c in moves))).sort();
  }
  // Two weak keys are easier than six, and added keys make a drill harder
  function amount(m) {
    if (!MODES[m].pool || poolOf(m) === 'pick') return '';
    const list = playable(m).keys, has = KT.remap(findGame(game.id), (db.edits[game.id] || blank()).map).keys, n = poolOf(m) === 'weak' ? list.length : list.filter(c => !(c in has)).length;
    return n && `${n} ${n === 1 ? 'key' : 'keys'}${poolOf(m) === 'weak' ? '' : ' added'}`;
  }
  const extras = m => [amount(m), m === 'keys' && db.set.show === 'key' && !db.set.gap && db.set.ahead !== USUAL.ahead && `upcoming keys ${KT.showValue('ahead', db.set.ahead).toString().toLowerCase()}`, db.set.hints === 'off' && 'no finger hints'].filter(Boolean);
  const hash = s => { let h = 5381; for (const ch of s) h = (h * 33 ^ ch.charCodeAt(0)) >>> 0; return h.toString(36); };
  // Two runs are compared only when everything that changes the difficulty is the same
  function signature(m, secs, strict) {
    const bits = KT.RULES[m].map(id => (id === 'pool' ? poolOf(m) : id === 'tapSecs' ? secs : db.set[id]));
    if (MODES[m].variants) bits.push(lanesText(variantOf(m) || []));
    if (poolOf(m) === 'pick') bits.push([...picks()].sort().join());
    if (m === 'combos') bits.push(playable(m, strict).combos.map(c => comboId(c) + (c.mine === undefined ? '' : ' ' + KT.comboText(c))).join());
    bits.push(leftOut(m).join(), ...extras(m));
    return hash(bits.join('|'));
  }
  function describe(m, secs, strict) {
    const mine = picks(), out = [KT.describe(Object.assign({}, db.set, { pool: poolOf(m), tapSecs: secs || db.set.tapSecs }), m).replace('i choose', () => (mine.length > 8 ? `${mine.length} chosen keys` : lanesText(mine)))];
    if (MODES[m].variants) out.push(lanesText(variantOf(m) || []));
    if (m === 'combos') {
      const on = playable(m, strict).combos, not = game.combos.filter(c => !on.includes(c)), all = game.combos.length, names = l => l.map(c => c.name).join(' + ');
      out.push(on.length < 4 ? names(on) : !not.length ? `all ${all} combos` : `${on.length} of ${all} combos${not.length < 4 ? ', without ' + names(not) : `: ${names(on.slice(0, 2))} and more`}`);
    }
    const off = leftOut(m), n = off.length;
    if (n) out.push(`${n} ${n === 1 ? 'key' : 'keys'} left out${strict && n < 6 ? ': ' + lanesText(off) : ''}`); // strict: the name of a run. A saved practice would keep the old names after a move
    const s = [...out, ...extras(m)].filter(Boolean).join(', ');
    return s && s[0].toUpperCase() + s.slice(1);
  }
  const lengthOf = m => (m === 'tap' ? db.set.tapSecs : db.set.dur);
  const top = list => (list.length ? Math.max(...list.map(r => r.s)) : null);
  const fmt = (m, v) => v.toFixed(MODES[m].decimals || 0);

  /* ---------- Warm-up: a run through the drills, each with its own length ---------- */
  const warmSecs = m => (m in db.routine ? db.routine[m] : m === 'tap' ? 15 : 45);
  const warmup = () => KT.modesOf(game).filter(m => warmSecs(m) > 0 && !why(m)).map(m => ({ m, secs: warmSecs(m) }));
  function warmText() {
    const s = warmup().reduce((a, x) => a + x.secs, 0);
    return s < 60 ? `${s} s` : `${Math.round(s / 60)} min`;
  }

  /* ---------- Changing settings, here and in the settings panel ---------- */
  const seg = (id, val, list, more) => `<div class="seg" data-opt="${id}"${more || ''}>${list.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${String(v) === String(val)}">${l}</button>`).join('')}</div>`;
  function levelSeg(m) {
    const lv = KT.levelOf(db.set, m);
    return seg('level', lv, Object.entries(KT.LEVELS).map(([k, l]) => [k, l[0]]), ` data-m="${m}"`).replace(/<\/div>$/, `<span class="own"${lv === 'custom' ? '' : ' hidden'}>Custom</span></div>`);
  }
  function setOption(id, v, m) {
    if (id === 'level') KT.setLevel(db.set, v, m);
    else if (id === 'variant') db.variant[slot(db.mode)] = +v;
    else db.set[id] = KT.OPTIONS[id].kind === 'pick' ? v : +v;
    save();
  }

  /* ---------- Before a run ---------- */
  function drawModes() {
    $('#modes').innerHTML = KT.modesOf(game).map(m => `<button type="button" data-mode="${m}" aria-pressed="${m === db.mode}">${KT.drillName(m, game)}</button>`).join('');
  }
  function drawBoard() { kb.draw(game, needsPad(game)); hands.draw(game); }
  function drawRank() {
    const r = KT.rank(db.xp), d = KT.streak(db.days);
    $('#rank').innerHTML = `<strong>Level ${r.lv}</strong><span class="xp" role="img" aria-label="${r.left} of ${r.need} XP to the next level" title="${r.left} of ${r.need} XP"><i style="width:${r.left / r.need * 100}%"></i></span>${d > 1 ? `<span>${d} days in a row</span>` : ''}`;
  }
  // A few common values, plus the current one if it is something else
  const near = (list, id) => (list.includes(db.set[id]) ? list : [...list, db.set[id]].sort((a, b) => a - b)).map(v => [v, KT.showValue(id, v)]);

  // The game's own text, or one made from the resting keys once one of them has moved
  function handNote() {
    const e = db.edits[game.id];
    if (!e || !game.home.length || !(Object.keys(e.map).length || game.home.some(c => c in e.fingers))) return game.note;
    const both = game.right === 'keys', of = c => (both ? FINGERS[game.fingers[c]] : FINGERS[game.fingers[c]].split(' ')[1]).toLowerCase();
    const s = game.home.map(c => `${of(c)} on ${say(c)}`).join(', ');
    return `${s[0].toUpperCase()}${s.slice(1)}.${both ? '' : ' Your right hand stays on the mouse.'}`;
  }

  function idle() {
    clear(); leaveFull();
    if (picking()) { editing = null; moving = false; }
    practice.classList.add('idle');
    const m = db.mode, M = MODES[m], stop = why(m), vs = variantsOf(m), sig = signature(m, lengthOf(m));
    const past = db.runs.filter(r => r.g === game.id && r.m === m && r.k === sig), best = top(past), plan = warmup();
    const rows = [
      KT.hasLevels(m) && ['Level', levelSeg(m)],
      m === 'tap' ? ['Length', seg('tapSecs', db.set.tapSecs, near([5, 10, 20, 30], 'tapSecs'))] : ['Length', seg('dur', db.set.dur, near([30, 60, 120, 300], 'dur'))],
      M.pool && ['Keys', seg('pool', poolOf(m), poolsFor(m))],
      vs.length > 1 && [m === 'lanes' ? 'Lanes' : 'Keys', seg('variant', game[M.variants].indexOf(variantOf(m)), vs.map(v => [game[M.variants].indexOf(v), esc(lanesText(v))]))],
      ['Finger hints', seg('hints', db.set.hints, KT.OPTIONS.hints.list)]
    ].filter(Boolean);
    const about = m === 'keys' && db.set.order !== 'smart' ? M.about.replace(' Keys you miss come back more often.', '') : m === 'combos' && db.set.miss === 'stay' ? M.about.replace('breaks the combo', 'counts as a miss') : (game.move && M.aboutMove) || M.about;
    const ctrl = Object.keys(game.keys).some(c => /^Control/.test(c)) && !usable(['ControlLeft']);
    stage.innerHTML = `<div class="intro">${KT.art(game.icon)}<h2>${esc(game.name)}</h2><p>${esc(handNote())}</p>
        <div class="row"><button type="button" class="main" id="start" ${stop ? 'disabled' : ''}>Start ${KT.drillName(m, game).toLowerCase()}</button>
        <button type="button" id="warm" ${plan.length ? '' : 'disabled'}>Warm-up, ${warmText()}</button></div>
        <p class="warn">${ctrl ? `${refused ? 'Your browser refused full screen, so Ctrl is left out.' : 'Ctrl is left out, because Ctrl+W would close this tab.'} ${canLock ? '<button type="button" class="link" id="use-full">Use full screen</button> to include it.' : 'Chrome or Edge can include it, in full screen.'}` : `${db.set.full === 'on' ? 'Opens in full screen. ' : ''}Esc stops the drill.`}${game.src ? '<br>' + esc(game.src) : ''}${game.own ? '' : '<br>Different keys in your game? Click one on the keyboard.'}</p></div>
      <div class="setup"><div><h3>${KT.drillName(m, game)}</h3><p class="soft">${stop || about}</p></div>
        <div class="opts">${rows.map(([n, html]) => `<span>${n}</span>${html}`).join('')}</div>
        <p class="soft">${best === null ? 'No runs yet at these settings.' : `Your best here is ${fmt(m, best)} ${M.unit}, grade ${KT.bestGrade(past)}. Runs: ${past.length}.`}</p></div>`;
    kb.only(editing || moving ? null : inPlay(m), picking());
    board.classList.toggle('picking', picking());
    for (const b of board.children) b.classList.toggle('editing', b.dataset.code === editing);
    drawPanel();
  }
  function refresh() { if (!run && !practice.hidden && practice.classList.contains('idle')) idle(); }

  stage.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const box = b.parentElement, opt = box.dataset.opt;
    if (opt) {
      setOption(opt, b.dataset.v, box.dataset.m);
      if (opt === 'pool') mode2 = 'choose';
      idle();
      const again = stage.querySelector(`[data-opt=${opt}] [data-v="${b.dataset.v}"]`);
      if (again) again.focus();
      return;
    }
    if (b.id === 'start') { routine = null; begin(); }
    if (b.id === 'warm') startWarmup();
    if (b.id === 'use-full') { refused = false; setOption('full', 'on'); idle(); }
    if (b.id === 'again') begin();
    if (b.id === 'next-drill') { if (routine) routine.i++; db.mode = b.dataset.m; save(); drawModes(); if (routine) begin(); else idle(); }
    if (b.id === 'back') { routine = null; idle(); }
    if (b.id === 'resume') resume();
  });
  function startWarmup() {
    routine = { list: warmup(), i: 0 };
    db.mode = routine.list[0].m;
    drawModes(); begin();
  }
  function choose(id) {
    stop(); routine = null; editing = null; moving = false; told = '';
    if (id !== game.id) panel.textContent = '';
    const was = game.id;
    loadGame(id);
    if (was !== game.id) db.mode = KT.modesOf(game)[0];
    save(); drawModes(); drawBoard(); refresh();
  }
  $('#modes').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    stop(); routine = null; db.mode = b.dataset.mode;
    save(); drawModes(); idle();
  });

  /* ---------- Running a drill ---------- */
  // Puts the screen, keyboard and hands back to rest
  function clear() {
    if (run) { run.state = 'over'; run = null; }
    const cover = $('#paused');
    if (cover) cover.remove();
    document.body.classList.remove('focus');
    practice.classList.remove('idle', 'ended');
    board.classList.remove('playing', 'blind', 'picking'); rig.classList.remove('blind-hands');
    kb.up(); hands.show([]); stage.className = '';
    $('#time span').style.width = '0';
  }
  const stop = () => { if (run) clear(); };

  async function begin() {
    if (starting) return;
    const m = db.mode, M = MODES[m], set = db.set;
    if (document.activeElement) document.activeElement.blur();
    if (set.full === 'on' && !why(m)) {
      const was = !!document.fullscreenElement, no = refused, ctrl = (inPlay(m) || []).some(c => /^Control/.test(c));
      starting = true; await goFull(); starting = false;
      if (practice.hidden) return;
      // Refused for the first time: show that Ctrl is left out, and let the next click start without it
      if (refused && !no && ctrl) { routine = null; idle(); return; }
      if (!was && document.fullscreenElement) autoFull = true;
    }
    if (why(m, true)) { idle(); return; }
    clear(); editing = null; moving = false; told = ''; panel.textContent = '';
    document.body.classList.add('focus'); scrollTo(0, 0);
    const p = playable(m, true), blind = set.hints === 'off', secs = routine ? routine.list[routine.i].secs : lengthOf(m), held = new Set(), log = {};
    board.classList.add('playing'); board.classList.toggle('blind', blind); rig.classList.toggle('blind-hands', blind);
    kb.only(null);
    const mine = run = { m, secs, dur: secs * 1000, state: 'count', held, log, offset: 0, last: 0, inst: null, k: signature(m, secs, true), n: describe(m, secs, true), lv: KT.hasLevels(m) ? KT.levelOf(set, m) : '', full: locked };
    run.c = {
      game, stage, held, set: Object.assign({}, set), dur: run.dur, sfx, hue: game.hue, hints: !blind, names: set.hints === 'full',
      keys: p.keys, combos: p.combos, holds: p.holds, variant: M.variants ? variantOf(m) : null, weight: KT.weigher(db, game.id),
      next(list) {
        const key = list.join();
        if (blind || key === mine.lit) return;
        mine.lit = key; mine.hint = list;
        kb.next(list);
        if (set.hints === 'full') hands.show(list.map(c => game.fingers[c]));
      },
      bad: c => kb.bad(c),
      rec(code, ok, ms) {
        KT.record(db, game.id, code, ok, m === 'keys' || m === 'words' ? ms : null); // only these time a single key; a combo step is much faster
        const l = log[code] = log[code] || { n: 0, e: 0, ms: [] };
        if (ok) { l.n++; if (ms) l.ms.push(ms); } else l.e++;
      }
    };
    count(set.count, run);
  }
  function count(n, mine) {
    if (run !== mine || mine.state !== 'count') return;
    if (!n) {
      sfx('go');
      mine.state = 'play'; mine.offset = performance.now(); mine.lit = null;
      kb.next([]); stage.textContent = '';
      mine.inst = MODES[mine.m].make(mine.c);
      requestAnimationFrame(frame);
      return;
    }
    sfx('tick');
    const rest = (mine.c.variant || game.home).filter(c => usable([c], true));
    drawHud([[KT.drillName(mine.m, game), routine ? `Warm-up ${routine.i + 1} of ${routine.list.length}` : game.name], ['Esc to stop', clockText(mine.secs)]]);
    stage.innerHTML = `<p class="huge">${n}</p>${rest.length ? `<p class="say">Rest your fingers on ${esc(rest.map(say).join(', '))}</p>` : ''}`;
    $('#time span').style.width = '100%';
    mine.c.next(rest);
    setTimeout(() => count(n - 1, mine), 1000);
  }
  let hudText = '';
  function drawHud(rows) {
    const html = rows.map(([k, v]) => `<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('');
    if (html !== hudText) $('#hud').innerHTML = hudText = html;
  }
  const clockText = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const clock = at => at - run.offset;
  function frame() {
    if (!run || run.state !== 'play') return;
    const t = clock(performance.now());
    if (t >= run.dur) { finish(run.dur); return; }
    const rows = run.inst.tick(t, Math.min(100, t - run.last));
    run.last = t;
    if (run.inst.over) { finish(t); return; }
    drawHud([...rows, ['Esc to stop', clockText(Math.ceil((run.dur - t) / 1000))]]);
    $('#time span').style.width = 100 - t / run.dur * 100 + '%';
    requestAnimationFrame(frame);
  }
  function pause() {
    if (!run) return;
    if (run.state === 'count') { routine = null; idle(); return; }
    if (run.state !== 'play') return;
    run.state = 'pause'; run.pausedAt = performance.now();
    // Tell the drill every key is up: their real key-ups go to another window
    for (const c of [...run.held]) { run.held.delete(c); run.inst.key(c, clock(run.pausedAt), false, true); }
    kb.up();
    const o = document.createElement('div');
    o.id = 'paused';
    o.innerHTML = '<p class="say">Paused</p><button type="button" class="main" id="resume">Continue</button>';
    $('#screen').append(o);
  }
  $('#screen').addEventListener('click', e => { if (e.target.id === 'resume') resume(); });
  async function resume() {
    const mine = run;
    if (!mine || mine.state !== 'pause' || starting) return;
    // A run with Ctrl in it only goes on in full screen
    if (mine.full && !locked) {
      starting = true; await goFull(); starting = false;
      if (run !== mine) return;
      if (!locked) { idle(); return; }
      autoFull = true;
    }
    $('#paused').remove();
    if (document.activeElement) document.activeElement.blur();
    run.offset += performance.now() - run.pausedAt;
    run.state = 'play'; run.lit = null;
    if (run.hint) run.c.next(run.hint);
    for (const c of real) { run.held.add(c); kb.down(c, true); } // pressed while the cover was up
    requestAnimationFrame(frame);
  }

  let quiet = 0; // until then, keys typed past the end of a run go nowhere
  function finish(t) {
    quiet = performance.now() + 1200;
    const r = run, m = r.m, M = MODES[m], res = r.inst.end(t);
    clear();
    practice.classList.add('ended');
    // A sprint of a few seconds is no match for a whole run: it gives XP and trains the weak keys, but no grade and no score
    const pressed = r.any || Object.values(r.log).some(l => l.n), full = r.inst.over || t >= (m === 'tap' ? r.dur : Math.min(r.dur, 15000)), gr = KT.gradeOf(res.quality), gain = pressed ? KT.xpFor(t / 1000, res.quality) : 0, was = KT.rank(db.xp).lv;
    const entry = { t: Date.now(), g: game.id, m, k: r.k, n: r.n, lv: r.lv, gr, s: Math.round(res.score * 10) / 10, a: res.acc, ms: Math.round(res.ms || 0), d: Math.round(t / 1000) };
    const best = top(db.runs.filter(x => x.g === entry.g && x.m === m && x.k === r.k));
    if (pressed) {
      if (full) db.runs = [...db.runs, entry];
      // Room for 1,500 runs. The oldest one goes that is not the best at its settings.
      if (db.runs.length > 1500) db.runs.splice(Math.max(0, db.runs.findIndex(r => db.runs.some(x => x !== r && x.g === r.g && x.m === r.m && x.k === r.k && x.s >= r.s))), 1);
      db.xp += gain;
      if (!db.days.includes(KT.today())) db.days = [...db.days, KT.today()].slice(-400);
    }
    save(); drawRank();
    const up = KT.rank(db.xp).lv > was, record = pressed && full && best !== null && entry.s > best;
    if (up || record) sfx('win');
    const verdict = !pressed ? 'Nothing was pressed, so this run is not saved.' : !full ? 'Stopped early, so no grade and no best score.' : best === null ? 'First run at these settings.' : record ? `New best. The old one was ${fmt(m, best)}.` : `Your best is ${fmt(m, best)}.`;
    // The keys to work on: most missed first, then slowest
    const mean = l => (l.ms.length ? l.ms.reduce((a, b) => a + b, 0) / l.ms.length : 0);
    const weak = Object.entries(r.log).filter(([, l]) => l.e).sort((a, b) => b[1].e - a[1].e || mean(b[1]) - mean(a[1])).slice(0, 5).map(x => x[0]);
    const list = routine ? routine.list.map(x => x.m) : KT.modesOf(game).filter(x => !why(x)), i = routine ? routine.i : list.indexOf(m);
    const nxt = routine ? list[i + 1] : list[(i + 1) % list.length];
    stage.innerHTML = `<div class="result"><div class="grade${pressed && full && 'SAB'.includes(gr) ? '' : ' low'}" role="img" aria-label="${pressed && full ? `Grade ${gr}` : 'No grade'}">${pressed && full ? gr : '–'}</div>
      <div><p class="score">${fmt(m, entry.s)}</p><p>${M.unit}</p></div>
      <div><div role="status"><h2>${esc(verdict)}</h2></div><dl><div><dt>Accuracy</dt><dd>${entry.a}%</dd></div>${res.stats.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
      <div class="wide">${weak.length ? `<span class="soft">Work on</span>${weak.map(c => capOf(c, 'sm')).join('')}<span class="soft">with ${esc([...new Set(weak.map(c => FINGERS[game.fingers[c]].toLowerCase()))].join(', '))}</span>` : pressed && entry.a === 100 ? '<span class="soft">No missed keys in this run.</span>' : ''}${gain ? `<span class="gain">${up ? `Level ${KT.rank(db.xp).lv} reached. ` : ''}+${gain} XP</span>` : ''}</div>
      <div class="wide">${routine ? (nxt ? `<button type="button" class="main" id="next-drill" data-m="${nxt}">Next: ${KT.drillName(nxt, game).toLowerCase()} (${i + 2} of ${list.length})</button><button type="button" id="again">Repeat</button><button type="button" id="back">Stop the warm-up</button>` : '<button type="button" class="main" id="back">Warm-up done</button><button type="button" id="again">Repeat</button>')
        : `<button type="button" class="main" id="again">Go again</button>${nxt && nxt !== m ? `<button type="button" id="next-drill" data-m="${nxt}">Try ${KT.drillName(nxt, game).toLowerCase()}</button>` : ''}<button type="button" id="back">Back</button>`}</div></div>`;
    // Focus late, so a last key press cannot start the next run by accident
    const first = stage.querySelector('.main');
    setTimeout(() => { if (!run && first.isConnected && document.activeElement === document.body) first.focus(); }, 1200);
  }

  /* ---------- Keys ---------- */
  const at = e => { const now = performance.now(); return e.timeStamp > 0 && e.timeStamp <= now ? e.timeStamp : now; };
  const real = new Set(); // keys that are down, whatever is on the screen
  addEventListener('keydown', e => { if (e.code) real.add(e.code); }, true);
  addEventListener('keyup', e => real.delete(e.code), true);
  addEventListener('blur', () => real.clear());
  addEventListener('keydown', e => {
    if (practice.hidden || !e.code || document.querySelector('dialog[open]')) return;
    if (!run) {
      if (moving) { e.preventDefault(); if (!e.repeat) moveTo(e.code); }
      else if (practice.classList.contains('ended')) {
        if (e.code === 'Escape') { e.preventDefault(); if (!e.repeat) { routine = null; idle(); } }
        // The fingers may still be typing. In full screen Ctrl+W would now close the tab, so those keys stay here.
        else if (performance.now() < quiet || (locked && (e.ctrlKey || e.altKey || /^F\d/.test(e.code)))) e.preventDefault();
      }
      return;
    }
    const stopAt = t => { if (t > 3000) finish(t); else { routine = null; idle(); } };
    if (run.state === 'pause') { if (e.code === 'Escape') { e.preventDefault(); stopAt(clock(run.pausedAt)); } return; }
    e.preventDefault();
    if (e.repeat) return;
    if (e.code === 'Escape') {
      stopAt(run.state === 'play' ? clock(performance.now()) : 0);
      return;
    }
    run.held.add(e.code); kb.down(e.code, true);
    if (run.state === 'play') { run.any = true; run.inst.key(e.code, Math.max(0, clock(at(e))), true); }
  }, true);
  addEventListener('keyup', e => {
    if (!run || !e.code || run.state === 'pause') return;
    e.preventDefault();
    const was = run.held.delete(e.code);
    kb.down(e.code, false);
    if (was && run.state === 'play') run.inst.key(e.code, Math.max(0, clock(at(e))), false);
  }, true);
  addEventListener('blur', pause);
  addEventListener('contextmenu', e => { if (run) e.preventDefault(); }); // the menu would swallow the keys, and R in it reloads the page
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
  // If Ctrl+W slips through during a drill, the browser asks before closing
  addEventListener('beforeunload', e => { if (run) { e.preventDefault(); e.returnValue = ''; } });

  /* ---------- Below the keyboard: finger colours, key editor, combos ---------- */
  // mode2: whether a click on a key chooses it for practice or edits it. told: what the last change did.
  let editing = null, moving = false, mode2 = 'choose', told = '';
  const picking = () => poolOf(db.mode) === 'pick' && mode2 === 'choose';
  const NAMES = { P: 'Pinky', R: 'Ring', M: 'Middle', I: 'Index', T: 'Thumb' };
  const capOf = (c, cls) => `<span class="kc ${cls || ''}${KEYS[c].label.length > 1 ? ' long' : ''}" style="--f:${KT.color(game.fingers[c])}" title="${FINGERS[game.fingers[c]]}">${/^Numpad/.test(c) ? 'N' : ''}${esc(KEYS[c].label)}</span>`;
  const comboCaps = c => c.steps.map(s => s.keys.map(k => capOf(k)).join('+')).join('<em class="then"></em>');

  function clickKey(code) {
    if (run || !practice.classList.contains('idle') || /^(Meta|Escape)/.test(code)) return;
    if (moving) { moveTo(code); return; }
    if (picking()) {
      if (!(code in game.keys)) return;
      const p = picks();
      db.picks[game.id] = p.includes(code) ? p.filter(c => c !== code) : [...p, code];
      save(); idle(); return;
    }
    editing = code; told = ''; idle();
    $('#ed-a').focus({ preventScroll: true });
    $('.edit').scrollIntoView({ block: 'nearest' });
  }
  function moveTo(code) {
    const from = editing, there = game.keys[code], name = game.keys[from] || say(from);
    moving = false;
    if (code in KEYS && code !== from && !/^(Meta|Escape)/.test(code)) {
      moveKey(from, code);
      told = `${name} is now on ${say(code)}.${there === undefined ? '' : ` ${there || 'The key that was there'} moved to ${say(from)}.`}`;
      editing = code;
      save(); loadGame(game.id); drawBoard();
    }
    idle();
    $('#ed-move').focus({ preventScroll: true });
    $('.edit').scrollIntoView({ block: 'nearest' });
  }
  function drawPanel(error, text = ($('#cb') || {}).value) {
    const e = Object.assign(blank(), db.edits[game.id]), m = db.mode;
    const changed = [e.map, e.keys, e.fingers].some(o => Object.keys(o).length) || e.off.length;
    let html = `<div class="legend">${Object.entries(NAMES).map(([f, n]) => `<span><b style="--f:${KT.COLOR[f]}">${f}</b>${n}</span>`).join('')}<span><b class="rest"></b>Rest here</span></div>`;
    if (poolOf(m) === 'pick') html += `<div class="legend"><span>A click on a key</span>${seg('click', mode2, [['choose', 'Chooses it'], ['edit', 'Changes it']])}<span>${picks().length} chosen</span><button type="button" class="link" id="pick-none">Choose none</button></div>`;
    if (editing) {
      const c = editing, on = c in game.keys;
      html += `<div class="edit"><h3>${esc(say(c))}</h3>${moving ? `<p role="status">Press the key you use for ${esc((game.keys[c] || say(c)).toLowerCase())}, or click it on the keyboard. Esc cancels.</p>` : `
        <label for="ed-a">What it does<input id="ed-a" maxlength="40" autocomplete="off" value="${esc(game.keys[c] || '')}"></label>
        <label for="ed-f">Finger<select id="ed-f">${Object.entries(FINGERS).map(([f, n]) => `<option value="${f}" ${f === game.fingers[c] ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
        <p class="key-lock" role="status"><span aria-hidden="true">${on ? '✓' : '+'}</span> ${on ? 'Assigned to this game' : 'Add this key to the game'} <small>${on ? 'This key stays available in practice.' : 'Save an action and finger to add this key.'}</small></p>
        <div class="key-actions"><button type="button" id="ed-move">Change keyboard position</button><button type="button" id="ed-done" class="main">Save changes</button></div>
        ${told ? `<p class="wide" role="status">${esc(told)} Combos and drills follow.</p>` : ''}`}</div>`;
    } else if (!picking()) {
      html += `<p class="legend">${game.own ? 'Click any key to add it, name it or change its finger.' : 'Click a key to move it, change its finger or leave it out.'}</p>`;
    }
    if (changed || game.own) html += `<p class="legend">${changed ? '<button type="button" class="link" id="reset">Undo all my key changes</button>' : ''}${game.own ? '<button type="button" class="link" id="del-game">Delete this game</button>' : ''}</p>`;
    if (m === 'combos') {
      // Ticked combos with Ctrl are not played while Ctrl is left out
      const live = playable(m).combos, on = live.length, waits = c => !c.skip && !c.stop && !live.includes(c), noteOf = c => c.note || (waits(c) ? 'Needs Ctrl, so it only runs in full screen.' : c.why);
      html += `<section class="book"><div class="row"><h3>Combos in this drill</h3><span class="soft">${on} of ${game.combos.length}</span><button type="button" class="link" id="all-on">Tick all</button><button type="button" class="link" id="all-off">Untick all</button></div>
        <ul>${game.combos.map((c, i) => `<li class="${live.includes(c) ? '' : 'no'}"><label class="on"><input type="checkbox" data-combo="${i}" ${c.skip || c.stop ? '' : 'checked'} ${c.stop ? 'disabled' : ''}><span>${esc(c.name)}</span></label><span class="keys">${comboCaps(c)}</span>${c.mine !== undefined ? `<button type="button" class="link" data-del="${c.mine}">Remove</button>` : ''}${noteOf(c) ? `<small>${esc(noteOf(c))}</small>` : ''}</li>`).join('')}</ul>
        <form id="add-combo" class="row"><label for="cb">Add your own</label><input id="cb" autocomplete="off" spellcheck="false" placeholder="My burst: Q > W > Shift+E" value="${esc(text || '')}"><button type="submit">Add combo</button>
        ${error ? `<p class="err" role="alert">${esc(error)}</p>` : ''}<p class="soft">Use > for the next step and + for keys pressed together. A name before the colon is optional.</p></form></section>`;
    } else if (!game.words) {
      const by = f => Object.keys(game.keys).filter(c => game.fingers[c] === f).sort((a, b) => KEYS[a].y - KEYS[b].y || KEYS[a].x - KEYS[b].x);
      html += `<section class="book"><h3>What each finger does</h3><div class="by">${Object.keys(FINGERS).filter(f => by(f).length).map(f => `<div><h4>${game.right === 'mouse' ? NAMES[f[1]] : FINGERS[f]}</h4><ul>${by(f).map(c => `<li>${capOf(c)}<span>${esc(game.keys[c] || 'No action set')}</span></li>`).join('')}</ul></div>`).join('')}</div></section>`;
    }
    panel.innerHTML = html;
  }
  // what: the field that changed
  function applyEdit(what) {
    const e = edit(game.id), c = editing;
    if (game.fingers[c] !== $('#ed-f').value) e.fingers[c] = $('#ed-f').value;
    e.off = []; // key assignments cannot be removed from a game
    if (what === 'ed-a') e.keys[c] = $('#ed-a').value.trim();
    else if (!(c in e.keys) && !(c in KT.remap(findGame(game.id), e.map).keys)) e.keys[c] = '';
    save(); loadGame(game.id); drawModes(); drawBoard();
  }
  // Which combos are ticked, by name
  function tick(list, on) {
    const e = edit(game.id), ids = list.map(comboId);
    e.skip = e.skip.filter(x => !ids.includes(x)).concat(on ? [] : ids);
    save(); loadGame(game.id); idle();
  }
  // Leaving the name field redraws the page, and the browser drops a click on something that is gone. So a button gets its click first,
  // and the other fields stay where they are: their own change redraws the page.
  let field = false;
  addEventListener('mousedown', e => {
    const naming = document.activeElement.id === 'ed-a';
    field = naming && !!e.target.closest('#ed-f, #cb, .on');
    if (naming && e.target.closest('button')) e.preventDefault();
  }, true);
  addEventListener('click', e => { if (document.activeElement.id === 'ed-a' && e.target.closest('button')) document.activeElement.blur(); }, true);
  panel.addEventListener('change', e => {
    const id = e.target.id;
    if (e.target.dataset.combo) { const i = e.target.dataset.combo; tick([game.combos[i]], e.target.checked); $(`[data-combo="${i}"]`).focus(); return; }
    if (!editing || !e.target.closest('.edit')) return;
    applyEdit(id);
    if (id === 'ed-a' && field) { field = false; return; }
    idle();
    if ($('#' + id)) $('#' + id).focus({ preventScroll: true });
  });
  panel.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.parentElement.dataset.opt === 'click') { mode2 = b.dataset.v; editing = null; idle(); }
    if (b.id === 'pick-none') { db.picks[game.id] = []; save(); idle(); }
    if (b.id === 'ed-done') { editing = null; told = ''; idle(); }
    if (b.id === 'ed-move') { moving = true; idle(); b.blur(); }
    if (b.id === 'reset' && (!game.own || confirm(`Remove every key you added, named or moved in "${game.name}"?`))) { resetKeys(); save(); choose(game.id); }
    if (b.id === 'all-on' || b.id === 'all-off') tick(game.combos, b.id === 'all-on');
    if (b.id === 'del-game' && confirm(`Delete "${game.name}" and its progress?`)) {
      const id = game.id;
      db.own = db.own.filter(o => o.id !== id); db.runs = db.runs.filter(r => r.g !== id); db.presets = db.presets.filter(p => p.game !== id);
      delete db.edits[id]; delete db.keys[id]; delete db.picks[id];
      choose(KT.GAMES[0].id); view('games');
    }
    if (b.dataset.del) {
      const x = edit(game.id), c = game.combos.find(y => String(y.mine) === b.dataset.del);
      x.combos.splice(+b.dataset.del, 1); x.skip = x.skip.filter(s => s !== comboId(c));
      save(); loadGame(game.id); drawBoard(); idle();
    }
  });
  panel.addEventListener('submit', e => {
    e.preventDefault();
    const text = $('#cb').value, c = KT.parseCombo(text);
    if (!c.error && c.steps.some(s => s.keys.some(k => /^(Escape|Meta)/.test(k)))) c.error = 'Esc stops a drill and Win opens Windows, so a combo cannot use them.';
    if (c.error) { drawPanel(c.error, text); $('#cb').focus(); return; }
    const x = edit(game.id), taken = n => x.combos.some(t => KT.parseCombo(t).name === n);
    let name = c.name;
    for (let i = 2; taken(name); i++) name = `${c.name} ${i}`;
    x.combos.push(`${name}: ${KT.comboText(c)}`);
    x.off = [];
    $('#cb').value = '';
    save(); loadGame(game.id); drawBoard(); idle(); $('#cb').focus();
  });

  /* ---------- Saved practices: a game, a drill and all its settings under one name ---------- */
  function savePreset(name) {
    const p = { name, game: game.id, mode: db.mode, set: Object.assign({}, db.set), variant: db.variant[slot(db.mode)] || 0, picks: picks().slice(), about: describe(db.mode) };
    if (db.mode === 'combos') p.combos = game.combos.filter(c => !c.skip).map(comboId);
    const i = db.presets.findIndex(x => x.name === name && x.game === game.id && x.mode === db.mode);
    if (i < 0) db.presets.push(p); else db.presets[i] = p;
    save();
  }
  function usePreset(i) {
    const p = db.presets[i];
    if (!p || !findGame(p.game)) return;
    choose(p.game);
    if (KT.modesOf(game).includes(p.mode)) db.mode = p.mode;
    // Sound and full screen stay as they are now
    db.set = KT.tidy(Object.assign({}, p.set, { vol: db.set.vol, full: db.set.full }));
    db.variant[slot(db.mode)] = p.variant || 0;
    if (p.set.pool === 'pick') db.picks[game.id] = (p.picks || []).slice();
    if (p.mode === 'combos' && p.combos) { edit(game.id).skip = game.combos.map(comboId).filter(x => !p.combos.includes(x)); loadGame(game.id); }
    mode2 = 'choose';
    save(); drawModes(); refresh();
  }

  // Another tab saved something. Each tab keeps its own copy, so load the new one or this tab would write over it later.
  // This tab keeps its own game, drill and page, a drill that is under way and text that is half typed.
  addEventListener('storage', e => {
    if (e.key !== KT.STORE) return;
    Object.assign(db, KT.load(), { mode: db.mode });
    loadGame(game.id);
    const typing = [...document.querySelectorAll('input')].some(i => i.type !== 'checkbox' && i.type !== 'range' && i.value !== i.defaultValue), page = Object.keys(pages).find(p => !$('#' + p).hidden);
    if (run || typing || practice.classList.contains('ended')) return;
    for (const d of document.querySelectorAll('dialog[open]')) d.close();
    drawModes(); drawBoard(); drawRank(); if (page !== 'check') pages[page]();
  });

  /* ---------- Pages ---------- */
  const pages = { practice: idle };
  function view(name) {
    clear(); leaveFull(); routine = null;
    for (const v of ['games', 'practice', 'progress', 'check']) $('#' + v).hidden = v !== name;
    for (const b of document.querySelectorAll('[data-view]')) { if (b.dataset.view === name) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }
    scrollTo(0, 0);
    pages[name]();
  }
  $('.top nav').addEventListener('click', e => { const b = e.target.closest('button'); if (b) view(b.dataset.view); });

  KT.app = {
    db, save, stopRun: () => { if (run || practice.classList.contains('ended')) { routine = null; idle(); } }, allGames, findGame, edited, choose, view, pages, seg, levelSeg, setOption, sfx, needsPad, fmt, describe, poolsFor, warmSecs, warmText, startWarmup, savePreset, usePreset, refresh,
    get game() { return game; },
    start() {
      $('#logo').innerHTML = KT.art('keycap');
      loadGame(db.game);
      drawModes(); drawBoard(); drawRank();
      view(db.runs.length ? 'practice' : 'games');
    }
  };
})();
