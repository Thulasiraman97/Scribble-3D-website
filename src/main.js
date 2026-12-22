import Lenis from 'lenis';
import { createStage, CHAPTERS } from './scene/stage.js';
import { initShop } from './shop.js';
import { TextureLoader, SRGBColorSpace, NoColorSpace } from 'three';
import turns from './turns.json';

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], root = document.documentElement;
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, span = (v, a, b) => clamp((v - a) / (b - a));
const lenis = reduced ? null : new Lenis({ lerp: 0.11 }), shop = initShop({ reduced, lenis, turns });

// Nature films: only the one on screen plays
const films = CHAPTERS.map((n) => { const v = document.createElement('video'); Object.assign(v, { muted: true, loop: true, playsInline: true, preload: 'none', src: `/film/${n}.mp4`, poster: `/film/${n}.jpg` }); $('.films').append(v); return v; });
const load = (u) => new TextureLoader().loadAsync(u).then((t) => { t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; });
let stage = null;
try {
  root.classList.add('gl'); const type = $$('[data-gl]'); const [, blossom, bougainvillea] = await Promise.all([Promise.race([document.fonts.load('100px "Viaoda Libre"', 'Nature Bloom'), new Promise((r) => setTimeout(r, 2500))]), load('/inside/blossom.webp'), load('/inside/bougainvillea.webp')]); const insideFlower = bougainvillea.clone(); insideFlower.colorSpace = NoColorSpace; insideFlower.needsUpdate = true;
  stage = createStage($('#stage'), { reduced, types: type, films, textures: { blossom, bougainvillea, insideFlower } }); stage.layout(); setTimeout(() => stage.warm(), reduced ? 300 : 2900);
} catch (e) { console.warn('3D is not available here, showing the flat page.', e); root.classList.remove('gl'); root.classList.add('flat'); $('#stage').hidden = true; $$('.chapter').forEach((c, i) => { c.style.backgroundImage = `linear-gradient(rgb(20 8 4 / ${i === 2 ? 0 : .35}),rgb(20 8 4 / ${i === 2 ? 0 : .35})),url(/film/${CHAPTERS[i]}.jpg)`; }); }

let box = {}; const measure = () => { for (const id of ['top', 'moments', 'pieces', 'make', 'bench', 'worn', 'end']) { const r = document.getElementById(id).getBoundingClientRect(); box[id] = [r.top + scrollY, r.height]; } stage?.layout(); };
let rz = 0, lw = 0, lh = 0; new ResizeObserver(() => { cancelAnimationFrame(rz); rz = requestAnimationFrame(() => { const h = document.body.scrollHeight; if (innerWidth === lw && h === lh) return; lw = innerWidth; lh = h; measure(); }); }).observe(document.body); addEventListener('load', measure); measure();

// Links, with a stop at the right pose inside the long sections
const go = (y) => lenis ? lenis.scrollTo(y, { duration: 1.6, force: true }) : scrollTo(0, y);
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const el = document.getElementById(a.hash.slice(1)); if (!el) return; e.preventDefault(); if (a.dataset.from) shop.show(a.dataset.from); else if (a.hash === '#pieces') shop.show('all'); measure(); const extra = { moments: 0.55 / 5, make: 0.02 }[el.id] || 0; go(box[el.id][0] + (box[el.id][1] - innerHeight) * extra); history.replaceState(null, '', a.hash); el.tabIndex = -1; el.focus({ preventScroll: true }); });

addEventListener('pointermove', (e) => { stage?.pointer(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); }, { passive: true });
let hx = null; addEventListener('pointerdown', (e) => { if (!e.target.closest('a,button,dialog,.solid')) hx = e.clientX; }); addEventListener('pointermove', (e) => { if (hx !== null && !reduced) { stage?.push((e.clientX - hx) * 0.6); hx = e.clientX; } }, { passive: true }); addEventListener('pointerup', () => { hx = null; }); addEventListener('pointercancel', () => { hx = null; });

// Films in the page
const want = !reduced, dom = ['v-bench', 'v-worn'].map((id) => { const v = document.getElementById(id), b = $(`[data-film=${id}]`), s = { v, b, on: want, seen: false }, say = () => { b.textContent = s.on ? 'Pause film' : 'Play film'; }; say(); v.addEventListener('error', () => { b.hidden = true; }); b.addEventListener('click', () => { s.on = !s.on; say(); sync(s); }); new IntersectionObserver(([e]) => { s.seen = e.isIntersecting; sync(s); }, { rootMargin: '4% 0px' }).observe(v); return s; });
function sync(s) { if (s.seen && s.on) { if (!s.v.src) s.v.src = s.v.dataset.src; s.v.play().catch(() => {}); } else s.v.pause(); }

const chapters = $$('.chapter'), beads = $$('.beads li'), beadBox = $('.beads'), steps = $$('.steps li'), drift = $$('.drift img'), frame = $('.bench-frame'); let tone = '', bar = $('.bar'), by = 0, last = performance.now();
const pose = (el, w, dy) => { el.style.opacity = w; el.style.visibility = w > 0.01 ? 'visible' : 'hidden'; el.style.transform = reduced ? '' : `translateY(${dy}px)`; };
// Draw at a lower resolution only where that really makes the page faster. A screen that simply runs at 30 Hz keeps full quality.
let q = 1, run = [], before = 0, settled = false;
function pace(raw) {
  if (settled || raw > 0.2) return; run.push(raw); if (run.length < 70) return; const avg = run.reduce((a, b) => a + b) / run.length; run = [];
  if (before) { if (avg > before * 0.85) { q = Math.min(1, q + 0.16); stage.setQuality(q); settled = true; return; } before = 0; }
  if (avg > 0.024 && q > 0.7) { before = avg; q -= 0.16; stage.setQuality(q); } else if (avg < 0.02) settled = q < 1;
}
function loop(now) {
  requestAnimationFrame(loop); lenis?.raf(now); const raw = (now - last) / 1000, dt = Math.min(0.05, raw); last = now; if (document.hidden) return;
  const y = scrollY, vh = innerHeight, solid = (id) => y >= box[id][0] && y + vh <= box[id][0] + box[id][1], covered = solid('pieces') || (y >= box.bench[0] && y + vh <= box.end[0]);
  if (!reduced) { const f = span(y, box.bench[0] - vh, box.bench[0]); frame.style.clipPath = f >= 1 ? 'none' : `inset(${(1 - ease(f)) * 14}% ${(1 - ease(f)) * 30}% 0)`; if (y + vh > box.worn[0]) drift.forEach((im) => { const r = im.parentElement.getBoundingClientRect(); im.style.transform = `translateY(${-clamp((r.top + r.height) / (vh + r.height)) * 10.7}%)`; }); }
  if (Math.abs(y - by) > 6) { bar.classList.toggle('away', y > by && y > 120); by = y; } if (!stage) return; const probe = y + 40, c = (y - box.moments[0]) / (box.moments[1] - vh) * 5, i = clamp(Math.floor(c), 0, 4), inM = y > box.moments[0] - 10 && probe < box.moments[0] + box.moments[1];
  const t = (inM && !(i === 2 && c - i > 0.2)) || (y > box.top[0] + vh * 0.8 && y < box.moments[0] + 10) || (probe > box.bench[0] && probe < box.bench[0] + vh * 0.62) || (probe > box.worn[0] && probe < box.worn[0] + vh) ? 'dark' : 'light'; if (t !== tone) document.body.dataset.tone = tone = t;
  films.forEach((v, j) => { const near = !covered && (j === 0 ? y > vh * 0.02 && c < 1.02 : c > j - 0.32 && c < j + 1.02); if (near && !reduced) { if (v.paused) v.play().catch(() => {}); } else { if (near && v.readyState < 2 && v.preload !== 'auto') { v.preload = 'auto'; v.load(); } if (!v.paused) v.pause(); } });
  if (covered) return; const s = stage.frame(y, dt);
  chapters.forEach((el, j) => { const f = s.c - j, w = s.inMoments ? ease(span(f, 0.24, 0.4)) * (1 - ease(span(f, 0.7, 0.8))) : 0; pose(el.lastElementChild, w, (1 - span(f, 0.24, 0.4)) * 34); el.style.visibility = w > 0.01 ? 'visible' : 'hidden'; }); beads.forEach((b, j) => b.classList.toggle('on', j === i && inM)); beadBox.style.opacity = c > 0.15 && c < 5.05 ? 1 : 0;
  const edges = [-0.1, 0.29, 0.565, 0.73, 2]; steps.forEach((el, j) => { const w = ease(span(s.q, edges[j], edges[j] + 0.035)) * (1 - ease(span(s.q, edges[j + 1] - 0.035, edges[j + 1]))); pose(el, w, (1 - span(s.q, edges[j], edges[j] + 0.035)) * 22); });
  pace(raw);
}
requestAnimationFrame(loop);
if (import.meta.env.DEV) { window.__go = (y) => { lenis ? lenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); }; window.__box = () => box; }
