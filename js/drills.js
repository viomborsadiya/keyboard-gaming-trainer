/* The drills. Each make(c) returns { key, tick, end } and may set over = true to finish early.
   key(code, t, down, away)  a key went down or up; t is ms since the drill started; away: let go by a pause, not by the player
   tick(t, dt)         every frame; returns the top line of the screen: [[label, value], ...]
   end(t)              returns { score, acc, ms, quality (0-100, for the grade), stats: [[label, value], ...] }
   c gives: game, keys, combos, holds, variant, set (the practice settings), dur, stage, held (a Set), hue (the game's colour),
            hints (show colours and the lit key), names (show finger names), next(codes), bad(code), rec(code, ok, ms),
            sfx(name, streak) and weight(code) */
(function () {
  'use strict';
  const KT = window.KT, { KEYS, FINGERS, say } = KT;
  const esc = KT.esc = s => String(s).replace(/[&<>"']/g, m => '&#' + m.charCodeAt(0) + ';');
  const rand = n => Math.floor(Math.random() * n);
  const avg = a => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
  const ms = v => (v ? Math.round(v) + ' ms' : '–');
  const pct = (a, b) => (b ? Math.floor(a / b * 100) : 0);
  const share = (a, b) => (b ? pct(a, b) + '%' : '–'); // nothing to show before the first key
  const upTo1 = v => Math.max(0, Math.min(1, v || 0));
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PLAIN = '#c9d0de';

  // A keycap on the drill screen
  const cap = (c, code, cls) => {
    const k = KEYS[code], num = /^Numpad\d/.test(code) ? '<small>num</small>' : '';
    return `<span class="kc ${cls || ''}${k.label.length > 1 ? ' long' : ''}" style="--f:${c.hints ? KT.color(c.game.fingers[code]) : PLAIN}">${num}${esc(k.label)}</span>`;
  };
  const fingerOf = (c, code) => (c.names ? FINGERS[c.game.fingers[code]] : c.hints ? '' : 'Which finger?');

  function shuffle(a) {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = rand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function weighted(list, w) {
    let sum = 0;
    const ws = list.map(x => (sum += w(x)));
    const r = Math.random() * sum;
    return list[Math.max(0, ws.findIndex(x => r < x))];
  }

  /* ---------- 1. Key drill ---------- */
  const praise = t => `${t < 280 ? 'Perfect, ' : t < 450 ? 'Great, ' : t < 700 ? 'Good, ' : ''}${Math.round(t)} ms`;
  function keys(c) {
    const s = c.set, react = s.gap > 0, quiz = s.show === 'name', ahead = react || quiz ? 0 : s.ahead;
    const row = c.keys.slice().sort((a, b) => KEYS[a].y - KEYS[b].y || KEYS[a].x - KEYS[b].x);
    const q = [], times = [];
    // grace: a little longer to find the very first key
    let turn = 0, gone = null, from = 0, grace = 900, up = !react, showAt = 0, clean = true, tag = '', off = false, fuse = null;
    // late: a key that ran out of time. Pressing it a moment later is still the same miss.
    // told: with "Action only", a wrong press shows the key
    let late = null, lateT = 0, told = false;
    let ok = 0, bad = 0, streak = 0, best = 0;
    const action = k => c.game.keys[k], asks = () => quiz && !told && !!action(q[0]);
    function choose(prev) {
      if (s.order === 'row') return row[turn++ % row.length];
      const pool = c.keys.length > 1 ? c.keys.filter(k => k !== prev) : c.keys;
      return weighted(pool, s.order === 'smart' ? c.weight : () => 1);
    }
    function fill() { while (q.length <= ahead) q.push(choose(q.length ? q[q.length - 1] : gone)); }
    function hide(t) { up = false; showAt = t + 350 + Math.random() * s.gap; }
    function go(t) {
      gone = q.shift(); fill();
      clean = true; told = false; from = t; grace = 0;
      if (react) hide(t);
      draw();
    }
    function miss(text, moveOn) {
      bad++; streak = 0; clean = false; off = true;
      tag = moveOn && quiz && action(q[0]) ? `${text}. ${action(q[0])}: ${say(q[0])}` : text;
      c.rec(q[0], false); c.sfx('bad');
    }
    function draw() {
      const k = q[0], ask = asks(), name = esc(action(k) || say(k)), flash = `<b class="flash${off ? ' miss' : ''}">${esc(tag)}</b>`;
      const [big, small] = ask ? [name, 'Which key?'] : fingerOf(c, k) ? [fingerOf(c, k), name] : [name, ''];
      c.stage.innerHTML = (up
        ? `<div class="solo">${ask ? '<span class="kc big wait">?</span>' : cap(c, k, 'big')}<div class="who"><strong>${big}</strong>${small ? `<span>${small}</span>` : ''}${flash}</div></div>`
        : `<div class="solo"><span class="kc big wait"></span><div class="who"><strong>Wait</strong><span>Press when a key appears</span>${flash}</div></div>`) +
        (s.limit ? `<div class="fuse${up ? '' : ' rest'}"><i></i></div>` : '') +
        (ahead ? `<div class="queue"><span>Next</span>${q.slice(1).map(x => cap(c, x, 'sm')).join('')}</div>` : '');
      fuse = c.stage.querySelector('.fuse i');
      c.next(up && !ask ? [k] : []);
    }
    fill();
    if (react) hide(500);
    draw();
    return {
      key(code, t, down) {
        if (!down) return;
        if (code === late && t - lateT < 300 && !(up && code === q[0])) { late = null; return; }
        if (!up) { bad++; streak = 0; tag = 'Too early'; off = true; c.bad(code); c.sfx('bad'); hide(t); draw(); return; }
        if (code === q[0] || (asks() && action(code) === action(q[0]))) {
          const took = t - from;
          ok++; streak++; best = Math.max(best, streak);
          times.push(took); tag = praise(took); off = false;
          c.rec(code, true, clean && !quiz ? took : null); c.sfx('ok', streak);
          go(t);
          return;
        }
        miss(`That was ${say(code)}`, s.wrong === 'skip'); c.bad(code);
        if (s.wrong === 'skip') { late = q[0]; lateT = t; go(t); return; }
        if (asks()) { told = true; draw(); }
        else { const f = c.stage.querySelector('.flash'); f.textContent = tag; f.classList.add('miss'); }
        const el = c.stage.firstElementChild;
        el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
      },
      tick(t) {
        if (!up && t >= showAt) { up = true; from = t; if (!/: /.test(tag)) tag = ''; c.sfx('cue'); draw(); }
        if (up && s.limit) {
          const left = 1 - (t - from - grace) / s.limit;
          if (left <= 0) { late = q[0]; lateT = t; miss('Too slow', true); go(t); } else fuse.style.width = Math.min(1, left) * 100 + '%';
        }
        return [['Keys', ok], ['Accuracy', share(ok, ok + bad)], ['Streak', streak]];
      },
      end(t) {
        const kpm = ok / (t / 60000), acc = pct(ok, ok + bad), pace = react ? (quiz ? 425 : 330) / avg(times) : kpm / (quiz ? 105 : 135);
        // The random waits are luck, so a reaction test is scored without them
        return { score: react ? (ok ? 60000 / avg(times) * acc / 100 : 0) : kpm, acc, ms: avg(times), quality: 100 * upTo1(pace) * (acc / 100) ** 1.5, stats: [['Average time', ms(avg(times))], ['Missed', bad], ['Longest streak', best]] };
      }
    };
  }

  /* ---------- 2. Combos ---------- */
  function combos(c) {
    const s = c.set, runs = {}, times = [], gaps = [];
    let hurt = false; // this step already has its slip
    let deck = [], cur = null, left = 0, step = 0, armed = true, start = 0, prev = 0, msg = '', done = 0, broke = 0, streak = 0;
    // After a slip the fingers often type the rest of the combo. slipped: its keys that may still come. Any other first key starts the next try.
    let slipped = null, lastDown = 0;
    const fresh = new Set(), move = c.game.move || {}; // fresh: pressed since this step began
    // Movement keys and Shift, Ctrl or Alt may stay down from one step to the next. Any other key has to be pressed again.
    function again() {
      const st = cur.steps[step], was = step ? cur.steps[step - 1].keys : [], both = st.keys.filter(k => was.includes(k));
      if (st.exact || !both.length) return [];
      const act = both.filter(k => !(k in move) && !/^(Shift|Control|Alt)/.test(k));
      return act.length || both.length < Math.max(was.length, st.keys.length) ? act : st.keys.filter(k => !(k in move));
    }
    function deal(t) {
      if (left > 0) left--;
      else {
        if (!deck.length) deck = shuffle(c.combos);
        if (deck.length > 1 && deck[deck.length - 1] === cur) deck.unshift(deck.pop());
        cur = deck.pop(); left = s.reps - 1;
      }
      step = 0; fresh.clear(); armed = c.held.size === 0; prev = t; draw();
    }
    function instruct(st) {
      const names = st.keys.map(say).join(' + ');
      if (st.exact) return `Hold only ${esc(names)}.`;
      return st.keys.length > 1 ? `Press ${esc(names)} together.` : `Press ${esc(names)}.${c.names ? ' ' + fingerOf(c, st.keys[0]) + '.' : ''}`;
    }
    function draw() {
      const st = cur.steps;
      c.stage.innerHTML = `<h2>${esc(cur.name)}${s.reps > 1 ? ` <small>${s.reps - left} of ${s.reps}</small>` : ''}</h2>${cur.why ? `<p class="soft">${esc(cur.why)}</p>` : ''}<div class="steps${st.length > 5 ? ' many' : ''}">${st.map((x, i) =>
        `<span class="step ${i < step ? 'done' : i === step ? 'now' : ''}">${x.keys.map(k => cap(c, k, 'mid')).join('<em>+</em>')}</span>`).join('<em class="then"></em>')}</div>
        <p class="say">${msg} ${!armed ? 'Let go of all keys.' : /again\.$/.test(msg) ? '' : instruct(st[step])}</p>`;
      c.next(armed ? st[step].keys : []);
    }
    deal(0);
    return {
      key(code, t, down) {
        const rest = t - lastDown;
        if (down) lastDown = t;
        const i = slipped && down && rest < 250 ? slipped.indexOf(code) : -1;
        if (i >= 0) { slipped = slipped.slice(i + 1); return; }
        const st = cur.steps[step], first = down && step === 0 && st.keys.includes(code);
        if (!armed) {
          // Fast fingers press the first key while the last one is still on its way up
          if (c.held.size && !first) return;
          armed = true; prev = t; draw();
          if (!down) return;
        }
        if (slipped) { if (!first) return; slipped = null; }
        if (down && !st.keys.includes(code)) {
          if (!hurt) { broke++; c.rec(st.keys.find(k => !c.held.has(k)) || st.keys[0], false); }
          hurt = s.miss === 'stay'; streak = 0;
          c.bad(code); c.sfx('bad');
          msg = `${esc(say(code))} is not part of step ${step + 1}.`;
          if (s.miss === 'restart') { slipped = cur.steps.slice(step + 1).flatMap(x => x.keys); step = 0; fresh.clear(); armed = false; }
          draw();
          return;
        }
        if (down) { msg = ''; fresh.add(code); }
        if (!st.keys.every(k => c.held.has(k)) || !(st.exact ? c.held.size === st.keys.length : down)) return;
        const need = again().filter(k => !fresh.has(k));
        if (need.length) { msg = `Press ${esc(need.map(say).join(' and '))} again.`; draw(); return; }
        if (step === 0) start = t; else gaps.push(t - prev);
        c.rec(down ? code : st.keys[st.keys.length - 1], true, step ? t - prev : null);
        prev = t; step++; fresh.clear(); hurt = false;
        if (step < cur.steps.length) { c.sfx('tick'); draw(); return; }
        done++; streak++; c.sfx('done', streak);
        msg = 'Done.';
        if (cur.steps.length > 1) {
          times.push(t - start);
          (runs[cur.name] = runs[cur.name] || []).push(t - start);
          msg = `Done in ${Math.round(t - start)} ms.`;
        }
        deal(t);
      },
      tick() { return [['Combos', done], ['Broken', broke], ['Last', times.length ? ms(times[times.length - 1]) : '–']]; },
      end(t) {
        // Time for each step, or the longest combo would always be the slowest
        const perStep = ([n, r]) => [n, avg(r) / Math.max(1, c.combos.find(x => x.name === n).steps.length - 1)];
        const slow = Object.entries(runs).map(perStep).sort((a, b) => b[1] - a[1])[0], acc = pct(done, done + broke);
        return { score: done / (t / 60000), acc, ms: avg(times), quality: acc * (gaps.length ? upTo1(300 / avg(gaps)) : done ? 1 : 0), stats: [['Average combo', ms(avg(times))], ['Broken', broke], ['Slowest', slow ? `${slow[0]}, ${ms(slow[1])} a step` : '–']] };
      }
    };
  }

  /* ---------- 3. Hold and switch ---------- */
  function hold(c) {
    const every = c.set.holdMs;
    const same = (a, b) => a.length === b.length && a.every(k => b.includes(k));
    const pick = not => { const p = c.holds.filter(h => !not || !same(h, not)); return p[rand(p.length)] || c.holds[0]; };
    let cur = pick(), nxt = pick(cur), from = 0, on = 0, total = 0, locked = false, hits = 0, asked = 1, streak = 0, bar;
    const times = [];
    function draw() {
      c.stage.innerHTML = `<div class="pair"><div><p>Hold now</p><div class="chord">${cur.map(k => cap(c, k, 'big')).join('<em>+</em>')}</div></div>
        <div class="later"><p>Then</p><div class="chord">${nxt.map(k => cap(c, k, 'mid')).join('<em>+</em>')}</div></div></div>
        <div class="meter"><span></span></div>`;
      bar = c.stage.querySelector('.meter span');
      c.next(cur);
    }
    const matched = () => c.held.size === cur.length && cur.every(k => c.held.has(k));
    function check(t) {
      if (locked || !matched()) return;
      locked = true; hits++; streak++;
      times.push(t - from);
      cur.forEach(k => c.rec(k, true, t - from));
      c.sfx('ok', streak);
    }
    draw();
    return {
      key(code, t, down) {
        if (down && !cur.includes(code)) c.bad(code);
        check(t);
      },
      tick(t, dt) {
        if (t - from >= every) {
          if (!locked) { streak = 0; cur.filter(k => !c.held.has(k)).forEach(k => c.rec(k, false)); c.sfx('bad'); }
          cur = nxt; nxt = pick(cur); from = t; locked = false; asked++;
          draw();
        }
        check(t);
        c.stage.querySelectorAll('.pair > div:first-child .kc').forEach((e, i) => e.classList.toggle('down', c.held.has(cur[i])));
        const m = matched();
        total += dt; if (m) on += dt;
        bar.style.width = 100 - (t - from) / every * 100 + '%';
        c.stage.classList.toggle('hot', m);
        return [['On target', share(on, total)], ['Holds', `${hits} of ${asked}`], ['Streak', streak]];
      },
      end() {
        c.stage.classList.remove('hot');
        if (!locked && asked > 1) asked--; // the clock cut this one off
        // Nobody switches in no time, so the best possible score depends on how often the keys change
        return { score: pct(on, total), acc: pct(hits, asked), ms: avg(times), quality: 100 * upTo1(on / total / (1 - 180 / every)), stats: [['Average switch', ms(avg(times))], ['Holds reached', `${hits} of ${asked}`]] };
      }
    };
  }

  /* ---------- 4. Counter-strafe: release one direction, press the other ---------- */
  function strafe(c) {
    const pair = c.game.strafe, LO = -10, HI = c.set.clean;
    // press: waiting for the lit key. hold: it is down and the other one lights up at cue. switch: judged once one is up and the other down.
    let cur = pair[0], phase = 'press', cue = 0, since = 0, up = null, dn = null, mark = null, early = 0, streak = 0;
    let msg = 'Hold the lit key. Switch when the other one lights up.', verdict = '';
    const gaps = [], react = [];
    const other = () => pair[cur === pair[0] ? 1 : 0], clean = () => gaps.filter(g => g >= LO && g <= HI).length;
    function draw() {
      const lit = phase === 'switch' ? other() : cur;
      const at = v => (Math.max(-100, Math.min(150, v)) + 100) / 250 * 100;
      c.stage.innerHTML = `<div class="duel">${pair.map(k => cap(c, k, 'big' + (k === lit ? '' : ' dim'))).join('')}</div>
        <p class="say">${msg}</p>
        <div class="scale"><i style="left:${at(LO)}%;width:${at(HI) - at(LO)}%"></i>${mark === null ? '' : `<b style="left:${at(mark)}%"></b>`}
        <span style="left:0">Overlap</span><span style="left:${at((LO + HI) / 2)}%" class="mid">Clean</span><span style="right:0">Too slow</span></div>`;
      c.next([lit]);
    }
    function settle(t) { phase = 'hold'; since = t; cue = t + 450 + Math.random() * 700; up = null; dn = c.held.has(other()) ? t : null; }
    draw();
    return {
      key(code, t, down, away) {
        if (!pair.includes(code)) { if (down) c.bad(code); return; }
        if (away) { phase = 'press'; msg = 'Hold the lit key.'; draw(); return; } // a pause let go of it, not the player
        if (phase === 'press') { if (down && code === cur) { settle(t); draw(); } return; }
        if (phase === 'hold') {
          if (code !== cur) { dn = down ? t : null; return; } // too soon on the other key: judged as an overlap when it lights up
          if (down) return;
          // Players stop with a short tap, so letting go right after a switch is fine
          if (gaps.length && t - since < 250) msg = `${verdict} Now hold ${esc(say(cur))}.`;
          else { early++; msg = 'Too early. Hold until the other key lights up.'; }
          phase = 'press'; draw();
          return;
        }
        if (!down && code === cur && up === null) up = t;
        if (down && code !== cur && dn === null) dn = t;
        if (up === null || dn === null) return;
        const gap = dn - up, good = gap >= LO && gap <= HI, r = Math.min(up, dn) - cue;
        gaps.push(gap); mark = gap;
        if (r > 0) react.push(r);
        streak = good ? streak + 1 : 0;
        c.rec(other(), good, r > 0 ? r : null);
        c.sfx(good ? 'ok' : 'bad', streak);
        msg = verdict = good ? `Clean. ${Math.abs(Math.round(gap))} ms between keys.` : gap < LO ? `Overlap: both keys were down for ${Math.round(-gap)} ms. Release first.` : `${Math.round(gap)} ms between keys. Press the other key sooner.`;
        cur = other();
        if (c.held.has(cur)) settle(t); else phase = 'press';
        draw();
      },
      tick(t) {
        if (phase === 'press' && c.held.has(cur) && !c.held.has(other())) { settle(t); draw(); } // it was already down
        if (phase === 'hold' && t >= cue) {
          phase = 'switch'; cue = t; c.sfx('cue');
          if (!gaps.length || msg !== verdict) msg = `Now: let go of ${esc(say(cur))} and press ${esc(say(other()))}.`;
          draw();
        }
        return [['Clean', `${clean()} of ${gaps.length}`], ['Last gap', gaps.length ? Math.round(gaps[gaps.length - 1]) + ' ms' : '–'], ['Streak', streak]];
      },
      end() {
        const n = clean(), score = pct(n, gaps.length), apart = gaps.filter(g => g >= 0);
        return {
          score, acc: score, ms: avg(react), quality: score * upTo1(gaps.length / 5),
          stats: [['Average gap', apart.length ? Math.round(avg(apart)) + ' ms' : '–'], ['Reaction', ms(avg(react))], ['Overlaps', gaps.filter(g => g < LO).length], ['Released too early', early]]
        };
      }
    };
  }

  /* ---------- 5. Tap speed ---------- */
  function tap(c) {
    const pair = c.variant, gaps = [];
    let last = null, n = 0, bad = 0, lastT = null;
    c.stage.innerHTML = `<div class="duel">${pair.map(k => cap(c, k, 'big')).join('')}</div><p class="huge">0</p><p class="say">Alternate the two keys, fast and evenly.</p>`;
    c.next(pair);
    const num = c.stage.querySelector('.huge');
    const even = () => { const m = avg(gaps); return m ? upTo1(1 - Math.sqrt(avg(gaps.map(g => (g - m) ** 2))) / m) : 0; };
    return {
      key(code, t, down) {
        if (!down) return;
        if (!pair.includes(code) || code === last) { bad++; c.bad(code); if (pair.includes(code)) c.rec(code, false); return; }
        if (lastT !== null) gaps.push(t - lastT);
        c.rec(code, true, lastT === null ? null : t - lastT);
        last = code; lastT = t; n++; num.textContent = n;
        c.sfx('tick');
      },
      tick(t) { return [['Taps', n], ['A second', (n / Math.max(1, t / 1000)).toFixed(1)], ['Out of order', bad]]; },
      end(t) {
        const tps = n / (t / 1000);
        return { score: tps, acc: pct(n, n + bad), ms: avg(gaps), quality: 100 * upTo1(tps / 11) * (.7 + .3 * even()), stats: [['Taps', n], ['Evenness', Math.round(even() * 100) + '%'], ['Out of order', bad]] };
      }
    };
  }

  /* ---------- 6. Words ---------- */
  function words(c) {
    const line = () => {
      const out = [];
      let len = 0;
      while (len < 34) {
        const w = weighted(KT.WORDS, x => avg([...x].map(l => c.weight('Key' + l.toUpperCase()))) ** 2);
        if (w === out[out.length - 1]) continue;
        out.push(w); len += w.length + 1;
      }
      return out.join(' ') + ' ';
    };
    let a = line(), b = line(), pos = 0, ok = 0, bad = 0, streak = 0, last = null, miss = false;
    const times = [];
    const want = () => (a[pos] === ' ' ? 'Space' : 'Key' + a[pos].toUpperCase());
    const wpm = t => ok / 5 / (t / 60000);
    function draw() {
      const k = want();
      c.stage.innerHTML = `<p class="line"><s>${a.slice(0, pos)}</s><u class="${miss ? 'miss' : ''}">${a[pos] === ' ' ? '␣' : a[pos]}</u>${a.slice(pos + 1)}</p><p class="line later">${b}</p>
        <p class="say">${cap(c, k, 'sm')} ${fingerOf(c, k)}</p>`;
      c.next([k]);
    }
    draw();
    return {
      key(code, t, down) {
        if (!down || /^(Shift|Alt|Caps|Control|Backspace)/.test(code)) return;
        const k = want();
        if (code !== k) { bad++; streak = 0; miss = true; c.rec(k, false); c.bad(code); c.sfx('bad'); draw(); return; }
        if (last !== null) times.push(t - last);
        c.rec(k, true, last === null || miss ? null : t - last);
        last = t; ok++; streak++; miss = false; pos++;
        if (pos >= a.length) { a = b; b = line(); pos = 0; }
        draw();
      },
      tick(t) { return [['Words a minute', Math.round(wpm(Math.max(3000, t)))], ['Accuracy', share(ok, ok + bad)], ['Streak', streak]]; },
      end(t) {
        const acc = pct(ok, ok + bad);
        return { score: wpm(t), acc, ms: avg(times), quality: 100 * upTo1(wpm(t) / 70) * (acc / 100) ** 2, stats: [['Average time', ms(avg(times))], ['Missed', bad]] };
      }
    };
  }

  /* ---------- Canvas helpers ---------- */
  const INK = '#0a0b10', HURT = '#ff5a50', FONT = 'Bahnschrift, "DIN Condensed", "Segoe UI", sans-serif';
  function canvas(c) {
    c.stage.innerHTML = '<canvas></canvas>';
    const el = c.stage.firstElementChild, g = el.getContext('2d'), top = c.stage.offsetTop;
    el.style.top = -top + 'px'; el.style.height = `calc(100% + ${top}px)`; // behind the top line of the screen too
    const box = { g, w: 0, h: 0, top, fit() {
      const w = el.clientWidth, h = el.clientHeight, d = window.devicePixelRatio || 1;
      if (el.width !== Math.round(w * d) || el.height !== Math.round(h * d)) { el.width = Math.round(w * d); el.height = Math.round(h * d); }
      g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
      box.w = w; box.h = h;
    } };
    box.fit();
    return box;
  }
  const round = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  const shade = hex => '#' + [1, 3, 5].map(i => Math.round(parseInt(hex.slice(i, i + 2), 16) * .6).toString(16).padStart(2, '0')).join('');
  const tone = (c, code) => (c.hints ? KT.color(c.game.fingers[code]) : PLAIN);
  function drawCap(g, code, x, y, size, color, glow, down) {
    const k = KEYS[code], w = k.label.length > 2 ? size * 1.45 : size, r = size * .16;
    if (glow) { g.shadowColor = color; g.shadowBlur = glow; }
    g.fillStyle = shade(color); round(g, x - w / 2, y - size / 2, w, size, r);
    g.shadowBlur = 0;
    g.fillStyle = color; round(g, x - w / 2, y - size / 2 + (down ? size * .07 : 0), w, size * (down ? .93 : .87), r);
    g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 ${Math.round(size * (k.label.length > 2 ? .36 : .56))}px ${FONT}`;
    g.fillText(k.label, x, y - size * .03);
    if (/^Numpad\d/.test(code)) { g.font = `600 ${Math.round(size * .22)}px "Segoe UI", sans-serif`; g.fillText('num', x, y - size * .36); }
  }

  /* ---------- 7. Arena: move, dodge and press the key on each attacker ---------- */
  function arena(c) {
    const s = c.set, box = canvas(c), g = box.g, move = c.game.move, quiet = calm();
    const shots = c.keys.filter(k => !(move && k in move));
    const every = 60000 / s.rate, pace = 46 * s.pace / 100;
    const me = { x: box.w / 2, y: (box.top + box.h) / 2, r: 17, lx: 0, ly: 0, hurt: 0 };
    const gone = {}; // when an attacker with this key got through: pressing it a moment later is the same miss
    let foes = [], bits = [], beams = [], coin = null, spawn = 300, kills = 0, coins = 0, hits = 0, miss = 0, streak = 0, best = 0;
    const place = () => ({ x: 40 + Math.random() * (box.w - 80), y: box.top + 34 + Math.random() * (box.h - box.top - 68) });
    if (move) coin = place();
    function add() {
      const free = shots.filter(k => !foes.some(f => f.code === k));
      if (!free.length) return;
      const side = Math.random() * (box.w * 2 + box.h * 2);
      let x, y;
      if (side < box.w) { x = side; y = -24; } else if (side < box.w * 2) { x = side - box.w; y = box.h + 24; }
      else if (side < box.w * 2 + box.h) { x = -30; y = side - box.w * 2; } else { x = box.w + 30; y = side - box.w * 2 - box.h; }
      // The top and bottom edges are close, so start those attackers further to the side
      if (Math.abs(x - me.x) < 190) x = x < me.x ? me.x - 190 - rand(120) : me.x + 190 + rand(120);
      foes.push({ x, y, code: weighted(free, c.weight), v: pace * (.8 + Math.random() * .5), size: 40, born: Math.random() * 9 });
    }
    const near = f => Math.hypot(f.x - me.x, f.y - me.y);
    const closest = list => list.reduce((a, f) => (!a || near(f) < near(a) ? f : a), null);
    const burst = (x, y, color) => { if (!quiet) for (let i = 0; i < 12; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 170; bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: .45, color }); } };
    const self = {
      key(code, t, down) {
        if (!down || (move && code in move)) return;
        const f = closest(foes.filter(x => x.code === code));
        if (!f && t - gone[code] < 300) { delete gone[code]; return; }
        if (!f) { miss++; streak = 0; c.bad(code); c.sfx('bad'); return; }
        foes = foes.filter(x => x !== f); kills++; streak++; best = Math.max(best, streak);
        beams.push({ x: f.x, y: f.y, life: .14, color: tone(c, code) });
        burst(f.x, f.y, tone(c, code)); c.rec(code, true, null); c.sfx('ok', streak);
      },
      tick(t, dt) {
        const d = dt / 1000;
        box.fit();
        spawn -= dt;
        if (spawn <= 0) { add(); spawn = every * (.75 + Math.random() * .5) * (1 - .25 * t / c.dur); }
        // You
        let vx = 0, vy = 0;
        if (move) for (const k of c.held) if (move[k]) { vx += move[k][0]; vy += move[k][1]; }
        const len = Math.hypot(vx, vy) || 1;
        me.lx = vx / len; me.ly = vy / len;
        me.x = Math.max(20, Math.min(box.w - 20, me.x + me.lx * 270 * d));
        me.y = Math.max(box.top + 20, Math.min(box.h - 20, me.y + me.ly * 270 * d));
        if (!move) { me.x = box.w / 2; me.y = (box.top + box.h) / 2; }
        me.hurt = Math.max(0, me.hurt - d);
        // Coin
        if (coin) {
          coin.x = Math.min(coin.x, box.w - 24); coin.y = Math.min(coin.y, box.h - 24);
          if (Math.hypot(coin.x - me.x, coin.y - me.y) < 32) { coins++; burst(coin.x, coin.y, '#ffffff'); c.sfx('done'); coin = place(); }
          const sx = quiet ? 1 : Math.abs(Math.cos(t / 260)) * .85 + .15;
          g.shadowColor = '#ffffff'; g.shadowBlur = 14;
          g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(coin.x, coin.y, 12 * sx, 12, 0, 0, 7); g.fill();
          g.shadowBlur = 0;
          g.fillStyle = '#aab3c6'; g.beginPath(); g.ellipse(coin.x, coin.y, 6 * sx, 7, 0, 0, 7); g.fill();
        }
        // Attackers
        const lead = closest(foes);
        for (const f of foes) {
          const n = near(f) || 1;
          f.x += (me.x - f.x) / n * f.v * d; f.y += (me.y - f.y) / n * f.v * d;
          const hop = quiet ? 0 : Math.abs(Math.sin(t / 130 + f.born)) * 4;
          g.fillStyle = shade(tone(c, f.code));
          round(g, f.x - 12, f.y + f.size / 2 - 2, 8, 9 - hop, 3); round(g, f.x + 4, f.y + f.size / 2 - 2, 8, 5 + hop, 3);
          if (f === lead) {
            // Target marks on the closest one
            const r = f.size * .86, q = 9;
            g.strokeStyle = c.hue; g.lineWidth = 3; g.lineCap = 'butt'; g.beginPath();
            for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { g.moveTo(f.x + a * r, f.y + b * (r - q)); g.lineTo(f.x + a * r, f.y + b * r); g.lineTo(f.x + a * (r - q), f.y + b * r); }
            g.stroke();
          }
          drawCap(g, f.code, f.x, f.y - hop, f.size, tone(c, f.code), 16);
          if (n < me.r + f.size / 2) { f.dead = true; gone[f.code] = t; hits++; streak = 0; me.hurt = .35; c.rec(f.code, false); c.sfx('bad'); burst(me.x, me.y, HURT); }
        }
        foes = foes.filter(f => !f.dead);
        if (s.lives && hits >= s.lives) self.over = true;
        // Shots and pieces
        for (const b of beams) { b.life -= d; g.strokeStyle = b.color; g.lineWidth = 5; g.lineCap = 'round'; g.globalAlpha = Math.max(0, b.life / .14); g.beginPath(); g.moveTo(me.x, me.y); g.lineTo(b.x, b.y); g.stroke(); }
        for (const b of bits) { b.life -= d; b.x += b.vx * d; b.y += b.vy * d; g.globalAlpha = Math.max(0, b.life / .45); g.fillStyle = b.color; g.fillRect(b.x - 3, b.y - 3, 6, 6); }
        g.globalAlpha = 1;
        beams = beams.filter(b => b.life > 0); bits = bits.filter(b => b.life > 0);
        const col = me.hurt ? '#ffffff' : c.hue;
        g.shadowColor = me.hurt ? HURT : col; g.shadowBlur = 22;
        g.fillStyle = shade(col); round(g, me.x - 17, me.y - 17, 34, 36, 9);
        g.shadowBlur = 0;
        g.fillStyle = col; round(g, me.x - 17, me.y - 17, 34, 30, 9);
        const look = lead && !me.lx && !me.ly ? [(lead.x - me.x) / near(lead), (lead.y - me.y) / near(lead)] : [me.lx, me.ly];
        g.fillStyle = INK;
        for (const e of [-6, 6]) { g.beginPath(); g.ellipse(me.x + e + look[0] * 4, me.y - 3 + look[1] * 4, 2.8, 4.6, 0, 0, 7); g.fill(); }
        c.next(lead ? [lead.code] : []);
        return [['Cleared', kills], ...(move ? [['Coins', coins]] : []), s.lives ? ['Lives', Math.max(0, s.lives - hits)] : ['Hits taken', hits], ['Streak', streak]];
      },
      end(t) {
        const pts = Math.max(0, kills * 10 + coins * 15 - hits * 20 - miss * 5), lasted = self.over ? t / c.dur : 1; // out of lives: the rest of the run earns nothing
        return {
          score: pts / (t / 60000) * lasted, acc: pct(kills, kills + miss + hits), ms: 0,
          // With movement keys, a coin every 5 seconds is part of a full score
          quality: kills ? lasted * 100 * (kills + coins) / (kills + coins + 2 * hits + miss) * upTo1(kills / Math.min(12, t / every * .5)) * (move ? .7 + .3 * upTo1(coins / (t / 5000)) : 1) : 0,
          stats: [['Cleared', kills], ...(move ? [['Coins', coins]] : []), ['Hits taken', hits], ['Wrong presses', miss], ['Longest streak', best]]
        };
      }
    };
    return self;
  }

  /* ---------- 8. Rhythm lanes ---------- */
  function lanes(c) {
    const s = c.set, box = canvas(c), g = box.g, L = c.variant, n = L.length;
    const beat = 60000 / s.bpm, fall = s.fall, P = s.window, OK = Math.max(130, P + 40);
    const [onBeat, offBeat, twoAtOnce] = { few: [.7, .08, .1], some: [.92, .3, .25], many: [.97, .62, .4] }[s.dense];
    const notes = [], offs = [], flash = L.map(() => -999), fingers = L.map(x => c.game.fingers[x]);
    let made = 1800, k = 0, perfect = 0, good = 0, missed = 0, stray = 0, streak = 0, best = 0, word = '', wordT = -999, nextBeat = 1800;
    function make(until) {
      for (; made < until; made += beat / 2, k++) {
        if (made > c.dur - 700 || Math.random() > (k % 2 ? offBeat : onBeat)) continue;
        const free = L.map((_, i) => i).filter(i => !notes.some(m => m.lane === i && made - m.t < 190));
        if (!free.length) continue;
        const a = weighted(free, i => c.weight(L[i]));
        notes.push({ lane: a, t: made });
        const two = free.filter(i => fingers[i] !== fingers[a]);
        if (n > 3 && k % 4 === 0 && two.length && Math.random() < twoAtOnce) notes.push({ lane: two[rand(two.length)], t: made });
      }
    }
    const judge = (w, t) => { word = w; wordT = t; };
    return {
      key(code, t, down) {
        const lane = L.indexOf(code);
        if (!down) return;
        if (lane < 0) { c.bad(code); return; }
        flash[lane] = t;
        const m = notes.filter(x => x.lane === lane && !x.done && Math.abs(x.t - t) <= OK).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0];
        const near = m ? null : notes.filter(x => x.lane === lane && !x.used && Math.abs(x.t - t) <= OK + 120).sort((a, b) => Math.abs(a.t - t) - Math.abs(b.t - t))[0];
        if (near) {
          // Outside the window: this press and its note are one miss, not two
          near.used = true;
          if (!near.done) { missed++; streak = 0; c.rec(code, false); }
          judge(t < near.t ? 'Too early' : 'Too late', t);
          return;
        }
        if (!m) { stray++; streak = 0; c.bad(code); judge('No note', t); return; }
        m.done = m.used = true;
        const off = t - m.t, p = Math.abs(off) <= P;
        offs.push(off); if (p) perfect++; else good++;
        streak++; best = Math.max(best, streak);
        judge(p ? 'Perfect' : off < 0 ? 'Early' : 'Late', t);
        c.rec(code, true, null); c.sfx(p ? 'ok' : 'tick', p ? streak : 0);
      },
      tick(t) {
        make(t + fall + 200);
        if (t >= nextBeat) { c.sfx('beat'); nextBeat += beat; }
        box.fit();
        const lw = Math.min(96, (box.w - 40) / n), left = (box.w - lw * n) / 2, size = Math.min(48, lw - 10), hitY = box.h - size / 2 - 12;
        L.forEach((_, i) => { g.fillStyle = i % 2 ? 'rgba(255,255,255,.025)' : 'rgba(255,255,255,.06)'; g.fillRect(left + i * lw, 0, lw, box.h); });
        L.forEach((_, i) => { const a = 1 - (t - flash[i]) / 180; if (a > 0) { g.globalAlpha = a * .35; g.fillStyle = tone(c, L[i]); g.fillRect(left + i * lw, 0, lw, box.h); g.globalAlpha = 1; } });
        g.fillStyle = c.hue; g.fillRect(left, hitY - 2, lw * n, 4);
        L.forEach((x, i) => { const down = c.held.has(x); drawCap(g, x, left + (i + .5) * lw, hitY, size, down ? '#ffffff' : '#8d97ad', down ? 20 : 0, down); });
        for (const m of notes) {
          if (m.done) continue;
          if (t - m.t > OK) { m.done = true; if (!m.used) { missed++; streak = 0; c.rec(L[m.lane], false); judge('Miss', t); } continue; }
          const y = hitY - (m.t - t) / fall * (hitY + 20), x = left + (m.lane + .5) * lw, col = tone(c, L[m.lane]);
          if (y < -20) continue;
          g.shadowColor = col; g.shadowBlur = 14;
          g.fillStyle = col; round(g, x - lw * .42, y - 8, lw * .84, 16, 4);
          g.shadowBlur = 0;
          g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(x - lw * .3, y - 5, lw * .6, 3);
        }
        while (notes.length && notes[0].done && t - notes[0].t > 400) notes.shift();
        if (t - wordT < 420) {
          g.fillStyle = /^(Miss|No note|Too)/.test(word) ? '#ff9a93' : '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.font = `700 30px ${FONT}`; g.fillText(word, box.w / 2, box.h * .4);
        }
        const soon = notes.filter(m => !m.done).sort((a, b) => a.t - b.t);
        c.next(soon.length ? soon.filter(m => m.t === soon[0].t).map(m => L[m.lane]) : []);
        return [['Perfect', perfect], ['Good', good], ['Missed', missed + stray], ['Streak', streak]];
      },
      end() {
        const all = perfect + good + missed + stray, o = avg(offs), score = all ? (perfect + good * .6) / all * 100 : 0;
        return { score, acc: pct(perfect + good, all), ms: 0, quality: score, stats: [['Perfect', perfect], ['Good', good], ['Missed or extra', missed + stray], ['Your timing', offs.length ? (Math.abs(o) < 8 ? 'on the beat' : `${Math.round(Math.abs(o))} ms ${o < 0 ? 'early' : 'late'}`) : '–'], ['Longest streak', best]] };
      }
    };
  }

  // pool: uses the "Keys to practise" setting. variants: the game list to choose a key set from.
  KT.MODES = {
    keys: { name: 'Key drill', unit: 'keys a minute', make: keys, pool: true, about: 'One key at a time, with the finger that should press it. Keys you miss come back more often.' },
    combos: { name: 'Combos', unit: 'combos a minute', make: combos, about: 'Real sequences from this game. A wrong key breaks the combo. Tick the ones you want below.' },
    hold: { name: 'Hold and switch', unit: '% on target', make: hold, about: 'Hold exactly the keys shown and change cleanly when they change, as you do when moving.' },
    strafe: { name: 'Counter-strafe', unit: '% clean', make: strafe, about: 'Release one direction and press the opposite one with no overlap and no gap. Timed in milliseconds.' },
    arena: { name: 'Arena', unit: 'points a minute', make: arena, pool: true, about: 'Each attacker carries a key. Press it before they reach you.', aboutMove: 'Dodge and collect coins while you press the key on each attacker. Movement and actions together.' },
    lanes: { name: 'Rhythm lanes', unit: '% timing', make: lanes, variants: 'lanes', about: 'Press each lane as its note meets the line. Trains timing and finger independence.' },
    tap: { name: 'Tap speed', unit: 'taps a second', make: tap, decimals: 1, variants: 'taps', about: 'Alternate two keys. Even taps matter more than raw speed.' },
    words: { name: 'Words', unit: 'words a minute', make: words, about: 'Type game words with the right finger on every letter. Words with your weak letters appear more.' }
  };
  // Counter-strafing is a word from shooters
  KT.drillName = (m, g) => (m === 'strafe' && !(g && g.gun) ? 'Direction switch' : KT.MODES[m].name);
  KT.modesOf = game => {
    const m = ['keys', 'combos'];
    if (game.holds.length) m.push('hold');
    if (game.strafe) m.push('strafe');
    m.push('arena');
    if (game.lanes.length) m.push('lanes');
    if (game.taps.length) m.push('tap');
    if (game.words) m.push('words');
    if (game.first) { m.splice(m.indexOf(game.first), 1); m.unshift(game.first); }
    return m;
  };
})();
