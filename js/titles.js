/* Popular games with their default PC keys, checked against published key lists in December 2026.
   like: the type of game (games.js) that gives the hand position and anything not set here
   src:  where the keys come from, and what to check in the game itself
   Combos: "Name: keys | what it is for". Only the keyboard part is here; aim and clicks are up to the mouse. */
(function () {
  'use strict';
  const move = { W: 'Forward', A: 'Left', S: 'Back', D: 'Right' };
  const strafe = { W: 'Forward', A: 'Strafe left', S: 'Back', D: 'Strafe right' };
  // Movement to hold when Shift is an ability rather than sprint or walk
  const plainHolds = 'W | W+A | W+D | A | D | S | S+A | S+D | W+Space';
  const sprintHolds = plainHolds + ' | Shift+W | Shift+W+A | Shift+W+D';
  const swapReload = 'Swap before reload: 1 > 2 > R | Switch to the second gun when the first runs dry, and reload once it is safe.';

  window.KT.addGames([
    /* ---------- Shooters ---------- */
    {
      id: 'cs2', shelf: 'shooter', like: 'fps', name: 'Counter-Strike 2', eg: 'Tactical shooter', also: 'cs csgo cs:go counterstrike', icon: 'crosshair', hue: '#f5a524',
      src: 'Default keys, checked with the key file inside the game (March 2026).',
      keys: { ...strafe, Space: 'Jump', Shift: 'Walk quietly', Ctrl: 'Crouch', E: 'Use, plant or defuse', R: 'Reload', Q: 'Last weapon', F: 'Inspect', G: 'Drop weapon', H: 'Switch hand', B: 'Buy menu', X: 'Healthshot', 1: 'Primary weapon', 2: 'Pistol', 3: 'Knife', 4: 'Cycle grenades', 5: 'Bomb', 6: 'HE grenade', 7: 'Flashbang', 8: 'Smoke grenade', 9: 'Decoy', 0: 'Molotov', F3: 'Autobuy', F4: 'Rebuy', Tab: 'Scoreboard' },
      combos: [
        'Counter-strafe both ways: A > D > D > A | A tap of the opposite key stops you at once, so the first shot is accurate.',
        'Jiggle peek: A > D > A > D | Shows you for a split second, to get information or bait a shot.',
        'Stop and crouch spray: D > A > Ctrl | Stops a right-side peek and crouches for a steadier spray.',
        'Crouch jump: W > W+Space > W+Ctrl | Crouching at the top of the jump gets you onto higher boxes.',
        'Air strafe: W > W+Space > =A > =D | Let go of W in the air and hold a side key while the mouse turns the same way.',
        'Bunny hop: W+Space > =A > A+Space > =D > D+Space | Jump again on every landing to keep your speed.',
        'Quick switch: Q > Q | Swaps to your last weapon and back, used after a sniper shot.',
        'Reload cancel: R > Q > Q | Once the ammo has counted, swapping away and back skips the rest of the reload.',
        'Knife run, then rifle: 3 > W > 1 | You run fastest with the knife out. Get the rifle up before contact.',
        'Flash and swing: 7 > 1 > D | Throw a flash, bring the rifle back up and swing out.',
        'Smoke, then rifle: 8 > 1 | Takes out the smoke, then goes straight back to the rifle.',
        'Drop the bomb: 5 > G | Selects the bomb and drops it for a teammate.'
      ]
    },
    {
      id: 'valorant', shelf: 'shooter', like: 'fps', name: 'Valorant', eg: 'Tactical shooter', also: 'valo val valorent riot', icon: 'blade', hue: '#ff4f5e',
      src: 'Default keys, matched in two key lists checked in September and December 2026.',
      keys: { ...strafe, Space: 'Jump', Shift: 'Walk quietly', Ctrl: 'Crouch', Q: 'Ability (Q)', E: 'Signature ability (E)', C: 'Ability (C)', X: 'Ultimate', F: 'Use object', R: 'Reload', G: 'Drop weapon', Y: 'Inspect', B: 'Buy menu', Z: 'Ping', V: 'Team voice (hold)', T: 'Spray', M: 'Map', Caps: 'Hold for map', 1: 'Primary weapon', 2: 'Sidearm', 3: 'Knife', 4: 'Spike', N: 'Combat report', Alt: 'Team loadouts', Tab: 'Scoreboard' },
      combos: [
        'Stop both ways: A > D > D > A | A quick opposite tap ends your strafe sooner, so you can shoot accurately.',
        'Jiggle peek: A > D > A > D | Steps out of cover and back, to spot enemies or bait a shot.',
        'Crouch jump: W > W+Space > W+Ctrl | Helps you land on boxes that a plain jump just misses.',
        'Knife run, then rifle: 3 > W > 1 | You run faster with the knife out. Get the rifle up before contact.',
        'Plant, then rifle: 4 > 1 | Takes out the Spike to plant, then goes back to the rifle.',
        'Jett updraft and glide: Space > Q > Space | Jump, boost up with Updraft, then hold jump to drift down.',
        'Jett updraft dash: E > W+Space > W+Q > W+E | Primes Tailwind, rises with Updraft, then dashes in the air.',
        'Jett smoke dash: C > E > W+E | Throws Cloudburst for cover, primes Tailwind, then dashes through the smoke.',
        'Raze satchel jump: Q > W+Space > W+Q | Drops a Blast Pack, jumps over it, then sets it off for a boost.',
        'Raze double satchel: Q > W+Space > W+Q > W+Q > W+Q | Sets off one Blast Pack on the jump and a second in the air.',
        'Raze ultimate boost: X > Q > W+Space > W+Q | Readies Showstopper, then flies in on a Blast Pack.',
        'Waylay Refract peek: E > W > E | Sets a beacon, peeks, then snaps back to it.'
      ]
    },
    {
      id: 'fortnite', shelf: 'shooter', like: 'br', name: 'Fortnite', eg: 'Battle royale and building', also: 'fn', icon: 'bricks', hue: '#a884ff',
      note: 'Return to A W D after every piece. Ring builds the wall and floor on Z and X, index builds stairs and roof on C and V. Your right hand stays on the mouse.',
      src: 'Keys of the current Standard preset. Older accounts may build with F1 to F5: move the keys below if yours differ. Placing a piece also needs a click.',
      keys: { ...move, Space: 'Jump or mantle', Shift: 'Sprint', Ctrl: 'Crouch or slide', Z: 'Wall', X: 'Floor', C: 'Stairs', V: 'Roof', Y: 'Trap', G: 'Edit', R: 'Reload or rotate piece', H: 'Repair or upgrade', Q: 'Switch build and combat', F: 'Harvesting tool', E: 'Use or pick up', 1: 'Weapon slot 1', 2: 'Weapon slot 2', 3: 'Weapon slot 3', 4: 'Weapon slot 4', 5: 'Weapon slot 5', B: 'Emote', M: 'Map', Tab: 'Inventory' },
      combos: [
        '90s: Z > W+C > W+Space > W+Z > W+X | Wall, stairs, jump and turn, wall, floor. The fastest way to gain height.',
        'Wall and ramp rush: W+Z > W+C > W+Z > W+C | A wall in front of each ramp, so it is not shot out at once.',
        'Ramp, floor, wall rush: W+C > W+X > W+Z > W+C > W+X > W+Z | Protects the push from the front and from below.',
        'Flat tunnel: W+X > W+Z > W+V > W+X > W+Z > W+V | Floor, side wall and roof, to cross open ground under cover.',
        'Height cap: X > Z > V | Stops others from climbing past you once you hold high ground.',
        'Protected side jump: W+C > W+V > Z > D+Space | Ramp, roof and wall, then a jump off the side.',
        'Edit up through a roof: V > G > G > W+C > W+Space | Opens your own roof and ramps up through it.',
        'Wall, edit, shotgun: Z > G > G > 1 | Places a wall, opens an edit and brings out slot 1.',
        'Take a wall and edit: F > Z > G > G > 1 | Breaks an enemy wall, replaces it with yours, then edits it.',
        'Sprint slide jump: Shift+W > W+Ctrl > W+Space | Closes distance while staying hard to hit.',
        'Build, then weapon: Q > Z > C > Q > 1 | Into build mode for a wall and stairs, then back to the gun.'
      ]
    },
    {
      id: 'cod', shelf: 'shooter', like: 'fps', name: 'Call of Duty', eg: 'Modern Warfare 4 and Warzone', also: 'cod mw4 bo7 black ops 7 wz modern warfare', icon: 'tags', hue: '#7ee04b',
      src: 'Default keys, matched in four 2026 lists. Lists disagree on armor plates (G or 4), and weapon swap is on the mouse wheel, so check those two in the game.',
      keys: { ...move, Space: 'Jump or mantle', Shift: 'Sprint', C: 'Crouch or slide', Ctrl: 'Prone or dive', R: 'Reload', V: 'Melee', E: 'Lethal', Q: 'Tactical', X: 'Field upgrade', G: 'Armor plate', F: 'Interact', B: 'Fire mode', T: 'Mount weapon', N: 'Flashlight or thermal', H: 'Auto move', 3: 'Scorestreak 1', 4: 'Scorestreak 2', 5: 'Scorestreak 3', M: 'Map', Tab: 'Scoreboard' },
      holds: sprintHolds,
      combos: [
        'Slide cancel: Shift+W > W+C > W+Space | The jump cuts the slide short, so you are moving again sooner.',
        'Mantle and run on: Shift+W > W+Space > Shift+W | Over low cover or through a window without stopping.',
        'Jump round a corner: Shift+W > D+Space | Makes you harder to track as you come into view.',
        'Slide and melee: Shift+W > W+C > V | Closes the last few metres, then hits.',
        'Slide cancel to the right: Shift+W > W+C > D+Space > =D | Breaks the slide and moves sideways, which is harder to track.',
        'Jump slide: Shift+W > W+Space > W+C | Slide pressed in the air makes you slide as you land.',
        'Forward dive: Shift+W > W+Ctrl | Throws you flat out of a sprint, to reach cover.',
        'Drop shot: D > Ctrl | Goes prone in the middle of a fight.',
        'Grenade, then push: E > Shift+W | Throws the lethal and follows it in.',
        'Tactical, then slide in: Q > Shift+W > W+C | Throws a stun or flash, then slides in behind it.',
        'Plate up and run: G > G > Shift+W | Two plates in cover, then off you go.'
      ]
    },
    {
      id: 'apex', shelf: 'shooter', like: 'fps', name: 'Apex Legends', eg: 'Battle royale with heroes', also: 'al', icon: 'bolt', hue: '#ff6a4d',
      src: 'Default keys, from a list updated in December 2026 and EA\'s help page.',
      keys: { ...move, Space: 'Jump or climb', Shift: 'Sprint', Ctrl: 'Crouch or slide', C: 'Crouch (toggle)', Q: 'Tactical ability', Z: 'Ultimate', E: 'Interact or pick up', R: 'Reload', V: 'Melee', G: 'Grenade', 1: 'Weapon 1', 2: 'Weapon 2', 3: 'Holster', 4: 'Heal', B: 'Fire mode', H: 'Extra character action', F: 'Ping enemy', T: 'Team voice (hold)', N: 'Inspect', M: 'Map', Tab: 'Inventory' },
      combos: [
        'Slide jump: Shift+W > W+Ctrl > W+Space | Faster than sprinting. Most other movement starts here.',
        'Bunny hop chain: Shift+W > W+Ctrl > Ctrl+Space > Ctrl+Space > Ctrl+Space | Jump on every landing with crouch held.',
        'Bunny hop heal: Shift+W > W+Ctrl > Ctrl+Space > 4 > Ctrl+Space > Ctrl+Space | Starts a heal in the middle of a hop chain.',
        'Superglide: Shift+W > W+Space > W+Space > W+C | Jump and then crouch at the very end of a ledge climb.',
        'Wall bounce: Shift+W > W+Ctrl > W+Space > Space | Slide jump at a wall, let go of W and jump on contact.',
        'Holster run and redraw: 3 > Shift+W > W+Ctrl > W+Space > 1 | Run faster without a gun, then pull it out before the fight.',
        'Octane stim slide jump: Q > Shift+W > W+Ctrl > W+Space | Stim first, so the slide jump covers more ground.',
        'Octane jump pad: Q > Z > Shift+W > W+Space | Stim, drop the pad, run onto it and jump again in the air.',
        'Pathfinder air grapple: W+Space > W+Q > W+Ctrl > W+Space | Grapple from a jump, land in a slide and jump again.',
        'Wraith portal: Z > Q > Shift+W > W+Ctrl > W+Space | Starts the portal, then phases to make the run safer.',
        swapReload
      ]
    },
    {
      id: 'pubg', shelf: 'shooter', like: 'fps', name: 'PUBG', eg: 'Battle royale', also: 'battlegrounds playerunknown pubg', icon: 'crate', hue: '#e9c04a',
      src: 'Default keys, matched in several lists. One 2026 list orders the healing keys 7 to 0 differently, so check those in the game.',
      keys: { ...move, Space: 'Jump or vault', Shift: 'Sprint or hold breath', Ctrl: 'Walk', C: 'Crouch', Z: 'Prone', Q: 'Lean left', E: 'Lean right', F: 'Interact or pick up', R: 'Reload or cook grenade', B: 'Fire mode', X: 'Holster', V: 'Camera view', Alt: 'Free look', 1: 'Weapon 1', 2: 'Weapon 2', 3: 'Sidearm', 4: 'Melee', 5: 'Throwables', G: 'Throwables wheel', 7: 'Med kit', 8: 'First aid kit', 9: 'Bandage', 0: 'Boost', Tilde: 'Heal and boost wheel', M: 'Map', Tab: 'Inventory' },
      holds: sprintHolds + ' | Ctrl+W | Q+D | E+A',
      combos: [
        'Holster run and redraw: X > Shift+W > W+Space > 1 | Running with empty hands is faster. The rifle comes back at cover.',
        'Cook a grenade: 5 > R > 1 | Takes out a throwable, starts its fuse early, then goes back to the rifle.',
        'Look around while running: =Shift+W > =Shift+W+Alt > =Shift+W | Checks behind you without changing direction.',
        'Lean and hold breath: Q > =Q+Shift > E > =E+Shift | Leans out and steadies the scope, on each side.',
        'Crouch lean peek: C > Q > E > C | Peeks both sides of low cover.',
        'Jump peek: D+Space > A > A+Space > D | Jumps out of cover and pulls straight back.',
        'Crouch spam into prone: C > C > C > Z | Changes your height, so headshots are harder.',
        'Sprint vault: Shift+W > W+Space > Shift+W | Vaults a window or fence and keeps going.',
        'Heal, then boost: C > 8 > 0 > 0 | First aid behind cover, then boosts for the rest.',
        'Leave the car and drop: F > Shift+W > Z | Gets clear of the vehicle and goes prone.',
        swapReload
      ]
    },
    {
      id: 'ow2', shelf: 'shooter', like: 'fps', name: 'Overwatch', eg: 'Hero shooter', also: 'ow ow2 overwatch 2', icon: 'shield', hue: '#ff9c3a',
      note: 'Shift and E are abilities here, so the pinky and index work hard. Ring on A, middle on W, index on D, thumb on Space. Your right hand stays on the mouse.',
      src: 'Default keys for all heroes, matched in several lists. The spray and perk keys can differ on older accounts.',
      keys: { ...move, Space: 'Jump', Ctrl: 'Crouch', Shift: 'Ability 1', E: 'Ability 2', Q: 'Ultimate', R: 'Reload', F: 'Interact', V: 'Quick melee', 1: 'Weapon 1', 2: 'Weapon 2', G: 'Ping', Alt: 'Perks', C: 'Communication wheel', X: 'Need healing', Z: 'Ultimate status', T: 'Spray', H: 'Hero select', F1: 'Hero info', Tab: 'Scoreboard' },
      holds: plainHolds + ' | Ctrl+A | Ctrl+D',
      combos: [
        'Mercy super jump: Shift > Ctrl > Space | Guardian Angel to an ally, crouch to launch up, then hold jump to float.',
        'Mercy slingshot: Shift > Space | Jumping out of Guardian Angel throws you the way you face.',
        'Mercy backward launch: Shift > S+Space | The same, but away from your target.',
        'Genji dash and melee: Shift > V | Swift Strike in, a fan of shuriken with the mouse, then melee.',
        'Genji dash, blade, dash: Shift > Q > Shift | Dragonblade resets Swift Strike, so you can dash twice.',
        'Winston leap and melee: W+Shift > V | Melee just before you land.',
        'Doomfist slam into block: Shift > E | Power Block cancels Seismic Slam and keeps its momentum.',
        'Brigitte melee into Whip Shot: V > Shift | The end of her burst, which knocks the target away.',
        'Reinhardt shatter: Q > E > Shift | Earthshatter, Fire Strike, then Charge to finish.',
        'Tracer bomb and recall: Shift > Q > E | Blink in, stick the Pulse Bomb, Recall out.',
        'Ana sleep, grenade, melee: Shift > E > V | Stops a diver, then finishes them while they cannot heal.'
      ]
    },
    {
      id: 'rivals', shelf: 'shooter', like: 'fps', name: 'Marvel Rivals', eg: 'Hero shooter', also: 'mr', icon: 'burst', hue: '#ffd93b',
      note: 'Shift, E and F are abilities. Pinky on Shift, ring on A, middle on W, index covers D, E and F. Your right hand stays on the mouse.',
      src: 'Default keys, matched in three lists from 2025 and 2026. Ctrl only does something for heroes who can fly.',
      keys: { ...move, Space: 'Jump or fly up', Ctrl: 'Fly down', E: 'Ability 1', Shift: 'Ability 2', F: 'Ability 3', Q: 'Ultimate', V: 'Melee', R: 'Reload', C: 'Team-up ability', Z: 'Team-up slot 1', X: 'Team-up slot 2', 1: 'Primary weapon', 2: 'Secondary weapon', G: 'Use environment', H: 'Change hero', Tab: 'Scoreboard' },
      holds: plainHolds + ' | Ctrl+W',
      combos: [
        'Spider-Man pull and uppercut: E > F | Get Over Here closes the gap, Amazing Combo launches the enemy.',
        'Spider-Man double uppercut: F > Space > F | Amazing Combo, a jump, then its second charge.',
        'Spider-Man spin dive: Shift > Q | Swing into the enemy team, then use the ultimate among them.',
        'Black Panther kick reset: E > Shift | Spinning Kick marks the target, so Spirit Rend resets.',
        'Black Panther ultimate chain: Q > Shift > Shift | The ultimate marks everyone, so you can dash from one to the next.',
        'Magik in and out: Shift > E > Shift | Disc in, launch the enemy, disc out.',
        'Venom wall dive: Space > F | Jump off a wall and drop on the backline.',
        'Doctor Strange soul combo: Q > E | Stuns enemies, then hits their souls.',
        'Doctor Strange portal flank: F > Q | Opens a portal to a new angle, then stuns from there.',
        'Psylocke stealth pick: E > Shift > Shift | Go invisible, dash in, shoot, dash out.',
        'Psylocke hidden ultimate: E > Q | Walk in unseen, then start the ultimate.'
      ]
    },
    {
      id: 'r6', shelf: 'shooter', like: 'fps', name: 'Rainbow Six Siege', eg: 'Tactical shooter', also: 'r6 r6s 6 siege x', icon: 'drone', hue: '#4cc3ff',
      note: 'Leaning is on Q (ring) and E (index), so the middle finger holds W on its own. Pinky on Shift, thumb on Space and Alt. Your right hand stays on the mouse.',
      src: 'Default keys, matched in several lists up to 2026. Lists disagree on the gadget keys 3 and 4, so those are left out.',
      keys: { ...strafe, Space: 'Vault or rappel', Shift: 'Sprint', Ctrl: 'Prone', C: 'Crouch', Alt: 'Walk quietly', Q: 'Lean left', E: 'Lean right', R: 'Reload', F: 'Interact or reinforce', V: 'Melee', G: 'Secondary gadget', 1: 'Primary weapon', 2: 'Secondary weapon', 5: 'Cameras and drones', 6: 'Deploy drone', X: 'Drop defuser or scan', B: 'Fire mode', Z: 'Ping', Tab: 'Scoreboard' },
      holds: sprintHolds + ' | Alt+W | Alt+A | Alt+D | Q+D | E+A',
      combos: [
        'Lean switching: Q > E > Q > E | Swaps your lean from side to side, so your head is harder to hit.',
        'Quick peek right: E > D > A | Lean right, step out to look, step back.',
        'Quick peek left: Q > A > D | Lean left, step out to look, step back.',
        'Lean one way, step the other: Q+D > E+A | Keeps you moving with a lean held.',
        'Crouched lean peek: C > E > C | Peeks low, then stands up for the next one.',
        'Sprint vault: Shift+W > Space | Vaults a counter or sofa on the run.',
        'Rappel and go inverted: Space > C | Hooks onto the rope, then hangs upside down above a window.',
        'Sprint into prone: Shift+W > Ctrl | Drops flat behind low cover.',
        'Reload cancel: R > 2 > 1 | Breaks off a reload with the pistol, then goes back to the main weapon.',
        'Drone in and hop: 6 > W > W+Space > 5 | Throws a drone, drives it in, hops it, leaves the view.',
        'Camera check and ping: 5 > E > E > Z > 5 | Cycles two cameras, pings what you see, returns.'
      ]
    },
    {
      id: 'bf6', shelf: 'shooter', like: 'fps', name: 'Battlefield 6', eg: 'Large-scale shooter', also: 'bf bf6', icon: 'tank', hue: '#5a9cff',
      src: 'Default infantry keys, matched in three lists up to December 2026.',
      keys: { ...move, Space: 'Jump, vault or parachute', Shift: 'Sprint', Ctrl: 'Crouch (hold)', C: 'Crouch (toggle)', Z: 'Prone', R: 'Reload', F: 'Melee or mount', E: 'Interact', Q: 'Ping', G: 'Grenade', 1: 'Primary weapon', 2: 'Secondary weapon', 3: 'Gadget 1', 4: 'Gadget 2', 6: 'Class ability', X: 'Class gadget', T: 'Laser or flashlight', B: 'Fire mode', V: 'Scope', I: 'Inspect', Y: 'Quick loadout', M: 'Map', Tab: 'Scoreboard' },
      combos: [
        'Sprint slide: Shift+W > W+Ctrl > W+Ctrl | Tap crouch twice while sprinting to slide.',
        'Slide jump: Shift+W > W+Ctrl > W+Ctrl > W+Space | A jump out of the slide keeps you moving.',
        'Dive to prone: Shift+W > W+Z | Throws you flat behind low cover.',
        'Sidearm and back: 2 > 1 | Pulls the sidearm when the primary is empty.',
        'Gadget and back: 3 > 1 | Brings out gadget 1, then your rifle again.',
        'Smoke and revive: G > Shift+W > E | Covers a teammate with smoke, runs over and revives.',
        'Drag revive: Shift+W > E > =E+S | Holds interact and backs up, to pull them into cover.',
        'Jump and parachute: Shift+W > W+Space > Space | Off a roof, then open the parachute.',
        'Spot, then slide to cover: Q > Shift+W > W+Ctrl > W+Ctrl | Marks an enemy for the squad, then slides into cover.',
        'Reload and sidearm: R > 2 > 1 | Cancels a reload when someone appears.'
      ]
    },
    {
      id: 'delta', shelf: 'shooter', like: 'fps', name: 'Delta Force', eg: 'Extraction and warfare', also: 'df hawk ops', icon: 'goggles', hue: '#1fd6a0',
      src: 'Default keys, matched in lists from 2024 and 2026.',
      keys: { ...move, Space: 'Jump or climb', Shift: 'Run or hold breath', C: 'Crouch (toggle)', Ctrl: 'Crouch (hold)', Z: 'Prone', Caps: 'Walk quietly', Q: 'Lean left', E: 'Lean right', F: 'Interact or rescue', H: 'Carry', R: 'Reload', 1: 'Weapon 1', 2: 'Weapon 2', 3: 'Melee', 4: 'Pistol or gadget', 5: 'Meds', V: 'Class gadget 1', G: 'Class gadget 2', X: 'Tactical gear', B: 'Fire mode', N: 'Switch optic', I: 'Inspect', M: 'Map', Tab: 'Backpack' },
      combos: [
        'Right lean peek: D > E > A | Step to the edge, lean right to look, step back.',
        'Left lean peek: A > Q > D | Step to the edge, lean left to look, step back.',
        'Lean switching: Q > E > Q > E | Your head is not where the enemy expects it.',
        'Crouched lean peek: C > Q > E | Checks both sides of low cover.',
        'D-Wolf slide: Shift+W > W+C | D-Wolf slides when he crouches out of a run.',
        'D-Wolf slide cancel: Shift+W > W+C > W+Space | Jumps out of the slide to keep speed.',
        'D-Wolf rush: X > Shift+W > W+C | Turns on the exoskeleton, then slides into the fight.',
        'Bunny hop: Shift+W > W+Space > W+Space | Times each jump with the landing.',
        'Pistol and back: 4 > 1 | For when the main weapon is empty.',
        'Crouch, heal, weapon up: C > 5 > 1 | Low behind cover, use a med, ready the gun.',
        'Loot and check: F > Tab | Picks up and opens the backpack.'
      ]
    },
    {
      id: 'deadlock', shelf: 'shooter', like: 'fps', name: 'Deadlock', eg: 'MOBA and shooter in one', also: 'valve', icon: 'hat', hue: '#dfae72',
      note: 'Abilities are on 1 to 4 and items on Z to V, so the ring and index fingers travel most. Pinky on Shift and Ctrl, thumb on Space. Your right hand stays on the mouse.',
      src: 'Default keys, matched in lists from October to December 2026. The game is in early access and changes often.',
      keys: { ...move, Space: 'Jump, mantle or zipline', Shift: 'Dash', Ctrl: 'Crouch or slide', Q: 'Melee', F: 'Parry', R: 'Reload', 1: 'Ability 1', 2: 'Ability 2', 3: 'Ability 3', 4: 'Ultimate', Z: 'Item 1', X: 'Item 2', C: 'Item 3', V: 'Item 4', B: 'Shop', Alt: 'Extra info', Tab: 'Scoreboard' },
      holds: plainHolds + ' | Ctrl+W | Ctrl+A | Ctrl+D', lanes: ['A W D Space', '1 3 4 Space'],
      combos: [
        'Dash jump: W+Shift > Space | Jump in the short window when the stamina bar turns blue.',
        'Dash slide: W+Shift > W+Ctrl | Hold crouch during a ground dash.',
        'Slide hop: W+Ctrl > Ctrl+Space > Ctrl+Space | Jump out of each slide to keep speed.',
        'Instant air dash: Space > W+Shift | Dash right after leaving the ground.',
        'Down dash: Space > Ctrl > Ctrl | Tap crouch twice in the air to drop fast.',
        'Mantle glide: W+Space > W+Ctrl | Crouch as you climb over a ledge to glide off it.',
        'Zipline, boost, drop: Space > F > Ctrl | Grab the zipline, boost, then drop with momentum.',
        'Haze smoke, dagger, ultimate: 2 > 1 > 4 | Flank in smoke, sleep one enemy, then Bullet Dance.',
        'Abrams siphon, charge, melee: 1 > 2 > Q | Siphon Life, charge into a wall, heavy melee.',
        'Lash grapple, stomp, whip: 2 > 1 > 3 | Up for height, down with Ground Strike, heal with Flog.',
        'Four items: Z > X > C > V | Uses all four active items in a row.'
      ]
    },
    {
      id: 'arc', shelf: 'world', like: 'fps', name: 'ARC Raiders', eg: 'Extraction shooter', also: 'arc', icon: 'walker', hue: '#3fd6e6',
      src: 'Default keys, matched in several lists from 2026.',
      keys: { ...move, Space: 'Jump or climb', Shift: 'Sprint', Ctrl: 'Crouch or slide', C: 'Crouch (toggle)', Alt: 'Dodge roll', V: 'Walk (toggle)', E: 'Interact or loot', R: 'Reload', X: 'Swap shoulder', 1: 'Weapon 1', 2: 'Weapon 2', 3: 'Melee', H: 'Holster', Q: 'Quick items', F: 'Flashlight', G: 'Emote', Z: 'Squad voice (hold)', B: 'Nearby voice (hold)', M: 'Map', Tab: 'Inventory' },
      combos: [
        'Sprint slide: Shift+W > W+Ctrl | Slides you into cover or down a slope.',
        'Sprint dodge roll: Shift+W > Shift+W+Alt > =Shift+W | Rolls out of a sprint and keeps running.',
        'Roll both ways: A+Alt > =D > D+Alt | Dodges to one side, then to the other.',
        'Jump a gap: Shift+W > Shift+W+Space > =Shift+W | Clears a gap and lands running.',
        'Landing roll: W+Space > =W > W+Alt | A roll as your feet touch down cancels some fall damage.',
        'Slide into roll: Shift+W > W+Ctrl > W+Alt | Changes your position twice in a row.',
        'Crouch strafe: =Ctrl+A > =A > =Ctrl+D > =D | Harder to hit in a close fight.',
        'Holster and run: H > Shift+W | Empty hands move faster over open ground.',
        'Corner shoulder swap: A > X > D | Lets you see around the other side of cover.',
        swapReload
      ]
    },
    {
      id: 'tarkov', shelf: 'world', like: 'fps', name: 'Escape from Tarkov', eg: 'Hardcore extraction shooter', also: 'eft', icon: 'bag', hue: '#c9c08f',
      note: 'The thumb holds Alt for the finer controls: Alt with A and D leans a little, Alt with Q and E steps sideways. Pinky on Shift. Your right hand stays on the mouse.',
      src: 'Default keys, matched in several lists. No 2026 page confirms the weapon keys 1 to 3, so check those in the game.',
      keys: { ...move, Space: 'Jump or vault', Shift: 'Sprint', Caps: 'Slow walk', C: 'Crouch', X: 'Prone', Q: 'Lean left', E: 'Lean right', Alt: 'Hold breath or modifier', F: 'Interact or loot', R: 'Reload', T: 'Tactical device', B: 'Fire mode', L: 'Inspect weapon', G: 'Grenade', V: 'Melee', N: 'Night vision', O: 'Raid time', Z: 'Drop backpack', 1: 'Sidearm', 2: 'Weapon on sling', 3: 'Weapon on back', 4: 'Quick slot 4', 5: 'Quick slot 5', 6: 'Quick slot 6', 7: 'Quick slot 7', Tab: 'Inventory' },
      holds: sprintHolds + ' | Alt+A | Alt+D | Alt+Q | Alt+E',
      combos: [
        'Smooth lean both ways: Alt+A > Alt+D | Leans a little at a time, to show as little as possible.',
        'Sidestep peek: Alt+Q > Alt+E | Steps your body out to each side without walking.',
        'Ammo and chamber check: Alt+T > Shift+T | Estimates the magazine, then checks the chamber.',
        'Quick reload: R > R | A double tap drops the old magazine for a faster reload.',
        'Clear a jam: L > Shift+T | Inspects the weapon to find the fault, then clears it.',
        'Quick melee: V > V | A double tap hits at once.',
        'Drop the backpack and run: Z > Z > Shift+W | Sheds the weight before a fight.',
        'Time and exits: O > O | Shows the raid time and your extraction points.',
        'Fire mode change and check: B > Alt+B | Switches the mode, then checks it.',
        'Sprint to prone: Shift+W > X | Drops flat behind low cover.',
        'Crouch lean peek: C > Q > E | Looks out on each side of cover.'
      ]
    },

    /* ---------- MOBA, strategy and RPG ---------- */
    {
      id: 'lol', shelf: 'moba', like: 'moba', name: 'League of Legends', eg: 'MOBA', also: 'lol league riot', icon: 'swords', hue: '#d8b25a',
      src: 'Click-to-move keys from the official League wiki (June 2026). Combos with F assume Flash is on F.',
      keys: { Q: 'Ability 1', W: 'Ability 2', E: 'Ability 3', R: 'Ultimate', D: 'Summoner spell 1', F: 'Summoner spell 2', 1: 'Item 1', 2: 'Item 2', 3: 'Item 3', 4: 'Trinket', 5: 'Item 4', 6: 'Item 5', 7: 'Item 6', A: 'Attack move', S: 'Stop', B: 'Recall', P: 'Shop', G: 'Alert ping', V: 'Role quest slot', Y: 'Camera lock', Space: 'Centre camera', Tab: 'Scoreboard', F1: 'Select yourself', Tilde: 'Champions only', Shift: 'Quick cast', Ctrl: 'Level up ability', Alt: 'Self cast' },
      combos: [
        'Lee Sin insec: Q > Q > 4 > W > R | Sonic Wave, follow it, ward behind, dash to the ward, kick them back.',
        'Lee Sin ward hop: 4 > W | Place a ward and dash to it.',
        'Riven engage: E > R > W > Q | Dash in, power up, stun, start the Q chain.',
        'Jarvan IV flag and drag: E > Q > R | Flag, dash to it for the knock-up, then trap them.',
        'Yasuo Beyblade: E > Q > F > R | Spin during the dash, Flash with the knock-up, then the ultimate.',
        'Zed all-in: R > W > E > Q | Mark, shadow, slow, then shurikens from every shadow.',
        'Lux burst: Q > E > R | Root, slow field, laser.',
        'Annie Flash Tibbers: F > R > Q > W | Flash in and stun with Tibbers, then both spells.',
        'Syndra stun: Q > E | Place a sphere and knock it straight into them.',
        'Alistar headbutt pulverize: W > Q | Charge, and knock them up before they fly away.',
        'Orianna shockwave: Q > R > W | Move the ball, pull them in, then the pulse.',
        'Level up W, E, R: Ctrl+W > Ctrl+E > Ctrl+R | Puts points in without reaching for the mouse.',
        'Self cast: Alt+W > Alt+E | Casts shields and heals on yourself.'
      ]
    },
    {
      id: 'dota2', shelf: 'moba', like: 'moba', name: 'Dota 2', eg: 'MOBA', also: 'dota defense of the ancients', icon: 'axe', hue: '#f2604c',
      note: 'One finger per ability: pinky Q, ring W, middle E, index R. Items sit right below on Z X C V. Thumb on Space. Your right hand stays on the mouse.',
      src: 'Default keys, matched in several lists up to October 2026. Combos with Z assume Blink Dagger is in the first item slot.',
      keys: { Q: 'Ability 1', W: 'Ability 2', E: 'Ability 3', D: 'Ability 4', F: 'Ability 5', R: 'Ultimate', Z: 'Item 1', X: 'Item 2', C: 'Item 3', V: 'Item 4', B: 'Item 5', N: 'Item 6', T: 'Town portal', A: 'Attack move', S: 'Stop', H: 'Hold position', F1: 'Select hero', F2: 'Select courier', F3: 'Courier deliver', F4: 'Shop', F5: 'Quick buy', J: 'Glyph', P: 'Scan', 1: 'Group 1', 2: 'Group 2', Tilde: 'Scoreboard', Tab: 'Next unit', Space: 'Last event', Shift: 'Queue orders', Ctrl: 'Level up ability or set group' },
      lanes: ['Q W E R', 'Z X C V'],
      combos: [
        'Invoker Cold Snap: Q > Q > Q > R > D | Three Quas, invoke, cast.',
        'Invoker Sun Strike: E > E > E > R > D | Three Exort, invoke, cast.',
        'Invoker Tornado and EMP: W > W > Q > R > W > W > W > R | Prepares both spells before a fight.',
        'Invoker Meteor and Blast: E > E > W > R > Q > W > E > R | Prepares both spells before a fight.',
        'Invoker cast both: F > D | The older spell first, then the newer one.',
        'Lion Hex, Spike, Finger: W > Q > R | Hex, extend it with the stun, then the finish.',
        'Earthshaker Blink Echo: Z > R > W > Q | Blink in, Echo Slam, then chain the stuns.',
        'Tiny Avalanche Toss: Q > W | Toss them inside the Avalanche for extra damage.',
        'Queen of Pain burst: W > E > R | Blink next to them, Scream, Sonic Wave.',
        'Shadow Fiend triple raze: Q > W > E | Near, middle and far, on someone walking away.',
        'Magnus Blink and Skewer: Z > R > E | Blink in, Reverse Polarity, drag them back.',
        'Queue two spells: Shift+W > Shift+E | Lines orders up while the first one runs.',
        'Level up W, E, R: Ctrl+W > Ctrl+E > Ctrl+R | Puts points in without reaching for the mouse.',
        'Four items: Z > X > C > V | Uses the first four item slots in a row.'
      ]
    },
    {
      id: 'sc2', shelf: 'moba', like: 'rts', name: 'StarCraft II', eg: 'Real-time strategy', also: 'sc sc2 starcraft2 2 star craft terran zerg protoss', icon: 'planet', hue: '#62b4ff',
      src: 'Standard hotkeys, from Blizzard\'s guide and three key lists. Many letters change with your race and what is selected.',
      keys: { A: 'Attack move or marine', S: 'Stop or select larva', H: 'Hold position or hatchery', P: 'Patrol', M: 'Move', G: 'Gather or gateway', C: 'Return cargo or town hall', B: 'Build', V: 'Advanced build or overlord', T: 'Stimpack', E: 'MULE, probe or pylon', R: 'Reaper or roach', D: 'Drone or marauder', F: 'Factory or forge', Z: 'Zergling or zealot', N: 'Nexus', W: 'All warp gates', F1: 'Idle worker', F2: 'Whole army', 1: 'Group 1', 2: 'Group 2', 3: 'Group 3', 4: 'Group 4', 5: 'Group 5', Tab: 'Next unit type', Space: 'Last alert', Shift: 'Queue or add to group', Ctrl: 'Set group' },
      combos: [
        'Terran opening: B > S > B > B > B > R > B > C | Supply depot, barracks, refinery, second base.',
        'Protoss opening: B > E > B > G > B > A > B > N | Pylon, gateway, assimilator, second nexus.',
        'Zerg opening: B > H > B > E > B > S | Hatchery, extractor, spawning pool.',
        'Factory into starport: V > F > V > S | Both from the advanced build menu.',
        'Stim and attack: 1 > T > A | Selects the army, uses Stimpack, readies an attack move.',
        'Larva into drones: 4 > S > D > D > D | With hatcheries on group 4.',
        'Overlord and zerglings: 4 > S > V > Z > Z | With hatcheries on group 4.',
        'Warp-in round: W > Z > S | Selects all warp gates, then zealots and stalkers.',
        'Call a MULE: 4 > E | With orbital commands on group 4.',
        'Marine round: 5 > A > A > A | With barracks on group 5, without moving the camera.',
        'Whole army to group 2: F2 > Ctrl+2 | Saves everything you have as one group.',
        'Set three groups: Ctrl+1 > Ctrl+2 > Ctrl+3 | Ring and middle finger, with the pinky on Ctrl.'
      ]
    },
    {
      id: 'wow', shelf: 'moba', like: 'mmo', name: 'World of Warcraft', eg: 'MMORPG', also: 'wow warcraft', icon: 'hammer', hue: '#f0b429',
      home: 'A W D Space', note: 'Keep moving with W A D while ring, middle and index reach up to the action bar. Thumb on Space. Your right hand stays on the mouse.',
      src: 'Modern movement keys, the default since December 2025. Older characters may still turn with A and D. Some keys come from Classic lists, so check them in the game.',
      keys: { ...strafe, Q: 'Turn left', E: 'Turn right', Space: 'Jump', Tab: 'Nearest enemy', 1: 'Action 1', 2: 'Action 2', 3: 'Action 3', 4: 'Action 4', 5: 'Action 5', 6: 'Action 6', 7: 'Action 7', 8: 'Action 8', 9: 'Action 9', 0: 'Action 10', F: 'Interact', T: 'Attack target', G: 'Last enemy', F1: 'Target yourself', F2: 'Party member 1', F3: 'Party member 2', F4: 'Party member 3', F5: 'Party member 4', B: 'Backpack', M: 'Map' },
      holds: plainHolds + ' | A+3 | A+4 | D+1 | D+2',
      combos: [
        'Opener: Tab > 1 > 2 > 3 | Nearest enemy, then the first three buttons.',
        'Cast while strafing left: A > A+3 > A+4 | Keeps the damage up as you dodge.',
        'Cast while strafing right: D > D+1 > D+2 | The same to the other side.',
        'Weave while running: =W > =W+A > =W > =W+D > =W | Sidesteps ground effects without losing speed.',
        'Strafe jump: W+D > W+D+Space > =W+D | Keeps your line over ledges and gaps.',
        'Spread a dot: Tab > 1 > Tab > 1 > Tab > 1 | The same spell on one enemy after another.',
        'Party heal sweep: F2 > 1 > F3 > 1 > F4 > 1 > F5 > 1 | Picks each party member and heals them.',
        'Heal yourself and go on: F1 > 2 > G > 1 | Then back to the last enemy.',
        'Interact on the run: W > F > W | Uses what is in front of you. First turn on Enable Interact Key in the game options.',
        'Long reach: 5 > 6 > 7 > 8 | The far buttons that most hands avoid.'
      ]
    },
    {
      id: 'poe2', shelf: 'moba', like: 'arpg', name: 'Path of Exile 2', eg: 'Action RPG', also: 'poe poe2 exile', icon: 'skull', hue: '#e8795a',
      src: 'Keys of the WASD movement scheme, from a list updated in December 2026. Skills 1 to 3 are on the mouse.',
      keys: { W: 'Up', A: 'Left', S: 'Down', D: 'Right', Q: 'Skill 4', E: 'Skill 5', R: 'Skill 6', T: 'Skill 7', F: 'Skill 8', Ctrl: 'Second skill bar', 1: 'Flask 1', 2: 'Flask 2', Space: 'Dodge roll', Shift: 'Attack in place', X: 'Swap weapon set', Alt: 'Show items', Z: 'Item labels', Tab: 'Map', 6: 'Temporary skill 1', 7: 'Temporary skill 2', I: 'Inventory', P: 'Passive tree' },
      holds: plainHolds + ' | A+E | A+R | S+E | S+R',
      combos: [
        'Roll all four ways: W+Space > A+Space > S+Space > D+Space | The basic way to avoid boss attacks.',
        'Diagonal roll: W+D > W+D+Space > =W+D | Rolls past an attack while still moving forward.',
        'Roll out of a skill: R > S+Space > R | Cancels a slow skill, then uses it again when safe.',
        'Both flasks on the move: W > W+1 > W+2 | Drinks without stopping.',
        'Kite back and cast: S+E > S+Space > S+R | Backs away with skills and a roll in between.',
        'Strafe left and cast: A+E > A+R > A+F | Circles an enemy with three skills in a row.',
        'Weapon swap: Q > X > E > X | A skill from each weapon set.',
        'Second skill bar: Ctrl+E > Ctrl+R > Ctrl+F | The skills behind Ctrl.',
        'Flask, roll, skill: 1 > A+Space > Q | Under pressure: heal, move, answer.'
      ]
    },
    {
      id: 'genshin', shelf: 'moba', like: 'arpg', name: 'Genshin Impact', eg: 'Action RPG', also: 'gi hoyoverse', icon: 'spark', hue: '#58d0d6',
      note: 'The middle and index fingers switch characters on 3 and 4, the ring finger on 1 and 2. Pinky on Shift, thumb on Space. Your right hand stays on the mouse.',
      src: 'Default keys, matched in lists from 2024 to 2026. Rotations assume the party order in each text.',
      keys: { ...move, Space: 'Jump or glide', Shift: 'Sprint', Ctrl: 'Walk or run', E: 'Elemental skill', Q: 'Elemental burst', R: 'Aim mode', F: 'Pick up or interact', X: 'Drop while climbing', Z: 'Gadget', V: 'Quest guide', 1: 'Character 1', 2: 'Character 2', 3: 'Character 3', 4: 'Character 4', Alt: 'Cursor or burst swap', M: 'Map', B: 'Inventory', C: 'Characters', J: 'Quests' },
      holds: sprintHolds,
      combos: [
        'Raiden National, opener: E > 2 > Q > 3 > Q > E > 4 > Q > E | Raiden, Xingqiu, Bennett and Xiangling in slots 1 to 4.',
        'Raiden National, finish: 2 > E > 1 > Q | Xingqiu\'s skill, then Raiden\'s burst.',
        'Raiden Hypercarry, buffs: E > 2 > E > Q > 3 > E > Q | Raiden, Kazuha and Bennett in slots 1 to 3.',
        'Raiden Hypercarry, finish: 4 > E > Q > 1 > Q | Kujou Sara in slot 4, then Raiden\'s burst.',
        'Nahida hyperbloom: Q > E > 2 > Q > E > 3 > E | Nahida, Xingqiu and Kuki Shinobu in slots 1 to 3.',
        'Swap with burst: Alt+2 > Alt+3 > Alt+4 | Switches and fires the burst with one press.',
        'Bunny hop: W > W+Shift > W+Space > W+Space > W+Space | Carries sprint speed with less stamina.',
        'Tap sprint: =W+Shift > =W > =W+Shift > =W | Taps the dash instead of holding it.',
        'Climb jump: =W > =W+Space > =W > =W+Space | Leaps up a wall faster than climbing, but costs much more stamina.',
        'Jump to glide: W+Space > W+Space | The second press opens the glider.',
        'Drop and glide: X > Space | Lets go of a wall and opens the glider.'
      ]
    },
    {
      id: 'elden', shelf: 'moba', like: 'arpg', name: 'Elden Ring', eg: 'Souls-like action RPG', also: 'er souls', icon: 'helm', hue: '#e3c567',
      src: 'Default keys, matched in three lists up to 2026. The arrow keys switch spells, items and weapons.',
      keys: { ...move, Space: 'Dodge, hold to sprint', F: 'Jump', X: 'Crouch', R: 'Use item', E: 'Interact', Q: 'Lock on', G: 'Map', Alt: 'Walk', Shift: 'Strong attack (with click)' },
      holds: plainHolds + ' | W+A+Space | W+D+Space | Alt+W',
      combos: [
        'Roll left, roll right: A+Space > D+Space | Avoids two attacks in a row.',
        'Roll back and heal: S+Space > R | Makes room, then drinks the flask.',
        'Backstep into back roll: Space > S+Space | Dodge without a direction, then roll further away.',
        'Lock on and side roll: Q > A > A+Space | Circles left and rolls around the attack.',
        'Sprint jump: W > W+Space > =W+Space+F | Hold dodge to sprint, then jump the gap.',
        'Torrent double jump: W+F > W+F | On horseback, a second jump in the air.',
        'Sneak up: X > W | Crouches and moves in unseen.',
        'Fast crouch: X > W > W+Space | Holding dodge moves you faster while low.',
        'Pick up and run: E > W+Space | Grabs the item and gets out.',
        'Two flasks: R > R | Only when there is time.'
      ]
    },

    /* ---------- More popular games ---------- */
    {
      id: 'minecraft', shelf: 'world', like: 'survival', name: 'Minecraft', eg: 'Sandbox, Java Edition', also: 'mc bedwars pvp', icon: 'cube', hue: '#6fcf4f',
      src: 'Java Edition default keys, from the official Minecraft wiki.',
      keys: { ...move, Space: 'Jump', Shift: 'Sneak', Ctrl: 'Sprint', E: 'Inventory', F: 'Swap to off hand', Q: 'Drop item', 1: 'Slot 1', 2: 'Slot 2', 3: 'Slot 3', 4: 'Slot 4', 5: 'Slot 5', 6: 'Slot 6', 7: 'Slot 7', 8: 'Slot 8', 9: 'Slot 9', T: 'Chat', L: 'Advancements', F5: 'Camera view', Tab: 'Player list' },
      combos: [
        'Ninja bridge: =Shift+S > =S > =Shift+S > =S > =Shift+S | Let go of sneak only while each block is placed.',
        'Breezily bridge: =S+A > =S+D > =S+A > =S+D | Left and right while backing up, without sneaking.',
        'Moonwalk bridge: =S > =S+D > =S > =S+D > =S | Hold back at an angle and tap sideways.',
        'God bridge: =S+D > =S+D+Space > =S+D > =S+D+Space | Diagonal at full speed, with a jump every few blocks.',
        'W-tap: =Ctrl+W > =Ctrl > =Ctrl+W > =Ctrl > =Ctrl+W | Resets the sprint, so the next hit knocks back further.',
        'S-tap: Ctrl+W > S > Ctrl+W > S > Ctrl+W | A quick step back keeps you just out of reach.',
        'Double-tap sprint jump: W > W > W+Space | A sprint without touching Ctrl.',
        'Sprint jumps: Ctrl+W > Ctrl+W+Space > Ctrl+W+Space | The basic way to cover ground.',
        'Strafe jump: Ctrl+W > Ctrl+W+Space > Ctrl+W+A | A side key in the air changes direction.',
        'FMM jump: =W+Space > =Ctrl+W+Space | Jump first, sprint in the air. For short parkour platforms.',
        'Totem to off hand: 5 > F > 1 | With a totem in slot 5 and the sword in slot 1.',
        'Sword, bow, sword: 1 > 3 > 1 | Quick swaps on the hotbar.',
        'Eat and fight: 4 > 1 | Food in slot 4, sword in slot 1.'
      ]
    },
    {
      id: 'roblox', shelf: 'world', like: 'survival', name: 'Roblox', eg: 'Obbies and more', also: 'rblx obby', icon: 'blocks', hue: '#8fa8ff',
      src: 'Platform keys, from Roblox\'s own documentation. A game inside Roblox can change them.',
      keys: { ...move, Space: 'Jump', Shift: 'Shift Lock', E: 'Interact', 1: 'Tool 1', 2: 'Tool 2', 3: 'Tool 3', 4: 'Tool 4', 5: 'Tool 5', 6: 'Tool 6', 7: 'Tool 7', 8: 'Tool 8', 9: 'Tool 9', 0: 'Tool 10', Tilde: 'Backpack', I: 'Zoom in', O: 'Zoom out', '/': 'Chat', Tab: 'Player list' },
      holds: plainHolds + ' | W+A+Space | W+D+Space',
      combos: [
        'Shift Lock jump: Shift > W > W+Space | Locks you to the camera, so the jump goes where you look.',
        'Wraparound jump, right: Shift > W > W+Space > W+D > =W | Curves around a wall corner to the right.',
        'Wraparound jump, left: Shift > W > W+Space > W+A > =W | The same to the left.',
        'Wall hop: Shift > W > W+Space > W+Space | Jump again at each wall seam.',
        'Zigzag jumps: =W+Space > =W+A+Space > =W > =W+D+Space | Steers left and right over staggered platforms.',
        'Side jumps: Shift > D > D+Space > A > A+Space | Jumps sideways without turning.',
        'Sword fight weave: 1 > W+A > W+D > W+A > W+D | Weaves side to side while closing in.',
        'Tool swap: 1 > 2 > 1 > 2 | Straight between two tools.',
        'Open and run: E > W | Uses the prompt and keeps moving.',
        'Zoom in and out: I > I > O > O | Close for a precise jump, then back out.'
      ]
    },
    {
      id: 'gta5', shelf: 'world', like: 'arpg', name: 'GTA V', eg: 'Open world and driving', also: 'gta gta5 gtav grand theft auto 5 online', icon: 'car', hue: '#4fd07a',
      note: 'The same hand walks and drives: ring A, middle W and S, index D. The thumb jumps on foot and pulls the handbrake in a car. Your right hand stays on the mouse.',
      src: 'Default keys, matched in several lists up to December 2026. Some lists put the horn on G instead of E. The up arrow opens the phone.',
      keys: { W: 'Forward or accelerate', A: 'Left', S: 'Back or brake', D: 'Right', Shift: 'Sprint', Space: 'Jump or handbrake', Ctrl: 'Stealth or lean back', Q: 'Cover or radio', F: 'Enter or leave a vehicle', R: 'Reload or punch', E: 'Action or horn', Tab: 'Weapon wheel', Caps: 'Special ability', Alt: 'Character wheel', C: 'Look behind', V: 'Camera', M: 'Interaction menu', H: 'Headlights', X: 'Duck in a vehicle', Z: 'Radar', G: 'Throw grenade', 1: 'Unarmed', 2: 'Melee weapon', 3: 'Shotgun', 4: 'Heavy weapon', 5: 'Special or thrown weapon', 6: 'Pistol', 7: 'SMG', 8: 'Rifle', 9: 'Sniper' },
      holds: plainHolds + ' | Shift+W | Shift+W+A | Shift+W+D | A+Space | D+Space',
      combos: [
        'Handbrake corner: =W > =A+Space > =W+A > =W | Slides around a tight left bend and powers out.',
        'J-turn: S > S+D > D+Space > W | Spins the car round from reverse.',
        'Slow time in a corner: W > Caps > =A+Space > =W+A | Franklin\'s ability, for a corner at speed.',
        'Steal a car and go: Shift+W > F > W > W+D | Run up, get in, pull away.',
        'Bail out and run: W > F > Shift+W | Out of a moving vehicle and clear of it.',
        'Wheelie: W > W+Ctrl > =W | Leans a motorbike back under power.',
        'Sprint jump: Shift+W > Shift+W+Space > =Shift+W | Over fences without losing the sprint.',
        'Sprint to cover and reload: Shift+W > Q > R | Snaps into cover and reloads.',
        'Stealth takedown: Ctrl > W > R | Sneaks up and finishes quietly.',
        'Rifle, heavy, rifle: 8 > 4 > 8 | Swaps without the weapon wheel.',
        'Check behind you: W+C > =W | A quick look back while driving.'
      ]
    },
    {
      id: 'rust', shelf: 'world', like: 'survival', name: 'Rust', eg: 'Survival', also: 'facepunch', icon: 'flame', hue: '#f27a4c',
      src: 'Default keys. Map and light come from the official wiki, the rest from lists updated in 2026.',
      keys: { ...move, Space: 'Jump', Shift: 'Sprint', Ctrl: 'Crouch', Alt: 'Look around', E: 'Use', R: 'Reload', F: 'Flashlight or laser', G: 'Map (hold)', Q: 'Crafting', H: 'Hover loot', T: 'Chat', V: 'Voice chat (hold)', 1: 'Slot 1', 2: 'Slot 2', 3: 'Slot 3', 4: 'Slot 4', 5: 'Slot 5', 6: 'Slot 6', Tab: 'Inventory' },
      holds: sprintHolds + ' | Ctrl+W | Ctrl+A | Ctrl+D',
      combos: [
        'Jiggle peek: D > A > D > A | In and out of cover, for information or to bait a shot.',
        'Crouch spam strafe: =D > =Ctrl+D > =D > =Ctrl+D | Makes your head level hard to track.',
        'Running jumps: Shift+W > Shift+W+Space > Shift+W+Space | Harder to hit over open ground.',
        'Crouch jump: W > W+Space > W+Ctrl | Gets you through windows and onto ledges.',
        'Look around while running: =Shift+W > =Shift+W+Alt > =Shift+W | Checks behind you without changing direction.',
        'Swap instead of reload: 1 > 2 > 1 | The second gun when the first runs dry.',
        'Heal and back: 1 > 5 > 1 | With a syringe or bandage in slot 5.',
        'Crouched reload: Ctrl > Ctrl+R > W | Behind low cover, then out again.',
        'Airlock doors: E > W > E > W > E | Close one door before you open the next.',
        'Map check: W > G > W | The map only stays open while G is held.',
        'Door peek: E > W > S > E | Open, look, step back, close.'
      ]
    },
    {
      id: 'rocket', shelf: 'sport', like: 'arpg', strafe: null, name: 'Rocket League', eg: 'Car football', also: 'rl', icon: 'rocket', hue: '#4fa8ff',
      note: 'Middle drives on W and S, ring and index steer on A and D, and lean out to Q and E for air roll. Pinky slides on Shift. Jump and boost are on the mouse.',
      src: 'Default keys, checked in November and December 2026. Jump is the right mouse button and boost is the left.',
      keys: { W: 'Accelerate or nose down', S: 'Reverse or nose up', A: 'Steer left', D: 'Steer right', Shift: 'Powerslide or air roll', Q: 'Air roll left', E: 'Air roll right', Space: 'Ball cam', R: 'Use item', 1: 'Quick chat: information', 2: 'Quick chat: compliments', 3: 'Quick chat: reactions', 4: 'Quick chat: apologies', T: 'Chat', Y: 'Team chat', Tab: 'Scoreboard' },
      holds: 'W | W+A | W+D | S | S+A | S+D | Shift+W+A | Shift+W+D | Shift+A | Shift+D | Q+W | E+W',
      combos: [
        'Powerslide turn: =W > =W+D > =Shift+W+D > =W | Slides through a sharp right turn and straightens up.',
        'Half flip: S > W > W+E | Backflip, cancel it, then roll upright. Both jumps go on the mouse during S.',
        'Speed flip: W+A > S > S+Q > W | A diagonal flip, cancelled at once. Both jumps go on the mouse during W and A.',
        'Wavedash: S > W > Shift+W | Nose up, then dodge as the back wheels land.',
        'Air roll landing: Shift+A > Shift+W > =W | Rolls onto the wheels and keeps the speed.',
        'Air roll left to right: Q+W > E+W | Switches the roll while the nose stays pointed.',
        'Weave: W+A > W+D > W+A | Quick steering corrections at speed.',
        'Turn and chase: S > Shift+D > W | Brake, slide round and go.',
        'Ball cam check: Space > W+A > Space | Off to see where you drive, then back on.',
        'Quick chat, I got it: 1 > 1 | Tells teammates you are taking the ball.',
        'Quick chat, nice shot: 2 > 1 | Without stopping to type.'
      ]
    },
    {
      id: 'osu', shelf: 'sport', like: 'rhythm', name: 'osu!', eg: 'Rhythm: taps, taiko, mania', also: 'osu mania taiko', icon: 'circles', hue: '#ff6fb1',
      note: 'For the circles, tap Z and X with the left middle and index finger. For mania and taiko, rest on D F J K.',
      src: 'Default keys of the current osu! client. The older osu!(stable) has taiko on Z X C V. Many players move the two tap keys, so set your own below.',
      keys: { Z: 'Tap 1', X: 'Tap 2', D: 'Mania lane 1 of 4, taiko rim', F: 'Mania lane 2 of 4, taiko centre', J: 'Mania lane 3 of 4, taiko centre', K: 'Mania lane 4 of 4, taiko rim', S: 'Mania lane 1 of 6', L: 'Mania lane 6 of 6', Space: 'Mania centre lane, skip intro' },
      lanes: ['D F J K', 'S D F J K L', 'S D F Space J K L'], taps: ['Z X', 'F J', 'J K'],
      combos: [
        'Stream: Z > X > Z > X > Z > X > Z > X | Eight even taps. Keep the same gap from first to last.',
        'Triple: Z > X > Z | Three fast notes in a row.',
        'Triple, other finger first: X > Z > X | The same, so both fingers can start.',
        'Burst, then single taps: Z > X > Z > X > Z > Z > Z | Five fast notes, then back to one finger.',
        'Taiko don don ka: F > J > K | Centre, centre, rim.',
        'Taiko ka ka don: D > K > F | Rim, rim, centre.',
        'Taiko large notes: F+J > D+K | Both centre keys together, then both rim keys.',
        'Mania roll: D > F > J > K > J > F > D | Up and back down, evenly.',
        'Mania trill: F > J > F > J > F > J | One finger of each hand in turn.',
        'Mania jumps: D+K > F+J > D+K | Two lanes at exactly the same moment.',
        'Mania jacks: F > F > J > J | The same lane twice, from the wrist.',
        'Six-key roll: S > D > F > J > K > L | One finger after another across both hands.'
      ]
    },
    {
      id: 'fc27', shelf: 'sport', like: 'fight', strafe: null, name: 'EA Sports FC 27', eg: 'Football, keyboard only', also: 'fifa fc 26 fc26 soccer', icon: 'ball', hue: '#b6e63c',
      note: 'Left hand moves on W A S D. The right hand rests on J K L ; with one finger each: index power, middle lob, ring pass, pinky shoot.',
      src: 'EA\'s default keyboard-only layout for FC 27, from EA\'s own pictures (September 2026). FC 26 used different keys. Skill moves (right Shift + an arrow key) and the knock-on (right Ctrl + an arrow key) are not in the combos.',
      home: 'A W D Space J K L ;',
      keys: { W: 'Up', A: 'Left', S: 'Down', D: 'Right', L: 'Pass or press', ';': 'Shoot or tackle', O: 'Through ball', K: 'Lob, cross or slide tackle', P: 'Sprint', I: 'Trigger run or switch player', J: 'Power shot modifier', Comma: 'Finesse or driven pass', Period: 'Slow dribble or fast jockey', '/': 'Shield ball or jockey', M: 'Player lock', Space: 'Move goalkeeper', RShift: 'Skill move (right Shift + arrow key)', Equals: 'Ball flick' },
      move: { W: [0, -1], A: [-1, 0], S: [0, 1], D: [1, 0] },
      holds: 'W | A | D | S | W+A | W+D | S+A | S+D | D+P | W+P | A+P | S+/', lanes: ['A S D J K L', 'J K L ;'], taps: [],
      combos: [
        'Finesse shot: Comma+; | Curls the ball towards the far corner.',
        'Power shot: J+; | Harder, but slower to hit.',
        'Chip shot: I+; | Over a keeper who has come out.',
        'Driven pass: Comma+L | A hard low pass through a gap.',
        'Lobbed through ball: I+O | Over the top of the defence.',
        'One-two: I+L > O | Pass, send the passer running, play them in.',
        'Trigger run and through ball: I > O | Sends a teammate forward, then slides the ball into their path.',
        'Sprint, then through ball: D+P > D+O | Runs at the defence and plays it into space.',
        'Ground cross: D+P > K > K | Runs the wing and hits a low cross.',
        'Fake shot: ; > A+L | Starts a shot and turns out of it.',
        'Sprint jockey: S+Period > A+Period | Stays facing the attacker while tracking back.',
        'Switch and jockey: I > S+/ > A+/ | Picks the nearest defender and shadows the attacker.',
        'Move the goalkeeper: Space+A > Space+D | Shifts your keeper across the goal.'
      ]
    }
  ]);
})();
