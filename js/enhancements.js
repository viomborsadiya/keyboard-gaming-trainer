/* Quality-of-life features for the game library. All data remains in this browser. */
(function () {
  'use strict';
  const KT = window.KT, A = KT.app, $ = s => document.querySelector(s);
  const shelves = $('#shelves');
  function enhanceCards() {
    shelves.querySelectorAll('.card[data-id]:not([data-enhanced])').forEach(card => {
      card.dataset.enhanced = '1';
      const id = card.dataset.id, own = id.startsWith('own-');
      const wrap = document.createElement('div');
      wrap.className = 'game-choice';
      card.parentNode.insertBefore(wrap, card);
      wrap.appendChild(card);
      const actions = document.createElement('div');
      actions.className = 'game-actions';
      const customize = document.createElement('button');
      customize.type = 'button'; customize.className = 'customize'; customize.dataset.customize = id;
      customize.textContent = 'Customize controls';
      actions.appendChild(customize);
      if (own) {
        const duplicate = document.createElement('button');
        duplicate.type = 'button'; duplicate.dataset.duplicate = id; duplicate.textContent = 'Duplicate';
        const remove = document.createElement('button');
        remove.type = 'button'; remove.dataset.removeGame = id; remove.textContent = 'Delete';
        actions.append(duplicate, remove);
      }
      wrap.appendChild(actions);
    });
  }
  new MutationObserver(enhanceCards).observe(shelves, { childList: true, subtree: true });
  enhanceCards();

  shelves.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.customize) {
      e.preventDefault(); e.stopImmediatePropagation();
      A.choose(b.dataset.customize); A.view('practice');
      requestAnimationFrame(() => { const start = $('#start'); if (start) start.focus({preventScroll:true}); });
    } else if (b.dataset.duplicate) {
      e.preventDefault(); e.stopImmediatePropagation();
      const source = A.db.own.find(g => g.id === b.dataset.duplicate);
      if (!source) return;
      const copy = JSON.parse(JSON.stringify(source));
      copy.id = 'own-' + Date.now().toString(36);
      copy.name = (source.name + ' copy').slice(0, 40);
      A.db.own.push(copy);
      if (A.db.edits[source.id]) A.db.edits[copy.id] = JSON.parse(JSON.stringify(A.db.edits[source.id]));
      if (A.db.picks[source.id]) A.db.picks[copy.id] = A.db.picks[source.id].slice();
      A.save(); A.pages.games();
    } else if (b.dataset.removeGame) {
      e.preventDefault(); e.stopImmediatePropagation();
      const id = b.dataset.removeGame, source = A.db.own.find(g => g.id === id);
      if (!source || !confirm('Delete "' + source.name + '" and its saved progress?')) return;
      A.db.own = A.db.own.filter(g => g.id !== id);
      A.db.runs = A.db.runs.filter(r => r.g !== id);
      A.db.presets = A.db.presets.filter(p => p.game !== id);
      ['edits','keys','picks'].forEach(k => delete A.db[k][id]);
      A.save(); A.pages.games();
    }
  }, true);

  $('#backup-export').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify({ product:'keyboard-gaming-trainer', version:1, exportedAt:new Date().toISOString(), data:JSON.parse(localStorage.getItem(KT.STORE)||'{}') }, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href=url; a.download='keyboard-gaming-trainer-backup.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  $('#backup-import').addEventListener('click', () => $('#backup-file').click());
  $('#backup-file').addEventListener('change', async e => {
    const file=e.target.files && e.target.files[0]; if(!file) return;
    try {
      const parsed=JSON.parse(await file.text()), data=parsed.data || parsed;
      if (!data || typeof data!=='object' || Array.isArray(data) || !Array.isArray(data.own) || !Array.isArray(data.runs)) throw new Error('This is not a valid trainer backup.');
      if (!confirm('Import this backup? It will replace the progress and custom games saved in this browser.')) return;
      localStorage.setItem(KT.STORE, JSON.stringify(data));
      alert('Backup imported. The trainer will now reload.');
      location.reload();
    } catch(err) { alert('Could not import backup: ' + err.message); }
    finally { e.target.value=''; }
  });
})();
