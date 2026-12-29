// Makes a drawn logo behave like a real piece of string.
// Brush past it and it moves. Grab it and the letters come loose along the thread. Let go and it slowly
// finds its way back into the name. Everything is measured in the logo's own units (it is 2480 wide).

const STEP = 1 / 120;      // physics runs at a fixed rate, so it feels the same on every screen
const SPACING = 46;        // distance between beads along the string
const HOLD = 22;           // how firmly a settled letter keeps its shape
const RETURN = 3.4;        // seconds for the string to remember the name after you let go
const TOUCH = 0.3;         // how much of its shape it keeps where a cursor brushes it
const SLIP = 26;           // how far a bead can be tugged before it comes loose

// paths: the strokes in writing order. dots: the circles. pins: which ends are tied down ('start', 'end').
// zone: the element that can be grabbed. on: returns false while the string should ignore people.
export function makeString({ svg, zone, paths, dots = [], pins = [], on = () => true }) {
  let beads, links, chains, knobs, raf = 0, last = 0, spare = 0, hand = null, mouse = null, moved = false, awake = false;

  function build() {
    beads = []; links = []; chains = [];
    for (const el of paths) {
      const len = el.getTotalLength(), n = Math.max(2, Math.round(len / SPACING)), chain = [];
      for (let i = 0; i <= n; i++) {
        const p = el.getPointAtLength((len * i) / n);
        const b = { x: p.x, y: p.y, px: p.x, py: p.y, hx: p.x, hy: p.y, m: 1, fixed: false };
        // A stroke starts on the one before it, so tie it there: that keeps the whole name one thread.
        if (!i && beads.length) {
          const near = beads.reduce((a, c) => (Math.hypot(c.hx - p.x, c.hy - p.y) < Math.hypot(a.hx - p.x, a.hy - p.y) ? c : a));
          links.push({ a: near, b, rest: Math.hypot(near.hx - p.x, near.hy - p.y), tie: true });
        }
        if (i) links.push({ a: chain[i - 1], b, rest: Math.hypot(chain[i - 1].hx - p.x, chain[i - 1].hy - p.y) });
        chain.push(b);
      }
      beads.push(...chain);
      chains.push({ el, chain, d: el.getAttribute('d') });
    }
    if (pins.includes('start')) beads[0].fixed = true;
    if (pins.includes('end')) beads.at(-1).fixed = true;
    knobs = dots.map((el) => {
      const x = +el.getAttribute('cx'), y = +el.getAttribute('cy');
      const k = { el, x, y, px: x, py: y, hx: x, hy: y, m: 1, fixed: false, dot: true };
      // The dots trail behind on an invisible thread once the string they sit above has left.
      const to = beads.reduce((a, c) => (Math.hypot(c.hx - x, c.hy - y) < Math.hypot(a.hx - x, a.hy - y) ? c : a));
      links.push({ a: to, b: k, rest: Math.hypot(to.hx - x, to.hy - y) * 1.15, slack: true });
      return k;
    });
  }

  const scale = () => svg.getScreenCTM().a; // screen pixels per logo unit
  const local = (e) => { const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()); return { x: p.x, y: p.y }; };
  const all = () => [...beads, ...knobs];
  const reach = (px) => 53 + px / scale(); // half the string's thickness, plus some room on screen
  function nearest(p) {
    let best = null, d = Infinity;
    for (const b of all()) { const l = Math.hypot(b.x - p.x, b.y - p.y) - (b.dot ? 30 : 0); if (l < d && !b.fixed) { d = l; best = b; } }
    return { bead: best, d };
  }
  function near(e) { // cheap test, so a cursor elsewhere on the page costs nothing
    const r = svg.getBoundingClientRect(), pad = awake ? r.width * 0.6 : 30;
    return r.width && e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad;
  }

  function wake() {
    if (awake) return;
    awake = true; last = performance.now(); spare = 0;
    raf = requestAnimationFrame(frame);
  }

  // Something passes from a to b: beads in its way are pushed aside and carried along a little.
  function brush(a, b, r) {
    const dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy || 1, speed = Math.min(1, 260 / Math.sqrt(l2));
    let hit = false;
    for (const p of all()) {
      if (p.fixed) continue;
      const t = Math.min(1, Math.max(0, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
      const ox = p.x - a.x - dx * t, oy = p.y - a.y - dy * t, d = Math.hypot(ox, oy);
      if (d > r) continue;
      const f = 1 - d / r;
      p.x += (d ? ox / d : 0) * f * r * 0.12 + dx * speed * f * 0.3;
      p.y += (d ? oy / d : 0) * f * r * 0.12 + dy * speed * f * 0.3;
      p.m = Math.min(p.m, TOUCH + 0.4 * (1 - f));
      hit = true;
    }
    if (hit) wake();
  }
  function pluck(at) { // a click or tap: it jumps away from the finger
    const r = reach(26) * 1.5;
    for (const p of all()) {
      const dx = p.x - at.x, dy = p.y - at.y, d = Math.hypot(dx, dy) || 1;
      if (d > r || p.fixed) continue;
      const f = 1 - d / r;
      p.px -= (dx / d) * f * 16; p.py -= (dy / d) * f * 16 - f * 9;
      p.m = Math.min(p.m, TOUCH);
    }
    wake();
  }

  function step() {
    const h2 = STEP * STEP;
    for (const p of all()) {
      if (p.fixed || p === hand?.bead) continue;
      const off = Math.hypot(p.x - p.hx, p.y - p.hy);
      if (hand && off > SLIP) p.m = Math.max(0, p.m - STEP * 9);
      else if (!hand) p.m = Math.min(1, p.m + STEP / RETURN);
      const w = HOLD * p.m ** 1.5, keep = 1 - Math.min(0.2, (1.4 + w * 0.75) * STEP);
      const vx = (p.x - p.px) * keep, vy = (p.y - p.py) * keep;
      p.px = p.x; p.py = p.y;
      p.x += vx + (p.hx - p.x) * w * w * h2;
      p.y += vy + (p.hy - p.y) * w * w * h2 + (hand ? 2600 * (1 - p.m) * h2 : 0); // loose string hangs
    }
    if (hand) {
      const p = hand.bead;
      p.px = p.x; p.py = p.y; p.m = 0;
      p.x += (hand.x - p.x) * 0.35; p.y += (hand.y - p.y) * 0.35;
    }
    for (let k = 0; k < 10; k++) {
      for (let n = 0; n < links.length; n++) {
        const { a, b, rest, slack } = links[k % 2 ? links.length - 1 - n : n];
        const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1e-6;
        if (slack && l < rest) continue;
        // Once it is finding its way home the shape takes over from the thread, so no knot can get stuck.
        const f = ((l - rest) / l) * (hand ? 1 : 1 - Math.min(a.m, b.m) ** 2);
        const wa = a.fixed || a === hand?.bead ? 0 : 1, wb = b.fixed || b === hand?.bead ? 0 : 1, w = wa + wb;
        if (!w) continue;
        a.x += (dx * f * wa) / w; a.y += (dy * f * wa) / w; b.x -= (dx * f * wb) / w; b.y -= (dy * f * wb) / w;
      }
    }
    for (const { chain } of chains) { // thick string bends in curves, it doesn't crumple
      for (let i = 1; i < chain.length - 1; i++) {
        const a = chain[i - 1], b = chain[i], c = chain[i + 1], loose = 1 - b.m;
        if (loose < 0.02) continue;
        const f = 0.3 * loose, bx = ((a.x + c.x) / 2 - b.x - ((a.hx + c.hx) / 2 - b.hx) * b.m) * f, by = ((a.y + c.y) / 2 - b.y - ((a.hy + c.hy) / 2 - b.hy) * b.m) * f;
        const free = (p) => !p.fixed && p !== hand?.bead;
        if (free(b)) { b.x += bx; b.y += by; }
        if (free(a)) { a.x -= bx / 2; a.y -= by / 2; }
        if (free(c)) { c.x -= bx / 2; c.y -= by / 2; }
      }
    }
  }

  function draw() {
    for (const { el, chain: c } of chains) {
      let d = `M${c[0].x.toFixed(1)} ${c[0].y.toFixed(1)}`;
      for (let i = 0; i < c.length - 1; i++) {
        const a = c[i - 1] ?? c[i], p = c[i], q = c[i + 1], e = c[i + 2] ?? q;
        d += `C${(p.x + (q.x - a.x) / 6).toFixed(1)} ${(p.y + (q.y - a.y) / 6).toFixed(1)} ${(q.x - (e.x - p.x) / 6).toFixed(1)} ${(q.y - (e.y - p.y) / 6).toFixed(1)} ${q.x.toFixed(1)} ${q.y.toFixed(1)}`;
      }
      el.setAttribute('d', d);
    }
    for (const k of knobs) { k.el.setAttribute('cx', k.x.toFixed(1)); k.el.setAttribute('cy', k.y.toFixed(1)); }
  }

  function rest() { // exactly the drawn logo again
    cancelAnimationFrame(raf); awake = false;
    for (const p of all()) { p.x = p.px = p.hx; p.y = p.py = p.hy; p.m = 1; }
    for (const { el, d } of chains) el.setAttribute('d', d);
    for (const k of knobs) { k.el.setAttribute('cx', k.hx); k.el.setAttribute('cy', k.hy); }
  }

  function frame(now) {
    if (!svg.isConnected) return;
    spare = Math.min(0.05, spare + (now - last) / 1000); last = now;
    while (spare >= STEP) { step(); spare -= STEP; }
    if (!hand && all().every((p) => p.m === 1 && Math.hypot(p.x - p.hx, p.y - p.hy) < 1.5 && Math.hypot(p.x - p.px, p.y - p.py) < 0.05)) return rest();
    draw();
    raf = requestAnimationFrame(frame);
  }

  function move(e) {
    if (hand) {
      if (e.pointerId !== hand.id) return;
      const p = local(e);
      if (!moved && Math.hypot(e.clientX - hand.sx, e.clientY - hand.sy) < 5) return;
      moved = true; hand.x = p.x; hand.y = p.y;
      return;
    }
    if (e.pointerType !== 'mouse') return;
    if (!near(e) || !on()) { mouse = null; return; }
    if (!beads) build();
    const p = local(e);
    if (mouse) brush(mouse, p, reach(9));
    zone.classList.toggle('grabbable', nearest(p).d < reach(8));
    mouse = p;
  }
  function down(e) {
    if (e.button || !on() || e.target.closest('.tab')) return;
    if (!beads) build();
    const p = local(e), { bead, d } = nearest(p);
    moved = false;
    if (d > reach(e.pointerType === 'mouse' ? 8 : 16)) return;
    if (e.pointerType === 'mouse') e.preventDefault(); // no text selection or link dragging
    hand = { bead, id: e.pointerId, x: bead.x, y: bead.y, sx: e.clientX, sy: e.clientY, at: p };
    document.documentElement.classList.add('pulling');
    wake();
  }
  function up(e) {
    if (!hand || e.pointerId !== hand.id) return;
    const { at } = hand;
    hand = null; mouse = null;
    document.documentElement.classList.remove('pulling');
    if (!moved && e.type === 'pointerup') pluck(at);
  }
  const stop = new AbortController(), o = { signal: stop.signal };
  addEventListener('pointermove', move, { ...o, passive: true });
  addEventListener('pointerup', up, o);
  addEventListener('pointercancel', up, o);
  zone.addEventListener('pointerdown', down, o);
  zone.addEventListener('dragstart', (e) => e.preventDefault(), o);
  // Pulling the header logo shouldn't also follow its link. A plain click still goes home.
  zone.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, { ...o, capture: true });

  return {
    rest: () => { if (beads) { hand = null; document.documentElement.classList.remove('pulling'); rest(); } },
    destroy: () => { cancelAnimationFrame(raf); document.documentElement.classList.remove('pulling'); stop.abort(); },
  };
}
