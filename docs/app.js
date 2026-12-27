(() => {
'use strict';

const C = {
  vellum: '#F4F1EA', sheet: '#FFFFFF', ink: '#141413', graphite: '#4A4945',
  red: '#D9381E', blue: '#164BD8', green: '#126E45', hair: '#CBC6BA',
};
const TAU = Math.PI * 2;
const REPO = 'https://github.com/TheLarkInn/regular-and-biregular-cage-records/';
const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
const still = () => motionQuery.matches;

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const fmt = n => n.toLocaleString('en-US');
const minus = n => '\u2212' + fmt(Math.abs(n));
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 4);
const easeInOut = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const approach = (x, target, dt, rate = 9) => {
  const next = still() ? target : target + (x - target) * Math.exp(-rate * dt / 1000);
  return Math.abs(next - target) < .001 ? target : next;
};
function rng(seed) {
  let a = seed | 0;
  return () => {
    a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function verdict(el, state, message) {
  if (el.dataset.state !== state) el.dataset.state = state;
  if (el.textContent !== message) el.textContent = message;
}

/* ------------------------------------------------------------------ */
/* Canvas stages: one shared animation loop, drawn only while on screen */
/* ------------------------------------------------------------------ */

const stages = [];
let raf = 0, lastTick = 0;
function kick() { if (!raf) raf = requestAnimationFrame(tick); }
function tick(now) {
  raf = 0;
  const dt = clamp(now - lastTick, 0, 48);
  lastTick = now;
  let again = false;
  for (const s of stages) {
    if (!s.visible || !s.w) continue;
    const live = s.update(now, dt);
    if (live || s.dirty) {
      s.dirty = false;
      s.ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0);
      s.ctx.clearRect(0, 0, s.w, s.h);
      s.ctx.lineCap = 'round';
      s.ctx.lineJoin = 'round';
      s.render(s.ctx, s.w, s.h, now);
    }
    again = again || live || s.dirty;
  }
  if (again) kick();
}
function makeStage(canvas, impl) {
  const s = { canvas, ctx: canvas.getContext('2d'), w: 0, h: 0, dpr: 1, visible: false, dirty: true, resized() {}, ...impl };
  s.invalidate = () => { s.dirty = true; if (s.visible) kick(); };
  const fit = () => {
    const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2.5);
    const W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    s.w = r.width; s.h = r.height; s.dpr = dpr;
    if (s.w) s.resized(s.w, s.h);
    s.invalidate();
  };
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; if (s.visible) s.invalidate(); }, { rootMargin: '80px' }).observe(canvas);
  stages.push(s);
  return s;
}
const at = (canvas, e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };

/* Drawing vocabulary */
const MONO = (size, weight = 500) => `${weight} ${size}px "IBM Plex Mono", ui-monospace, monospace`;
const SANS = (size, weight = 500) => `${weight} ${size}px "Space Grotesk", Arial, sans-serif`;
function text(ctx, str, x, y, { font = MONO(12), color = C.graphite, align = 'center', halo = null, haloWidth = 5 } = {}) {
  ctx.font = font; ctx.textAlign = align; ctx.textBaseline = 'middle';
  if (halo) { ctx.strokeStyle = halo; ctx.lineWidth = haloWidth; ctx.setLineDash([]); ctx.strokeText(str, x, y); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
function chip(ctx, str, x, y, bg, size, w) {
  ctx.font = SANS(size, 600);
  const tw = ctx.measureText(str).width + 20, th = size + 15, left = clamp(x - tw / 2, 6, w - tw - 6);
  ctx.fillStyle = bg; ctx.fillRect(left, y - th / 2, tw, th);
  text(ctx, str, left + tw / 2, y + 1, { font: SANS(size, 600), color: '#fff' });
}
function pen(ctx, color, width, dash = []) { ctx.strokeStyle = color; ctx.lineWidth = width; ctx.setLineDash(dash); }
function line(ctx, x1, y1, x2, y2) { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }
function dot(ctx, x, y, r) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); }
function square(ctx, x, y, s) { ctx.beginPath(); ctx.rect(x - s, y - s, 2 * s, 2 * s); }
function centerLines(ctx, x, y, rx, ry) {
  pen(ctx, C.ink, 1, [18, 5, 3, 5]); ctx.globalAlpha = .28;
  line(ctx, x, y - ry, x, y + ry); line(ctx, x - rx, y, x + rx, y);
  ctx.globalAlpha = 1;
}
function hatch(ctx, path, x, y, r, color, gap = 5) {
  ctx.save();
  path(); ctx.clip();
  pen(ctx, color, 1);
  ctx.beginPath();
  for (let i = -2 * r; i <= 2 * r; i += gap) { ctx.moveTo(x + i - r, y + r); ctx.lineTo(x + i + r, y - r); }
  ctx.stroke();
  ctx.restore();
}
function polyline(ctx, pts, t = 1) {
  if (pts.length < 2) return;
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = seg.reduce((a, b) => a + b, 0) * clamp(t, 0, 1);
  ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length && left > 0; i++) {
    const f = Math.min(1, left / (seg[i - 1] || 1));
    ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f));
    left -= seg[i - 1];
  }
  ctx.stroke();
}
function curve(p, c, q, n = 28) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = (1 - t) * (1 - t), b = 2 * t * (1 - t), d = t * t;
    out.push([a * p[0] + b * c[0] + d * q[0], a * p[1] + b * c[1] + d * q[1]]);
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Moore tree                                                           */
/* ------------------------------------------------------------------ */

function mooreTree(k, g) {
  // Odd girth grows the tree from a vertex, even girth from an edge, so the
  // vertex count equals the Moore bound in both cases.
  const D = (g - 1) >> 1, even = g % 2 === 0;
  const parent = [], depth = [], first = [], count = [];
  const add = (p, d) => { parent.push(p); depth.push(d); first.push(0); count.push(0); return parent.length - 1; };
  let frontier = even ? [add(-1, 0), add(-1, 0)] : [add(-1, 0)];
  const layers = [frontier];
  for (let d = 1; d <= D; d++) {
    const next = [];
    for (const v of frontier) {
      const c = !even && d === 1 ? k : k - 1;
      first[v] = parent.length; count[v] = c;
      for (let i = 0; i < c; i++) next.push(add(v, d));
    }
    layers.push(frontier = next);
  }
  const n = parent.length, leaves = frontier, theta = new Float64Array(n);
  leaves.forEach((v, i) => { theta[v] = TAU * (i + .5) / leaves.length - Math.PI / 2; });
  for (let v = n - 1; v >= 0; v--) if (count[v]) theta[v] = (theta[first[v]] + theta[first[v] + count[v] - 1]) / 2;
  const extra = Array.from({ length: n }, () => []);
  const dist = new Int32Array(n), prev = new Int32Array(n), queue = new Int32Array(n);
  function search(from, limit = Infinity) {
    dist.fill(-1); dist[from] = 0; prev[from] = -1;
    let head = 0, tail = 0; queue[tail++] = from;
    while (head < tail) {
      const u = queue[head++], du = dist[u] + 1;
      if (du > limit) break;
      const visit = w => { if (dist[w] < 0) { dist[w] = du; prev[w] = u; queue[tail++] = w; } };
      if (parent[u] >= 0) visit(parent[u]); else if (even) visit(1 - u);
      for (let i = 0; i < count[u]; i++) visit(first[u] + i);
      for (const w of extra[u]) visit(w);
    }
  }
  return {
    k, g, D, even, n, parent, depth, first, count, layers, leaves, theta, extra,
    open: v => k - 1 - extra[v].length,
    path(a, b) { search(a); const p = [b]; while (p[p.length - 1] !== a) p.push(prev[p[p.length - 1]]); return p.reverse(); },
    partners(a) { search(a, g - 2); return leaves.filter(v => dist[v] < 0 && this.open(v) > 0); },
    join(a, b) { extra[a].push(b); extra[b].push(a); },
    clear() { for (const e of extra) e.length = 0; },
  };
}

const MOORE_GRAPHS = {
  '3,5': 'the Petersen graph', '3,6': 'the Heawood graph', '3,8': 'the Tutte\u2013Coxeter graph',
  '4,6': 'the incidence graph of a projective plane of order 3', '5,6': 'the incidence graph of a projective plane of order 4', '6,6': 'the incidence graph of a projective plane of order 5',
  '4,8': 'the incidence graph of a generalized quadrangle of order 3', '5,8': 'the incidence graph of a generalized quadrangle of order 4', '6,8': 'the incidence graph of a generalized quadrangle of order 5',
};

function heroFigure() {
  const canvas = $('#moore'), out = $('#moore-readout'), dock = $('.hero .dock');
  const kIn = $('#moore-k'), gIn = $('#moore-g');
  const rand = rng(20261227), SHOW = 3000;
  let T, grow = 0, growFrom = 0, growStart = 0, rot = 0, spin = 1;
  let chords = [], test = null, picked = -1, hover = -1, cursor = -1;
  let demo = true, demoNext = 0, demoStep = 0, queue = [], queueNext = 0, whenFilled = null;
  let cx = 0, cy = 0, R = 0, wide = false;

  const openEnds = () => T.leaves.reduce((s, v) => s + T.open(v), 0);
  function describe() {
    verdict(out, 'idle', `All ${fmt(T.n)} vertices must be different, so no (${T.k}, ${T.g})-graph is smaller. Pick two leaves to join them.`);
  }
  function rebuild(from) {
    T = mooreTree(+kIn.value, +gIn.value);
    $('#moore-k-out').textContent = T.k; $('#moore-g-out').textContent = T.g;
    chords = []; test = null; picked = hover = cursor = -1; queue = [];
    growFrom = clamp(from, 0, T.D); growStart = performance.now(); grow = still() ? T.D : growFrom;
    demoNext = growStart + 2100; demoStep = 0;
    describe(); stage.invalidate();
  }
  function takeOver() { if (demo) { demo = false; out.setAttribute('aria-live', 'polite'); } }
  const radius = d => T.even ? R * (.075 + .925 * d / T.D) : R * d / T.D;
  const pos = v => { const r = radius(T.depth[v]), a = T.theta[v] + rot; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  function chordPts(a, b) {
    const p = pos(a), q = pos(b);
    let gap = Math.abs(T.theta[a] - T.theta[b]); gap = Math.min(gap, TAU - gap);
    const mid = Math.atan2((p[1] + q[1]) / 2 - cy, (p[0] + q[0]) / 2 - cx);
    const r = gap < .5 ? R * (1.04 + gap * .22) : R * lerp(.72, 0, clamp((gap - .5) / 2.4, 0, 1));
    return curve(p, [cx + r * Math.cos(mid), cy + r * Math.sin(mid)], q);
  }
  function run(a, b) {
    const path = T.path(a, b);
    test = { a, b, path, len: path.length, legal: path.length >= T.g, start: performance.now(), told: false };
    picked = hover = -1;
    stage.invalidate();
  }
  function settle(t) {
    if (!t.legal) { verdict(out, 'bad', `This edge closes a cycle of length ${t.len}. That is shorter than ${T.g}, so the edge is forbidden.`); return; }
    T.join(t.a, t.b); chords.push([t.a, t.b]);
    if (!openEnds()) complete();
    else verdict(out, 'good', `The shortest cycle through this edge has length ${t.len}. That equals the girth, so the edge is legal.`);
  }
  function complete() {
    const known = MOORE_GRAPHS[`${T.k},${T.g}`];
    verdict(out, 'good', `Every vertex has degree ${T.k} and the girth is ${T.g}. This is ${known ? `${known}, a cage` : 'a cage'} with ${T.n} vertices.`);
  }
  function pickShort() {
    const pool = T.leaves.filter(v => T.open(v) > 0);
    for (let i = 0; i < 60 && pool.length; i++) {
      const a = pool[Math.floor(rand() * pool.length)];
      let top = a; for (let j = 1 + Math.floor(rand() * Math.max(1, T.D - 1)); j > 0 && T.parent[top] >= 0; j--) top = T.parent[top];
      let b = top; while (T.count[b]) b = T.first[b] + Math.floor(rand() * T.count[b]);
      if (a !== b && !T.extra[a].includes(b) && T.path(a, b).length < T.g) return [a, b];
    }
    return null;
  }
  function pickLegal() {
    const pool = T.leaves.filter(v => T.open(v) > 0);
    for (let i = 0; i < 40 && pool.length; i++) {
      const a = pool.splice(Math.floor(rand() * pool.length), 1)[0], c = T.partners(a);
      if (c.length) return [a, c[Math.floor(rand() * c.length)]];
    }
    return null;
  }
  function planFill() {
    const kept = chords.slice(), restore = () => { T.clear(); for (const [a, b] of kept) T.join(a, b); };
    const goal = T.leaves.length * (T.k - 1) / 2 - kept.length, until = performance.now() + 220;
    let best = [];
    do {
      restore();
      const made = [];
      let active = T.leaves.filter(v => T.open(v) > 0);
      while (active.length) {
        let a = -1, options = null;
        if (T.n <= 90) {
          for (const v of active) {
            const c = T.partners(v);
            if (c.length && (!options || c.length < options.length || (c.length === options.length && rand() < .3))) { a = v; options = c; }
          }
          if (!options) break;
        } else {
          a = active[Math.floor(rand() * active.length)]; options = T.partners(a);
          if (!options.length) { active = active.filter(v => v !== a); continue; }
        }
        const b = options[Math.floor(rand() * options.length)];
        T.join(a, b); made.push([a, b]);
        active = active.filter(v => T.open(v) > 0);
      }
      if (made.length > best.length) best = made;
    } while (best.length < goal && performance.now() < until);
    restore();
    return best;
  }

  const stage = makeStage(canvas, {
    resized(w, h) {
      wide = innerWidth > 860;
      if (wide) {
        const free = h - dock.offsetHeight;
        cx = w * .7; cy = free * .5; R = Math.min(free * .45, w * .272);
      } else { cx = w / 2; cy = h / 2; R = Math.min(w, h) * .44; }
    },
    update(now, dt) {
      let live = false;
      if (grow < T.D) {
        const t = (now - growStart) / (380 + 300 * (T.D - growFrom));
        grow = t >= 1 ? T.D : lerp(growFrom, T.D, easeInOut(t)); live = true;
      }
      if (queue.length) {
        live = true;
        if (now > queueNext) {
          for (const [a, b] of queue.splice(0, Math.max(1, Math.ceil(queue.length / 60)))) { T.join(a, b); chords.push([a, b]); }
          queueNext = now + 34;
          if (!queue.length) whenFilled();
        }
      }
      if (test) {
        const age = now - test.start;
        if (!test.told && age > (still() ? -1 : 620)) { test.told = true; settle(test); }
        if (age > SHOW) { test = null; if (demo) describe(); }
        live = true;
      }
      if (demo && !still() && grow >= T.D && !test && now > demoNext) {
        if (demoStep >= 9) { T.clear(); chords = []; demoStep = 0; }
        const pair = demoStep % 3 === 0 ? pickShort() : pickLegal();
        demoStep++; demoNext = now + 3300;
        if (pair) run(...pair);
      }
      if (!still()) {
        spin = approach(spin, picked >= 0 || hover >= 0 ? 0 : 1, dt, 6);
        rot += spin * dt * .000018; live = true;
      }
      return live;
    },
    render(ctx, w, h, now) {
      const spacing = TAU * R / T.leaves.length;
      pen(ctx, C.ink, 1, [22, 5, 3, 5]); ctx.globalAlpha = .3;
      line(ctx, cx, 0, cx, h); line(ctx, wide ? cx - R - 46 : 0, cy, w, cy);
      for (let d = 1; d <= T.D; d++) {
        pen(ctx, C.ink, 1, d === T.D ? [] : [1, 5]); ctx.globalAlpha = d === T.D ? .2 : .42;
        dot(ctx, cx, cy, radius(d)); ctx.stroke();
      }
      ctx.globalAlpha = 1;

      if (T.even) { pen(ctx, C.ink, 3.2); line(ctx, ...pos(0), ...pos(1)); }
      for (let d = 1; d <= T.D && d - 1 < grow; d++) {
        const f = clamp(grow - d + 1, 0, 1);
        pen(ctx, C.ink, Math.max(.55, Math.min(lerp(3, .95, d / T.D), TAU * radius(d) / T.layers[d].length * .3)));
        ctx.beginPath();
        for (const v of T.layers[d]) {
          const p = pos(T.parent[v]), q = pos(v);
          ctx.moveTo(p[0], p[1]); ctx.lineTo(lerp(p[0], q[0], f), lerp(p[1], q[1], f));
        }
        ctx.stroke();
      }
      if (grow >= T.D && spacing > 9) {
        pen(ctx, C.graphite, 1); ctx.beginPath();
        const len = Math.min(11, spacing * .55);
        for (const v of T.leaves) {
          const [x, y] = pos(v), m = T.open(v);
          for (let i = 0; i < m; i++) {
            const b = T.theta[v] + rot + (i - (m - 1) / 2) * .5;
            ctx.moveTo(x + 4 * Math.cos(b), y + 4 * Math.sin(b)); ctx.lineTo(x + (4 + len) * Math.cos(b), y + (4 + len) * Math.sin(b));
          }
        }
        ctx.stroke();
      }
      const many = chords.length > 260;
      pen(ctx, C.green, many ? .6 : 1.3); ctx.globalAlpha = many ? .5 : .85;
      for (const [a, b] of chords) polyline(ctx, chordPts(a, b));
      ctx.globalAlpha = 1;

      const age = test ? (still() ? 1500 : now - test.start) : 0, fade = clamp((SHOW - age) / 350, 0, 1), tone = test && test.legal ? C.green : C.red;
      if (test) {
        ctx.globalAlpha = fade;
        pen(ctx, age < 620 ? C.ink : tone, 3.4); polyline(ctx, chordPts(test.a, test.b), easeOut(age / 340));
        if (age > 300) { pen(ctx, tone, 4.6); polyline(ctx, test.path.map(pos).reverse(), easeInOut((age - 300) / 420)); }
        ctx.globalAlpha = 1;
      }
      for (let d = 0; d <= T.D && d <= grow + .01; d++) {
        const s = d ? TAU * radius(d) / T.layers[d].length : 60, r = clamp(Math.min(lerp(6.5, 3.6, d / T.D), s * .3), .7, 7);
        ctx.fillStyle = d === T.D ? C.ink : C.vellum;
        pen(ctx, C.ink, r > 2.5 ? 1.6 : .8); ctx.beginPath();
        for (const v of T.layers[d]) { const [x, y] = pos(v); ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); }
        ctx.fill(); if (r > 1.6) ctx.stroke();
      }
      if (test && age > 700) {
        ctx.globalAlpha = fade; ctx.fillStyle = tone;
        for (const v of test.path) { dot(ctx, ...pos(v), 5); ctx.fill(); }
        const pts = chordPts(test.a, test.b), m = pts[pts.length >> 1];
        chip(ctx, `${test.len}-cycle, ${test.legal ? 'legal' : 'too short'}`, m[0], m[1], tone, 15, w);
        ctx.globalAlpha = 1;
      }
      if (picked >= 0 && hover >= 0 && hover !== picked) { pen(ctx, C.blue, 2, [6, 5]); polyline(ctx, chordPts(picked, hover)); }
      for (const v of [picked, hover]) if (v >= 0) {
        const [x, y] = pos(v);
        pen(ctx, C.blue, 2); dot(ctx, x, y, 9); ctx.stroke();
        if (v === picked) { ctx.fillStyle = C.blue; dot(ctx, x, y, 4.5); ctx.fill(); }
      }
      for (let d = 1; d < T.D && d <= grow; d++) {
        text(ctx, String(d), cx + radius(d) * Math.cos(rot - Math.PI / 2), cy + radius(d) * Math.sin(rot - Math.PI / 2), { halo: C.vellum, haloWidth: 7, color: C.ink, font: MONO(12, 600) });
      }
      const dx = cx + R + 34;
      if (wide && w - dx > 44) {
        pen(ctx, C.ink, 1); line(ctx, dx, cy, dx, cy - R);
        for (const y of [cy, cy - R]) { line(ctx, dx - 6, y + 6, dx + 6, y - 6); line(ctx, dx - 12, y, dx + 10, y); }
        ctx.save(); ctx.translate(dx + 18, cy - R / 2); ctx.rotate(-Math.PI / 2);
        text(ctx, `depth ${T.D}`, 0, 0, { color: C.ink, font: MONO(13) });
        ctx.restore();
      }
    },
  });

  function nearest(e) {
    const [x, y] = at(canvas, e), r = Math.hypot(x - cx, y - cy), L = T.leaves.length;
    if (r < R * .58 || r > R * 1.3 || grow < T.D) return -1;
    const a = (((Math.atan2(y - cy, x - cx) - rot + Math.PI / 2) % TAU) + TAU) % TAU;
    return T.leaves[Math.floor(a / TAU * L) % L];
  }
  function choose(v) {
    if (v < 0) return;
    takeOver();
    if (test) { if (!test.told) return; test = null; }
    if (T.open(v) <= 0) verdict(out, 'idle', `That leaf already has degree ${T.k}. Pick another one.`);
    else if (picked < 0) { picked = v; verdict(out, 'idle', 'Now pick the second leaf.'); }
    else if (picked === v) { picked = -1; describe(); }
    else if (T.extra[picked].includes(v)) verdict(out, 'idle', 'Those two leaves are already joined. Pick another one.');
    else run(picked, v);
    stage.invalidate();
  }
  canvas.addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; const v = nearest(e); if (v !== hover) { hover = v; stage.invalidate(); } });
  canvas.addEventListener('pointerleave', () => { hover = -1; stage.invalidate(); });
  canvas.addEventListener('click', e => choose(nearest(e)));
  canvas.addEventListener('keydown', e => {
    const L = T.leaves.length;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      takeOver();
      cursor = cursor < 0 ? 0 : (cursor + (e.key === 'ArrowRight' ? 1 : L - 1)) % L;
      hover = T.leaves[cursor];
    } else if (e.key === 'Enter' || e.key === ' ') { if (cursor >= 0) choose(T.leaves[cursor]); }
    else if (e.key === 'Escape') { picked = hover = -1; describe(); }
    else return;
    e.preventDefault(); stage.invalidate();
  });
  canvas.addEventListener('blur', () => { hover = -1; stage.invalidate(); });
  kIn.addEventListener('input', () => { takeOver(); rebuild(1); });
  gIn.addEventListener('input', () => { takeOver(); rebuild(Math.min(T.D, (+gIn.value - 1) >> 1) - 1); });
  const command = (id, act) => $(id).addEventListener('click', () => { takeOver(); test = null; queue = []; picked = -1; act(); stage.invalidate(); });
  command('#moore-bad', () => { const p = pickShort(); if (p) run(...p); else verdict(out, 'idle', 'No open leaves are left. Clear the edges to start again.'); });
  command('#moore-good', () => { const p = pickLegal(); if (p) run(...p); else verdict(out, 'idle', 'No legal edge is left. Clear the edges to start again.'); });
  command('#moore-clear', () => { T.clear(); chords = []; describe(); });
  command('#moore-fill', () => {
    queue = planFill();
    whenFilled = () => {
      if (!openEnds()) complete();
      else verdict(out, 'bad', `Stuck with ${fmt(openEnds())} loose ends and no legal edge left. Most cages need more vertices than this tree.`);
    };
    verdict(out, 'idle', 'Adding legal edges until none are left.');
    if (still()) for (const [a, b] of queue.splice(0)) { T.join(a, b); chords.push([a, b]); }
    if (!queue.length) whenFilled();
  });
  rebuild(0);
}

/* ------------------------------------------------------------------ */
/* Four excision methods on one canvas                                  */
/* ------------------------------------------------------------------ */

function labFigure() {
  const canvas = $('#excision'), status = $('#lab-status');
  const tabs = $$('.tabs [role=tab]'), panes = $$('.pane');
  let active = 0, entered = 0;

  const cam = { yaw: .5, pitch: .46, vy: 0, drag: null };
  function projector(ox, oy, scale) {
    const cy = Math.cos(cam.yaw), sy = Math.sin(cam.yaw), cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
    return (x, y, z) => {
      const X = x * cy - y * sy, Y = x * sy + y * cy, depth = Y * cp - z * sp, s = 6.5 / (6.5 + depth);
      return [ox + X * scale * s, oy - (z * cp + Y * sp) * scale * s, depth];
    };
  }
  function loop(ctx, f, n) {
    ctx.beginPath();
    for (let i = 0; i <= n; i++) { const p = f(i * TAU / n); i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }
    ctx.stroke();
  }
  const title = { font: SANS(15), color: C.ink, halo: C.sheet };

  /* Chord triangles: three deleted vertices on a 12-cycle */
  const triangle = (() => {
    const on = [false, false, false], amt = [0, 0, 0], boxes = $$('[data-chord]'), sequence = [0, 1, 2, 3, 3, 2];
    let auto = true, autoNext = 0, autoStep = 0, hits = [], pulse = 0;
    const total = () => on.filter(Boolean).length;
    function say() {
      const m = total();
      boxes.forEach((b, i) => { b.checked = on[i]; });
      if (m === 3) verdict(status, 'bad', 'Three chords: a 9-cycle on the left, a triangle on the right. Forbidden at girth 10.');
      else if (m) verdict(status, 'good', `${m === 1 ? 'One chord' : 'Two chords'}: the ring has length ${12 - m}. Legal at girth 10, and there is no triangle.`);
      else verdict(status, 'idle', 'No chords: a 12-cycle of the hexagon.');
    }
    function set(i, v) { auto = false; on[i] = v; say(); stage.invalidate(); }
    boxes.forEach((b, i) => b.addEventListener('change', () => set(i, b.checked)));
    const hit = (x, y) => hits.find(q => Math.hypot(q[0] - x, q[1] - y) < 28);
    return {
      label: 'A 12-cycle with three deletable vertices beside a graph with one node per chord. With all three chords in place the ring is a 9-cycle and the nodes form a triangle.',
      enter(now) { autoNext = now + 1100; if (still() && auto) on.fill(true); say(); },
      click(x, y) { const h = hit(x, y); if (h) set(h[2], !on[h[2]]); },
      hot: hit,
      update(now, dt) {
        if (auto && !still() && now > autoNext) {
          autoStep = (autoStep + 1) % sequence.length; autoNext = now + (sequence[autoStep] === 3 ? 2400 : 1500);
          on.forEach((_, i) => { on[i] = i < sequence[autoStep]; });
          say();
        }
        amt.forEach((a, i) => { amt[i] = approach(a, on[i] ? 1 : 0, dt, 7); });
        pulse += dt / 420;
        return !still();
      },
      render(ctx, w, h) {
        const wide = w > 620, RR = wide ? Math.min(h * .3, w * .2) : Math.min(w * .29, h * .2), rr = RR * (wide ? .62 : .5);
        const [ax, ay, bx, by] = wide ? [w * .33, h * .53, w * .8, h * .53] : [w * .5, h * .32, w * .5, h * .81];
        const m = total(), tone = m === 3 ? C.red : m ? C.green : C.ink;
        const slot = i => i % 4 === 0 ? i / 4 : -1;
        const ang = [0];
        for (let i = 0; i < 12; i++) { const j = Math.max(slot(i), slot((i + 1) % 12)); ang.push(ang[i] + (j >= 0 ? 1 - amt[j] / 2 : 1)); }
        const lift = i => slot(i) >= 0 ? 1 + .36 * amt[slot(i)] : 1;
        const pt = (i, r = 1) => { const a = ang[i] * TAU / ang[12] - Math.PI / 2; return [ax + RR * r * Math.cos(a), ay + RR * r * Math.sin(a)]; };
        const node = i => { const a = i * TAU / 3 - Math.PI / 2; return [bx + rr * Math.cos(a), by + rr * Math.sin(a)]; };
        centerLines(ctx, ax, ay, RR * 1.5, RR * 1.48);

        hits = [];
        for (let i = 0; i < 3; i++) {
          const p = pt(i * 4), q = node(i);
          if (amt[i] > .02) { pen(ctx, C.blue, 1, [2, 5]); ctx.globalAlpha = amt[i] * .75; line(ctx, ...p, ...q); ctx.globalAlpha = 1; }
          hits.push([...pt(i * 4, lift(i * 4)), i], [...p, i], [...q, i]);
        }
        for (let i = 0; i < 12; i++) {
          const j = Math.max(slot(i), slot((i + 1) % 12));
          if (j >= 0 && amt[j] > .02) pen(ctx, C.red, 1.4, [4, 4]); else pen(ctx, tone, m === 3 ? 5 : 3);
          line(ctx, ...pt(i, lift(i)), ...pt((i + 1) % 12, lift((i + 1) % 12)));
        }
        for (let i = 0; i < 3; i++) if (amt[i] > .02) {
          const p = pt((i * 4 + 11) % 12), q = pt(i * 4 + 1), mid = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
          pen(ctx, C.blue, 5);
          for (const e of [p, q]) line(ctx, ...e, lerp(e[0], mid[0], amt[i]), lerp(e[1], mid[1], amt[i]));
        }
        if (!still()) {
          const ring = []; for (let i = 0; i < 12; i++) if (slot(i) < 0 || !on[slot(i)]) ring.push(pt(i));
          const u = pulse % ring.length, i = Math.floor(u), f = easeInOut(u - i), p = ring[i], q = ring[(i + 1) % ring.length];
          ctx.fillStyle = tone; dot(ctx, lerp(p[0], q[0], f), lerp(p[1], q[1], f), 10); ctx.fill();
        }
        for (let i = 0; i < 12; i++) {
          const j = slot(i), [x, y] = pt(i, lift(i)), gone = j >= 0 && amt[j] > .3;
          const shape = () => i % 2 ? square(ctx, x, y, 7) : dot(ctx, x, y, 8);
          shape(); ctx.fillStyle = C.sheet; ctx.fill();
          if (gone) hatch(ctx, shape, x, y, 9, C.red, 4);
          pen(ctx, gone ? C.red : C.ink, 2); shape(); ctx.stroke();
          if (j >= 0) text(ctx, String(j + 1), ...pt(i, lift(i) + .2), { font: MONO(14, 600), color: C.ink });
        }
        text(ctx, String(12 - m), ax, ay + 2, { font: SANS(RR * .62), color: tone, halo: C.sheet, haloWidth: 14 });

        const full = Math.min(...amt);
        if (full > .5) {
          const tri = () => { ctx.beginPath(); for (let i = 0; i < 3; i++) i ? ctx.lineTo(...node(i)) : ctx.moveTo(...node(i)); ctx.closePath(); };
          ctx.globalAlpha = (full - .5) * 2; hatch(ctx, tri, bx, by, rr * 1.2, C.red, 8); ctx.globalAlpha = 1;
        }
        for (let i = 0; i < 3; i++) {
          const j = (i + 1) % 3, p = node(i), q = node(j), t = Math.min(amt[i], amt[j]);
          pen(ctx, C.hair, 1.4, [3, 5]); line(ctx, ...p, ...q);
          if (t > .02) { pen(ctx, m === 3 ? C.red : C.blue, m === 3 ? 5 : 3); line(ctx, ...p, lerp(p[0], q[0], t), lerp(p[1], q[1], t)); }
        }
        for (let i = 0; i < 3; i++) {
          const [x, y] = node(i);
          square(ctx, x, y, 15); ctx.fillStyle = on[i] ? C.blue : C.sheet; ctx.fill(); pen(ctx, on[i] ? C.blue : C.ink, 1.6); ctx.stroke();
          text(ctx, String(i + 1), x, y + 1, { font: MONO(14, 600), color: on[i] ? '#fff' : C.ink });
        }
        text(ctx, 'Ring in the cut hexagon', ax, wide ? 32 : 20, title);
        text(ctx, 'Quotient graph on chords', bx, wide ? 32 : h * .645, title);
      },
    };
  })();

  /* Odd degree: parity of loose ends */
  const parity = (() => {
    let motif = 'euler', k = 17, start = 0, manual = false;
    const SHAPES = {
      de: { nodes: [[-2.55, -.95], [-.98, .5], [.98, -.5], [2.55, .95]], edges: [[0, 1, 0], [1, 2, .2], [1, 2, -.2], [2, 3, 0]], span: [7.7, 4.4] },
      euler: { nodes: [[-1.15, -1.02], [1.15, -1.02], [1.15, 1.02], [-1.15, 1.02]], edges: [[0, 1, 0], [1, 2, 0], [2, 3, 0], [3, 0, 0]], span: [4.9, 4.7] },
    };
    function fans() {
      const M = SHAPES[motif];
      return M.nodes.map((p, i) => {
        const near = M.edges.filter(e => e[0] === i || e[1] === i).map(e => M.nodes[e[0] === i ? e[1] : e[0]]);
        const dirs = [...new Set(near.map(o => Math.atan2(o[1] - p[1], o[0] - p[0])))].sort((x, y) => x - y);
        const pad = .4, need = k - near.length;
        const arcs = dirs.map((d, j) => ({ from: d + pad, len: (j + 1 < dirs.length ? dirs[j + 1] : dirs[0] + TAU) - d - 2 * pad })).filter(a => a.len > 1);
        const sum = arcs.reduce((s, a) => s + a.len, 0);
        let left = need;
        arcs.forEach((a, j) => { a.n = j === arcs.length - 1 ? left : 2 * Math.round(need * a.len / sum / 2); left -= a.n; });
        return { p, deg: near.length, need, arcs };
      });
    }
    function say() {
      const F = fans(), list = F.map(f => f.need).join(', ');
      if (F.some(f => f.need % 2)) verdict(status, 'bad', `Loose ends at the four deleted vertices: ${list}. One is left over at each, so the degree cannot be repaired.`);
      else verdict(status, 'good', `Loose ends at the four deleted vertices: ${list}. All of them pair, so every vertex keeps degree ${k}.`);
    }
    function change() { start = performance.now(); say(); stage.invalidate(); }
    $$('[name=motif]').forEach(r => r.addEventListener('change', () => { manual = true; motif = r.value; change(); }));
    $$('[name=parity-k]').forEach(r => r.addEventListener('change', () => { manual = true; k = +r.value; change(); }));
    return {
      label: 'Four deleted vertices with their loose ends fanned out. Paired ends are joined by blue arcs. Any unpaired end is red.',
      enter: change,
      update(now) {
        if (!manual && !still() && now - start > 4600) { motif = motif === 'de' ? 'euler' : 'de'; $(`[name=motif][value=${motif}]`).checked = true; change(); }
        return !still();
      },
      render(ctx, w, h, now) {
        const M = SHAPES[motif], F = fans(), age = still() ? 1e5 : now - start;
        const turned = w < 620 && motif === 'de', span = turned ? [M.span[1], M.span[0]] : M.span, extra = turned ? Math.PI / 2 : 0;
        const u = Math.min(w / span[0], h / span[1]), X = p => turned ? [w / 2 - p[1] * u, h / 2 + p[0] * u] : [w / 2 + p[0] * u, h / 2 + p[1] * u];
        const r1 = u * .9, fan = easeOut(age / 620), rim = lerp(16, r1, fan);
        pen(ctx, C.red, 2, [5, 5]);
        for (const [a, b, bend] of M.edges) {
          const p = X(M.nodes[a]), q = X(M.nodes[b]);
          polyline(ctx, curve(p, [(p[0] + q[0]) / 2 - (q[1] - p[1]) * bend, (p[1] + q[1]) / 2 + (q[0] - p[0]) * bend], q));
        }
        let order = 0;
        for (const f of F) {
          const [x, y] = X(f.p), ray = (t, r) => [x + r * Math.cos(t), y + r * Math.sin(t)];
          for (const a of f.arcs) {
            const ends = Array.from({ length: a.n }, (_, i) => a.from + extra + (i + .5) * a.len / a.n);
            const lone = a.n % 2 ? ends.splice(ends.length >> 1, 1)[0] : null;
            pen(ctx, C.ink, 1.3); ctx.beginPath();
            for (const t of ends) { ctx.moveTo(...ray(t, 16)); ctx.lineTo(...ray(t, rim)); }
            ctx.stroke();
            for (let i = 0; i < ends.length; i += 2) {
              const grown = easeOut((age - 640 - order++ * 26) / 260);
              if (grown <= 0) continue;
              const s = ends[i], e = ends[i + 1];
              pen(ctx, C.blue, 2.8);
              polyline(ctx, curve(ray(s, r1), ray((s + e) / 2, r1 * (1 + (e - s) * .95)), ray(e, r1), 14), grown);
            }
            ctx.fillStyle = C.ink;
            for (const t of ends) { dot(ctx, ...ray(t, rim), 3); ctx.fill(); }
            if (lone !== null) {
              const beat = still() ? .5 : .5 + .5 * Math.sin(now / 260), late = clamp((age - 1100) / 300, 0, 1), tip = ray(lone, rim);
              pen(ctx, late ? C.red : C.ink, 1.3 + 2 * late); line(ctx, ...ray(lone, 16), ...tip);
              ctx.fillStyle = late ? C.red : C.ink; dot(ctx, ...tip, 3 + 3 * late); ctx.fill();
              if (late) { pen(ctx, C.red, 1.6); ctx.globalAlpha = late * (1 - beat * .7); dot(ctx, ...tip, 9 + 8 * beat); ctx.stroke(); ctx.globalAlpha = 1; }
            }
          }
        }
        for (const f of F) {
          const [x, y] = X(f.p), a = f.arcs.reduce((s, t) => t.len > s.len ? t : s), t = a.from + extra + a.len / 2;
          ctx.fillStyle = C.red; dot(ctx, x, y, 16); ctx.fill();
          text(ctx, String(f.deg), x, y + 1, { font: MONO(15, 600), color: '#fff' });
          text(ctx, w < 620 ? String(f.need) : `${k} \u2212 ${f.deg} = ${f.need}`, x + r1 * .58 * Math.cos(t), y + r1 * .58 * Math.sin(t), { font: MONO(13, 600), color: C.ink, halo: C.sheet, haloWidth: 9 });
        }
      },
    };
  })();

  /* Hyperplane: ruled quadric, three shells, clique search in the browser */
  const plane = (() => {
    const DATA = { 17: ['3,017,196', '\u2212224', '3,016,972', 18], 19: ['5,227,320', '\u2212250', '5,227,070', 20] };
    const SHELLS = [.62, 1.02, 1.42], H = 1.18, ST = Math.sin(.3), CT = Math.cos(.3);
    let q = 17, n, size, ok, chosen, best, tabu, fade, step, idle, next = 0, hold, psi = 0, rand;
    function build() {
      n = q + 1; size = 3 * n; rand = rng(q * 97);
      const rule = {};
      for (let a = 0; a < 3; a++) for (let b = a; b < 3; b++) for (let d = 0; d < n; d++) {
        const twin = a === b ? `${a},${b},${(n - d) % n}` : `${a},${b},${d}`;
        rule[`${a},${b},${d}`] = rule[twin] ?? rand() < .66;
      }
      ok = Array.from({ length: size }, (_, i) => Array.from({ length: size }, (_, j) => {
        if (i === j) return false;
        let a = i / n | 0, b = j / n | 0, d = (j % n - i % n + n) % n;
        if (a > b) { [a, b] = [b, a]; d = (n - d) % n; }
        return rule[`${a},${b},${d}`];
      }));
      restart();
      const [base, cut, order, k] = DATA[q];
      for (const [id, v] of [['q', q], ['base', base], ['cut', cut], ['new', order], ['k', k]]) $(`#hy-${id}`).textContent = v;
    }
    function restart() { chosen = new Array(size).fill(false); tabu = new Array(size).fill(0); fade = new Array(size).fill(-1e4); best = []; step = idle = hold = 0; }
    const members = () => chosen.flatMap((v, i) => v ? [i] : []);
    const any = a => a[Math.floor(rand() * a.length)];
    function advance(now) {
      step++;
      const cur = members(), add = [], swap = [];
      for (let v = 0; v < size; v++) {
        if (chosen[v] || tabu[v] > step) continue;
        const clash = cur.filter(u => !ok[u][v]);
        if (!clash.length) add.push(v); else if (clash.length === 1) swap.push([v, clash[0]]);
      }
      const drop = u => { chosen[u] = false; tabu[u] = step + 5 + Math.floor(rand() * 5); fade[u] = now; };
      if (add.length) chosen[any(add)] = true;
      else if (swap.length && idle % 9 < 7) { const [v, u] = any(swap); drop(u); chosen[v] = true; }
      else for (let i = 0; i < 3 && cur.length; i++) drop(cur.splice(Math.floor(rand() * cur.length), 1)[0]);
      const c = members();
      if (c.length > best.length) { best = c; idle = 0; } else idle++;
      if (idle > 90) { chosen.fill(false); for (const v of best) chosen[v] = true; hold = now; }
    }
    function say() {
      if (hold) verdict(status, 'good', `Search finished: ${best.length} compatible lines out of ${size} candidates in this small instance.`);
      else verdict(status, 'idle', `Searching: ${members().length} compatible lines now, best ${best.length}, from ${size} candidates.`);
    }
    function solve() { while (!hold) advance(1); }
    function begin() { restart(); if (still()) solve(); say(); stage.invalidate(); }
    $$('[name=hyper-q]').forEach(r => r.addEventListener('change', () => { q = +r.value; build(); begin(); }));
    $('#hyper-run').addEventListener('click', () => { rand = rng(performance.now() | 0); begin(); });
    build();
    const ruling = (a, th, s, flip) => { const k = flip ? -s : s; return [a * Math.cos(th) - k * Math.sin(th), a * Math.sin(th) + k * Math.cos(th), s]; };
    const meet = (a, th) => -a * Math.cos(th) * ST / (CT - Math.sin(th) * ST);
    return {
      orbit: true,
      label: 'A ruled hyperboloid cut by a tilted plane. Three nested rings of lines are candidates, and the lines chosen by the clique search are blue. Arrow keys rotate the view.',
      enter() { if (still()) solve(); status.setAttribute('aria-live', 'off'); say(); },
      leave() { status.setAttribute('aria-live', 'polite'); },
      update(now, dt) {
        if (still()) return false;
        if (!hold && now > next) { advance(now); next = now + 85; say(); }
        if (hold && now - hold > 4200) { restart(); say(); }
        psi += dt * .00007;
        return true;
      },
      render(ctx, w, h, now) {
        const P = projector(w / 2, h * .48, Math.min(w / 5.9, h / 4.5));
        const seg = (p, r) => { const a = P(...p), b = P(...r); line(ctx, a[0], a[1], b[0], b[1]); };
        pen(ctx, C.ink, .8); ctx.globalAlpha = .13;
        for (let i = 0; i < 48; i++) { const th = i * TAU / 48; seg(ruling(1.02, th, -H, true), ruling(1.02, th, H, true)); }
        pen(ctx, C.ink, 1); ctx.globalAlpha = .5;
        for (const z of [-H, H]) { const r = Math.hypot(1.02, z); loop(ctx, t => P(r * Math.cos(t), r * Math.sin(t), z), 72); }
        ctx.globalAlpha = 1;

        const E = 1.9, corners = [[-E, -E], [E, -E], [E, E], [-E, E]].map(([x, y]) => P(x, y, -x * ST / CT));
        ctx.beginPath(); corners.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.closePath();
        ctx.fillStyle = C.blue; ctx.globalAlpha = .07; ctx.fill(); ctx.globalAlpha = 1; pen(ctx, C.blue, 1.2); ctx.stroke();
        pen(ctx, C.blue, 1.3); for (const a of SHELLS) loop(ctx, t => P(...ruling(a, t, meet(a, t))), 90);

        const lines = Array.from({ length: size }, (_, i) => {
          const c = i / n | 0, th = (i % n) * TAU / n + c * TAU / size + psi, a = SHELLS[c];
          return { on: chosen[i], recent: 1 - (now - fade[i]) / 420, a, th, x: P(...ruling(a, th, meet(a, th))) };
        });
        const picked = lines.filter(l => l.on), tone = hold ? C.green : C.blue;
        pen(ctx, tone, 1); ctx.globalAlpha = .34; ctx.beginPath();
        picked.forEach((l, i) => { for (const o of picked.slice(i + 1)) { ctx.moveTo(l.x[0], l.x[1]); ctx.lineTo(o.x[0], o.x[1]); } });
        ctx.stroke(); ctx.globalAlpha = 1;
        for (const l of lines) {
          if (l.on) pen(ctx, tone, 3);
          else if (l.recent > 0) { pen(ctx, C.red, 2.4); ctx.globalAlpha = l.recent; }
          else { pen(ctx, C.ink, .9); ctx.globalAlpha = .34; }
          seg(ruling(l.a, l.th, -H), ruling(l.a, l.th, H)); ctx.globalAlpha = 1;
          dot(ctx, l.x[0], l.x[1], l.on ? 5 : 2.4); ctx.fillStyle = l.on ? tone : C.sheet; ctx.fill(); pen(ctx, l.on ? tone : C.ink, 1); ctx.stroke();
        }
        const low = corners.reduce((s, p) => p[1] > s[1] ? p : s);
        text(ctx, 'hyperplane', clamp(low[0], 60, w - 60), Math.min(low[1] + 16, h - 40), { font: SANS(14), color: C.blue, halo: C.sheet });
        text(ctx, 'Drag to rotate', w / 2, h - 16, { font: SANS(14), halo: C.sheet });
      },
    };
  })();

  /* Maximal torus: 15 group elements sweep two edge orbits */
  const torus = (() => {
    const N = 15, play = $('#torus-play');
    let done = 0, frac = 1, playing = true, rest = 0, touched = false;
    function say() {
      const order = fmt(1958400 - 4 * done);
      $('#to-edges').textContent = `${2 * done} of 30`; $('#to-order').textContent = order;
      if (done === N) verdict(status, 'good', 'Both orbits deleted: 30 edges, 60 vertices, order 1,958,340. The previous bound was 1,958,398.');
      else if (done) verdict(status, 'idle', `${2 * done} edges deleted by the first ${done === 1 ? 'element' : `${done} elements`} of the subgroup. Order ${order}.`);
      else verdict(status, 'idle', 'Nothing deleted yet. Order 1,958,400.');
    }
    function advance() { done = done < N ? done + 1 : 0; frac = still() || !done ? 1 : 0; rest = 0; say(); }
    function setPlay(v) { playing = v; play.textContent = v ? 'Pause' : 'Play'; stage.invalidate(); }
    play.addEventListener('click', () => { if (still()) { done = N; say(); stage.invalidate(); } else setPlay(!playing); });
    $('#torus-step').addEventListener('click', () => { touched = true; setPlay(false); advance(); });
    $('#torus-reset').addEventListener('click', () => { touched = true; setPlay(false); done = 0; frac = 1; say(); });
    return {
      orbit: true,
      label: 'A fixed 12-cycle inside two rings of 15 edges, beside a torus of 225 points whose diagonal picks which edges to delete. Arrow keys rotate the torus.',
      enter() { if (still() && !touched) { done = N; setPlay(false); } status.setAttribute('aria-live', 'off'); say(); },
      leave() { status.setAttribute('aria-live', 'polite'); },
      update(now, dt) {
        if (still()) return false;
        frac = Math.min(1, frac + dt / 340);
        if (playing) { rest += dt; if (rest > (done === N ? 3600 : done ? 520 : 1100)) advance(); }
        if (!cam.drag) cam.yaw += dt * .00012;
        return true;
      },
      render(ctx, w, h) {
        const wide = w > 620, RR = wide ? Math.min(h * .37, w * .285) : Math.min(w * .42, h * .265);
        const [ax, ay] = wide ? [w * .33, h * .5] : [w / 2, h * .325], rings = [RR * .68, RR], unit = RR * .072;
        centerLines(ctx, ax, ay, RR * 1.16, RR * 1.16);
        if (done) {
          const a0 = -Math.PI / 2 - TAU / N / 4, a1 = a0 + (done - 1 + easeInOut(frac)) * TAU / N;
          ctx.beginPath(); ctx.moveTo(ax, ay); ctx.arc(ax, ay, RR * 1.12, a0, a1); ctx.closePath();
          ctx.fillStyle = C.blue; ctx.globalAlpha = .07; ctx.fill(); ctx.globalAlpha = 1;
          if (done < N || frac < 1) { pen(ctx, C.blue, 2); line(ctx, ax, ay, ax + RR * 1.12 * Math.cos(a1), ay + RR * 1.12 * Math.sin(a1)); }
        }
        pen(ctx, C.ink, 1, [1, 5]); ctx.globalAlpha = .5; for (const r of rings) { dot(ctx, ax, ay, r); ctx.stroke(); } ctx.globalAlpha = 1;
        for (let o = 0; o < 2; o++) for (let i = 0; i < N; i++) {
          const t = (i + o * .5) * TAU / N - Math.PI / 2, cut = i < done - 1 ? 1 : i === done - 1 ? easeOut(frac) : 0;
          const u = [Math.cos(t), Math.sin(t)], off = (r, s) => [ax + u[0] * (rings[o] + r) - u[1] * s, ay + u[1] * (rings[o] + r) + u[0] * s];
          if (cut) for (const side of [-1, 1]) {
            const base = side * unit * .95, a = off(base, unit * 1.15), b = off(base, -unit * 1.15);
            pen(ctx, C.blue, 2.4); polyline(ctx, curve(a, off(base + side * unit * 1.5, 0), b, 12), cut);
            ctx.fillStyle = C.ink; for (const e of [a, b]) { dot(ctx, ...e, 2.2); ctx.fill(); }
          }
          const p = off(-unit, 0), s = off(unit, 0), e = unit * .42;
          pen(ctx, cut ? C.red : C.ink, cut ? 1.6 : 2.6, cut ? [3, 3] : []); line(ctx, ...p, ...s);
          for (const [c, shape] of [[p, () => dot(ctx, ...p, e)], [s, () => square(ctx, ...s, e)]]) {
            shape(); ctx.fillStyle = C.sheet; ctx.fill();
            if (cut) hatch(ctx, shape, ...c, e * 1.4, C.red, 3.5);
            pen(ctx, cut ? C.red : C.ink, 1.6); shape(); ctx.stroke();
          }
        }
        const ring = i => [ax + RR * .37 * Math.cos(i * TAU / 12 - Math.PI / 2), ay + RR * .37 * Math.sin(i * TAU / 12 - Math.PI / 2)];
        ctx.beginPath(); for (let i = 0; i < 12; i++) i ? ctx.lineTo(...ring(i)) : ctx.moveTo(...ring(i)); ctx.closePath();
        ctx.fillStyle = C.sheet; ctx.fill(); pen(ctx, C.ink, 4); ctx.stroke();
        for (let i = 0; i < 12; i++) { if (i % 2) square(ctx, ...ring(i), RR * .034); else dot(ctx, ...ring(i), RR * .038); ctx.fillStyle = C.sheet; ctx.fill(); pen(ctx, C.ink, 2); ctx.stroke(); }
        text(ctx, 'apartment', ax, ay - 9, { ...title, font: SANS(14) }); text(ctx, 'stays fixed', ax, ay + 9, { ...title, font: SANS(14) });

        const S = wide ? Math.min(w * .066, h * .14) : Math.min(w * .17, h * .092), tx = wide ? w * .835 : w / 2, ty = wide ? h * .5 : h * .81, P = projector(tx, ty, S);
        const T3 = (a, b) => { const r = 1.42 + .62 * Math.cos(b); return P(r * Math.cos(a), r * Math.sin(a), .62 * Math.sin(b)); };
        pen(ctx, C.ink, .8); ctx.globalAlpha = .26;
        for (let i = 0; i < N; i++) { loop(ctx, t => T3(i * TAU / N, t), 40); loop(ctx, t => T3(t, i * TAU / N), 60); }
        ctx.fillStyle = C.ink;
        for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) if (a !== b) { const p = T3(a * TAU / N, b * TAU / N); ctx.globalAlpha = p[2] > 0 ? .3 : .8; dot(ctx, p[0], p[1], 1.5); ctx.fill(); }
        ctx.globalAlpha = 1; pen(ctx, C.blue, 2.4); loop(ctx, t => T3(t, t), 90);
        for (let i = 0; i < N; i++) {
          const p = T3(i * TAU / N, i * TAU / N);
          dot(ctx, p[0], p[1], i === done - 1 ? 7.5 : 4.4); ctx.fillStyle = i < done ? C.red : C.sheet; ctx.fill(); pen(ctx, i < done ? C.red : C.blue, 1.8); ctx.stroke();
        }
        text(ctx, '225 torus elements', tx, wide ? ty + S * 2.5 : h * .97, title);
        text(ctx, 'Two edge orbits of length 15', ax, wide ? h - 26 : 16, title);
      },
    };
  })();

  const scenes = [triangle, parity, plane, torus];
  const stage = makeStage(canvas, {
    update(now, dt) {
      const gliding = !cam.drag && Math.abs(cam.vy) > .00001;
      if (gliding) { cam.yaw += cam.vy * dt; cam.vy *= Math.exp(-dt / 260); }
      return scenes[active].update(now, dt) || gliding || now - entered < 320;
    },
    render(ctx, w, h, now) {
      const t = still() ? 1 : easeOut((now - entered) / 320);
      ctx.save();
      if (t < 1) { ctx.beginPath(); ctx.rect(0, 0, w * t, h); ctx.clip(); }
      scenes[active].render(ctx, w, h, now);
      ctx.restore();
      if (t < 1) { pen(ctx, C.ink, 1); line(ctx, w * t, 0, w * t, h); }
    },
  });
  function select(i, focus) {
    scenes[active].leave?.();
    active = i; entered = performance.now();
    tabs.forEach((b, j) => { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
    panes.forEach((p, j) => { p.hidden = i !== j; });
    canvas.setAttribute('aria-label', scenes[i].label);
    canvas.toggleAttribute('data-orbit', !!scenes[i].orbit);
    canvas.style.cursor = '';
    if (scenes[i].orbit) canvas.tabIndex = 0; else canvas.removeAttribute('tabindex');
    if (focus) tabs[i].focus();
    scenes[i].enter(entered);
    stage.invalidate();
  }
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => select(i));
    b.addEventListener('keydown', e => {
      const to = { ArrowRight: (i + 1) % 4, ArrowLeft: (i + 3) % 4, Home: 0, End: 3 }[e.key];
      if (to !== undefined) { e.preventDefault(); select(to, true); }
    });
  });
  const tilt = (dYaw, dPitch) => { cam.yaw += dYaw; cam.pitch = clamp(cam.pitch + dPitch, .08, 1.35); stage.invalidate(); };
  canvas.addEventListener('pointerdown', e => {
    if (!scenes[active].orbit) return;
    cam.drag = [e.clientX, e.clientY]; cam.vy = 0; canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', e => {
    if (cam.drag) {
      const dx = e.clientX - cam.drag[0], dy = e.clientY - cam.drag[1];
      cam.vy = still() ? 0 : -dx * .0005; cam.drag = [e.clientX, e.clientY];
      tilt(-dx * .008, dy * .006);
    } else if (scenes[active].hot) canvas.style.cursor = scenes[active].hot(...at(canvas, e)) ? 'pointer' : '';
  });
  for (const type of ['pointerup', 'pointercancel']) canvas.addEventListener(type, () => { cam.drag = null; stage.invalidate(); });
  canvas.addEventListener('click', e => scenes[active].click?.(...at(canvas, e)));
  canvas.addEventListener('keydown', e => {
    const d = { ArrowLeft: [.12, 0], ArrowRight: [-.12, 0], ArrowUp: [0, .08], ArrowDown: [0, -.08] }[e.key];
    if (d && scenes[active].orbit) { e.preventDefault(); tilt(...d); }
  });
  select(0);
  return select;
}

/* ------------------------------------------------------------------ */
/* Bipartite 2-switch search                                            */
/* ------------------------------------------------------------------ */

function switchFigure() {
  const canvas = $('#switch'), out = $('#sw-readout');
  const eOut = $('#sw-energy'), cOut = $('#sw-count'), hOut = $('#sw-hist'), autoBtn = $('#sw-auto');
  const PRESETS = [{ side: 34, m: 5, big: [8, 25], g: 8 }, { side: 13, m: 4, big: [2, 6, 10], g: 6 }];
  const TEMPS = [.25, .4, .6, .9], GLOW = 700;
  let P = PRESETS[0], N = 0, U = [], reps = [], xs = [], red = [], trace = [], switches = 0, ticks = 0;
  let auto = false, autoStart = 0, flash = [], solved = null, solvedAt = 0, picked = -1, hoverE = -1, seed = 7, rand = rng(seed), geo = null;

  // Number of cycles shorter than the target girth through the edge uv.
  function through(r, u, v) {
    let c = 0;
    for (const a of r.L[u]) if (a !== v) for (const b of r.R[a]) if (b !== u) {
      if (r.M[b * N + v]) c++;
      if (P.g > 6) for (const x of r.L[b]) if (x !== a && x !== v) for (const y of r.R[x]) if (y !== b && y !== u && r.M[y * N + v]) c++;
    }
    return c;
  }
  const cut = (r, u, v) => { r.M[u * N + v] = 0; r.L[u].splice(r.L[u].indexOf(v), 1); r.R[v].splice(r.R[v].indexOf(u), 1); };
  const tie = (r, u, v) => { r.M[u * N + v] = 1; r.L[u].push(v); r.R[v].push(u); };
  function randomGraph() {
    const V = U.slice(), E = V.length, swap = (i, j) => { [V[i], V[j]] = [V[j], V[i]]; };
    for (let i = E - 1; i > 0; i--) swap(i, Math.floor(rand() * (i + 1)));
    for (let dup = 0; dup >= 0;) {
      const seen = new Set();
      dup = V.findIndex((v, e) => { const key = U[e] * N + v; return seen.has(key) || !seen.add(key); });
      if (dup >= 0) swap(dup, Math.floor(rand() * E));
    }
    const r = { V, M: new Uint8Array(N * N), L: Array.from({ length: N }, () => []), R: Array.from({ length: N }, () => []), E: 0 };
    U.forEach((u, e) => { tie(r, u, V[e]); r.E += through(r, u, V[e]); });
    return r;
  }
  // Applies the switch ab, cd to ad, cb and reports the change in the cycle count.
  function delta(r, i, j) {
    const a = U[i], b = r.V[i], c = U[j], d = r.V[j];
    if (a === c || b === d || r.M[a * N + d] || r.M[c * N + b]) return null;
    let dE = -through(r, a, b); cut(r, a, b); dE -= through(r, c, d); cut(r, c, d);
    tie(r, a, d); dE += through(r, a, d); tie(r, c, b); dE += through(r, c, b);
    return { dE, undo() { cut(r, a, d); cut(r, c, b); tie(r, a, b); tie(r, c, d); }, keep() { r.V[i] = d; r.V[j] = b; r.E += dE; } };
  }
  function propose(r, T) {
    const i = Math.floor(rand() * U.length), j = Math.floor(rand() * U.length), s = delta(r, i, j);
    if (!s) return null;
    if (s.dE <= 0 || rand() < Math.exp(-s.dE / T)) { s.keep(); return [i, j]; }
    s.undo(); return null;
  }
  function paint() {
    const r = reps[0], hist = {};
    red = U.map((u, e) => through(r, u, r.V[e]));
    for (const x of [...r.L, ...r.R]) hist[x.length] = (hist[x.length] || 0) + 1;
    eOut.textContent = r.E; cOut.textContent = fmt(switches);
    const sequence = Object.entries(hist).map(([d, c]) => `${d}<sup>${c}</sup>`).join(' ');
    if (hOut.innerHTML !== sequence) hOut.innerHTML = sequence;
  }
  function mark() { trace.push(reps.map(r => r.E)); if (trace.length > 1200) trace = trace.filter((_, i) => i % 2 === 0); }
  function setAuto(v) { auto = v; autoBtn.textContent = v ? 'Pause' : 'Auto-anneal'; if (v) { autoStart = performance.now(); picked = hoverE = -1; } }
  function load(preset = P) {
    P = preset; N = P.side; rand = rng(seed++); U = [];
    for (let v = 0; v < N; v++) for (let j = 0; j < (P.big.includes(v) ? P.m : 3); j++) U.push(v);
    do reps = TEMPS.map(randomGraph); while (reps[0].E < 4);
    xs = reps[0].V.slice(); flash = U.map(() => -1e4); trace = []; switches = 0; solved = null; picked = hoverE = -1; setAuto(false);
    mark(); paint();
    verdict(out, 'idle', `Cycles shorter than ${P.g} are red. Switch edges until none are left.`);
    stage.invalidate();
  }
  function girth() {
    const r = reps[0], adj = v => v < N ? r.L[v].map(x => x + N) : r.R[v - N];
    let best = null;
    for (let s = 0; s < 2 * N; s++) {
      const dist = new Int32Array(2 * N).fill(-1), prev = new Int32Array(2 * N).fill(-1), queue = [s]; dist[s] = 0;
      const up = v => { const p = []; for (; v >= 0; v = prev[v]) p.push(v); return p; };
      for (let i = 0; i < queue.length; i++) for (const u = queue[i], a = adj(u), it = a.values(); ;) {
        const { value: w, done } = it.next(); if (done) break;
        if (dist[w] < 0) { dist[w] = dist[u] + 1; prev[w] = u; queue.push(w); }
        else if (prev[u] !== w && (!best || dist[u] + dist[w] + 1 < best.len)) {
          const A = up(u), B = up(w), len = dist[u] + dist[w] + 1;
          if (new Set([...A, ...B]).size === len) best = { len, cycle: [...A.reverse(), ...B.slice(0, -1)] };
        }
      }
    }
    return best;
  }
  function finish(now) {
    setAuto(false); solved = girth(); solvedAt = now; paint(); mark();
    const on = new Set(solved.cycle.map((v, i, a) => { const w = a[(i + 1) % a.length]; return v < N ? `${v},${w - N}` : `${w},${v - N}`; }));
    solved.edges = U.map((u, e) => on.has(`${u},${reps[0].V[e]}`));
    verdict(out, 'good', `Done. Searching from every vertex gives girth ${solved.len}. One shortest cycle is drawn in blue.`);
  }
  function did(i, j, before) {
    const now = performance.now(), after = reps[0].E;
    switches++; solved = null; flash[i] = flash[j] = now;
    paint(); mark();
    if (!after) finish(now);
    else verdict(out, 'idle', `Short cycles: ${before} before, ${after} after. ${after < before ? 'Better.' : after > before ? 'Worse, but every degree is unchanged.' : 'No change.'}`);
    stage.invalidate();
  }
  function one() {
    setAuto(false);
    const r = reps[0], before = r.E, hot = red.flatMap((c, e) => c ? [e] : []), any = a => a[Math.floor(rand() * a.length)];
    let best = null;
    for (let t = 0; t < 500 && !(best && best.dE < 0 && t > 40); t++) {
      const i = hot.length ? any(hot) : Math.floor(rand() * U.length), j = Math.floor(rand() * U.length), s = delta(r, i, j);
      if (!s) continue;
      s.undo();
      if (!best || s.dE < best.dE) best = { i, j, dE: s.dE };
    }
    if (best) { delta(r, best.i, best.j).keep(); did(best.i, best.j, before); }
  }

  const stage = makeStage(canvas, {
    resized(w, h) {
      const tall = w < 760, side = Math.max(48, (w - 1500) / 2);
      geo = tall
        ? { tall, a: 46, b: w - 46, from: 22, to: h - 174, px: 52, pw: w - 72, py: h - 130, ph: 94 }
        : { tall, a: 62, b: h - 206, from: side, to: w - side, px: side + 42, pw: w - 2 * side - 50, py: h - 130, ph: 90 };
    },
    update(now, dt) {
      let live = auto;
      if (auto) {
        const age = now - autoStart, tries = Math.min(26, 2 + age / 420) | 0;
        for (let t = 0; t < tries && auto; t++) {
          for (let k = 0; k < reps.length && auto; k++) {
            const hit = propose(reps[k], TEMPS[k]);
            if (hit && k === 0) { switches++; flash[hit[0]] = flash[hit[1]] = now; }
            if (!reps[k].E) { [reps[0], reps[k]] = [reps[k], reps[0]]; finish(now); }
          }
          if (auto && ++ticks % 20 === 0) for (let k = 0; k + 1 < reps.length; k++) {
            if (rand() < Math.exp((reps[k].E - reps[k + 1].E) * (1 / TEMPS[k] - 1 / TEMPS[k + 1]))) [reps[k], reps[k + 1]] = [reps[k + 1], reps[k]];
          }
        }
        if (auto) { paint(); mark(); verdict(out, 'idle', 'Four replicas are running. The coldest one is drawn, and neighbors trade places when it helps.'); }
      }
      xs.forEach((x, e) => { const to = reps[0].V[e]; if (x !== to) { xs[e] = approach(x, to, dt, auto ? 14 : 6.5); live = true; } });
      return live || solved && now - solvedAt < 1500 || flash.some(f => now - f < GLOW);
    },
    render(ctx, w, h, now) {
      const { tall, a, b, from, to, px, pw, py, ph } = geo, along = i => lerp(from, to, (i + .5) / N);
      const top = geo.top = i => tall ? [a, along(i)] : [along(i), a], bot = geo.bot = i => tall ? [b, along(i)] : [along(i), b];
      const wave = solved ? (still() ? 1 : easeInOut((now - solvedAt) / 1200)) * (N + 1) : -1;
      const draw = (e, color, width) => { pen(ctx, color, width); line(ctx, ...top(U[e]), ...bot(xs[e])); };
      const glow = e => still() ? 0 : (1 - (now - flash[e]) / (auto ? 240 : GLOW)) * (auto ? .5 : 1);
      const order = U.map((_, e) => e), rank = e => e === picked || e === hoverE ? 99 : solved && solved.edges[e] ? 90 : red[e] || (glow(e) > 0 ? .5 : 0);
      for (const e of order.sort((x, y) => rank(x) - rank(y))) {
        if (e === picked) draw(e, C.blue, 5);
        else if (e === hoverE) draw(e, C.blue, 3.4);
        else if (solved && solved.edges[e] && wave > N) draw(e, C.blue, 4);
        else if (red[e]) draw(e, C.red, Math.min(3.6, 1.7 + red[e] * .22));
        else if (glow(e) > 0) draw(e, C.blue, 1.15 + 2.6 * glow(e));
        else draw(e, wave >= U[e] ? C.green : C.ink, 1.15);
      }
      const gap = (to - from) / N, r = clamp(gap * .2, 3.4, 7);
      for (let i = 0; i < N; i++) for (const [f, sgn] of [[top, -1], [bot, 1]]) {
        const [x, y] = f(i), big = P.big.includes(i), s = big ? r * 1.65 : r;
        if (sgn < 0) dot(ctx, x, y, s); else square(ctx, x, y, s * .9);
        ctx.fillStyle = big ? C.ink : C.sheet; ctx.fill(); pen(ctx, C.ink, 1.6); ctx.stroke();
        if (big || gap > 21) text(ctx, String(big ? P.m : 3), tall ? x + sgn * 22 : x, tall ? y : y + sgn * 22, { font: MONO(13, big ? 600 : 400), color: big ? C.ink : C.graphite });
      }

      const peak = Math.max(8, ...trace.map(t => Math.max(...t))), X = i => px + pw * i / Math.max(60, trace.length - 1), Y = e => py + ph * (1 - e / peak);
      pen(ctx, C.ink, 1); line(ctx, px, py + ph, px + pw, py + ph); line(ctx, px, py, px, py + ph);
      const tag = { align: 'right', font: MONO(13), color: C.ink };
      text(ctx, '0', px - 10, py + ph, tag); text(ctx, String(peak), px - 10, py + 4, tag);
      text(ctx, tall ? 'Short cycles over time' : 'Short cycles over time, one line per replica, coldest in bold', px, py + ph + 20, { align: 'left', font: SANS(14) });
      for (let k = reps.length - 1; k >= 0; k--) {
        pen(ctx, k ? C.graphite : solved ? C.green : C.red, k ? 1 : 2.6); ctx.globalAlpha = k ? .42 : 1;
        ctx.beginPath(); trace.forEach((t, i) => i ? ctx.lineTo(X(i), Y(t[k])) : ctx.moveTo(X(i), Y(t[k]))); ctx.stroke(); ctx.globalAlpha = 1;
      }
      const last = trace.length - 1; ctx.fillStyle = solved ? C.green : C.red; dot(ctx, X(last), Y(trace[last][0]), 5.5); ctx.fill();
    },
  });

  function edgeAt(e) {
    if (!geo || !geo.top) return -1;
    const [x, y] = at(canvas, e);
    let best = -1, d0 = e.pointerType === 'touch' ? 16 : 9;
    U.forEach((u, i) => {
      const p = geo.top(u), q = geo.bot(xs[i]), dx = q[0] - p[0], dy = q[1] - p[1], t = clamp(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy), 0, 1);
      const d = Math.hypot(p[0] + dx * t - x, p[1] + dy * t - y);
      if (d < d0) { d0 = d; best = i; }
    });
    return best;
  }
  canvas.addEventListener('pointermove', e => { if (auto || e.pointerType === 'touch') return; const v = edgeAt(e); if (v !== hoverE) { hoverE = v; stage.invalidate(); } });
  canvas.addEventListener('pointerleave', () => { hoverE = -1; stage.invalidate(); });
  canvas.addEventListener('click', e => {
    const v = edgeAt(e);
    if (v < 0) return;
    setAuto(false);
    if (picked < 0) { picked = v; verdict(out, 'idle', 'First edge picked. Click a second edge to switch them.'); }
    else if (picked === v) { picked = -1; verdict(out, 'idle', 'Pick cleared. Click an edge to start again.'); }
    else {
      const before = reps[0].E, s = delta(reps[0], picked, v);
      if (!s) verdict(out, 'bad', 'Those two edges share a vertex or would double an edge. Pick a different second edge.');
      else { const p = picked; picked = hoverE = -1; s.keep(); did(p, v, before); }
    }
    stage.invalidate();
  });
  $$('[name=sw-preset]').forEach(r => r.addEventListener('change', () => load(PRESETS[+r.value])));
  $('#sw-one').addEventListener('click', one);
  $('#sw-new').addEventListener('click', () => load());
  autoBtn.addEventListener('click', () => {
    if (auto) { setAuto(false); verdict(out, 'idle', 'Paused.'); return; }
    if (solved) load();
    setAuto(true); stage.invalidate();
  });
  load();
}

/* ------------------------------------------------------------------ */
/* Local-to-global check on the hexagon H(3)                            */
/* ------------------------------------------------------------------ */

function hexagon(q) {
  const mod = a => ((a % q) + q) % q;
  const inverse = a => { for (let i = 1; i < q; i++) if (mod(a * i) === 1) return i; };
  const pts = [], id = new Map();
  for (let n = 1; n < q ** 7; n++) {
    const x = new Array(7); let m = n;
    for (let i = 6; i >= 0; i--) { x[i] = m % q; m = Math.floor(m / q); }
    if (x.find(a => a) !== 1 || mod(x[0] * x[4] + x[1] * x[5] + x[2] * x[6] - x[3] * x[3])) continue;
    id.set(x.join(''), pts.length); pts.push(x);
  }
  // Tits's equations on Grassmann coordinates pick out the hexagon lines of Q(6, q).
  const rules = [[1, 2, 3, 4], [5, 4, 3, 2], [2, 0, 3, 5], [6, 5, 3, 0], [0, 1, 3, 6], [4, 6, 3, 1]];
  const lines = new Map();
  for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) {
    const x = pts[a], y = pts[b];
    if (!rules.every(([i, j, k, l]) => mod(x[i] * y[j] - x[j] * y[i] - x[k] * y[l] + x[l] * y[k]) === 0)) continue;
    const L = [b];
    for (let t = 0; t < q; t++) { const z = x.map((c, i) => mod(c + t * y[i])), s = inverse(z.find(c => c)); L.push(id.get(z.map(c => mod(c * s)).join(''))); }
    if (L.includes(undefined)) continue;
    L.sort((m, n) => m - n); lines.set(L.join(), L);
  }
  const adj = Array.from({ length: pts.length + lines.size }, () => []);
  let i = pts.length;
  for (const L of lines.values()) { for (const p of L) { adj[p].push(i); adj[i].push(p); } i++; }
  return adj;
}

function proofFigure() {
  const canvas = $('#lemma'), out = $('#proof-readout'), range = $('#proof-step'), name = $('#proof-out'), play = $('#proof-play');
  const NAMES = ['Girth-12 hexagon', 'One vertex deleted', 'Neighbors joined', 'Depth 1', 'Depth 2', 'Depth 3', 'Depth 4', 'Depth 5'];
  let H = null, G = null, p = 0, target = 0, playing = false, wait = 0, sweep = null;

  function cutAt(v) {
    const adj = H.map(a => a.filter(w => w !== v)), [a, b, c, d] = H[v];
    adj[v] = [];
    for (const [x, y] of [[a, b], [c, d]]) { adj[x].push(y); adj[y].push(x); }
    return { adj, a, b };
  }
  function flood(adj, from, blocked, limit) {
    const dist = new Int32Array(adj.length).fill(-1), prev = new Int32Array(adj.length).fill(-1), layers = [[from]]; dist[from] = 0;
    for (let d = 0; d < limit; d++) {
      const next = [];
      for (const u of layers[d]) for (const w of adj[u]) if (dist[w] < 0 && !(d === 0 && w === blocked)) { dist[w] = d + 1; prev[w] = u; next.push(w); }
      layers.push(next);
    }
    return { dist, prev, layers };
  }
  const shortestThrough = v => { const { adj, a, b } = cutAt(v); return flood(adj, a, b, 12).dist[b] + 1; };

  function build() {
    H = hexagon(3);
    const { adj, a, b } = cutAt(0), A = flood(adj, a, b, 5), B = flood(adj, b, a, 5), order = new Map();
    const place = list => list.forEach((x, i) => order.set(x, (i + .5) / list.length));
    A.layers.forEach(place);
    // Reorder the right-hand tree so its leaves land near their left-hand positions.
    const kids = new Map(), mean = new Map();
    for (const l of B.layers.slice(1)) for (const x of l) kids.set(B.prev[x], [...(kids.get(B.prev[x]) || []), x]);
    for (let d = 5; d >= 0; d--) for (const x of B.layers[d]) mean.set(x, d === 5 ? order.get(x) : kids.get(x).reduce((s, y) => s + mean.get(y), 0) / kids.get(x).length);
    const right = [[b]];
    for (let d = 0; d < 5; d++) right.push(right[d].flatMap(u => kids.get(u).sort((x, y) => mean.get(x) - mean.get(y))));
    const other = new Map(right[5].map((x, i) => [x, (i + .5) / right[5].length]));
    right.slice(0, 5).forEach(place);
    const score = x => order.get(x) + (other.get(x) ?? order.get(x)), middle = [...new Set([...A.layers[5], ...right[5]])].sort((x, y) => score(x) - score(y));
    place(middle);
    const contacts = middle.filter(x => A.dist[x] === 5 && B.dist[x] === 5);
    const meet = contacts.reduce((s, x) => Math.abs(order.get(x) - .8) < Math.abs(order.get(s) - .8) ? x : s);
    const up = (F, x) => { const path = []; for (; x >= 0; x = F.prev[x]) path.push(x); return path; };
    G = { A: A.layers.slice(0, 5), B: right.slice(0, 5), middle, contacts: contacts.length, PA: A.prev, PB: B.prev, order, meet, left: up(A, meet).reverse(), right: up(B, meet) };
    $('#lemma-shown').textContent = 1 + 2 + G.A.flat().length + G.B.flat().length + middle.length;
    say();
  }
  function say() {
    const s = target;
    name.textContent = NAMES[s]; range.setAttribute('aria-valuetext', NAMES[s]);
    if (!G || sweep) return;
    if (s === 0) verdict(out, 'idle', 'The heavy ring is one 12-cycle through the vertex at the top.');
    else if (s === 1) verdict(out, 'idle', 'Its four neighbors now have degree 3.');
    else if (s === 2) verdict(out, 'idle', 'The new edge turns the 12-cycle into an 11-cycle. Is there anything shorter?');
    else if (s < 7) verdict(out, 'idle', `Depth ${s - 2}: ${3 ** (s - 2)} new vertices on each side, none in common.`);
    else verdict(out, 'good', `Depth 5: the searches meet for the first time, at ${G.contacts} vertices. The shortest cycle through the edge has length 11.`);
  }
  function go(s) { target = s; range.value = s; sweep = null; say(); stage.invalidate(); }
  function setPlay(v) { playing = v; play.textContent = v ? 'Pause' : 'Play proof'; }

  const stage = makeStage(canvas, {
    update(now, dt) {
      if (!H) build();
      let live = playing;
      if (p !== target) {
        const gap = target - p, rate = playing ? .00125 : .004;
        p = still() ? target : p + Math.sign(gap) * Math.min(Math.abs(gap), dt * rate); live = true;
      } else if (playing) {
        wait += dt;
        if (wait > (target < 3 ? 900 : 380)) { wait = 0; if (target >= 7) setPlay(false); else go(target + 1); }
      }
      if (sweep) {
        live = true;
        for (let i = 0; i < 9 && sweep.i < H.length; i++, sweep.i++) { const c = shortestThrough(sweep.i); sweep.min = Math.min(sweep.min, c); sweep.max = Math.max(sweep.max, c); }
        if (sweep.i < H.length) verdict(out, 'idle', `Checked ${sweep.i} of ${H.length} deletions.`);
        else {
          verdict(out, sweep.min >= 11 ? 'good' : 'bad', `All ${H.length} deletions checked. The shortest cycle through the new edge has length ${sweep.min === sweep.max ? `${sweep.min} every time` : `${sweep.min} or more`}.`);
          sweep = null;
        }
      }
      return live;
    },
    render(ctx, w, h) {
      const mx = w / 2, my = h * .565, XX = Math.min(w * .445, 520), HH = h * .305, arch = my - h * .125, SPREAD = [0, .3, .6, .82, .95, 1];
      const y = (x, d) => my + (G.order.get(x) - .5) * 2 * HH * SPREAD[d];
      const onLeft = (x, d) => [mx - XX * (1 - d / 5), y(x, d)], onRight = (x, d) => [mx + XX * (1 - d / 5), y(x, d)];
      const cutT = clamp(p, 0, 1), joinT = clamp(p - 1, 0, 1), wave = clamp(p - 2, 0, 5), closed = wave >= 5;
      const archPt = t => [mx - XX * Math.cos(t * Math.PI), my - arch * Math.sin(t * Math.PI)];
      const archPts = (s, e) => Array.from({ length: 41 }, (_, i) => archPt(lerp(s, e, i / 40)));

      pen(ctx, C.ink, 1, [18, 5, 3, 5]); ctx.globalAlpha = .28; line(ctx, mx, h * .03, mx, h - 76); ctx.globalAlpha = 1;
      for (let d = 5; d >= 1; d--) for (const [layers, f, prev] of [[G.A, onLeft, G.PA], [G.B, onRight, G.PB]]) {
        const t = clamp(wave - d + 1, 0, 1), paths = (d === 5 ? G.middle : layers[d]).filter(x => prev[x] >= 0).map(x => [f(prev[x], d - 1), f(x, d)]);
        const trail = part => { ctx.beginPath(); for (const [s, e] of paths) { ctx.moveTo(s[0], s[1]); ctx.lineTo(lerp(s[0], e[0], part), lerp(s[1], e[1], part)); } ctx.stroke(); };
        pen(ctx, C.ink, d < 3 ? 1.2 : .7); ctx.globalAlpha = t >= 1 ? .5 : .17; trail(1);
        if (t) { pen(ctx, C.blue, d < 3 ? 2.6 : d < 5 ? 1.5 : .9); ctx.globalAlpha = clamp(1 - (wave - d) * .8, .25, 1) * (d === 5 ? .7 : 1); trail(t); }
        ctx.globalAlpha = 1;
      }
      const ring = [...G.left.map(onLeft), ...G.right.slice(1).map((x, i) => onRight(x, 4 - i))], ringT = closed ? 1 : clamp(3 - p, 0, 1);
      if (ringT) { pen(ctx, closed ? C.green : C.ink, closed ? 5 : 3.4); ctx.globalAlpha = ringT; polyline(ctx, ring); ctx.globalAlpha = 1; }

      const top = archPt(.5), others = [[mx - 44, top[1] - 38], [mx + 44, top[1] - 38]], gone = cutT > .2;
      if (joinT < 1) {
        ctx.globalAlpha = 1 - joinT;
        pen(ctx, gone ? C.red : C.ink, gone ? 1.8 : 3.4, gone ? [5, 5] : []); polyline(ctx, archPts(0, .5)); polyline(ctx, archPts(1, .5));
        pen(ctx, gone ? C.red : C.ink, 1.5, gone ? [4, 4] : []); for (const o of others) line(ctx, ...top, ...o);
        const yy = top[1] - 14 * cutT, shape = () => dot(ctx, top[0], yy, 9);
        shape(); ctx.fillStyle = C.sheet; ctx.fill(); if (gone) hatch(ctx, shape, top[0], yy, 10, C.red, 4); pen(ctx, gone ? C.red : C.ink, 2.2); shape(); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      if (joinT) {
        const t = easeInOut(joinT);
        pen(ctx, C.blue, 5); polyline(ctx, archPts(0, .5 * t)); polyline(ctx, archPts(1, 1 - .5 * t));
        pen(ctx, C.blue, 3); for (const o of others) line(ctx, ...o, lerp(o[0], mx, t), o[1]);
      }
      for (const o of others) { square(ctx, ...o, 5); ctx.fillStyle = C.sheet; ctx.fill(); pen(ctx, C.ink, 1.7); ctx.stroke(); }

      for (let d = 4; d >= 0; d--) for (const [layer, f] of [[G.A[d], onLeft], [G.B[d], onRight]]) for (const x of layer) {
        const lit = p > 2 && wave >= d - .02, s = [6.5, 4.6, 3.6, 2.4, 1.5][d];
        if (d % 2) dot(ctx, ...f(x, d), s); else square(ctx, ...f(x, d), s);
        ctx.fillStyle = lit ? C.blue : d > 2 ? C.ink : C.sheet; ctx.fill(); pen(ctx, lit ? C.blue : C.ink, d > 2 ? .8 : 1.6); ctx.stroke();
      }
      const mr = clamp(HH * 2 / G.middle.length * .42, .8, 1.8);
      ctx.fillStyle = closed ? C.green : C.ink;
      for (const x of G.middle) { dot(ctx, mx, y(x, 5), closed ? mr * 1.7 : mr); ctx.fill(); }
      if (closed) for (const c of ring) { dot(ctx, ...c, 5); ctx.fill(); }

      if (p >= 1.9) chip(ctx, 'new edge', mx, top[1] + 24, C.blue, 14, w);
      if (closed || p <= .5 || p >= 2 && p < 3) {
        const q = onLeft(G.left[3], 3);
        ctx.globalAlpha = ringT; chip(ctx, p < 1 ? '12-cycle' : '11-cycle', q[0], q[1] + 26, closed ? C.green : C.ink, 14, w); ctx.globalAlpha = 1;
      }
      const by = h - 44;
      pen(ctx, C.ink, 1); line(ctx, mx - XX, by, mx + XX, by);
      for (let i = 0; i <= 10; i++) {
        const x = mx - XX + 2 * XX * i / 10, d = Math.min(i, 10 - i), lit = p > 2 && wave >= d;
        pen(ctx, C.ink, 1); line(ctx, x - 5, by + 5, x + 5, by - 5);
        text(ctx, String(d), x, by + 20, { font: MONO(14, lit ? 600 : 400), color: lit ? (d === 5 ? C.green : C.blue) : C.graphite });
      }
      text(ctx, 'steps from each end of the new edge', mx, by - 18, { font: SANS(14), halo: C.sheet });
    },
  });
  range.addEventListener('input', () => { setPlay(false); go(+range.value); });
  play.addEventListener('click', () => {
    if (playing) { setPlay(false); return; }
    if (target >= 7) p = target = 0;
    setPlay(true); wait = 0; go(target + 1);
  });
  $('#proof-all').addEventListener('click', () => { setPlay(false); sweep = { i: 0, min: 99, max: 0 }; stage.invalidate(); });
  say();
}

/* ------------------------------------------------------------------ */
/* Catalog of bounds                                                    */
/* ------------------------------------------------------------------ */

const REGULAR = [
  [10, 10, 129493, 130350, 'Chord triangles', 0],
  [12, 10, 347529, 348327, 'Chord triangles', 0],
  [14, 10, 792379, 793478, 'Chord triangles', 0],
  [16, 10, 2052064, 2068224, 'AGL(1, 16) cascade', -1],
  [17, 10, 2221056, 2232320, 'Odd degree', 1],
  [18, 10, 2986189, 2989259, 'Chord triangles', 0],
  [19, 10, 4878174, 4910320, 'AGL(1, 19) edge orbits', -1],
  [20, 10, 5182387, 5186846, 'Chord triangles', 0],
  [15, 11, 1958340, 1958398, 'Torus', 3],
  [16, 11, 2071953, 2072052, 'Hybrid spread', -1],
  [18, 11, 3016972, 3016986, 'Hyperplane', 2],
  [19, 11, 4906864, 4910320, 'Siegel elation', -1],
  [20, 11, 5227070, 5227301, 'Hyperplane', 2],
].map(([k, girth, n, old, method, tab]) => ({
  kind: 'regular', k, girth, n, old, saved: old - n, edges: n * k / 2, method, tab,
  label: `(${k}, ${girth})`, reference: 'Munro census', words: `(${k},${girth}) k=${k} ${method} munro census`,
}));
const methodTag = r => r.tab >= 0 ? `<a class="tag" href="#lab" data-tab="${r.tab}">${r.method}</a>` : `<span class="tag">${r.method}</span>`;

function boundsList(selectTab) {
  for (const g of [10, 11]) $(`#bounds-${g}`).innerHTML = REGULAR.filter(r => r.girth === g).map(r =>
    `<li><span class="ineq"><span class="tex" data-tex="n(${r.k},${g})\\le ${fmt(r.n).replace(/,/g, '{,}')}"><i>n</i>(${r.k}, ${g}) \u2264 ${fmt(r.n)}</span></span><span class="less">${minus(r.saved)}</span>${methodTag(r)}</li>`).join('');
  document.addEventListener('click', e => { const a = e.target.closest('[data-tab]'); if (a) selectTab(+a.dataset.tab); });
}

function catalog() {
  const body = $('#rows'), countEl = $('#count'), girths = $('#girths'), q = $('#q'), more = $('#more'), PAGE = 40;
  let all = [], type = 'all', girth = 0, sort = { by: 'graph', dir: 1 }, limit = PAGE, failed = false;

  const keys = {
    graph: r => r.kind === 'regular' ? r.girth * 100 + r.k : 1e6 + r.r * 1e4 + r.m * 100 + r.girth,
    n: r => r.n, old: r => r.old, saved: r => r.saved, edges: r => r.edges, reference: r => r.reference,
  };
  const percent = r => { const x = 100 * r.saved / r.old; return `${x > 99.9 ? '>99.9' : x < .01 ? '<0.01' : x.toFixed(x < 1 ? 2 : 1)}%`; };
  const source = r => {
    if (r.kind === 'regular') return `<a href="https://leapsinbounds.org">${r.reference}</a>`;
    const [paper, ...rest] = r.reference.split(', ');
    return `<a href="https://arxiv.org/abs/${paper.replace('arXiv:', '')}">${paper}</a>${rest.length ? `, ${rest.join(', ')}` : ''}`;
  };
  const witness = r => r.kind === 'regular' ? `<a href="${REPO}tree/main/regular">certificates</a>`
    : r.file ? `<a href="${REPO}blob/main/biregular/graphs/${r.file}">.g6 graph</a>` : `<a href="${REPO}tree/main/biregular">registry</a>`;
  const row = r => `<tr><td class="g"><span>${r.label}</span>${r.kind === 'regular' ? methodTag(r) : ''}</td><td class="num new">${fmt(r.n)}</td><td class="num old">${fmt(r.old)}</td><td class="num saved">${minus(r.saved)} <span class="pct">${percent(r)}</span></td><td class="num edges">${fmt(r.edges)}</td><td class="ref">${source(r)}</td><td class="wit">${witness(r)}</td></tr>`;
  const norm = s => s.toLowerCase().replace(/\s*,\s*/g, ',').trim();

  function draw() {
    const terms = norm(q.value).split(/\s+/).filter(Boolean);
    const base = all.filter(r => (type === 'all' || r.kind === type) && terms.every(t => r.find.includes(t)));
    for (const b of $$('button', girths)) {
      const g = +b.dataset.g, n = base.filter(r => r.girth === g).length;
      b.style.setProperty('--n', n * 1.7); b.setAttribute('aria-pressed', g === girth);
      b.setAttribute('aria-label', `Girth ${g}, ${n} ${n === 1 ? 'bound' : 'bounds'}`);
    }
    const shown = base.filter(r => !girth || r.girth === girth), f = keys[sort.by];
    shown.sort((a, b) => { const x = f(a), y = f(b); return sort.dir * (x < y ? -1 : x > y ? 1 : keys.graph(a) - keys.graph(b)); });
    body.innerHTML = shown.slice(0, limit).map(row).join('') || '<tr class="empty"><td colspan="7">No bound matches. <button class="btn" type="button" id="reset">Clear filters</button></td></tr>';
    countEl.textContent = failed ? 'Showing the 13 regular bounds. The biregular data did not load. Reload the page, or open biregular_catalog.json directly.'
      : `${shown.length} ${shown.length === 1 ? 'bound' : 'bounds'}${girth ? ` at girth ${girth}` : ''}, ${fmt(shown.reduce((s, r) => s + r.saved, 0))} vertices saved.`;
    more.hidden = shown.length <= limit; more.textContent = `Show all ${shown.length}`;
    for (const b of $$('.census [data-sort]')) b.parentElement.setAttribute('aria-sort', b.dataset.sort !== sort.by ? 'none' : sort.dir > 0 ? 'ascending' : 'descending');
  }
  function setup(list) {
    all = list;
    for (const r of all) r.find = norm(`${r.words} ${r.kind} girth ${r.girth} g=${r.girth} ${r.n} ${fmt(r.n)} ${r.old} ${fmt(r.old)}`);
    girths.innerHTML = [...new Set(all.map(r => r.girth))].sort((a, b) => a - b).map(g => `<button type="button" data-g="${g}"><b>${g}</b></button>`).join('');
    draw();
  }
  const refresh = () => { limit = PAGE; draw(); };
  q.addEventListener('input', refresh);
  $('#filters').addEventListener('submit', e => e.preventDefault());
  $$('[name=type]').forEach(r => r.addEventListener('change', () => { type = r.value; refresh(); }));
  girths.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { girth = girth === +b.dataset.g ? 0 : +b.dataset.g; refresh(); } });
  $('.census thead').addEventListener('click', e => {
    const b = e.target.closest('[data-sort]'); if (!b) return;
    const by = b.dataset.sort;
    sort = { by, dir: sort.by === by ? -sort.dir : by === 'saved' ? -1 : 1 }; draw();
  });
  more.addEventListener('click', () => { limit = Infinity; draw(); });
  body.addEventListener('click', e => {
    if (e.target.id !== 'reset') return;
    q.value = ''; girth = 0; type = 'all'; $('[name=type][value=all]').checked = true; refresh(); q.focus();
  });
  setup(REGULAR);
  countEl.textContent = 'Loading the biregular bounds.';
  fetch('biregular_catalog.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }).then(data => setup(REGULAR.concat(data.map(r => ({
    kind: 'biregular', r: r.r, m: r.m, girth: r.girth, n: r.order, old: r.previous_bound, saved: r.vertices_saved, edges: r.edges, reference: r.reference, file: r.witness_file,
    label: `({${r.r}, ${r.m}}; ${r.girth})`, words: `({${r.r},${r.m}};${r.girth}) ${r.reference}`,
  }))))).catch(() => { failed = true; draw(); });
}

/* ------------------------------------------------------------------ */
/* Page furniture                                                       */
/* ------------------------------------------------------------------ */

function typesetMath() {
  if (!window.katex || !window.renderMathInElement) return;
  for (const el of $$('.tex')) {
    const plain = el.innerHTML;
    el.textContent = `\\(${el.dataset.tex}\\)`;
    try { window.renderMathInElement(el, { delimiters: [{ left: '\\(', right: '\\)', display: false }], throwOnError: true }); }
    catch { el.innerHTML = plain; }
  }
}
function copyButtons() {
  for (const b of $$('[data-copy]')) b.addEventListener('click', async () => {
    const src = document.getElementById(b.dataset.copy);
    try { await navigator.clipboard.writeText(src.textContent); b.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren(src); b.textContent = 'Selected'; }
    setTimeout(() => { b.textContent = 'Copy'; }, 1600);
  });
}
function navigation() {
  const links = $$('.bar nav a'), seen = new Map();
  const io = new IntersectionObserver(entries => {
    for (const e of entries) seen.set(e.target.id, e.isIntersecting);
    const current = links.find(a => seen.get(a.hash.slice(1)));
    for (const a of links) if (a === current) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
  }, { rootMargin: '-45% 0px -50% 0px' });
  for (const a of links) io.observe($(a.hash));
}

heroFigure();
const selectTab = labFigure();
switchFigure();
proofFigure();
boundsList(selectTab);
catalog();
typesetMath();
copyButtons();
navigation();
const redraw = () => stages.forEach(s => { if (s.w) s.resized(s.w, s.h); s.invalidate(); });
if (document.fonts) document.fonts.ready.then(redraw);
motionQuery.addEventListener('change', redraw);
})();
