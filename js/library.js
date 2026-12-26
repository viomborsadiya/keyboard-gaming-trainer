/* The game library: every game as a card, search, saved practices, and adding your own game. */
(function () {
  'use strict';
  const KT = window.KT, A = KT.app, { esc } = KT, db = A.db;
  const $ = s => document.querySelector(s), find = $('#find'), shelves = $('#shelves'), hero = $('#hero');
  const SHELVES = [['own', 'My games'], ['shooter', 'Shooters'], ['world', 'Extraction, survival and open world'], ['moba', 'MOBA, strategy and RPG'], ['sport', 'Sport and rhythm'], ['type', 'By type of game']];
  const shelfOf = g => (g.own ? 'own' : g.shelf || 'type');
  const best = id => KT.bestGrade(db.runs.filter(r => r.g === id));

  function card(g) {
    const b = best(g.id);
    return `<button type="button" class="card" data-id="${esc(g.id)}" style="--acc:${g.hue}">${KT.art(g.icon)}<strong>${esc(g.name)}</strong> <span>${esc(g.eg)}</span>${b ? ` <b class="got" title="Your best grade"><i class="sr">Best grade </i>${b}</b>` : ''}</button>`;
  }
  const plain = s => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  // Every word typed has to start a word of the name, the type or a nickname
  function matches(g, q) {
    const words = ' ' + plain([g.name, g.eg, g.also, g.id].join(' '));
    return plain(q).split(' ').every(w => words.includes(' ' + w));
  }

  function draw() {
    const q = find.value.trim(), games = A.allGames(), hits = q ? games.filter(g => matches(g, q)) : games, last = db.runs[db.runs.length - 1];
    hero.hidden = !!q || !last;
    if (last) {
      const g = A.game, n = db.runs.filter(r => r.g === g.id).length, b = best(g.id);
      hero.style.setProperty('--acc', g.hue);
      hero.innerHTML = `${KT.art(g.icon)}<p>Carry on with</p><h2>${esc(g.name)}</h2><p>${n ? `${n} ${n === 1 ? 'run' : 'runs'}${b ? `, best grade ${b}` : ''}` : 'Not played yet'}</p>
        <div class="row"><button type="button" class="main" id="go-on">Play</button><button type="button" id="go-warm">Warm-up, ${A.warmText()}</button></div>`;
    }
    const saved = q ? [] : db.presets.map((p, i) => ({ p, i, g: A.findGame(p.game) })).filter(x => x.g);
    let html = saved.length ? `<section class="shelf"><h3>Saved practices</h3><div class="cards">${saved.map(({ p, i, g }) => `<button type="button" class="card" data-saved="${i}" style="--acc:${g.hue}">${KT.art(g.icon)}<strong>${esc(p.name)}</strong><span>${esc(g.name)}, ${KT.drillName(p.mode, g).toLowerCase()}</span></button>`).join('')}</div></section>` : '';
    for (const [id, title] of SHELVES) {
      const list = hits.filter(g => shelfOf(g) === id), add = id === 'type' && !q;
      if (list.length || add) html += `<section class="shelf"><h3>${title}</h3><div class="cards">${list.map(card).join('')}${add ? `<button type="button" class="card add" data-add>${KT.art('plus')}<strong>Add your own game</strong><span>Any keys, any combos</span></button>` : ''}</div></section>`;
    }
    if (!hits.length) html = `<div class="shelf"><p class="lead">No game called "${esc(q)}" here yet. You can add it with its own keys and combos.</p><div><button type="button" class="main" data-add>Add ${esc(q)}</button></div></div>`;
    shelves.innerHTML = html;
  }
  function play(id) { find.value = ''; A.choose(id); A.view('practice'); focusStart(); }
  function focusStart() { const b = $('#start'); if (b) b.focus({ preventScroll: true }); }

  A.pages.games = draw;
  find.addEventListener('input', draw);
  find.addEventListener('keydown', e => {
    const first = shelves.querySelector('[data-id]');
    if (e.key !== 'Enter' || !find.value.trim() || !first) return;
    e.preventDefault(); // or the same Enter would also press Start, which gets the focus
    play(first.dataset.id);
  });
  shelves.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.id) play(b.dataset.id);
    if (b.dataset.saved) { A.usePreset(+b.dataset.saved); A.view('practice'); focusStart(); }
    if ('add' in b.dataset) { $('#ng-name').value = find.value.trim().slice(0, 40); dlg.showModal(); }
  });
  hero.addEventListener('click', e => {
    if (e.target.id === 'go-on') play(A.game.id);
    if (e.target.id === 'go-warm') { A.view('practice'); A.startWarmup(); }
  });

  /* ---------- Add a game ---------- */
  const dlg = $('#new-game');
  $('#ng-start').innerHTML = Object.entries(KT.STARTERS).map(([k, s]) => `<option value="${k}">${s.label}</option>`).join('');
  $('#ng-cancel').addEventListener('click', () => dlg.close());
  dlg.querySelector('form').addEventListener('submit', e => {
    const name = $('#ng-name').value.trim();
    if (!name) { e.preventDefault(); return; }
    const o = { id: 'own-' + Date.now().toString(36), name, start: $('#ng-start').value };
    db.own.push(o); A.save(); find.value = '';
    play(o.id);
  });
})();
