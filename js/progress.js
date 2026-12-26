/* The progress page: scores over time, fingers, and a heatmap of keys for one game. */
(function () {
  'use strict';
  const KT = window.KT, A = KT.app, { FINGERS, MODES, say, esc } = KT, { db, fmt } = A;
  const $ = s => document.querySelector(s), host = $('#progress');
  let gameId = null, mode = null, group = null, heat = 'acc';
  const when = t => new Date(t).toLocaleString([], { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  const day = t => new Date(t).toLocaleDateString([], { day: 'numeric', month: 'short' });
  const options = (list, val) => list.map(([v, l]) => `<option value="${esc(v)}" ${v === val ? 'selected' : ''}>${esc(l)}</option>`).join('');
  // Runs from the first version of this app have a speed instead of a settings text
  const keyOf = r => r.k || `old ${r.sp || 0} ${r.v || ''}`;
  const nameOf = r => (r.k ? r.n || 'Standard' : [r.sp ? `Speed ${r.sp}` : 'Earlier version', r.v].filter(Boolean).join(', '));

  function draw() {
    const games = A.allGames(), g = A.edited(games.find(x => x.id === gameId) || games[0]), runs = db.runs.filter(r => r.g === g.id);
    const played = games.filter(x => db.runs.some(r => r.g === x.id)), others = games.filter(x => !played.includes(x)), opts = l => options(l.map(x => [x.id, x.name]), g.id);
    const rank = KT.rank(db.xp), days = KT.streak(db.days), all = Math.round(db.runs.reduce((a, r) => a + r.d, 0) / 60);
    let html = `<div class="row"><h2>Progress</h2></div>
      <div class="tiles"><p><strong>Level ${rank.lv}</strong>${rank.need - rank.left} XP to level ${rank.lv + 1}</p><p><strong>${days}</strong>${days === 1 ? 'day' : 'days'} in a row</p><p><strong>${all}</strong>${all === 1 ? 'minute' : 'minutes'} in all games</p></div>
      <div class="row"><label for="pg">Game</label><select id="pg">${played.length ? `<optgroup label="Practised">${opts(played)}</optgroup><optgroup label="Others">${opts(others)}</optgroup>` : opts(others)}</select></div>`;
    if (!runs.length) {
      host.innerHTML = html + `<p class="lead">No runs saved for ${esc(g.name)} yet. Finish a drill and your scores, slow keys and weak fingers appear here.</p><div><button type="button" class="main" id="p-go">Practise ${esc(g.name)}</button></div>`;
      return;
    }
    const done = Object.keys(MODES).filter(m => runs.some(r => r.m === m)), m = done.includes(mode) ? mode : runs[runs.length - 1].m, mine = runs.filter(r => r.m === m);
    // Scores are only drawn together when the settings were the same
    const groups = new Map();
    for (const r of mine) { const k = keyOf(r); groups.set(k, { name: nameOf(r), n: (groups.get(k) || { n: 0 }).n + 1 }); }
    const k = groups.has(group) ? group : keyOf(mine[mine.length - 1]), show = mine.filter(r => keyOf(r) === k).slice(-40);
    const st = db.keys[g.id] || {}, tot = Object.values(st).reduce((a, s) => [a[0] + s.n, a[1] + s.e], [0, 0]), mins = Math.round(runs.reduce((a, r) => a + r.d, 0) / 60);
    host.innerHTML = html + `<div class="tiles"><p><strong>${runs.length}</strong>${runs.length === 1 ? 'run' : 'runs'} in ${esc(g.name)}</p><p><strong>${mins}</strong>${mins === 1 ? 'minute' : 'minutes'}</p><p><strong>${tot[0] + tot[1] ? Math.floor(tot[0] / (tot[0] + tot[1]) * 100) : 0}%</strong>of presses right</p><p><strong>${KT.bestGrade(runs) || '–'}</strong>best grade</p></div>
      <div class="split"><section class="block"><h3>Score by run</h3><div class="row"><label for="pm">Drill</label><select id="pm">${options(done.map(x => [x, KT.drillName(x, g)]), m)}</select>${groups.size > 1 ? `<label for="pk">Settings</label><select id="pk">${options([...groups].reverse().map(([v, x]) => [v, `${x.name || 'Standard'} (${x.n})`]), k)}</select>` : `<span class="soft">${esc(nameOf(show[0]))}</span>`}</div>
        <div class="plot"></div><details><summary>Show as a table</summary><div class="scroll"><table><tr><th>When</th><th>Score (${MODES[m].unit})</th><th>Accuracy</th><th>Average time</th><th>Grade</th></tr>${show.slice().reverse().map(r => `<tr><td>${esc(when(r.t))}</td><td>${fmt(m, r.s)}</td><td>${r.a}%</td><td>${r.ms ? r.ms + ' ms' : '–'}</td><td>${r.gr || '–'}</td></tr>`).join('')}</table></div></details></section>
      <section class="block"><h3>Your fingers</h3><div class="scroll">${fingerTable(g, st)}</div></section></div>
      <section class="block"><div class="row"><h3>Your keys</h3>${A.seg('heat', heat, [['acc', 'Misses'], ['ms', 'Speed']])}<span class="ramp">${heat === 'acc' ? 'No misses<i></i>30% or more missed' : 'Fastest<i></i>Slowest'}</span></div><div class="rig"><div class="case"><div id="kb-heat" class="blind heatmap"></div></div></div></section>
      <div><button type="button" id="p-clear">Clear progress for this game</button></div>`;
    chart(host.querySelector('.plot'), show, m, KT.drillName(m, g));
    const kb = KT.makeKeyboard($('#kb-heat')), ms = Object.values(st).filter(s => s.ms).map(s => s.ms), lo = Math.min(...ms), hi = Math.max(...ms);
    kb.draw(g, A.needsPad(g));
    kb.heat(c => {
      const s = st[c];
      if (!s || !(s.n + s.e)) return null;
      if (heat === 'ms' && !s.ms) return { mix: 0, none: true, title: `${say(c)}: no time yet. The key drill measures it.` };
      const miss = s.e / (s.n + s.e);
      return { mix: heat === 'acc' ? Math.min(1, miss / .3) : hi > lo ? (s.ms - lo) / (hi - lo) : 0, title: `${say(c)}: ${Math.round(miss * 100)}% missed${s.ms ? `, ${Math.round(s.ms)} ms` : ''}. ${FINGERS[g.fingers[c]]}` };
    });
  }
  function fingerTable(g, st) {
    const by = {};
    for (const c in st) { const f = g.fingers[c], b = by[f] = by[f] || { n: 0, e: 0, ms: 0, w: 0 }; b.n += st[c].n; b.e += st[c].e; if (st[c].ms) { b.ms += st[c].ms * st[c].n; b.w += st[c].n; } }
    return `<table><tr><th>Finger</th><th>Presses</th><th>Missed</th><th>Average</th></tr>${Object.keys(FINGERS).filter(f => by[f] && by[f].n + by[f].e).map(f => { const b = by[f]; return `<tr><td><b style="--f:${KT.color(f)}">${f[1]}</b>${FINGERS[f]}</td><td>${b.n + b.e}</td><td>${Math.round(b.e / (b.n + b.e) * 100)}%</td><td>${b.w ? Math.round(b.ms / b.w) + ' ms' : '–'}</td></tr>`; }).join('')}</table>`;
  }
  function chart(box, runs, m, name) {
    const W = Math.max(280, box.clientWidth - 24), H = 240, L = 44, R = 58, T = 16, B = 28;
    const top = Math.max(...runs.map(r => r.s), 1), raw = top / 4, mag = 10 ** Math.floor(Math.log10(raw)), step = [1, 2, 2.5, 5, 10].map(x => x * mag).find(x => x >= raw), max = step * Math.ceil(top / step);
    const x = i => L + (runs.length === 1 ? (W - L - R) / 2 : i / (runs.length - 1) * (W - L - R)), y = v => T + (1 - v / max) * (H - T - B), last = runs.length - 1;
    let s = '';
    for (let v = 0; v <= max + step / 9; v += step) s += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}"/><text x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${+v.toFixed(2)}</text>`;
    s += `<text x="${x(0)}" y="${H - 6}" text-anchor="${last ? 'start' : 'middle'}">${esc(day(runs[0].t))}</text>${last ? `<text x="${x(last)}" y="${H - 6}" text-anchor="end">${esc(day(runs[last].t))}</text>` : ''}`;
    s += `<polyline class="trend" points="${runs.map((r, i) => x(i) + ',' + y(r.s)).join(' ')}"/>${runs.map((r, i) => `<circle class="dot" cx="${x(i)}" cy="${y(r.s)}" r="5"/>`).join('')}<text class="last" x="${x(last) + 10}" y="${y(runs[last].s) + 5}">${fmt(m, runs[last].s)}</text><line class="cross" y1="${T}" y2="${H - B}" visibility="hidden"/>`;
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${name}: ${MODES[m].unit}, last ${runs.length} runs">${s}</svg><div class="tip-box" hidden></div>`;
    const svg = box.firstElementChild, tip = box.lastElementChild, cross = svg.querySelector('.cross');
    svg.onpointermove = e => {
      const b = svg.getBoundingClientRect(), px = (e.clientX - b.left) / b.width * W;
      const i = runs.reduce((a, _, j) => (Math.abs(x(j) - px) < Math.abs(x(a) - px) ? j : a), 0), r = runs[i];
      cross.setAttribute('x1', x(i)); cross.setAttribute('x2', x(i)); cross.setAttribute('visibility', 'visible');
      tip.hidden = false;
      tip.textContent = `${fmt(m, r.s)} ${MODES[m].unit}, ${r.a}% accurate${r.gr ? `, grade ${r.gr}` : ''}. ${when(r.t)}`;
      const half = tip.offsetWidth / 2, left = 12 + x(i) / W * b.width;
      tip.style.left = Math.max(half + 4, Math.min(box.clientWidth - half - 4, left)) + 'px';
      tip.style.top = Math.max(34, y(r.s) + 2) + 'px';
    };
    svg.onpointerleave = () => { tip.hidden = true; cross.setAttribute('visibility', 'hidden'); };
  }

  A.pages.progress = () => { gameId = A.game.id; mode = group = null; draw(); };
  host.addEventListener('change', e => {
    const id = e.target.id, v = e.target.value;
    if (id === 'pg') { gameId = v; mode = group = null; } else if (id === 'pm') { mode = v; group = null; } else if (id === 'pk') group = v; else return;
    draw(); $('#' + id).focus();
  });
  host.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.parentElement.dataset.opt === 'heat') { heat = b.dataset.v; draw(); host.querySelector(`[data-v=${heat}]`).focus(); }
    if (b.id === 'p-go') { A.choose(gameId); A.view('practice'); }
    if (b.id === 'p-clear' && confirm('Clear all runs and key history for this game? This cannot be undone. Your level and XP stay.')) {
      db.runs = db.runs.filter(r => r.g !== gameId); delete db.keys[gameId];
      A.save(); draw();
    }
  });
  let resizing;
  addEventListener('resize', () => { clearTimeout(resizing); resizing = setTimeout(() => { if (!host.hidden) draw(); }, 150); });
})();
