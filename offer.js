// The popup. One thread writes "jelpie" and then winds round the discount code.
// Grab either loose end and pull: the name unravels, the winding comes off, the code is underneath.
import logo from './logo.js';
import { makeString } from './string.js';
import { POPUP_DEMO, WELCOME, cleanContact } from './catalog.mjs';

const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const NS = 'http://www.w3.org/2000/svg';
const demo = POPUP_DEMO || 'preview' in document.documentElement.dataset;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

// Starts at the lower left and zigzags up over the code. One piece per pass, so each strand overlaps the last.
function windings() {
  const rows = 6, x0 = 90, x1 = 2390, gap = 100, bottom = 1880, out = [];
  for (let i = 0; i < rows; i++) {
    const y = bottom - i * gap, right = i % 2 === 0, from = right ? x0 : x1, to = right ? x1 : x0, s = right ? 1 : -1;
    const lead = i ? `M${from} ${y}` : `M-215 ${y - 30}C-150 ${y + 30}-40 ${y + 10} ${from} ${y}`;
    const turn = i < rows - 1 ? `C${to + s * 90} ${y - 10} ${to + s * 90} ${y - gap} ${to} ${y - gap}` : '';
    out.push({ d: `${lead}C${from + s * 700} ${y + 22} ${to - s * 800} ${y - 24} ${to} ${y - 4}${turn}`, wrap: true });
  }
  const top = bottom - (rows - 1) * gap - 4;
  out.push({ d: `M${x0} ${top}C-170 ${top + 20}-260 ${top - 260}-190 ${top - 480}S-60 640 65 604` });
  return out;
}

const html = `
<div class="offer-card" data-theme="red">
  <button class="offer-x" type="button" aria-label="Close" data-x></button>
  <svg class="scene" viewBox="-400 -60 3300 2160" role="group" aria-label="The name Jelpie written in one thread, wound around a hidden code">
    <text class="code" x="1240" y="1745" text-anchor="middle" aria-hidden="true"></text>
    <g class="wound"></g><g class="drops"></g><g class="loose"></g>
  </svg>
  <div class="offer-say">
    <svg class="lasso" aria-hidden="true"><path pathLength="1"/></svg>
    <h2 id="offer-title" tabindex="-1">There’s a code tied up in here.</h2>
    <p data-lead>${WELCOME.percent}% off your order. Tell us where to find you, then pull the thread.</p>
    <form novalidate>
      <label>Email<input type="email" name="email" autocomplete="email" inputmode="email" placeholder="you@email.com"></label>
      <label>Phone, if you’d like texts<input type="tel" name="phone" autocomplete="tel-national" inputmode="tel" placeholder="(555) 555-5555"></label>
      <label class="tick" hidden><input type="checkbox" name="texts"><span>Text me. I agree to recurring automated marketing texts from Jelpie at this number. Consent isn’t a condition of purchase. Message and data rates may apply. Reply STOP to opt out, HELP for help.</span></label>
      <input class="vh" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
      <p class="offer-error" role="alert"></p>
      <button class="btn">Let me pull it</button>
      <p class="small">${demo ? 'Demo only. Nothing you type here is saved.' : 'We’ll email you now and then. Unsubscribe any time. <a href="/jelpie-preview/policies#privacy">Privacy</a>'}</p>
    </form>
    <div class="offer-done" hidden>
      <button class="btn" type="button" data-use>Use my code</button>
      <button class="more" type="button" data-copy>Copy it</button>
    </div>
  </div>
</div>`;

export function openOffer({ onCode, onClose }) {
  const box = document.createElement('dialog');
  box.className = 'offer';
  box.setAttribute('aria-labelledby', 'offer-title');
  box.innerHTML = html;
  document.body.append(box);
  const $ = (s) => box.querySelector(s);
  const svg = $('.scene'), code = $('.code'), title = $('h2'), lead = $('[data-lead]'), form = $('form');

  /* The wound thread: every piece knows where it sits along one long line. */
  let total = 0;
  const wound = windings(), first = wound.length;
  const pieces = [...wound, ...logo.strokes, { d: 'M2409 516C2500 440 2570 360 2690 400' }].map(({ d, wrap }) => {
    const g = document.createElementNS(NS, 'g');
    const paths = (wrap ? ['edge', 'top'] : ['top']).map((c) => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); p.setAttribute('class', c); g.append(p); return p; });
    $('.wound').append(g);
    const len = paths[0].getTotalLength(), piece = { paths, len, from: total, to: total += len };
    paths.forEach((p) => p.setAttribute('pathLength', len)); // keeps the dashes right while the string moves
    return piece;
  });
  const dots = logo.dots.map(([x, y, r], i) => {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('cx', x); c.setAttribute('cy', y); c.setAttribute('r', r);
    $('.drops').append(c);
    return { c, piece: pieces[first + (i ? 5 : 1)] };
  });
  const range = { a: 0, b: total }; // what is still wound
  const pointAt = (s) => {
    const p = pieces.find((q) => s <= q.to) ?? pieces.at(-1);
    return p.paths[0].getPointAtLength(clamp(s - p.from, 0, p.len));
  };
  function drawWound() {
    for (const p of pieces) {
      const from = clamp(range.a - p.from, 0, p.len), to = clamp(range.b - p.from, 0, p.len), on = to - from > 1;
      for (const el of p.paths) {
        el.style.display = on ? '' : 'none';
        el.style.strokeDasharray = `${Math.max(0, to - from)} ${p.len * 2 + 10}`;
        el.style.strokeDashoffset = -from;
      }
    }
    for (const { c, piece } of dots) if (done) c.setAttribute('class', range.b >= piece.to - 40 ? 'back' : 'gone'); else if (range.b < piece.from + piece.len * 0.5 || range.a > piece.from + piece.len * 0.5) c.classList.add('fall');
  }

  /* The loose ends: hanging thread with weight, one at each end of the line. */
  const N = 22;
  const ends = ['a', 'b'].map((side) => {
    const g = document.createElementNS(NS, 'g');
    g.innerHTML = `<path class="edge"/><path class="top"/><g class="tab" tabindex="0" role="button" aria-label="Pull the ${side === 'a' ? 'left' : 'right'} end to unwrap your code"><circle class="hit" r="290"/><rect x="-150" y="-20" width="300" height="190" rx="95"/><text y="108" text-anchor="middle">pull</text></g>`;
    $('.loose').append(g);
    const u = pointAt(range[side]), dir = side === 'a' ? -1 : 1;
    const pts = Array.from({ length: N }, (_, i) => ({ x: u.x + dir * i * 3, y: u.y + i * 14, px: u.x, py: u.y + i * 14 }));
    return { side, g, lines: [...g.querySelectorAll('path')], tab: g.querySelector('.tab'), pts, rest: 330, hand: null, best: 0, pinned: true };
  });

  let ready = false, done = false, goal = 0, pulled = 0, puller = null, raf, last = performance.now(), gone = 0;
  // The name in the popup is string too, until the thread starts coming off.
  const letters = pieces.slice(first, first + logo.strokes.length).map((p) => p.paths[0]);
  letters.forEach((p) => p.classList.add('letter'));
  const name = calm ? null : makeString({ svg, zone: svg, paths: letters, dots: dots.map((d) => d.c), pins: ['start', 'end'], on: () => !puller || (done && performance.now() - gone > 2000) });
  const toSvg = (e) => new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  const need = () => Math.min(innerWidth * 0.62, innerHeight * 0.42, 330); // px of pull for the whole thing

  for (const end of ends) {
    end.tab.addEventListener('pointerdown', (e) => {
      if (done) return;
      e.preventDefault();
      end.tab.setPointerCapture(e.pointerId);
      end.hand = toSvg(e); end.start = [e.clientX, e.clientY]; end.best = 0;
      box.classList.add('holding');
      if (ready) { name?.rest(); puller = end; end.g.classList.add('out'); }
    });
    end.tab.addEventListener('pointermove', (e) => {
      if (!end.hand) return;
      const h = toSvg(e), dist = Math.hypot(e.clientX - end.start[0], e.clientY - end.start[1]);
      if (!ready) { // still tied: it gives a little, then holds
        const u = pointAt(range[end.side]), dx = h.x - u.x, dy = h.y - u.y, l = Math.hypot(dx, dy) || 1, max = 420;
        end.hand = l > max ? { x: u.x + (dx / l) * max, y: u.y + (dy / l) * max } : h;
        if (dist > 40) nudge(end.side);
        return;
      }
      end.hand = h;
      if (dist > end.best) { goal = Math.min(1, goal + (dist - end.best) / need()); end.best = dist; }
    });
    const drop = () => { if (!end.hand) return; if (!ready) nudge(end.side); end.hand = null; box.classList.remove('holding'); if (goal > 0.7) goal = 1; };
    end.tab.addEventListener('pointerup', drop);
    end.tab.addEventListener('pointercancel', drop);
    end.tab.addEventListener('keydown', (e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      e.preventDefault();
      if (ready) { name?.rest(); puller = end; end.g.classList.add('out'); goal = 1; } else nudge(end.side);
    });
  }
  /* Pulled too early: the line runs down and ties itself around the fields that need filling in. */
  const say = $('.offer-say'), lasso = $('.lasso'), rope = lasso.firstElementChild;
  let nudged = -Infinity, looping = [];
  function lassoPath(side) {
    const o = say.getBoundingClientRect(), W = o.width, right = side === 'b';
    // Worked out as if coming from the left, then mirrored for the right-hand tab.
    const at = (x, y) => `${(right ? W - x : x).toFixed(1)} ${y.toFixed(1)}`;
    let d = '', y0 = -14, x0 = -14;
    for (const el of [form.email, form.phone]) {
      const r = el.getBoundingClientRect(), t = r.top - o.top, h = r.height, l = right ? o.right - r.right : r.left - o.left, e = l + r.width, c = 16;
      // Arrive down the side, so the line never crosses a label, then go all the way round.
      d += `${d ? '' : `M${at(x0, y0)}`}C${at(x0 - 13, y0 + (t - y0) * 0.45)} ${at(l - 1, t - 14)} ${at(l, t + c)}`
        + `L${at(l, t + h - c)}Q${at(l, t + h)} ${at(l + c, t + h)}L${at(e - c, t + h)}Q${at(e, t + h)} ${at(e, t + h - c)}`
        + `L${at(e, t + c)}Q${at(e, t)} ${at(e - c, t)}L${at(l + c, t)}Q${at(l, t)} ${at(l, t + c)}L${at(l, t + h * 0.6)}`;
      x0 = l; y0 = t + h * 0.6;
    }
    return d;
  }
  function nudge(side) {
    if (performance.now() - nudged < 1700) return;
    nudged = performance.now();
    $('.offer-error').textContent = 'Not yet! Fill in either one, then pull.';
    looping.forEach((x) => x.cancel());
    rope.setAttribute('d', lassoPath(side));
    box.classList.add('tied');
    const ease = 'cubic-bezier(.5,.05,.2,1)';
    looping = calm ? [] : [
      rope.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 1150, easing: ease }),
      // Each field jumps as the loop pulls tight around it.
      ...[form.email, form.phone].map((el, i) => el.animate([{ transform: 'none' }, { transform: 'scale(.965)' }, { transform: 'scale(1.025)' }, { transform: 'none' }], { duration: 420, delay: 480 + i * 480, easing: 'ease-out' })),
      rope.animate([{ strokeWidth: '6px' }, { strokeWidth: '9px' }, { strokeWidth: '6px' }], { duration: 420, delay: 1080 }),
      $('.wound').animate([0, -26, 22, -14, 8, 0].map((x) => ({ transform: `translateX(${x}px)` })), { duration: 420 }),
    ];
    if (matchMedia('(pointer: fine)').matches) form.email.focus({ preventScroll: true });
  }
  form.addEventListener('input', () => { // let go
    if (!box.classList.contains('tied')) return;
    box.classList.remove('tied');
    $('.offer-error').textContent = '';
    if (!calm) rope.animate([{ strokeDashoffset: 0, opacity: 1 }, { strokeDashoffset: -1, opacity: 1 }], { duration: 600, easing: 'ease-in' });
  });

  function simulate(end, dt) {
    const { pts } = end;
    if (end.pinned) {
      const u = pointAt(range[end.side]);
      pts[0].x += (u.x - pts[0].x) * 0.75; pts[0].y += (u.y - pts[0].y) * 0.75;
    }
    const first = pts[0], tail = pts[N - 1];
    const free = end === puller ? pulled * total : 0, reach = end.hand ? Math.hypot(end.hand.x - first.x, end.hand.y - first.y) : 0;
    const want = end.pinned ? Math.max(330, reach * 1.01, Math.min(330 + free * 0.16, end.hand ? reach + 1100 : 900)) : end.rest;
    end.rest += (want - end.rest) * Math.min(1, dt * 14);
    const seg = end.rest / (N - 1), g = 9500 * dt * dt;
    for (let i = end.pinned ? 1 : 0; i < N; i++) {
      const p = pts[i], vx = (p.x - p.px) * 0.965, vy = (p.y - p.py) * 0.965;
      p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + g;
    }
    for (let k = 0; k < 24; k++) {
      if (end.hand) { tail.x = end.hand.x; tail.y = end.hand.y; }
      for (let i = 0; i < N - 1; i++) {
        const p = pts[i], q = pts[i + 1], dx = q.x - p.x, dy = q.y - p.y, l = Math.hypot(dx, dy) || 1, f = (l - seg) / l;
        const wp = (i === 0 && end.pinned) ? 0 : 0.5, wq = (i + 1 === N - 1 && end.hand) ? 0 : 1 - wp;
        p.x += dx * f * wp; p.y += dy * f * wp; q.x -= dx * f * wq; q.y -= dy * f * wq;
      }
    }
  }
  function drawEnd(end) {
    const p = end.pts;
    let d = `M${p[0].x.toFixed(1)} ${p[0].y.toFixed(1)}`;
    for (let i = 1; i < N - 1; i++) d += `Q${p[i].x.toFixed(1)} ${p[i].y.toFixed(1)} ${((p[i].x + p[i + 1].x) / 2).toFixed(1)} ${((p[i].y + p[i + 1].y) / 2).toFixed(1)}`;
    d += `L${p[N - 1].x.toFixed(1)} ${p[N - 1].y.toFixed(1)}`;
    end.lines.forEach((l) => l.setAttribute('d', d));
    const a = p[N - 3], b = p[N - 1], turn = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI - 90;
    end.tab.setAttribute('transform', `translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${clamp(((turn + 540) % 360) - 180, -70, 70).toFixed(1)})`);
  }

  let ticks = 0;
  function frame(now) {
    const dt = Math.min(1 / 40, (now - last) / 1000 || 1 / 60); last = now;
    if (puller && pulled < 1) {
      pulled += clamp((goal - pulled) * dt * 11, 0, dt * 1.5);
      if (goal === 1 && pulled > 0.992) pulled = 1;
      if (puller.side === 'b') range.b = total * (1 - pulled); else range.a = total * pulled;
      drawWound();
      if (Math.floor(pulled * 12) > ticks) { ticks = Math.floor(pulled * 12); navigator.vibrate?.(6); }
      if (pulled === 1) finish();
    }
    ends.forEach((e) => { simulate(e, dt); drawEnd(e); });
    if (done) { // the freed line signs the name again above the code
      const from = pieces[first].from, to = pieces[first + logo.strokes.length - 1].to, t = clamp((now - gone - 650) / 1300, 0, 1);
      range.a = from; range.b = from + (to - from) * t * (2 - t);
      if (t > 0) drawWound();
    }
    if (done && now - gone > 2800 && !ends.some((e) => e.hand)) { $('.loose').remove(); return; }
    raf = requestAnimationFrame(frame);
  }

  function finish() {
    if (done) return;
    done = true; gone = performance.now();
    ends.forEach((e) => { e.pinned = false; e.tab.removeAttribute('tabindex'); });
    box.classList.add('open-code');
    code.removeAttribute('aria-hidden');
    if (calm) { range.a = pieces[first].from; range.b = pieces[first + logo.strokes.length - 1].to; drawWound(); }
    title.textContent = 'All yours.';
    lead.textContent = `${WELCOME.code} takes ${WELCOME.percent}% off your order. It’s already in your bag.`;
    onCode(WELCOME.code);
    setTimeout(() => { if (box.open) $('[data-use]').focus({ preventScroll: true }); }, 500);
  }

  form.phone.addEventListener('input', () => { $('.tick').hidden = !form.phone.value.trim(); });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const error = $('.offer-error'), btn = form.querySelector('.btn');
    const values = { email: form.email.value, phone: form.phone.value, texts: form.texts.checked, website: form.website.value };
    const bad = cleanContact(values).error;
    error.textContent = bad ?? '';
    if (bad) return;
    if (!demo) {
      btn.disabled = true;
      try {
        const res = await fetch('/api/signup', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(values) });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
      } catch (err) {
        error.textContent = err instanceof TypeError || err instanceof SyntaxError ? 'We couldn’t save that. Check your connection and try again.' : err.message;
        btn.disabled = false;
        return;
      }
    }
    code.textContent = WELCOME.code;
    ready = true;
    // The card keeps its size; the thread glides to the middle of it.
    const card = $('.offer-card'), parts = [svg, $('.offer-say')], before = parts.map((x) => x.getBoundingClientRect().top);
    card.style.height = `${card.offsetHeight}px`;
    form.hidden = true;
    $('.offer-done').hidden = false;
    box.classList.add('ready');
    if (calm) { $('.loose').remove(); finish(); return; }
    parts.forEach((x, i) => x.animate([{ transform: `translateY(${before[i] - x.getBoundingClientRect().top}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.22,.8,.3,1)' }));
    title.textContent = 'Now pull.';
    lead.textContent = 'Grab either loose end and don’t let go.';
    ends[1].tab.focus({ preventScroll: true });
  });

  $('[data-copy]').addEventListener('click', async (e) => {
    try { await navigator.clipboard.writeText(WELCOME.code); e.target.textContent = 'Copied'; } catch { e.target.textContent = WELCOME.code; }
  });
  $('[data-use]').addEventListener('click', () => { box.close(); onClose(true); });
  $('[data-x]').addEventListener('click', () => box.close());
  box.addEventListener('pointerdown', (e) => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => { cancelAnimationFrame(raf); name?.destroy(); box.remove(); onClose(false); });

  drawWound();
  box.showModal();
  if (matchMedia('(pointer: fine)').matches) form.email.focus({ preventScroll: true }); else title.focus({ preventScroll: true });
  if (calm) ends.forEach((e) => { for (let i = 0; i < 90; i++) simulate(e, 1 / 60); drawEnd(e); });
  else raf = requestAnimationFrame(frame);
}
