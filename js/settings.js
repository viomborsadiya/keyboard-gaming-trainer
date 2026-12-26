/* Practice settings: every option, the difficulty levels, and which options matter to which drill. */
(function () {
  'use strict';
  const KT = (window.KT = window.KT || {});
  const off = v => (v ? '' : 'Off');

  // kind: range (min, max, step, unit) or pick (list of [value, label])
  KT.OPTIONS = {
    dur: { label: 'Length', kind: 'range', min: 15, max: 600, step: 15, unit: ' s', show: v => (v < 60 ? '' : `${Math.floor(v / 60)} min${v % 60 ? ` ${v % 60} s` : ''}`) },
    count: { label: 'Countdown', kind: 'range', min: 0, max: 5, step: 1, unit: ' s', show: off },
    hints: { label: 'Finger hints', kind: 'pick', list: [['full', 'All'], ['light', 'No finger names'], ['off', 'Off']], help: 'Off hides the colours, the finger names and the lit key.' },
    full: { label: 'Full screen during drills', kind: 'pick', list: [['on', 'On'], ['off', 'Off']], help: 'Needed for Ctrl in Chrome and Edge. In a normal window, Ctrl+W would close the tab.' },
    vol: { label: 'Sound', kind: 'range', min: 0, max: 100, step: 10, unit: '%', show: off },

    pool: { label: 'Keys to practise', kind: 'pick', list: [['all', 'All'], ['move', 'Movement'], ['action', 'Actions'], ['weak', 'My weak keys'], ['pick', 'I choose']], help: 'With "I choose", close this panel and click keys on the keyboard. Key drill and Arena share this choice.' },
    show: { label: 'Show', kind: 'pick', list: [['key', 'Key and action'], ['name', 'Action only']], help: 'Action only tests your memory: you read "Reload" and find the key yourself. A wrong press shows it.' },
    order: { label: 'Order', kind: 'pick', list: [['smart', 'Weak keys more often'], ['random', 'Random'], ['row', 'Left to right']] },
    limit: { label: 'Time limit for each key', kind: 'range', min: 0, max: 5000, step: 50, unit: ' ms', show: off, help: 'A key not pressed in time counts as a miss.' },
    gap: { label: 'Random wait before each key', kind: 'range', min: 0, max: 3000, step: 100, unit: ' ms', show: v => (v ? `up to ${v} ms` : 'Off'), help: 'Turns the drill into a reaction test. Upcoming keys are hidden, and the wait does not count in your score.' },
    wrong: { label: 'After a wrong key', kind: 'pick', list: [['wait', 'Wait for the right one'], ['skip', 'Move on']] },
    ahead: { label: 'Upcoming keys shown', kind: 'range', min: 0, max: 8, step: 1, unit: '', show: off },

    reps: { label: 'Repeat each combo', kind: 'range', min: 1, max: 10, step: 1, unit: ' times', show: v => (v === 1 ? 'Once' : '') },
    miss: { label: 'After a wrong key', kind: 'pick', list: [['restart', 'Restart the combo'], ['stay', 'Carry on from that step']] },

    holdMs: { label: 'Change keys every', kind: 'range', min: 500, max: 5000, step: 50, unit: ' ms' },
    clean: { label: 'A clean switch takes at most', kind: 'range', min: 10, max: 120, step: 5, unit: ' ms' },

    rate: { label: 'Attackers a minute', kind: 'range', min: 15, max: 200, step: 5, unit: '' },
    pace: { label: 'Attacker speed', kind: 'range', min: 20, max: 250, step: 5, unit: '%' },
    lives: { label: 'Lives', kind: 'range', min: 0, max: 10, step: 1, unit: '', show: v => (v ? '' : 'No limit') },

    bpm: { label: 'Tempo', kind: 'range', min: 50, max: 260, step: 5, unit: ' BPM' },
    fall: { label: 'Notes visible for', kind: 'range', min: 400, max: 2500, step: 50, unit: ' ms', help: 'A shorter time means faster notes.' },
    dense: { label: 'Number of notes', kind: 'pick', list: [['few', 'Few'], ['some', 'Normal'], ['many', 'Many']] },
    window: { label: 'Perfect means within', kind: 'range', min: 15, max: 90, step: 5, unit: ' ms' },

    tapSecs: { label: 'Length of the tap test', kind: 'range', min: 5, max: 60, step: 5, unit: ' s' }
  };
  KT.GROUPS = {
    general: ['dur', 'count', 'hints', 'full', 'vol'],
    keys: ['pool', 'show', 'order', 'limit', 'gap', 'wrong', 'ahead'],
    combos: ['reps', 'miss'],
    hold: ['holdMs'],
    strafe: ['clean'],
    arena: ['rate', 'pace', 'lives'],
    lanes: ['bpm', 'fall', 'dense', 'window'],
    tap: ['tapSecs'],
    words: []
  };
  // Two runs are compared only when these match, along with the game and the drill
  KT.RULES = {
    keys: ['pool', 'show', 'order', 'limit', 'gap', 'wrong'], combos: ['reps', 'miss'], hold: ['holdMs'], strafe: ['clean'],
    arena: ['pool', 'rate', 'pace', 'lives'], lanes: ['bpm', 'dense', 'window'], tap: ['tapSecs'], words: []
  };

  const BASE = { dur: 60, count: 3, hints: 'full', full: 'on', vol: 60, pool: 'all', show: 'key', order: 'smart', gap: 0, wrong: 'wait', ahead: 6, reps: 1, miss: 'restart', lives: 0, tapSecs: 10 };
  KT.LEVELS = {
    easy: ['Easy', { limit: 0, holdMs: 2600, clean: 70, rate: 35, pace: 70, bpm: 80, fall: 1700, dense: 'few', window: 70 }],
    normal: ['Normal', { limit: 3000, holdMs: 2000, clean: 45, rate: 50, pace: 100, bpm: 100, fall: 1450, dense: 'some', window: 45 }],
    hard: ['Hard', { limit: 1300, holdMs: 1400, clean: 35, rate: 70, pace: 140, bpm: 130, fall: 1100, dense: 'many', window: 40 }],
    pro: ['Pro', { limit: 800, holdMs: 950, clean: 25, rate: 100, pace: 190, bpm: 165, fall: 850, dense: 'many', window: 30 }]
  };
  KT.defaults = () => Object.assign({}, BASE, KT.LEVELS.normal[1]);
  // The options of one drill that a level sets; none for drills without levels
  const graded = mode => KT.GROUPS[mode].filter(id => id in KT.LEVELS.normal[1]);
  KT.hasLevels = mode => graded(mode).length > 0;
  KT.levelOf = (set, mode) => Object.keys(KT.LEVELS).find(l => graded(mode).every(id => set[id] === KT.LEVELS[l][1][id])) || 'custom';
  KT.levelName = l => (KT.LEVELS[l] ? KT.LEVELS[l][0] : 'Custom');
  // One drill, or every drill when mode is left out
  KT.setLevel = (set, level, mode) => {
    const to = KT.LEVELS[level][1];
    for (const id of mode ? graded(mode) : Object.keys(to)) set[id] = to[id];
  };
  // In words, what sets a run apart: "Hard", "Normal, my weak keys", "Custom, time limit for each key 900 ms"
  KT.describe = (set, mode) => {
    const lv = KT.levelOf(set, mode), out = KT.hasLevels(mode) ? [KT.levelName(lv)] : [];
    for (const id of KT.RULES[mode]) {
      if (id in KT.LEVELS.normal[1] ? lv !== 'custom' : set[id] === BASE[id]) continue;
      const value = String(KT.showValue(id, set[id])).toLowerCase();
      out.push(id === 'pool' ? value : `${KT.OPTIONS[id].label.toLowerCase()} ${value}`);
    }
    return out.join(', ');
  };
  KT.showValue = (id, v) => {
    const o = KT.OPTIONS[id];
    if (o.kind === 'pick') return (o.list.find(x => x[0] === v) || ['', v])[1];
    return (o.show && o.show(v)) || v + o.unit;
  };
  // Keeps saved or edited values inside their limits, and fills in what is missing
  KT.tidy = set => {
    const out = KT.defaults();
    for (const id in out) {
      const o = KT.OPTIONS[id], v = set ? set[id] : undefined;
      if (o.kind === 'pick') { if (o.list.some(x => x[0] === v)) out[id] = v; }
      else if (typeof v === 'number' && isFinite(v)) out[id] = Math.min(o.max, Math.max(o.min, v));
    }
    return out;
  };
})();
