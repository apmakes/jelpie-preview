import { GUARANTEE, IDS, MAX_QTY, PRODUCTS, SET, WELCOME, cleanCart, cleanRefund, money, priceCart, validCode } from './catalog.mjs';
import { makeString } from './string.js';

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const ease = (t) => t * t * (3 - 2 * t);

/* ---------- The line ----------
   Each section draws its own stretch. A stretch starts exactly where the last one
   ended, so scrolling the page draws a single continuous line. */

function curve(p) { // Catmull-Rom through every point
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [p[i - 1] ?? p[i], p[i], p[i + 1], p[i + 2] ?? p[i + 1]];
    d += `C${[b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (e[0] - b[0]) / 6, c[1] - (e[1] - b[1]) / 6, c[0], c[1]].map((n) => n.toFixed(1)).join(' ')}`;
  }
  return d;
}

const motif = {
  // A tangle that loosens as you read. loose: 0 is the knot from the label, 1 is almost settled.
  settle(cx, cy, r, { loose = 0 }) {
    const pts = [], n = 64, turns = 5.25;
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = Math.PI * 0.85 + u * turns * 2 * Math.PI;
      const rad = r * (0.7 + 0.3 * Math.sin(u * 17 + 0.6));
      const kx = cx + rad * Math.cos(a) * 1.08 + r * 0.3 * Math.sin(u * 7.5);
      const ky = cy + rad * Math.sin(a) * 0.92 + r * 0.14 * Math.cos(u * 11);
      const sx = cx + mix(-1.9, 1.9, u) * r + r * 0.55 * Math.sin(u * 4 * Math.PI) , sy = cy + r * 0.62 - r * 0.62 * (1 - Math.cos(u * 4 * Math.PI)) * 0.8;
      pts.push([mix(kx, sx, loose), mix(ky, sy, loose)]);
    }
    return pts;
  },
  'settle-to-go'(cx, cy, r, { time = 0 }) { // four rolling loops
    const pts = [], loops = 4, n = loops * 14, w = r * 4.6;
    for (let i = 0; i <= n; i++) {
      const u = i / n, a = u * loops * 2 * Math.PI, bob = r * 0.07 * Math.sin(time * 1.6 + u * 9);
      pts.push([cx + (u - 0.5) * w + r * 0.62 * Math.sin(a), cy + r * 0.55 - r * 0.62 * (1 - Math.cos(a)) + bob]);
    }
    return pts;
  },
  refuel(cx, cy, r, { time = 0 }) { // waves that keep moving
    const pts = [], n = 60, w = r * 5.4;
    for (let i = 0; i <= n; i++) {
      const u = i / n, fade = ease(clamp(Math.min(u, 1 - u) / 0.2));
      pts.push([cx + (u - 0.5) * w, cy + r * 0.4 * fade * Math.sin(u * 6 * 2 * Math.PI - time * 1.5)]);
    }
    return pts;
  },
};
const flip = (pts, w) => pts.map(([x, y]) => [w - x, y]);

function shape(el, s) {
  const { w, h, pack, small } = s, kind = el.dataset.line, mid = w / 2;
  if (el.hasAttribute('data-label')) { // product page: the line wraps the pack like the printed label
    if (kind === 'set') { const y = pack.b - 16; return [[-60, y - 26], [w * 0.22, y + 10], [w * 0.5, y - 2], [w * 0.8, y + 10], [w * 1.1, h * 0.87], [w * 1.4, h * 0.85], [w * 1.7, h * 0.89], [w * 2, h * 0.85]]; }
    const r = Math.min(w * 0.13, h * 0.13, 100), y = r * 1.45 + 6;
    return [[-60, y + r], [w * 0.06, y + r * 0.75], ...motif[kind](mid, y, r, s), [w * 0.88, y + r * 0.8], [w * 0.95, h * 0.45], [w * 0.8, h * 0.72], [mid, h * 0.8], [w * 0.2, h * 0.86], [-60, h * 0.8]];
  }
  const L = small ? mid : w * 0.22, R = small ? mid : w * 0.78;
  const px = pack ? pack.x : mid, py = pack ? pack.y : h * 0.7;
  if (kind === 'steps') { // runs through the three numbered stops
    const y = pack.y0;
    if (small) return [[-50, y - 16], [6, y - 4], [24, y + 26], [36, h * 0.46], [16, h * 0.6], [36, h - 130], [-50, h - 60]];
    return [[-60, y + 24], [w * 0.1, y - 14], [w * 0.24, y + 14], [w * 0.4, y - 16], [w * 0.56, y + 14], [w * 0.72, y - 12], [w * 0.88, y + 14], [w + 60, y - 20]];
  }
  if (kind === 'statement') {
    const y = small ? 80 : h * 0.17, low = h - (small ? 110 : h * 0.17);
    return [[-60, y], [w * 0.22, y - 34], [w * 0.55, y + 30], [w * 0.85, y - 14], [w + 90, y + 20], [w + 110, h * 0.5], [w + 60, low - 30], [w * 0.78, low + 12], [w * 0.5, low - 24], [L + 60, low + 14], [L, h - 40], [L, h], [L, h + 30]];
  }
  if (kind === 'set') {
    const y = small ? 34 : 52, floor = pack.b - (small ? 6 : 22);
    return [[R, -30], [R, 0], [R + 14, y * 0.7], [w * 0.86, y * 1.3], [w + 70, y * 1.6], [w + 100, h * 0.5], [w + 60, floor - 20], [w * 0.8, floor + 10], [w * 0.5, floor - 2], [w * 0.2, floor + 14], [-60, floor - 24]];
  }
  const band = pack.band, left = kind === 'settle-to-go';
  const r = small ? w * 0.17 : Math.min(band * 0.3, w * 0.1);
  const cx = small ? mid : w * (kind === 'settle' ? 0.45 : 0.5), cy = band * 0.52, half = { settle: 1.35, 'settle-to-go': 2.5, refuel: 2.75 }[kind] * r;
  const inX = small ? mid : L, outX = left ? w - R : R; // sky runs right to left
  const start = small
    ? [[inX, -30], [inX, 0], [w * 0.28, band * 0.13], [-30, band * 0.24], [-50, cy + r * 0.2], [Math.min(cx - half - 14, 0), cy + r * 0.6]]
    : [[inX, -30], [inX, 0], [inX, band * 0.16], [inX + (cx - half - inX) * 0.3, cy + r * 0.42]];
  const target = left ? w - px : px;
  const bend = small
    ? [[w + 34, cy + r * 0.7], [w + 60, band + 60], [w + 60, py - 90], [w * 0.86, py - 20], [mid, py + 30], [mid + 10, h - 70]]
    : [[Math.max(cx + half + r, target), cy + r * 0.5], [Math.min(w * 0.93, target + w * 0.15), band * 0.95], [target + 26, py], [left ? w - outX : outX, h - 90]];
  const pts = [...start, ...motif[kind](cx, cy, r, s), ...bend, [left ? w - outX : outX, h], [left ? w - outX : outX, h + 30]];
  return left ? flip(pts, w) : pts;
}

const lines = $$('[data-line]').map((el) => ({ el, path: $('.line path', el), p: 0, time: 0, loose: 0, seen: false }));

function measure() {
  for (const s of lines) {
    const box = s.el.getBoundingClientRect();
    s.w = box.width; s.h = box.height; s.top = box.top + scrollY; s.small = innerWidth <= 820;
    const pack = $('[data-pack]', s.el)?.getBoundingClientRect();
    s.pack = pack && { x: pack.left - box.left + pack.width / 2, y: pack.top - box.top + pack.height / 2, b: pack.bottom - box.top, band: parseFloat(getComputedStyle(s.el).paddingTop) };
    const list = $('ol', s.el);
    if (list) s.pack = { y0: list.getBoundingClientRect().top - box.top + 12 };
    s.path.setAttribute('d', curve(shape(s.el, s)));
  }
}
const setDraw = (s) => {
  s.path.style.strokeDasharray = s.p >= 0.999 ? 'none' : '1 2';
  s.path.style.strokeDashoffset = 1 - s.p;
  s.path.style.visibility = s.p > 0.002 ? 'visible' : 'hidden';
};

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  const tip = scrollY + innerHeight * 0.8;
  for (const s of lines) {
    const visible = s.top < scrollY + innerHeight + 200 && s.top + s.h > scrollY - 200;
    if (!visible) { if (s.top + s.h < scrollY && s.p < 1) { s.p = 1; setDraw(s); } continue; }
    if (s.el.hasAttribute('data-auto')) s.p = clamp(s.p + dt / 2.2);
    else {
      // The motif is most of a stretch's length, so let the pen spend its time there.
      const t = clamp((tip - s.top) / s.h), want = s.pack?.band && s.el.matches('.chapter') ? (t < 0.5 ? t * 1.56 : 0.78 + (t - 0.5) * 0.44) : t;
      if (want > s.p) s.p = Math.min(want, s.p + Math.max((want - s.p) * dt * 5, dt * 0.05)); // ink never un-draws
    }
    setDraw(s);
    const kind = s.el.dataset.line;
    if (kind in motif && s.p > 0.02) {
      s.time += dt;
      const middle = clamp((scrollY + innerHeight * 0.62 - s.top) / s.h);
      const goal = s.el.hasAttribute('data-auto') ? 0 : ease(clamp((middle - 0.35) / 0.5)) * 0.9;
      s.loose += (goal - s.loose) * dt * 3;
      if (kind !== 'settle' || Math.abs(goal - s.loose) > 0.001) s.path.setAttribute('d', curve(shape(s.el, s)));
    }
  }
  requestAnimationFrame(frame);
}
if (lines.length) {
  measure();
  new ResizeObserver(measure).observe(document.body);
  document.fonts?.ready.then(measure);
  if (calm) lines.forEach((s) => { s.p = 1; setDraw(s); });
  else requestAnimationFrame(frame);
}

/* The footer signs off when you reach it */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('draw'); io.unobserve(e.target); } }), { threshold: 0.35 });
$$('[data-draw]').forEach((el) => io.observe(el));

/* The header takes the colour of whatever is under it */
const top = $('.top'), themed = $$('main > [data-theme], .foot');
const bigName = $('.hero .signature');
function tint() {
  const y = top.offsetHeight / 2;
  const under = themed.find((el) => { const b = el.getBoundingClientRect(); return b.top <= y && b.bottom > y; });
  if (under && top.dataset.theme !== under.dataset.theme) top.dataset.theme = under.dataset.theme;
  // On the home page the bar waits until the big name has scrolled away, then the small one writes itself.
  const show = !bigName || bigName.getBoundingClientRect().bottom < top.offsetHeight + 20;
  top.classList.toggle('tucked', !show);
  $('.sign', top).classList.toggle('draw', show);
}
addEventListener('scroll', tint, { passive: true }); tint();

/* Every drawn logo is a real string: brush it, grab it, let go and it finds its shape again */
if (!calm) $$('.sign').forEach((zone) => {
  const svg = $('svg', zone), whole = svg.matches('.signature'); // the big ones run off both sides of the page
  makeString({ svg, zone, paths: $$('.pen path', svg), dots: $$('.dot', svg), pins: whole ? ['start', 'end'] : [] });
});

/* ---------- Bag ---------- */
const KEY = 'jelpie-bag', CODE = 'jelpie-code';
const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
let promo = validCode(store.get(CODE)) ? WELCOME.code : '';
const read = () => { try { return cleanCart(JSON.parse(localStorage.getItem(KEY))); } catch { return {}; } };
let cart = read();
const dialog = $('[data-bag]'), body = $('[data-bag-body]');
const thread = 'M6 34C40 34 48 20 74 20S96 48 74 48 56 14 84 14 112 34 140 34H168C186 34 190 14 178 14S170 34 188 34 210 14 198 14 190 34 208 34 230 14 218 14 210 34 228 34H262C272 34 274 18 284 18S296 48 306 48 318 18 328 18 340 48 350 48 362 18 372 18 384 34 396 34';

function save(next) {
  cart = cleanCart(next);
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch {}
  render();
}
function render() {
  const count = Object.values(cart).reduce((a, b) => a + b, 0), badge = $('[data-count]');
  badge.textContent = count; badge.hidden = !count;
  $('[data-open-bag]').setAttribute('aria-label', `Bag, ${count} item${count === 1 ? '' : 's'}`);
  const { total, saved, sets, off } = priceCart(cart, promo), have = IDS.filter((id) => cart[id]), miss = IDS.filter((id) => !cart[id]);
  if (!count) { body.innerHTML = `<p class="lede" style="margin:26px 0">Nothing in here yet.</p><button class="btn" type="button" data-add="${IDS}">Add the set, ${money(SET.price)}</button>`; return; }
  const withRest = priceCart({ ...cart, ...Object.fromEntries(miss.map((id) => [id, 1])) }, promo).total;
  const prev = $('.thread .on')?.style.strokeDashoffset ?? 1, rest = 1 - have.length / 3;
  body.innerHTML = `
    <div class="thread" aria-hidden="true"><svg viewBox="0 0 402 62"><path class="base" d="${thread}"/><path class="on" pathLength="1" d="${thread}" style="stroke-dashoffset:${prev}"/></svg></div>
    ${have.map((id) => `<div class="row"><img src="/jelpie-preview/img/${id}.webp" alt=""><div><b>${PRODUCTS[id].name}</b>${PRODUCTS[id].size}
      <div class="qty"><button type="button" data-set="${id}" data-to="${cart[id] - 1}" aria-label="One fewer ${PRODUCTS[id].name}">−</button><output>${cart[id]}</output><button type="button" data-set="${id}" data-to="${cart[id] + 1}" ${cart[id] >= MAX_QTY ? 'disabled' : ''} aria-label="One more ${PRODUCTS[id].name}">+</button></div></div><span>${money(PRODUCTS[id].price * cart[id])}</span></div>`).join('')}
    ${miss.length ? `<p class="upsell">Add ${miss.map((id) => PRODUCTS[id].name).join(' and ')} to finish the set for ${money(withRest - total)} more. <button type="button" class="text-btn" data-add="${miss}">Finish the set</button></p>` : ''}
    <div class="sum">
      ${saved ? `<div><span>${sets > 1 ? `${sets} sets` : 'Set'} saving</span><span>−${money(saved)}</span></div>` : ''}
      ${off ? `<div><span>${WELCOME.code}, ${WELCOME.percent}% off</span><span>−${money(off)}</span></div>` : '<form class="promo" data-promo><label class="vh" for="promo">Discount code</label><input id="promo" placeholder="Discount code" autocomplete="off"><button class="text-btn">Apply</button></form>'}
      <div><span>US shipping</span><span>Free</span></div>
      <div class="total"><span>Total</span><span>${money(total)}</span></div>
      <p role="alert" data-error></p>
      <button class="btn" type="button" data-checkout>Check out</button>
      <p class="small">We ship to US addresses only.</p>
    </div>`;
  const on = $('.thread .on');
  on.getBoundingClientRect();
  on.style.strokeDashoffset = rest;
}
async function checkout(btn, items = cart, error = $('[data-error]')) {
  const label = btn.textContent;
  if ('preview' in document.documentElement.dataset) { error.textContent = 'This is a preview, so checkout is off.'; return; }
  btn.disabled = true; btn.textContent = 'Opening checkout'; error.textContent = '';
  try {
    const res = await fetch('/api/checkout', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cart: items, code: promo }) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    location.href = data.url;
  } catch (e) {
    error.textContent = e instanceof TypeError || e instanceof SyntaxError ? 'We couldn’t reach checkout. Check your connection and try again.' : e.message;
    btn.disabled = false; btn.textContent = label;
  }
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (e.target === dialog || b?.matches('[data-close-bag]')) return dialog.close();
  if (!b) return;
  if (b.matches('[data-open-bag]')) dialog.showModal();
  if (b.dataset.add) {
    const n = Number($('[data-qty] output', b.parentElement)?.textContent ?? 1), next = { ...cart };
    for (const id of b.dataset.add.split(',')) next[id] = (next[id] ?? 0) + n;
    save(next);
    if (!dialog.open) dialog.showModal();
  }
  if (b.dataset.set) {
    const { set: id, to } = b.dataset, less = b.getAttribute('aria-label').startsWith('One fewer');
    save({ ...cart, [id]: Number(to) });
    ($(`[data-set="${id}"][aria-label^="One ${less ? 'fewer' : 'more'}"]`) ?? $('[data-close-bag]')).focus();
  }
  if (b.dataset.step) { const o = $('output', b.parentElement); o.textContent = clamp(Number(o.textContent) + Number(b.dataset.step), 1, MAX_QTY); }
  if (b.matches('[data-checkout]')) checkout(b);
  if (b.matches('[data-buy-add]')) { save(chosen(cart)); if (!dialog.open) dialog.showModal(); }
  if (b.matches('[data-buy-now]')) checkout(b, chosen({}), $('[data-buy-error]'));
  if (b.matches('[data-offer]')) offer();
  if (b.dataset.show) {
    $$('[data-show]').forEach((x) => x.setAttribute('aria-pressed', x === b));
    $$('[data-view]').forEach((x) => { x.hidden = x.dataset.view !== b.dataset.show; });
    measure();
  }
});
addEventListener('storage', (e) => { if (e.key === KEY) { cart = read(); render(); } });
addEventListener('pageshow', (e) => { if (e.persisted) { cart = read(); render(); const b = $('[data-buy-now]'); if (b) { b.disabled = false; b.textContent = 'Buy it now'; } } });
if ($('[data-clear-bag]')) save({}); else render();

document.addEventListener('submit', (e) => {
  if (!e.target.matches('[data-promo]')) return;
  e.preventDefault();
  const value = $('#promo').value;
  if (validCode(value)) setCode(); else $('[data-error]').textContent = value.trim() ? 'That code doesn’t work.' : 'Type a code first.';
});
function setCode() { promo = WELCOME.code; store.set(CODE, promo); render(); price(); }

/* ---------- Product pages ---------- */
const buy = $('[data-buy]'), bar = $('[data-buybar]');
const picked = () => $('[name=pick]:checked', buy);
function chosen(base) { // what the buy box is set to, added to a bag
  const n = Number($('.qty output', buy).textContent), next = { ...base };
  for (const id of picked().value.split(',')) next[id] = (next[id] ?? 0) + n;
  return next;
}
function price() {
  if (!buy) return;
  const n = Number($('.qty output', buy).textContent), sum = Number(picked().dataset.price) * n;
  const now = promo ? Math.round(sum * (1 - WELCOME.percent / 100)) : sum;
  $('[data-buy-add]', buy).textContent = `Add to bag, ${money(now)}`;
  $('[data-bar-name]').textContent = picked().dataset.name.replace('Just ', '');
  $('[data-bar-price]').textContent = `${money(now)}${promo ? ` with ${WELCOME.percent}% off` : ''}`;
}
if (buy) {
  price();
  buy.addEventListener('change', price);
  buy.addEventListener('click', () => queueMicrotask(price));
  new IntersectionObserver(([e]) => {
    const on = !e.isIntersecting && e.boundingClientRect.top < 0;
    bar.classList.toggle('on', on); bar.inert = !on;
  }).observe($('[data-buy-now]'));
  // Supliful quotes 3 to 5 business days to ship, then 2 to 4 to deliver.
  const add = (n) => { const d = new Date(); while (n) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; } return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
  $('[data-arrives]').textContent = `Estimated arrival ${add(5)} to ${add(9)}`;
}
if (location.hash === '#bag') dialog.showModal();

/* ---------- The offer ---------- */
const SEEN = 'jelpie-offer';
let offering = false;
async function offer() {
  if (offering) return;
  offering = true;
  if (dialog.open) dialog.close();
  store.set(SEEN, Date.now());
  const { openOffer } = await import('./offer.js');
  openOffer({
    onCode: setCode,
    onClose(use) { offering = false; if (use && Object.keys(cart).length) dialog.showModal(); else if (use && !buy) $('#settle')?.scrollIntoView(); },
  });
}
if (location.hash === '#offer') offer();
else if (!promo && !$('.plain') && !(Date.now() - Number(store.get(SEEN)) < 30 * 864e5)) {
  // Never in the way of buying: it waits, and stays quiet once there is something in the bag.
  const arrived = Date.now();
  const maybe = () => { if (offering || promo || dialog.open || Object.keys(cart).length || document.activeElement?.matches('input:not([type=radio])')) return; stop(); offer(); };
  const leaving = (e) => { if (!e.relatedTarget && e.clientY <= 0 && Date.now() - arrived > 6000) maybe(); };
  const deep = () => { if (!buy && Date.now() - arrived > 9000 && scrollY > innerHeight * 1.6) maybe(); };
  const timer = buy ? setTimeout(maybe, 45000) : 0;
  const stop = () => { clearTimeout(timer); document.removeEventListener('mouseout', leaving); removeEventListener('scroll', deep); };
  document.addEventListener('mouseout', leaving);
  addEventListener('scroll', deep, { passive: true });
}

/* ---------- Refund survey ---------- */
const survey = $('.survey');
survey?.addEventListener('change', () => { $('[data-reaction]').hidden = survey.reaction.value !== 'yes'; });
survey?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const error = $('.offer-error', survey), btn = $('.btn', survey), data = new FormData(survey);
  const answers = { ...Object.fromEntries(data), products: data.getAll('products') };
  const bad = cleanRefund(answers).error;
  error.textContent = bad ?? '';
  if (bad) return;
  const demo = 'preview' in document.documentElement.dataset;
  if (!demo) {
    btn.disabled = true;
    try {
      const res = await fetch('/api/refund', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(answers) });
      const out = await res.json();
      if (!res.ok) throw new Error(out.error);
    } catch (err) {
      error.textContent = err instanceof TypeError || err instanceof SyntaxError ? 'We couldn’t send that. Check your connection and try again.' : err.message;
      btn.disabled = false;
      return;
    }
  }
  $('[data-refund]').innerHTML = `<h1 tabindex="-1">Got it. Thank you.</h1><p class="lede">We’ll match this to your order. If it’s your first refund and within ${GUARANTEE.days} days of delivery, we’ll refund the card you paid with, up to ${money(GUARANTEE.max)}. The package is yours to keep.</p>${demo ? '<p class="small">This is a preview, so nothing was sent.</p>' : ''}`;
  $('[data-refund] h1').focus();
  scrollTo({ top: 0 });
});
