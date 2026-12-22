import { animate } from 'motion';
import { PIECES, PLACES, rupees } from './data.js';
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)], SLOW = [0.22, 0.8, 0.2, 1];

export function initShop({ reduced, lenis, turns = {} }) {
  const grid = $('#grid'), dlg = $('#piece'), tray = $('#kept'), view = $('#piece-view'), pic = view.querySelector('img'), cv = view.querySelector('canvas'), keepBtn = $('#piece-keep'), src = (p, s = 'm') => `/pieces/${p.id}-${s}.webp`;
  let kept = []; try { kept = JSON.parse(localStorage.getItem('scribbles-kept') || '[]').filter((id) => PIECES.some((p) => p.id === id)); } catch { /* private window */ }
  grid.innerHTML = PIECES.map((p) => `<li class="card${p.big ? ' big' : ''}" data-id="${p.id}" data-from="${p.from}" style="--c:var(--${p.from})"><button type="button" aria-label="${p.name}, ${p.kind}, ${rupees(p.price)}"><span class="pic"><img src="${src(p)}" srcset="${src(p)} 720w, ${src(p, 'l')} 1400w" sizes="${p.big ? '(max-width:1000px) 50vw, 48vw' : '(max-width:1000px) 50vw, 24vw'}" alt="" loading="lazy" decoding="async"></span><span class="card-t"><span>${p.name}</span><span>${rupees(p.price)}</span></span></button></li>`).join('');
  grid.classList.add('all'); const cards = $$('.card');

  // Pieces turn into place like cards laid on a table, once
  if (!reduced) { cards.forEach((c) => { c.style.opacity = 0; }); const io = new IntersectionObserver((es) => { es.filter((e) => e.isIntersecting).forEach((e, i) => { io.unobserve(e.target); animate(e.target, { opacity: [0, 1], transform: [`perspective(900px) translateY(70px) rotateX(-24deg) rotateZ(${(i % 2 ? 1 : -1) * 1.6}deg)`, 'perspective(900px) translateY(0px) rotateX(0deg) rotateZ(0deg)'] }, { duration: 1.05, delay: Math.sqrt(i) * 0.09, ease: SLOW }).then(() => { e.target.style.transform = ''; }); }); }, { rootMargin: '0px 0px -6% 0px' }); cards.forEach((c) => io.observe(c)); }

  // Filter: everything slides to its new place
  const bead = $('.filter-bead'), fb = $$('.filters button'); let from = 'all'; const live = new Map();
  const beadTo = (b, now) => animate(bead, { x: b.offsetLeft + b.offsetWidth / 2 - 6.5, y: b.offsetTop + b.offsetHeight - b.parentElement.clientHeight + 16 }, now || reduced ? { duration: 0.01 } : { type: 'spring', bounce: 0.25, visualDuration: 0.5 });
  function show(f) {
    if (f === from) return; from = f; const before = new Map(cards.filter((c) => !c.hidden).map((c) => [c, c.getBoundingClientRect()])); fb.forEach((b) => { const on = b.dataset.from === f; b.setAttribute('aria-pressed', on); if (on) beadTo(b); });
    grid.classList.toggle('all', f === 'all'); const list = cards.filter((c) => f === 'all' || c.dataset.from === f); cards.forEach((c) => { c.hidden = !list.includes(c); const p = PIECES.find((q) => q.id === c.dataset.id); c.classList.toggle('big', f === 'all' ? !!p.big : list.length === 5 && c === list[0]); c.style.gridColumn = list.length === 3 && c === list[0] ? 'span 2' : ''; });
    for (const c of cards) { live.get(c)?.stop(); c.style.transform = ''; } live.clear(); $('#count').textContent = `${list.length} pieces shown`; if (reduced) return;
    list.forEach((c, i) => { const b = before.get(c), n = c.getBoundingClientRect(); c.style.opacity = 1; c.style.transformOrigin = '0 0'; const a = animate(c, b ? { transform: [`translate(${b.left - n.left}px,${b.top - n.top}px) scale(${b.width / n.width})`, 'translate(0px,0px) scale(1)'] } : { opacity: [0, 1], transform: ['translate(0px,40px) scale(.94)', 'translate(0px,0px) scale(1)'] }, { duration: 0.5, delay: b ? 0 : Math.min(i, 6) * 0.03, ease: SLOW }); live.set(c, a); a.then(() => { if (live.get(c) === a) { c.style.transform = ''; live.delete(c); } }); });
  }
  fb.forEach((b) => b.addEventListener('click', () => show(b.dataset.from))); document.fonts.ready.then(() => beadTo(fb[0], true)); addEventListener('resize', () => beadTo(fb.find((b) => b.dataset.from === from), true));

  // A resin dome that magnifies the photograph under the pointer
  const loupe = $('#loupe'); if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduced) {
    let on = null, tx = 0, ty = 0, x = 0, y = 0, run = 0; const R = 95, Z = 1.9;
    const tick = () => { x += (tx - x) * 0.24; y += (ty - y) * 0.24; loupe.style.transform = `translate(${x}px,${y}px)`; if (on) { const im = on.querySelector('img'), r = on.getBoundingClientRect(), nw = im.naturalWidth, nh = im.naturalHeight, k = Math.max(r.width / nw, r.height / nh) * Z, dw = nw * k, dh = nh * k, px = (x - r.left) * Z + (dw - r.width * Z) / 2, py = (y - r.top) * Z + (dh - r.height * Z) / 2; loupe.style.backgroundSize = `${dw}px ${dh}px`; loupe.style.backgroundPosition = `${R - px}px ${R - py}px`; } if (on || Math.abs(tx - x) > 0.5) run = requestAnimationFrame(tick); else run = 0; };
    grid.addEventListener('pointermove', (e) => { const p = e.target.closest('.pic'); tx = e.clientX; ty = e.clientY; if (p !== on) { if (p) { const im = p.querySelector('img'); if (!im.naturalWidth) return; if (!on) { x = tx; y = ty; } loupe.style.backgroundImage = `url("${im.currentSrc}")`; animate(loupe, { opacity: 1, scale: [on ? 1 : 0.6, 1] }, { type: 'spring', bounce: 0.3, visualDuration: 0.35 }); } else animate(loupe, { opacity: 0, scale: 0.7 }, { duration: 0.18 }); on = p; } if (!run) run = requestAnimationFrame(tick); });
    const off = () => { if (on) { on = null; animate(loupe, { opacity: 0, scale: 0.7 }, { duration: 0.18 }); } }; grid.addEventListener('pointerleave', off); addEventListener('scroll', () => { if (!on) return; const p = document.elementFromPoint(tx, ty)?.closest?.('.pic'); if (p !== on) off(); }, { passive: true });
  }

  // Dialogs
  const openD = (d) => { d.showModal(); lenis?.stop(); document.documentElement.style.overflowY = 'hidden'; }, after = () => { lenis?.start(); document.documentElement.style.overflowY = ''; };
  const shut = async (d) => { if (!d.open || d.dataset.going) return; d.dataset.going = 1; if (!reduced) await animate(d, d === tray ? { transform: ['translateX(0%)', 'translateX(100%)'] } : { opacity: [1, 0] }, { duration: 0.2, ease: SLOW }); delete d.dataset.going; d.close(); d.style.transform = d.style.opacity = ''; };
  for (const d of [dlg, tray]) { d.addEventListener('click', (e) => { if (e.target === d || e.target.closest('[data-close]')) shut(d); }); d.addEventListener('cancel', (e) => { e.preventDefault(); shut(d); }); d.addEventListener('close', after); }

  // Turning view: frames of a filmed turn drawn to a canvas
  let cur = null, fr = [], at = 0, vel = 0, held = null, raf = 0, show1 = null; const ctx = cv.getContext('2d');
  const draw = () => { const n = fr.length; if (!n) return; const im = fr[((Math.round(at) % n) + n) % n]; if (!im?.complete || !im.naturalWidth) return; if (cv.width !== im.naturalWidth) { cv.width = im.naturalWidth; cv.height = im.naturalHeight; } ctx.drawImage(im, 0, 0); cv.setAttribute('aria-valuenow', Math.round((((at / n) % 1) + 1) % 1 * 360)); };
  const coast = () => { raf = 0; if (held || Math.abs(vel) < 0.02) return; at += vel; vel *= 0.95; draw(); raf = requestAnimationFrame(coast); };
  cv.addEventListener('pointerdown', (e) => { show1?.stop(); held = { x: e.clientX, v: 0 }; vel = 0; cv.setPointerCapture(e.pointerId); view.classList.add('held'); });
  cv.addEventListener('pointermove', (e) => { if (!held) return; const d = (e.clientX - held.x) / view.clientWidth * fr.length * 0.9; held.x = e.clientX; held.v = held.v * 0.6 + d * 0.4; at += d; draw(); });
  const drop = () => { if (!held) return; vel = reduced ? 0 : held.v; held = null; if (!raf) raf = requestAnimationFrame(coast); }; cv.addEventListener('pointerup', drop); cv.addEventListener('pointercancel', drop);
  cv.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); show1?.stop(); at += d * Math.max(1, fr.length / 24); view.classList.add('held'); draw(); } });

  const label = () => { const on = kept.includes(cur?.id); keepBtn.textContent = on ? 'Kept. Put it back' : 'Keep this piece'; keepBtn.setAttribute('aria-pressed', on); };
  async function open(p, card) {
    cur = p; $('#piece-name').textContent = p.name; $('.piece-kind').textContent = `${p.kind} from ${PLACES[p.from]}`; $('.piece-line').textContent = p.line; $('.piece-price').textContent = rupees(p.price); label(); view.style.setProperty('--c', `var(--${p.from})`); pic.src = card.querySelector('img').currentSrc || src(p); pic.alt = `${p.name}, ${p.kind.toLowerCase()}`; const big = new Image(); big.src = src(p, 'l'); big.decode().then(() => { if (cur === p) pic.src = big.src; }).catch(() => {});
    show1?.stop(); fr = []; at = 0; vel = 0; cv.hidden = true; view.classList.remove('turns', 'held'); const n = turns[p.id];
    if (n) { const list = Array.from({ length: n }, (_, i) => { const im = new Image(); im.src = `/turn/${p.id}/${String(i + 1).padStart(2, '0')}.webp`; return im; }); Promise.all(list.map((i) => i.decode())).then(() => { if (cur !== p) return; fr = list; draw(); cv.hidden = false; view.classList.add('turns'); if (!reduced) { animate(cv, { opacity: [0, 1] }, { duration: 0.4 }); show1 = animate(0, n, { duration: 2.6, ease: [0.45, 0, 0.15, 1], onUpdate: (v) => { at = v; draw(); } }); } }).catch(() => {}); }
    const a = card.querySelector('.pic').getBoundingClientRect(); openD(dlg); if (reduced) return;
    const b = view.getBoundingClientRect(); animate(dlg, { opacity: [0, 1] }, { duration: 0.2 }); animate(view, { transform: [`translate(${a.left - b.left}px,${a.top - b.top}px) scale(${a.width / b.width},${a.height / b.height})`, 'translate(0px,0px) scale(1,1)'] }, { duration: 0.62, ease: SLOW }); view.style.transformOrigin = '0 0'; view.style.zIndex = 2;
    [...$('.piece-copy').children].forEach((el, i) => animate(el, { opacity: [0, 1], transform: [`translateY(${26 - i * 3}px)`, 'translateY(0px)'] }, { duration: 0.6, delay: 0.16 + Math.sqrt(i) * 0.07, ease: SLOW }));
  }
  grid.addEventListener('click', (e) => { const c = e.target.closest('.card'); if (c) open(PIECES.find((p) => p.id === c.dataset.id), c); });

  function paint() { $('#kept-n').textContent = kept.length; $('#kept-open').setAttribute('aria-label', `Kept pieces: ${kept.length}`); tray.classList.toggle('empty', !kept.length); $('#kept-list').innerHTML = kept.map((id) => { const p = PIECES.find((q) => q.id === id); return `<li><img src="${src(p)}" alt=""><div>${p.name}<br><span>${rupees(p.price)}</span></div><button type="button" data-off="${id}" aria-label="Put back ${p.name}">Put back</button></li>`; }).join(''); try { localStorage.setItem('scribbles-kept', JSON.stringify(kept)); } catch { /* private window */ } }
  keepBtn.addEventListener('click', async () => { const id = cur.id, was = kept.includes(id); kept = was ? kept.filter((k) => k !== id) : [...kept, id]; label(); paint(); if (was || reduced) return;
    const r = view.getBoundingClientRect(), t = $('#kept-n').getBoundingClientRect(), f = document.createElement('div'); f.className = 'flying'; f.innerHTML = `<img src="${src(cur)}" alt="">`; Object.assign(f.style, { left: `${r.left + r.width * 0.2}px`, top: `${r.top + r.height * 0.2}px`, width: `${r.width * 0.6}px`, height: `${r.height * 0.6}px` }); dlg.append(f); dlg.style.overflow = 'visible';
    const b = f.getBoundingClientRect(), dx = t.left + t.width / 2 - b.left - b.width / 2, dy = t.top + t.height / 2 - b.top - b.height / 2; await animate(f, { transform: ['translate(0px,0px) scale(1)', `translate(${dx * 0.35}px,${dy * 0.75 - 40}px) scale(.42)`, `translate(${dx}px,${dy}px) scale(.03)`], borderRadius: ['0%', '50%', '50%'] }, { duration: 0.75, ease: [0.5, 0, 0.2, 1] }); f.remove(); dlg.style.overflow = ''; animate('#kept-n', { scale: [1, 1.45, 1] }, { duration: 0.45 }); });
  $('#kept-open').addEventListener('click', () => { openD(tray); if (!reduced) animate(tray, { transform: ['translateX(100%)', 'translateX(0%)'] }, { duration: 0.45, ease: [0.32, 0.72, 0, 1] }); });
  $('#kept-list').addEventListener('click', (e) => { const id = e.target.dataset?.off; if (id) { kept = kept.filter((k) => k !== id); paint(); (($('#kept-list button')) || $('.tray .close')).focus(); } });
  $('#kept-copy').addEventListener('click', async (e) => { const t = 'Hello Scribbles, I would like to know more about: ' + kept.map((id) => { const p = PIECES.find((q) => q.id === id); return `${p.name} (${p.kind.toLowerCase()})`; }).join(', ') + '.'; let ok = true; try { await navigator.clipboard.writeText(t); } catch { ok = false; } e.target.textContent = ok ? 'Copied' : 'Could not copy'; setTimeout(() => { e.target.textContent = 'Copy this list'; }, 1800); });
  paint(); return { show };
}
