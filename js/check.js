/* The keyboard check: which keys, and which keys together, does this keyboard report? */
(function () {
  'use strict';
  const KT = window.KT, A = KT.app, { KEYS, say } = KT;
  const $ = s => document.querySelector(s), page = $('#check'), held = new Set(), kb = KT.makeKeyboard($('#kb-check'));
  let most = 0;
  const sets = [['Shift W A Space', 'Sprint, strafe and jump'], ['Shift W D R', 'Reload on the run'], ['W A Space E', 'Ability in the air'], ['Q W E R', 'Four abilities'], ['A S D Space', 'Movement and jump'], ['D F J K', 'Four lanes'], ['S D F J K L', 'Six lanes'], ['Left Up Space', 'Drift left'], ['Right Up Space', 'Drift right'], ['Down Right X Z', 'Dash and jump'], ['S D J K', 'Fighting inputs']].map(([k, n]) => ({ keys: KT.codes(k), n, got: false }));

  function drawSets() {
    $('#sets').innerHTML = sets.map(s => `<div class="set ${s.got ? 'got' : ''}">${s.keys.map(c => `<span class="kc${KEYS[c].label.length > 1 ? ' long' : ''}">${KEYS[c].label}</span>`).join('')}<span class="st">${s.got ? 'Works ✓' : s.n}</span></div>`).join('');
  }
  function drawHeld() {
    $('#held-n').textContent = held.size; $('#held-max').textContent = most;
    $('#held-list').textContent = [...held].map(say).join(' + ');
    for (const c in KEYS) kb.down(c, held.has(c));
  }
  function key(e, down) {
    if (page.hidden || !e.code) return;
    // Tab, Enter and Space still work once a control has focus, so the page can be left without a mouse
    if (document.activeElement === document.body || !/^(Tab|Enter|Space)$/.test(e.code)) e.preventDefault();
    if (down) held.add(e.code); else held.delete(e.code);
    most = Math.max(most, held.size);
    let hit = false;
    for (const s of sets) if (!s.got && s.keys.every(c => held.has(c))) s.got = hit = true;
    if (hit) { drawSets(); A.sfx('done'); }
    drawHeld();
  }
  addEventListener('keydown', e => key(e, true), true);
  addEventListener('keyup', e => key(e, false), true);
  addEventListener('blur', () => { held.clear(); if (!page.hidden) drawHeld(); });

  A.pages.check = () => {
    held.clear(); most = 0;
    kb.draw(null, true); drawSets(); drawHeld();
    if (document.activeElement) document.activeElement.blur();
  };
})();
