/* The on-screen keyboard and the two hands. */
(function () {
  'use strict';
  const KT = window.KT, { KEYS, FINGERS } = KT;
  const H = 6.25;

  // host: an element; pick(code): called when a key is clicked (optional)
  KT.makeKeyboard = function (host, pick) {
    let caps = {};
    host.classList.add('kb');
    host.addEventListener('click', e => {
      const b = e.target.closest('.cap');
      if (b && pick) pick(b.dataset.code);
    });

    function draw(game, numpad) {
      const cols = numpad ? 22.5 : 18.25;
      host.style.setProperty('--cols', cols);
      host.parentElement.style.setProperty('--cols', cols);
      host.textContent = '';
      caps = {};
      for (const c in KEYS) {
        const k = KEYS[c];
        if (k.x >= cols) continue;
        const b = document.createElement(pick ? 'button' : 'span');
        const used = game && c in game.keys;
        const f = game ? game.fingers[c] : null;
        b.className = 'cap' + (used ? ' used' : '') + (used && game.home.includes(c) ? ' home' : '');
        b.dataset.code = c;
        b.style.cssText = `left:${k.x / cols * 100}%;top:${k.y / H * 100}%;width:${k.w / cols * 100}%;height:${k.h / H * 100}%` + (used ? `;--f:${KT.color(f)}` : '');
        const face = document.createElement('span');
        face.className = 'face';
        const l = document.createElement('b');
        l.textContent = k.label;
        if (k.label.length > 1) l.className = 'long';
        face.append(l);
        if (used) {
          const i = document.createElement('i');
          i.dataset.f = f[1]; // the letter is drawn by the style sheet; the button's label names the finger
          face.append(i);
        }
        b.append(face);
        if (pick) {
          b.type = 'button';
          b.tabIndex = used ? 0 : -1;
          b.title = used ? `${KT.say(c)}: ${game.keys[c] || 'no action set'}. ${FINGERS[f]}` : KT.say(c) + ': not set up here';
          b.setAttribute('aria-label', b.title);
        }
        host.append(b);
        caps[c] = b;
      }
    }

    return {
      draw,
      next(list) {
        for (const c in caps) caps[c].classList.toggle('next', list.includes(c));
      },
      down(c, on) { if (caps[c]) caps[c].classList.toggle('down', on); },
      up() { for (const c in caps) caps[c].classList.remove('down', 'bad', 'next'); },
      bad(c) {
        const b = caps[c];
        if (!b) return;
        b.classList.add('bad');
        setTimeout(() => b.classList.remove('bad'), 260);
      },
      // Dim the keys that are not in this practice; null shows them all
      only(list, choosing) {
        for (const c in caps) {
          const b = caps[c], dead = choosing && !b.classList.contains('used'); // only keys of the game can be chosen
          b.classList.toggle('out', !!list && !list.includes(c));
          if (dead) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
          if (choosing && list && !dead) b.setAttribute('aria-pressed', list.includes(c)); else b.removeAttribute('aria-pressed');
        }
      },
      // paint(code) returns null or { mix: 0..1, title }
      heat(paint) {
        for (const c in caps) {
          const p = paint(c), b = caps[c];
          b.classList.toggle('heat', !!p && !p.none);
          b.classList.toggle('deep', !!p && p.mix > 0.62);
          b.style.setProperty('--mix', p ? Math.round(p.mix * 100) + '%' : '0%');
          b.title = p ? p.title : KT.say(c) + ': not practised yet';
        }
      }
    };
  };

  /* Hands are drawn for the left; the right one is its mirror image. */
  const SHAPE = [
    ['P', 'M50 134 L30 84', 23], ['R', 'M76 118 L64 46', 26], ['M', 'M104 114 L104 28', 27],
    ['I', 'M131 120 L145 48', 26], ['T', 'M134 176 L184 134', 27]
  ];
  const TIP = { P: [30, 84], R: [64, 46], M: [104, 28], I: [145, 48], T: [184, 134] };
  function hand(side) {
    const flip = side === 'R';
    const g = SHAPE.map(([f, d, w]) => {
      const [x, y] = TIP[f];
      return `<g class="fin" data-f="${side}${f}" style="--f:${KT.COLOR[f]}">
        <path d="${d}" stroke-width="${w + 5}" class="edge"/><path d="${d}" stroke-width="${w}" class="skin"/>
        <circle cx="${x}" cy="${y}" r="${w / 2 - 4}" class="tip"/></g>`;
    });
    const T = g.pop();
    const palm = 'M39 132 Q38 122 52 120 L132 116 Q147 118 146 136 L142 196 Q138 226 98 226 Q60 226 52 196 Z';
    return `<svg viewBox="0 0 210 232" role="img" aria-label="${flip ? 'Right' : 'Left'} hand"><g ${flip ? 'transform="translate(210 0) scale(-1 1)"' : ''}>
      ${T}${g.join('')}<path d="${palm}" class="palm"/><path d="M58 138q42-14 82-2M60 152q38-12 78-2" class="seam"/><path d="M70 176h54l-6 26H78z" class="plate"/></g></svg>`;
  }
  const MOUSE = `<svg viewBox="0 0 210 232" role="img" aria-label="Right hand on the mouse">
    <path d="M105 0 C105 22 92 24 97 44" class="cord"/>
    <path d="M105 42 C148 42 160 78 160 128 C160 184 142 222 105 222 C68 222 50 184 50 128 C50 78 62 42 105 42 Z" class="mbody"/>
    <path d="M105 42 C148 42 160 78 160 122 C138 130 122 132 105 132 Z" class="mbtn"/>
    <path d="M105 42 C62 42 50 78 50 122 C72 130 88 132 105 132 Z" class="mbtn l"/>
    <path d="M62 150q43 34 86 0M70 172q35 24 70 0" class="strip"/><rect x="97" y="66" width="16" height="36" rx="8" class="wheel"/></svg>`;

  KT.makeHands = function (elL, elR) {
    let right = 'keys';
    const say = document.createElement('p'), sayR = document.createElement('p');
    function draw(game) {
      right = game.right;
      elL.innerHTML = hand('L');
      elR.innerHTML = right === 'mouse' ? MOUSE : hand('R');
      elL.append(say);
      elR.append(sayR);
      show([]);
    }
    function show(fingers) {
      for (const g of document.querySelectorAll('.fin')) g.classList.toggle('on', fingers.includes(g.dataset.f));
      const label = t => t && t[0].toUpperCase() + t.slice(1);
      const of = s => fingers.filter(f => f[0] === s).map(f => FINGERS[f].split(' ')[1]).join(' + ');
      say.textContent = label(of('L')) || 'Left hand';
      sayR.textContent = label(of('R')) || (right === 'mouse' ? 'Mouse hand' : 'Right hand');
      elL.classList.toggle('on', !!of('L'));
      elR.classList.toggle('on', !!of('R'));
    }
    return { draw, show };
  };
})();
