/* The settings panel: every option, the warm-up, and saved practices. */
(function () {
  'use strict';
  const KT = window.KT, A = KT.app, { OPTIONS, GROUPS, MODES, esc } = KT, db = A.db;
  const $ = s => document.querySelector(s), dlg = $('#settings'), body = $('#set-body');
  const open = new Set(); // drills folded open further down
  let told = '';

  function field(id) {
    const o = OPTIONS[id], v = db.set[id], help = o.help ? `<small id="h-${id}">${o.help}</small>` : '', by = o.help ? ` aria-describedby="h-${id}"` : '';
    if (o.kind === 'range') return `<div class="opt"><label for="o-${id}">${o.label}<output id="v-${id}">${KT.showValue(id, v)}</output></label><input type="range" id="o-${id}" data-id="${id}" min="${o.min}" max="${o.max}" step="${o.step}" value="${v}"${by}>${help}</div>`;
    const list = id === 'pool' ? A.poolsFor('keys') : o.list;
    return `<div class="opt"><span class="name" id="n-${id}">${o.label}</span>${A.seg(id, id === 'pool' && !list.some(([p]) => p === v) ? 'all' : v, list, ` role="group" aria-labelledby="n-${id}"${by}`)}${help}</div>`;
  }
  const levelRow = m => (KT.hasLevels(m) ? `<div class="opt"><span class="name">Level</span>${A.levelSeg(m)}</div>` : '');
  // The level every drill is on, or nothing if they differ
  function shared() {
    const all = Object.keys(MODES).filter(KT.hasLevels).map(m => KT.levelOf(db.set, m));
    return all.every(l => l === all[0]) ? all[0] : '';
  }
  const secsText = s => (s ? (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`) : 'Skip');

  function draw() {
    const m = db.mode, modes = KT.modesOf(A.game), rest = modes.filter(x => x !== m && GROUPS[x].length);
    body.innerHTML = `<section><h3>Saved practices</h3><p class="soft">Keeps the game, the drill, the chosen keys and combos, and all these settings under one name.</p>
        ${db.presets.length ? `<ul class="saved">${db.presets.map((p, i) => { const g = A.findGame(p.game); return `<li><p>${esc(p.name)}<small>${esc([g ? g.name : 'Deleted game', KT.drillName(p.mode, g), p.about].filter(Boolean).join(', '))}</small></p>${g ? `<button type="button" data-use="${i}">Use</button>` : ''}<button type="button" class="link" data-drop="${i}">Delete</button></li>`; }).join('')}</ul>` : ''}
        <form class="row" id="save-set"><label for="set-name">Name</label><input id="set-name" maxlength="40" autocomplete="off" required placeholder="Peeking, hard"><button type="submit">Save this practice</button></form>
        <p role="status" class="soft">${esc(told)}</p></section>
      ${GROUPS[m].length ? `<section><h3>${KT.drillName(m, A.game)}</h3>${levelRow(m)}${GROUPS[m].map(field).join('')}</section>` : ''}
      <section><h3>Every drill</h3><div class="opt"><span class="name">Set all drills to</span>${A.seg('level', shared(), Object.entries(KT.LEVELS).map(([k, l]) => [k, l[0]]))}</div>${GROUPS.general.map(field).join('')}</section>
      <section><h3>Other drills in this game</h3>${rest.map(x => `<details data-m="${x}" ${open.has(x) ? 'open' : ''}><summary>${KT.drillName(x, A.game)}</summary><div>${levelRow(x)}${GROUPS[x].map(field).join('')}</div></details>`).join('')}</section>
      <section><h3>Warm-up</h3><p class="soft">Runs these drills one after another. Drag one to the left end to skip it. Now <span id="warm-now">${A.warmText()}</span> for ${esc(A.game.name)}.</p>
        ${modes.map(x => `<div class="opt"><label for="w-${x}">${KT.drillName(x, A.game)}<output id="wv-${x}">${secsText(A.warmSecs(x))}</output></label><input type="range" id="w-${x}" data-warm="${x}" min="0" max="${x === 'tap' ? 60 : 300}" step="${x === 'tap' ? 5 : 15}" value="${A.warmSecs(x)}"></div>`).join('')}</section>
      <div><button type="button" id="set-reset">Put every setting back to normal</button></div>`;
  }
  // Redraws without losing the place or the focus
  function redraw(focus) {
    const y = dlg.scrollTop;
    draw(); dlg.scrollTop = y;
    const el = focus && body.querySelector(focus);
    if (el) el.focus({ preventScroll: true });
  }

  $('#open-set').addEventListener('click', () => { A.stopRun(); told = ''; draw(); dlg.showModal(); dlg.scrollTop = 0; });
  $('#set-close').addEventListener('click', () => dlg.close());
  dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); }); // a click beside the panel
  dlg.addEventListener('close', () => { if (body.childElementCount) { body.textContent = ''; A.refresh(); } });

  body.addEventListener('input', e => {
    const { id, warm } = e.target.dataset;
    if (id) { A.setOption(id, e.target.value); $('#v-' + id).textContent = KT.showValue(id, db.set[id]); }
    if (warm) { db.routine[warm] = +e.target.value; A.save(); $('#wv-' + warm).textContent = secsText(+e.target.value); $('#warm-now').textContent = A.warmText(); }
  });
  body.addEventListener('change', e => { if (e.target.dataset.id) redraw('#' + e.target.id); });
  body.addEventListener('toggle', e => { const m = e.target.dataset && e.target.dataset.m; if (m) { if (e.target.open) open.add(m); else open.delete(m); } }, true);
  body.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const { opt, m } = b.parentElement.dataset;
    if (opt) { A.setOption(opt, b.dataset.v, m); redraw(`[data-opt=${opt}]${opt === 'level' ? (m ? `[data-m=${m}]` : ':not([data-m])') : ''} [data-v="${b.dataset.v}"]`); return; }
    if (b.dataset.use) { A.usePreset(+b.dataset.use); dlg.close(); }
    if (b.dataset.drop) { const [p] = db.presets.splice(+b.dataset.drop, 1); A.save(); told = `Deleted "${p.name}".`; redraw('#set-name'); }
    if (b.id === 'set-reset') { db.set = KT.defaults(); db.routine = {}; A.save(); told = 'Every setting is back to normal.'; redraw('#set-reset'); }
  });
  body.addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#set-name').value.trim();
    if (!name) return;
    A.savePreset(name); told = `Saved "${name}".`; redraw('#set-name');
  });
})();
