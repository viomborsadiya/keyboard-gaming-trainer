/* Keyboard layout, finger maps, the types of game, and the code that builds a game from its description.
   Popular games are in titles.js. To add or change a type of game, edit TYPES below. */
(function () {
  'use strict';
  const KT = (window.KT = window.KT || {});

  /* ---------- Physical keyboard: position and size of each key, in key units ---------- */
  const KEYS = {};
  function row(y, x, spec) {
    for (const part of spec.split(' ')) {
      if (part[0] === '_') { x += +part.slice(1); continue; }
      const [code, label, w, h] = part.split('|');
      KEYS[code] = { code, label: label || code.replace(/^(Key|Digit|Numpad)/, ''), x, y, w: +w || 1, h: +h || 1 };
      x += +w || 1;
    }
  }
  row(0, 0, 'Escape|Esc _1 F1 F2 F3 F4 _.5 F5 F6 F7 F8 _.5 F9 F10 F11 F12');
  row(1.25, 0, 'Backquote|` Digit1 Digit2 Digit3 Digit4 Digit5 Digit6 Digit7 Digit8 Digit9 Digit0 Minus|- Equal|= Backspace|Back|2');
  row(2.25, 0, 'Tab|Tab|1.5 KeyQ KeyW KeyE KeyR KeyT KeyY KeyU KeyI KeyO KeyP BracketLeft|[ BracketRight|] Backslash|\\|1.5');
  row(3.25, 0, 'CapsLock|Caps|1.75 KeyA KeyS KeyD KeyF KeyG KeyH KeyJ KeyK KeyL Semicolon|; Quote|\' Enter|Enter|2.25');
  row(4.25, 0, 'ShiftLeft|Shift|2.25 KeyZ KeyX KeyC KeyV KeyB KeyN KeyM Comma|, Period|. Slash|/ ShiftRight|Shift|2.75');
  row(5.25, 0, 'ControlLeft|Ctrl|1.25 MetaLeft|Win|1.25 AltLeft|Alt|1.25 Space|Space|6.25 AltRight|Alt|1.25 MetaRight|Win|1.25 ContextMenu|Menu|1.25 ControlRight|Ctrl|1.25');
  row(1.25, 15.25, 'Insert|Ins Home PageUp|PgUp');
  row(2.25, 15.25, 'Delete|Del End PageDown|PgDn');
  row(4.25, 16.25, 'ArrowUp|↑');
  row(5.25, 15.25, 'ArrowLeft|← ArrowDown|↓ ArrowRight|→');
  row(1.25, 18.5, 'NumLock|Num NumpadDivide|/ NumpadMultiply|* NumpadSubtract|-');
  row(2.25, 18.5, 'Numpad7 Numpad8 Numpad9 NumpadAdd|+|1|2');
  row(3.25, 18.5, 'Numpad4 Numpad5 Numpad6');
  row(4.25, 18.5, 'Numpad1 Numpad2 Numpad3 NumpadEnter|Ent|1|2');
  row(5.25, 18.5, 'Numpad0|0|2 NumpadDecimal|.');

  /* ---------- Short names, used in combos: "Shift+W > Space" ---------- */
  const NAMES = {
    ShiftLeft: 'Shift', ControlLeft: 'Ctrl', AltLeft: 'Alt', CapsLock: 'Caps', Escape: 'Esc',
    ShiftRight: 'RShift', ControlRight: 'RCtrl', AltRight: 'RAlt', MetaLeft: 'Win', MetaRight: 'RWin',
    ArrowUp: 'Up', ArrowDown: 'Down', ArrowLeft: 'Left', ArrowRight: 'Right',
    Comma: 'Comma', Period: 'Period', Backquote: 'Tilde', Equal: 'Equals', Minus: 'Minus',
    NumpadDivide: 'NDivide', NumpadMultiply: 'NMultiply', NumpadSubtract: 'NMinus', NumpadAdd: 'NPlus',
    NumpadEnter: 'NEnter', NumpadDecimal: 'NDot'
  };
  const CODE = {};
  for (const c in KEYS) {
    const k = KEYS[c];
    k.name = NAMES[c] || (/^Numpad\d/.test(c) ? 'N' + k.label : k.label);
    CODE[k.name.toLowerCase()] = c;
  }
  const code = n => CODE[String(n).trim().toLowerCase()];
  const codes = s => s.split(' ').filter(Boolean).map(n => {
    const c = code(n);
    if (!c) throw new Error('Unknown key: ' + n);
    return c;
  });
  // What a person reads for a key: "Num 8", "Up arrow", "Right Shift". The left Shift is just "Shift".
  const say = c => {
    const k = KEYS[c];
    if (!k) return c;
    if (/^Numpad/.test(c)) return 'Num ' + k.name.slice(1);
    if (/^Arrow/.test(c)) return k.name + ' arrow';
    if (/^R(Shift|Ctrl|Alt|Win)$/.test(k.name)) return 'Right ' + k.name.slice(1);
    return k.name;
  };

  for (const c in KEYS) CODE[say(c).toLowerCase()] = c; // "Right Shift", "Num 8" and "Up arrow" work in combos too

  /* ---------- Fingers ---------- */
  const FINGERS = {
    LP: 'Left pinky', LR: 'Left ring', LM: 'Left middle', LI: 'Left index', LT: 'Left thumb',
    RT: 'Right thumb', RI: 'Right index', RM: 'Right middle', RR: 'Right ring', RP: 'Right pinky'
  };
  const COLOR = { P: '#ee82d0', R: '#f58a3c', M: '#f2d34f', I: '#4fc79f', T: '#5a90f2' };

  function fingerMap(spec, base) {
    const m = Object.assign({}, base);
    for (const f in spec) for (const c of codes(spec[f])) m[c] = f;
    return m;
  }
  // Touch typing: one column per finger. Also the fallback for any key a game does not list.
  const TYPING = fingerMap({
    LP: 'Esc Tilde 1 Tab Q Caps A Shift Z Ctrl Win F1',
    LR: '2 W S X F2', LM: '3 E D C F3', LI: '4 5 R T F G V B F4 F5', LT: 'Alt',
    RT: 'Space RAlt N0', RI: '6 7 Y U H J N M F6 F7 Left Ins Del N1 N4 N7 Num',
    RM: '8 I K Comma F8 Up Down Home End N2 N5 N8 NDivide',
    RR: '9 O L Period F9 Right PgUp PgDn N3 N6 N9 NMultiply NDot',
    RP: '0 Minus Equals Back P [ ] \\ ; \' Enter / RShift RWin Menu RCtrl F10 F11 F12 NMinus NPlus NEnter'
  });
  // Hand on WASD: ring A, middle W and S, index D
  const WASD = fingerMap({
    LP: 'Shift Ctrl Tab Caps Tilde', LR: 'Q A Z X 1 2', LM: 'W S 3',
    LI: 'E D C R F V T G B 4 5 6', LT: 'Space Alt'
  }, TYPING);
  // Hand on QWER: one finger per ability
  const QWER = fingerMap({ LI: '4 5 6 R T F G V B', LT: 'Space Alt' }, TYPING);
  // Right hand on the arrows, left hand on Z X C
  const ARROWS = fingerMap({
    LP: 'Shift Ctrl Tab', LR: 'Z A Q', LM: 'X S W', LI: 'C D V F E R', LT: 'Space Alt'
  }, TYPING);
  const MAPS = { WASD, QWER, ARROWS, TYPING };

  /* ---------- Game types ----------
     keys   what each key does          combos  "a+b" = together, ">" = then, "=a+b" = exactly these held,
                                                and after " | " what the combo is for
     move   key -> direction (arena)    holds   what the Hold drill asks you to keep down
     lanes  Rhythm lanes, left to right strafe  the opposite pair for the Counter-strafe drill       */
  const wasdMove = { W: [0, -1], A: [-1, 0], S: [0, 1], D: [1, 0] };
  const arrowMove = { Up: [0, -1], Left: [-1, 0], Down: [0, 1], Right: [1, 0] };
  const MOUSE = 'Your right hand stays on the mouse.';

  const TYPES = [
    {
      id: 'fps', name: 'FPS shooter', eg: 'CS2, Valorant, Call of Duty, Overwatch', map: 'WASD', right: 'mouse',
      note: 'Ring on A, middle on W, index on D. Pinky rests on Shift, thumb on Space. ' + MOUSE,
      home: 'Shift A W D Space',
      keys: { W: 'Forward', A: 'Strafe left', S: 'Back', D: 'Strafe right', Space: 'Jump', Shift: 'Walk or sprint', Ctrl: 'Crouch', R: 'Reload', E: 'Use or ability', Q: 'Last weapon', F: 'Inspect or ability', G: 'Drop or grenade', C: 'Ability', X: 'Ultimate', V: 'Melee', B: 'Buy menu', 1: 'Primary', 2: 'Pistol', 3: 'Knife', 4: 'Grenade', 5: 'Bomb', Tab: 'Scoreboard' },
      combos: ['Sprint jump: Shift+W > Shift+W+Space', 'Bunny hop: A+Space > D+Space > A+Space', 'Jiggle peek: A > D > A > D', 'Reload, then swap back: R > 3 > 1', 'Quick swap: Q > Q', 'Grenade and back: 4 > Q', 'Ability while running: W+E > W+C', 'Reload while strafing: A+R > A+Space', 'Crouch jump: Space > Space+Ctrl', 'Slide into jump: Shift+W > W+Ctrl > W+Space', 'Crouch peek: Ctrl+D > Ctrl+A'],
      move: wasdMove, holds: 'W | W+A | W+D | A | D | S | S+A | S+D | Shift+W | Shift+W+A | Shift+W+D | Ctrl+A | Ctrl+D',
      strafe: 'A D', lanes: ['A W D Space', 'Q W E Space']
    },
    {
      id: 'br', name: 'Battle royale and building', eg: 'Fortnite, PUBG, Apex Legends, Warzone', map: 'WASD', right: 'mouse',
      note: 'Same WASD hand, but the ring and index fingers also build. Return to A W D after every piece. ' + MOUSE,
      home: 'Shift A W D Space',
      keys: { W: 'Forward', A: 'Left', S: 'Back', D: 'Right', Space: 'Jump', Shift: 'Sprint', Ctrl: 'Crouch or slide', Z: 'Wall', X: 'Floor', C: 'Stairs', V: 'Roof', G: 'Edit', T: 'Trap', Q: 'Build mode', F: 'Pickaxe', E: 'Pick up or use', R: 'Reload or rotate', 1: 'Weapon 1', 2: 'Weapon 2', 3: 'Weapon 3', 4: 'Heal', 5: 'Shield', Tab: 'Inventory' },
      combos: ['Box up: Z > X > V', 'Wall, stairs, roof: Z > C > V', 'Ramp rush: W+C > W+Z > W+X', 'Turn and wall: D+Z > W+C', 'Edit and shoot: G > 1', 'Build, then weapon: Q > Z > F > 1', 'Loot run: Shift+W > W+E > W+R', 'Heal then swap: 4 > 5 > 1', 'Jump stairs: W+Space > W+C', 'Slide start: Shift+W > W+Ctrl'],
      move: wasdMove, holds: 'W | W+A | W+D | A | D | S+A | S+D | Shift+W | Shift+W+A | Shift+W+D | W+Space',
      strafe: 'A D', lanes: ['Z W C Space', 'A W D Space']
    },
    {
      id: 'moba', name: 'MOBA', eg: 'League of Legends, Dota 2, Smite', map: 'QWER', right: 'mouse',
      note: 'One finger per ability: pinky Q, ring W, middle E, index R. Thumb on Space. ' + MOUSE,
      home: 'Q W E R Space',
      keys: { Q: 'Ability 1', W: 'Ability 2', E: 'Ability 3', R: 'Ultimate', D: 'Summoner spell 1', F: 'Summoner spell 2', A: 'Attack move', S: 'Stop', 1: 'Item 1', 2: 'Item 2', 3: 'Item 3', 4: 'Trinket', 5: 'Item 5', 6: 'Item 6', B: 'Recall', Space: 'Centre camera', Tab: 'Scoreboard', Shift: 'Queue order', Alt: 'Self cast' },
      combos: ['Full burst: Q > W > E > R', 'Ultimate first: R > E > W > Q', 'Engage and flash: R > F', 'Poke and flash: E > Q > F', 'Item burst: 1 > Q > R', 'Double item: 2 > 3', 'Weave attacks: Q > A > W > A > E', 'Kite: A > S > A > S', 'Escape: E > D > F', 'Queue two spells: Shift+W > Shift+E', 'Self cast: Alt+Q > Alt+W', 'Check and recall: Tab > B'],
      lanes: ['Q W E R', 'Q W E R Space']
    },
    {
      id: 'rts', name: 'RTS strategy', eg: 'StarCraft II, Age of Empires, Warcraft III', map: 'QWER', right: 'mouse',
      fingers: { LR: '1', LM: '2 3', LI: '4 5 6 H', LP: 'F1', },
      note: 'Hand floats over the left side: pinky A, ring S, middle D, index F. Pinky also holds Ctrl and Shift. ' + MOUSE,
      home: 'A S D F Space',
      keys: { A: 'Attack move', S: 'Stop', H: 'Hold position', D: 'Command', F: 'Command', G: 'Gather', Q: 'Build 1', W: 'Build 2', E: 'Build 3', R: 'Rally', T: 'Tech', B: 'Build menu', Z: 'Advanced 1', X: 'Advanced 2', C: 'Advanced 3', V: 'Advanced 4', 1: 'Group 1', 2: 'Group 2', 3: 'Group 3', 4: 'Group 4', 5: 'Group 5', F1: 'Idle worker', F2: 'Whole army', Tab: 'Next unit type', Space: 'Last event', Shift: 'Queue or add', Ctrl: 'Set group' },
      combos: ['Select and attack: 1 > A', 'Two armies attack: 1 > A > 2 > A', 'Stutter step: A > S > A > S', 'Jump to army: 1 > 1', 'Queue production: 4 > Q > Q > W', 'Macro round: 4 > Q > 5 > E > 1', 'Add to groups: Shift+1 > Shift+2', 'Queue buildings: B > Shift+W > Shift+E', 'Idle worker build: F1 > B > Q', 'Event response: Space > 1 > A', 'Set group 1: Ctrl+1', 'Set three groups: Ctrl+1 > Ctrl+2 > Ctrl+3'],
      lanes: ['A S D F', '1 2 4 Space']
    },
    {
      id: 'mmo', name: 'MMORPG', eg: 'World of Warcraft, Final Fantasy XIV, Guild Wars 2', map: 'WASD', right: 'mouse',
      note: 'Keep moving with W A D while ring, middle and index reach up to the skill bar. Pinky holds Shift, thumb holds Alt. ' + MOUSE,
      home: 'Shift A W D Space',
      keys: { W: 'Forward', A: 'Strafe left', S: 'Back', D: 'Strafe right', Space: 'Jump', Tab: 'Next target', 1: 'Skill 1', 2: 'Skill 2', 3: 'Skill 3', 4: 'Skill 4', 5: 'Skill 5', 6: 'Skill 6', Q: 'Skill 7', E: 'Skill 8', R: 'Skill 9', F: 'Interrupt', G: 'Trinket', T: 'Cooldown', Z: 'Mount', X: 'Defensive', C: 'Skill 10', V: 'Skill 11', Shift: 'Second bar', Alt: 'Third bar', Ctrl: 'Fourth bar' },
      combos: ['Opener: 1 > 2 > 3 > 4', 'Rotation: 1 > 2 > 1 > 3 > 4', 'Target and burst: Tab > R > F > 1', 'Interrupt on the move: W+F > W+R', 'Strafe cast: A+3 > A+4', 'Strafe cast right: D+3 > D+2', 'Shift bar: Shift+1 > Shift+2 > Shift+3', 'Alt bar: Alt+1 > Alt+2 > Alt+3', 'Defensive jump: X > W+Space', 'Shift burst: Shift+E > Shift+R > Shift+Q', 'Ctrl bar: Ctrl+1 > Ctrl+2'],
      move: wasdMove, holds: 'W | W+A | W+D | A | D | S | Shift+A | Shift+D | W+E | A+4',
      strafe: 'A D', lanes: ['1 3 4 Space', 'Q 3 E Space']
    },
    {
      id: 'arpg', name: 'Action RPG and souls-like', eg: 'Elden Ring, The Witcher 3, Monster Hunter, GTA', map: 'WASD', right: 'mouse',
      note: 'WASD hand. The thumb dodges on Space, so keep it touching the bar. ' + MOUSE,
      home: 'Shift A W D Space',
      keys: { W: 'Forward', A: 'Left', S: 'Back', D: 'Right', Space: 'Dodge or roll', Shift: 'Sprint', Ctrl: 'Sneak', E: 'Interact', R: 'Heal', F: 'Weapon skill', Q: 'Lock on', C: 'Crouch', X: 'Change stance', Tab: 'Weapon wheel', 1: 'Quick item 1', 2: 'Quick item 2', 3: 'Quick item 3', 4: 'Quick item 4', Alt: 'Block or parry' },
      combos: ['Dodge both ways: A+Space > D+Space', 'Roll back and heal: S+Space > R', 'Lock on and roll in: Q > W+Space', 'Sprint and jump: Shift+W > Shift+W+Space', 'Skill into dodge: F > A+Space', 'Swap and strike: Tab > F', 'Double item: 1 > 2', 'Parry and punish: Alt > F', 'Circle and heal: D+3 > A+R', 'Sprint and interact: Shift+W > W+E'],
      move: wasdMove, holds: 'W | A | D | S | W+A | W+D | S+A | S+D | Shift+W | Shift+W+A | Shift+W+D | Alt+A | Alt+D',
      strafe: 'A D', lanes: ['A W D Space', 'Q W E Space']
    },
    {
      id: 'survival', name: 'Survival and sandbox', eg: 'Minecraft, Rust, Terraria, Ark, Roblox', map: 'WASD', right: 'mouse',
      note: 'WASD hand. Ring and middle handle the low hotbar slots, index the high ones. ' + MOUSE,
      home: 'Shift A W D Space',
      keys: { W: 'Forward', A: 'Left', S: 'Back', D: 'Right', Space: 'Jump', Shift: 'Sneak', Ctrl: 'Sprint', E: 'Inventory', Q: 'Drop', F: 'Swap hands', R: 'Reload', C: 'Crouch or craft', G: 'Map', 1: 'Slot 1', 2: 'Slot 2', 3: 'Slot 3', 4: 'Slot 4', 5: 'Slot 5', 6: 'Slot 6', Tab: 'Player list' },
      combos: ['Speed bridge: =Shift+S > =S > =Shift+S', 'Hotbar swap: 1 > 2 > 1', 'Eat and fight: 4 > 1', 'Pillar up: Space+2 > Space+2', 'Shield swap: F > 1', 'Quick inventory: E > 1 > E', 'Jump gap: W+Space > W+D', 'Bow then sword: 3 > 1', 'Drop and close: E > Q > E', 'Sprint jump: Ctrl+W > Ctrl+W+Space'],
      move: wasdMove, holds: 'W | W+A | W+D | A | D | S | Shift+S | Shift+A | Shift+D | W+Space | Ctrl+W',
      strafe: 'A D', lanes: ['A W D Space', '1 3 4 Space']
    },
    {
      id: 'fight', name: 'Fighting', eg: 'Street Fighter 6, Tekken 8, Mortal Kombat 1', map: 'WASD', right: 'keys',
      note: 'Left hand moves: ring A, middle S, index D, thumb Space. Right hand attacks: index U and J, middle I and K, ring O and L. Motions assume you face right.',
      home: 'A S D Space J K L',
      keys: { A: 'Back or block', S: 'Crouch', D: 'Forward', W: 'Jump', Space: 'Jump (thumb)', U: 'Light punch', I: 'Medium punch', O: 'Heavy punch', P: 'Throw', J: 'Light kick', K: 'Medium kick', L: 'Heavy kick' },
      combos: ['Quarter circle forward, punch: =S > =S+D > =D > U', 'Quarter circle back, kick: =S > =S+A > =A > J', 'Dragon punch: =D > =S > =S+D > O', 'Half circle back, punch: =D > =S+D > =S > =S+A > =A > I', 'Double quarter circle: =S > =S+D > =D > =S > =S+D > =D > O', 'Dash forward: D > D', 'Back dash: A > A', 'Light chain: U > I > O', 'Jump-in: W+O > S+K > U', 'Low kick into fireball: S+K > =S+D > =D > U', 'Dash and throw: D > D > P', 'Thumb jump attack: D+Space > L'],
      move: { A: [-1, 0], D: [1, 0], W: [0, -1], S: [0, 1] }, holds: 'A | D | S | S+A | S+D | W+D | W+A',
      strafe: 'A D', lanes: ['A S D J K L', 'J K L Space'], taps: ['J K', 'U I']
    },
    {
      id: 'platform', name: 'Platformer', eg: 'Celeste, Hollow Knight, Cuphead, Super Meat Boy', map: 'ARROWS', right: 'keys',
      note: 'Right hand on the arrows: index Left, middle Up and Down, ring Right. Left hand: ring Z, middle X, index C.',
      home: 'Z X C Left Down Right',
      keys: { Left: 'Run left', Right: 'Run right', Up: 'Look or climb', Down: 'Crouch', Z: 'Jump', X: 'Dash or attack', C: 'Grab or shoot', Shift: 'Dash', Space: 'Jump (thumb)', A: 'Focus or item', S: 'Special' },
      combos: ['Running jump: Right+Z', 'Jump then dash: Right+Z > Right+X', 'Wall jump: Left+Z > Right+Z', 'Wave dash: Down+Right+X > Z', 'Up dash and grab: Up+X > Up+C', 'Pogo: Down+X > Down+X', 'Dash back: Left+X > Left+Z', 'Hyper jump: Down+Right+X > Right+Z', 'Shoot in the air: Z > X > X', 'Climb and jump: Up+C > Left+Z'],
      move: arrowMove, holds: 'Right | Left | Right+Z | Left+Z | Up+Right | Up+Left | Down | Right+C | Up+C',
      strafe: 'Left Right', lanes: ['Z X C Left Down Right', 'Z X C Space'], taps: ['Z X']
    },
    {
      id: 'race', name: 'Racing', eg: 'Forza Horizon, Need for Speed, Trackmania, F1', map: 'ARROWS', right: 'keys',
      note: 'Right hand steers: index Left, middle Up and Down, ring Right. Left hand has gears on Z and X, thumb on the handbrake, pinky on nitro.',
      home: 'Shift Z X Space Left Up Right',
      keys: { Up: 'Accelerate', Down: 'Brake', Left: 'Steer left', Right: 'Steer right', Space: 'Handbrake', Shift: 'Nitro', Z: 'Gear down', X: 'Gear up', C: 'Look back', V: 'Change camera', E: 'Horn or DRS', R: 'Reset car' },
      combos: ['Brake and turn in: =Down+Left > =Up+Left', 'Handbrake turn: =Up+Right > =Right+Space > =Up+Right', 'Nitro launch: Up > Up+Shift', 'Change up twice: Up+X > Up+X', 'Down a gear for the corner: Down+Z > Down+Z+Left', 'Chicane: =Up+Left > =Up+Right > =Up+Left', 'Scandinavian flick: =Up+Left > =Down+Right > =Right+Space', 'Check mirror and boost: C > Up+Shift', 'Trail brake: =Down > =Down+Right > =Right > =Up+Right'],
      move: arrowMove, holds: 'Up | Up+Left | Up+Right | Down | Down+Left | Down+Right | Up+Shift | Right+Space | Left+Space',
      strafe: 'Left Right', lanes: ['Left Up Right Space', 'Z X Left Right']
    },
    {
      id: 'rhythm', name: 'Rhythm', eg: 'osu!, osu!mania, Friday Night Funkin\', DJMAX', map: 'TYPING', right: 'keys',
      fingers: { LM: 'Z', LI: 'X' },
      note: 'Fingers stay on their own lane: ring S, middle D, index F, then index J, middle K, ring L. Light taps, wrists still. For osu! taps, use middle on Z and index on X.',
      home: 'D F J K',
      keys: { S: 'Lane 1 of 6', D: 'Lane 1 of 4', F: 'Lane 2 of 4', Space: 'Centre lane', J: 'Lane 3 of 4', K: 'Lane 4 of 4', L: 'Lane 6 of 6', Z: 'osu! tap 1', X: 'osu! tap 2' },
      combos: ['Roll right: D > F > J > K', 'Roll left: K > J > F > D', 'Trill: F > J > F > J > F > J', 'One-hand trill: J > K > J > K', 'Jacks: F > F > J > J', 'Jumps: D+K > F+J > D+K', 'Split jumps: D+J > F+K > D+J', 'Hand: D+F+J > K', 'Stairs: D > F > J > K > J > F > D', 'Six key roll: S > D > F > J > K > L', 'osu! burst: Z > X > Z > X > Z'],
      lanes: ['D F J K', 'S D F J K L', 'S D F Space J K L'], taps: ['Z X', 'F J', 'J K'], first: 'lanes'
    },
    {
      id: 'stack', name: 'Block stacking', eg: 'Tetris, Puyo Puyo, TETR.IO', map: 'ARROWS', right: 'keys',
      note: 'Right hand moves the piece, left hand rotates: ring Z, middle X, index C. Thumb hard-drops on Space.',
      home: 'Z X C Space Left Down Right',
      keys: { Left: 'Move left', Right: 'Move right', Down: 'Soft drop', Up: 'Rotate right', Z: 'Rotate left', X: 'Rotate right', A: 'Rotate 180', C: 'Hold', Shift: 'Hold (pinky)', Space: 'Hard drop' },
      combos: ['Rotate, one left, drop: Z > Left > Space', 'Rotate, two right, drop: X > Right > Right > Space', 'Hold and drop: C > Space', 'Spin in: Down+X > Space', 'Turn over and drop: A > Space', 'Two left, drop: Left > Left > Space', 'Tuck under: Down+Left > Space', 'T-spin finish: Down+Z > Z > Space', 'Hold, rotate, drop: C > X > Right > Space'],
      holds: 'Left | Right | Down | Down+Left | Down+Right', move: arrowMove,
      strafe: 'Left Right', lanes: ['Z X C Space', 'Z X Left Right']
    },
    {
      id: 'flight', name: 'Flight and space sim', eg: 'War Thunder, Elite Dangerous, Star Citizen, MSFS', map: 'WASD', right: 'keys',
      note: 'Left hand flies: ring A, middle W and S, index D, pinky on the throttle. Right hand rests on the numpad with the middle finger on 5.',
      home: 'Shift A W D N4 N5 N6',
      keys: { W: 'Pitch down', S: 'Pitch up', A: 'Roll left', D: 'Roll right', Q: 'Yaw left', E: 'Yaw right', Shift: 'Throttle up', Ctrl: 'Throttle down', Space: 'Fire', R: 'Target ahead', G: 'Landing gear', F: 'Flaps', B: 'Air brake', C: 'Countermeasures', V: 'Camera', Tab: 'Boost', N8: 'Look up', N2: 'Look back', N4: 'Look left', N6: 'Look right', N5: 'Look ahead' },
      combos: ['Banking climb: S+A > S+D', 'Landing: G > F > B', 'Dive and fire: W+Space', 'Throttle and yaw: Shift+Q > Shift+E', 'Roll and look: A+N4 > D+N6', 'Check behind: N2 > N5', 'Target and fire: R > Space', 'Break turn and fire: S+D > S+D+Space', 'Look around: N4 > N8 > N6 > N5', 'Boost climb: Tab > S+Shift'],
      move: wasdMove, holds: 'W | S | W+A | W+D | S+A | S+D | S+Q | S+E | Shift+W | Shift+S | Shift+A',
      strafe: 'A D', lanes: ['A W D Space', 'N4 N5 N6 Space']
    },
    {
      id: 'rogue', name: 'Roguelike and numpad', eg: 'NetHack, Caves of Qud, Cogmind, retro games', map: 'TYPING', right: 'keys',
      fingers: { LT: 'Space' },
      note: 'Right hand on the numpad: index 7 4 1, middle 8 5 2, ring 9 6 3. Left hand rests on A S D F for actions. Turn Num Lock on.',
      home: 'A S D F N4 N5 N6',
      keys: { N8: 'North', N2: 'South', N4: 'West', N6: 'East', N7: 'North-west', N9: 'North-east', N1: 'South-west', N3: 'South-east', N5: 'Wait', F: 'Fire', G: 'Pick up', S: 'Search', D: 'Drop', E: 'Eat', Q: 'Drink potion', Z: 'Cast spell', X: 'Examine', C: 'Close door', A: 'Use ability', Tab: 'Auto attack', Space: 'Continue' },
      combos: ['Shoot and step back: F > N4', 'Kite: F > N4 > F > N4', 'Grab and go: G > N8 > N8', 'Drink and retreat: Q > N2 > N2', 'Round the corner: N9 > N6', 'Cast and dodge: Z > N7', 'Diagonal dance: N7 > N3 > N9 > N1', 'Search the room: S > N6 > S > N6', 'Close the door: N4 > C > N6'],
      move: { N8: [0, -1], N2: [0, 1], N4: [-1, 0], N6: [1, 0], N7: [-1, -1], N9: [1, -1], N1: [-1, 1], N3: [1, 1] },
      lanes: ['N4 N5 N6', 'A S D F']
    },
    {
      id: 'typing', name: 'Typing games', eg: 'ZType, TypeRacer, Typing of the Dead, Epistory', map: 'TYPING', right: 'keys',
      note: 'Feel for the bumps on F and J with your index fingers. Every key has one finger. Come back to A S D F and J K L ; after each reach.',
      home: 'A S D F J K L ;',
      keys: Object.assign({}, ...'QWERTYUIOPASDFGHJKLZXCVBNM'.split('').map(l => ({ [l]: 'Letter ' + l })), { Space: 'Space', ';': 'Semicolon', Comma: 'Comma', Period: 'Full stop' }),
      combos: ['THE: T > H > E', 'ING: I > N > G', 'AND: A > N > D', 'TION: T > I > O > N', 'ER: E > R', 'QU: Q > U', 'STR: S > T > R', 'OU: O > U', 'EVER: E > V > E > R', 'PLAY: P > L > A > Y', 'JUMP: J > U > M > P', 'ZX CV: Z > X > C > V'],
      lanes: ['A S D F J K L ;', 'D F J K'], words: true, first: 'words'
    }
  ];

  /* ---------- Combo text <-> steps ---------- */
  // Returns { name, steps: [{ keys: [codes], exact }] } or { error }
  function parseCombo(text) {
    const m = /^(?:([^:]*):)?\s*(.+)$/.exec(String(text).trim());
    if (!m) return { error: 'Type at least one key.' };
    const steps = [];
    for (let part of m[2].split('>')) {
      part = part.trim();
      const exact = part[0] === '=';
      const names = (exact ? part.slice(1) : part).split('+').map(s => s.trim());
      const ks = [];
      for (const n of names) {
        if (!n) return { error: 'There is an empty step. Write it like: Q > W > Shift+E' };
        const c = code(n);
        if (!c) return { error: '"' + n + '" is not a key name. Put > between steps and + between keys pressed together: W > A > D, or Shift+W. Keys are named like Q, 1, Shift, Space, Up, N8.' };
        if (!ks.includes(c)) ks.push(c);
      }
      steps.push({ keys: ks, exact });
    }
    if (steps.length > 12) return { error: 'Keep a combo to 12 steps or fewer.' };
    return { name: (m[1] || '').trim() || 'My combo', steps };
  }
  const comboText = c => c.steps.map(s => (s.exact ? '=' : '') + s.keys.map(k => KEYS[k].name).join('+')).join(' > ');

  /* ---------- Look of each type: emblem (art.js) and colour ---------- */
  const LOOK = {
    fps: ['crosshair', '#ff7a3c'], br: ['chute', '#a884ff'], moba: ['swords', '#dcb65c'], rts: ['flag', '#3fb8ff'], mmo: ['potion', '#f0b429'],
    arpg: ['greatsword', '#f0705f'], survival: ['flame', '#ff8b3d'], fight: ['fist', '#ff5a68'], platform: ['steps', '#37d0c0'], race: ['wheel', '#3aa8ff'],
    rhythm: ['note', '#ff6fbe'], stack: ['tetro', '#9b8cff'], flight: ['plane', '#62bcff'], rogue: ['dice', '#c0ca4e'], typing: ['keycap', '#c3cbe0']
  };
  for (const g of TYPES) [g.icon, g.hue] = LOOK[g.id];

  const GUNS = ['fps', 'br', 'survival', 'arc', 'tarkov', 'rust']; // with the "Shooters" shelf: games where people say counter-strafe

  /* ---------- Turn the readable data above into key codes ---------- */
  function build(g) {
    // A specific game takes whatever it leaves out from the type it is like
    if (g.like) g = Object.assign({}, TYPES.find(t => t.id === g.like), g);
    const fingers = fingerMap(g.fingers || {}, MAPS[g.map]);
    // With the right hand on the mouse, the left index finger reaches across for everything else
    if (g.right === 'mouse') for (const c in fingers) if (fingers[c][0] === 'R') fingers[c] = 'LI';
    const byCode = o => Object.fromEntries(Object.entries(o || {}).map(([n, v]) => [codes(n)[0], v]));
    return {
      id: g.id, name: g.name, eg: g.eg || '', also: g.also || '', note: g.note, right: g.right, own: !!g.own, first: g.first,
      icon: g.icon, hue: g.hue, shelf: g.shelf || '', src: g.src || '', gun: g.shelf === 'shooter' || GUNS.includes(g.id),
      fingers, keys: byCode(g.keys), home: codes(g.home || ''),
      combos: (g.combos || []).map(t => { const [keys, why] = t.split(' | '); return Object.assign(parseCombo(keys), { why: why || '' }); }),
      move: g.move ? byCode(g.move) : null,
      holds: g.holds ? g.holds.split('|').map(h => codes(h.replace(/\+/g, ' '))) : [],
      strafe: g.strafe ? codes(g.strafe) : null,
      lanes: (g.lanes || []).map(codes), taps: (g.taps || []).map(codes), words: !!g.words
    };
  }

  // Starting points for a game type the person adds
  const STARTERS = {
    wasd: { label: 'Left hand on WASD, mouse in the right', like: 'fps', keys: 'W A S D Space Shift E R' },
    qwer: { label: 'Left hand on QWER, mouse in the right', like: 'moba', keys: 'Q W E R D F Space' },
    arrows: { label: 'Arrows in the right hand, Z X C in the left', like: 'platform', keys: 'Left Right Up Down Z X C' },
    typing: { label: 'Both hands, touch typing position', like: 'rhythm', keys: 'A S D F J K L Space', note: 'Every key has its own finger: pinky A, ring S, middle D, index F, then index J, middle K, ring L. Thumb on Space.' }
  };
  function buildOwn(o) {
    const s = STARTERS[o.start] || STARTERS.wasd;
    const like = TYPES.find(t => t.id === s.like);
    return build({
      id: o.id, name: o.name, own: true, map: like.map, right: like.right, home: like.home,
      eg: 'Your own game', note: s.note || like.note, icon: like.icon, hue: '#c3cbe0',
      keys: Object.fromEntries(s.keys.split(' ').map(n => [n, s.note ? '' : like.keys[n] || ''])),
      combos: [], move: like.move, holds: like.holds, strafe: like.strafe, lanes: like.lanes, taps: like.taps
    });
  }

  /* ---------- The person's own binds: { default key: new key } ----------
     Every list in the game follows the move, so combos and lanes keep working. */
  function remap(g, map) {
    const to = c => map[c] || c, all = l => l.map(to);
    const byKey = o => Object.fromEntries(Object.entries(o).map(([c, v]) => [to(c), v]));
    return Object.assign({}, g, {
      keys: byKey(g.keys), home: all(g.home), move: g.move && byKey(g.move), holds: g.holds.map(all), strafe: g.strafe && all(g.strafe),
      lanes: g.lanes.map(all), taps: g.taps.map(all), combos: g.combos.map(c => mapCombo(c, to))
    });
  }
  const mapCombo = (c, to) => Object.assign({}, c, { steps: c.steps.map(s => ({ keys: s.keys.map(to), exact: s.exact })) });

  const WORDS = ('able about above again air alert ally ambush angle apex arena armor army attack aware back badge ban base battle beam beat best blade blast block bonus boost boss bounty brave break bridge build burst buy call camp carry cast castle chain charge chase check chest clan clash clear climb clutch combat combo cover craft crash crouch crown damage dash dawn deck defend dive dodge double down draft dragon draw drift drive drop duel early edge elite enemy energy engage epic escape evade event exit expert extra face fast fight final fire flank flash focus forge frag freeze frost game gank ghost giant goal gold grab grind group guard guild hammer handle heal health heavy hero hide high hit hold hook hunt impact invade item jacket join jump jungle keen kick kill king kite knight lane laser last launch lead legend level lock loot lucky magic major mana map mark mask match maze medal melee mid mine mission mouse move night noble nova objective open orb pace pack parry party patch pause peek perk pick pilot ping pixel plan play point portal power prime prize pulse push quake queen quest quick quiet quiver race raid rally ramp range rank reach ready rebuild recall relic reload rescue respawn retreat ride rift rival roam rocket roll rotate round rush safe scan scope score scout shadow shard shield shift shoot shot siege silent skill slash slide smoke snap sniper solo sonic spark spawn speed spell spin split sprint squad stack stage star start stealth steel storm strafe strike strong stun supply support surge swap swift swing sword tactic tag tank target team tech tempo throw tier timer titan token top tower track trade trap treasure trick trigger turbo turn turret ultra under unit upgrade valley vault venom victory view vital volley wall ward warp watch wave weapon wild win wing wizard world wrath xenon yard yield zap zero zone zoom').split(' ');

  Object.assign(KT, {
    KEYS, FINGERS, COLOR, MAPS, STARTERS, WORDS, GAMES: TYPES.map(build),
    addGames: list => { KT.GAMES = list.map(build).concat(KT.GAMES); }, remap, mapCombo,
    code, codes, say, parseCombo, comboText, buildOwn,
    color: f => COLOR[f[1]]
  });
})();
