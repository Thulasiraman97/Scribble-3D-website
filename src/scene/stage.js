import * as THREE from 'three';
import { resin, shared, outlines, cushion, teardrop } from './resin.js';
import { goldMat, wire, leaf, skinMat, chain, bezel, cap } from './gold.js';
import { createGround } from './ground.js';
import { createType } from './type.js';

const PI = Math.PI, VIEW = 10, FOV = 24, DIST = VIEW / 2 / Math.tan(FOV * PI / 360), V = (x, y, z = 0) => new THREE.Vector3(x, y, z);
const lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, span = (v, a, b) => clamp((v - a) / (b - a)), out = (t) => 1 - Math.pow(1 - clamp(t), 3);
const GLASS = 1;
export const CHAPTERS = ['rain', 'ocean', 'bloom', 'ember', 'field'];

function studio(renderer) { // warm room: cream walls, a tall window, dark edges so gold has something to show
  const s = new THREE.Scene(), add = (w, h, x, y, z, c, v) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(v), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.BoxGeometry(20, 20, 20), new THREE.MeshBasicMaterial({ color: 0x6f543f, side: THREE.BackSide })));
  add(4, 9, -8, 4, 4, '#fff1dc', 9); add(1.4, 12, 8, 1, 4, '#fff6ea', 8); add(9, 3, 0, 9, 1, '#ffffff', 5); add(6, 6, 2, 2, 9, '#ffe2bd', 1.1); add(3, 14, -3.6, 0, 8, '#1b0f08', 0.3); add(3, 14, 6, 0, -6, '#1b0f08', 0.3); add(14, 4, 0, -9, 0, '#7c4a24', 0.7);
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(s, 0.01, 0.1, 100).texture; p.dispose(); return t;
}

export function createStage(canvas, { reduced, types, films, textures }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); renderer.autoClear = false; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(FOV, 1, 2, 60); cam.position.z = DIST; scene.environment = studio(renderer);
  const key = new THREE.DirectionalLight('#fff0dc', 2.2); key.position.set(-5, 7, 8); scene.add(key);
  const ground = createGround(); scene.add(ground); const type = types.map(createType); type.forEach((t) => scene.add(t.mesh));
  const small = innerWidth < 760, gold = goldMat(), glass = (m) => { m.layers.set(GLASS); return m; }, mesh = (g, m) => new THREE.Mesh(g, m);
  const filmTex = films.map((el) => { const t = new THREE.VideoTexture(el); t.colorSpace = THREE.NoColorSpace; return t; });

  // shadow with a bright heart: clear resin focuses light on the cloth
  const spot = (stops) => { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), g = x.createRadialGradient(128, 128, 0, 128, 128, 128); stops.forEach(([o, col]) => g.addColorStop(o, col)); x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const under = { blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false, toneMapped: false };
  const shadeTex = spot([[0, 'rgba(20,8,4,.5)'], [0.55, 'rgba(20,8,4,.34)'], [0.8, 'rgba(20,8,4,.1)'], [1, 'rgba(20,8,4,0)']]), glowTex = spot([[0, 'rgba(255,226,178,.95)'], [0.2, 'rgba(255,205,140,.4)'], [0.5, 'rgba(255,190,120,.06)'], [1, 'rgba(255,190,120,0)']]);
  const shade = () => { const m = mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ ...under, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, uniforms: { map: { value: shadeTex }, o: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'uniform sampler2D map; uniform float o; varying vec2 u; void main(){ gl_FragColor=vec4(mix(vec3(1.),vec3(.5,.3,.2),texture2D(map,u).a*1.5*o),1.); }' })); m.onBeforeRender = () => { m.material.uniforms.o.value = m.material.opacity; m.material.uniformsNeedUpdate = true; }; m.renderOrder = -4; return m; }, caustic = () => { const m = mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: glowTex, ...under, blendDst: THREE.OneFactor })); m.renderOrder = -3; return m; };

  // ---- The branch that writes itself, with its drop ----
  const branch = new THREE.Group(); scene.add(branch);
  const stemG = wire([V(-6.5, -3.04), V(-5.95, -3.08), V(-5.05, -2.8), V(-4.0, -1.95), V(-3.6, -0.95), V(-4.15, -0.42), V(-4.75, -0.85), V(-4.6, -1.75), V(-3.75, -2.2), V(-2.7, -1.6), V(-1.45, -0.62), V(0, 0), V(1.2, 0.42), V(2.1, 1.05), V(2.6, 1.95)], (t) => 0.022 + 0.034 * Math.sin(Math.pow(t, 1.6) * PI) + (t > 0.97 ? -0.012 : 0), { seg: 620, side: 12 }), stemN = stemG.index.count, stem = mesh(stemG, gold); branch.add(stem);
  const skin = skinMat(), leaves = [[0.6, 0.22, -0.12, 2.05, 0.94], [-1.05, -0.28, 0.5, 1.25, 0.9], [1.5, 0.6, -1.2, 2.0, 0.965], [0.15, 0.06, 0.62, 1.75, 0.92], [2.59, 1.92, -0.95, 1.3, 1], [2.05, 1.0, 0.95, 1.1, 0.98]].map(([x, y, a, s, at], i) => { const L = leaf(i * 2.1), g = new THREE.Group(); g.add(mesh(L.wires, gold), mesh(L.skin, skin)); g.position.set(x, y, 0.02); g.userData = { a, s, at, i, ry: [0.35, -0.5, 0.4, -0.3, 0.2, -0.45][i] }; branch.add(g); return g; });
  const hang = new THREE.Group(); branch.add(hang); const loop = mesh(wire([V(0, 0.06), V(0.05, -0.1), V(0, -0.34)], 0.018, { seg: 20, side: 8 }), gold); hang.add(loop);
  const bob = new THREE.Group(); hang.add(bob); const heroDrop = glass(mesh(teardrop(small ? 72 : 110), resin({ flakes: 1, film: filmTex[0], glow: 0.55, absorb: [0.02, 0.06, 0.13] }))), heroCap = mesh(cap(1.1, 0.95), gold); bob.add(heroDrop, heroCap);
  const heroShade = shade(), heroGlow = caustic(); scene.add(heroShade, heroGlow);

  // ---- Five pendants on one necklace ----
  const SH = { rain: ['drop', 0.5, { absorb: [0.03, 0.06, 0.1], flakes: 0.8 }, 17], ocean: ['round', 0.46, { absorb: [0.14, 0.04, 0.03] }, 11], bloom: ['heart', 0.5, { absorb: [0.02, 0.3, 0.16], tint: '#fff2f5' }, 17], ember: ['pebble', 0.48, { absorb: [0.06, 0.32, 0.5], flakes: 0.7 }, 12], field: ['round', 0.34, { absorb: [0.06, 0.06, 0.07] }, 11] };
  const pend = CHAPTERS.map((n, i) => {
    const [o, depth, opt, big] = SH[n], g = new THREE.Group(), swing = new THREE.Group(), body = new THREE.Group(), top = outlines[o](0)[1] * (o === 'heart' ? 0.86 : 1);
    const mat = resin({ ...opt, film: filmTex[i], fill: 1, glow: 0.42 }), stone = glass(mesh(cushion(outlines[o], depth), mat)); body.add(stone);
    const rim = n === 'ocean' || n === 'field' ? mesh(bezel(outlines[o], n === 'field' ? 0.05 : 0.034), gold) : null; if (rim) body.add(rim);
    const c = mesh(cap(top + 0.05, 0.9), gold); body.add(c);
    const curve = (s) => new THREE.QuadraticBezierCurve3(V(0, 0), V(s * 0.95, 3.1, -0.1), V(s * 2.5, 9.2, -0.3)), necklace = new THREE.Group(); necklace.add(chain(curve(1), 0.118, 0.075, gold), chain(curve(-1), 0.118, 0.075, gold)); swing.add(necklace, body); g.add(swing); const sh = shade(), gl = caustic(); g.add(sh, gl); scene.add(g);
    return { n, g, swing, body, stone, rim, cap: c, necklace, mat, sh, gl, big, top, ang: 0, vel: 0 };
  });

  // ---- What is in the air around each pendant ----
  const N = small ? 34 : 64, air = {}, dummy = new THREE.Object3D(), R = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s); };
  const beadG = new THREE.SphereGeometry(1, 22, 16), dropG = teardrop(20);
  const inst = (g, m, n, isGlass) => { const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; if (isGlass) glass(o); scene.add(o); return o; };
  air.rain = inst(dropG, resin({ thick: 0.14, glow: 0.5 }), N, true); air.ocean = inst(beadG, resin({ thick: 0.2, glow: 0.4, absorb: [0.25, 0.04, 0.02], tint: '#eaffff' }), N, true);
  const petalG = new THREE.PlaneGeometry(1, 1.25, 8, 10), pp = petalG.attributes.position; for (let i = 0; i < pp.count; i++) { const x = pp.getX(i), y = pp.getY(i) / 1.25 + 0.5, w = Math.sin(Math.pow(y, 0.8) * PI) * 0.9 + 0.04; pp.setXYZ(i, x * w, (y - 0.5) * 1.25, 0.42 * x * x * w + 0.16 * Math.sin(y * 3)); } petalG.computeVertexNormals();
  air.bloom = inst(petalG, new THREE.MeshStandardMaterial({ color: '#d0256f', roughness: 0.62, side: THREE.DoubleSide, emissive: '#7a0f3c', emissiveIntensity: 0.42 }), N, false);
  const sparkTex = spot([[0, 'rgba(255,240,200,1)'], [0.2, 'rgba(255,150,50,.9)'], [0.5, 'rgba(255,70,10,.25)'], [1, 'rgba(255,40,0,0)']]);
  air.ember = inst(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: sparkTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }), N, false);
  const flat = (t) => new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.8, envMapIntensity: 0.7 });
  air.field = inst(new THREE.PlaneGeometry(1, 1), flat(textures.blossom), Math.round(N * 0.6), false);

  // ---- The bench: frame, flower, pour, lamp, chain ----
  const bench = new THREE.Group(), tray = new THREE.Group(), tilt = new THREE.Group(); scene.add(bench); bench.add(tilt); tilt.add(tray);
  const frameG = bezel(outlines.drop, 0.055, 0.02), frameN = frameG.index.count, frame = mesh(frameG, gold), frameCap = mesh(cap(1.17, 0.9), gold); tray.add(frame, frameCap);
  const bloomG = new THREE.PlaneGeometry(1.35, 1.35, 20, 20), bp = bloomG.attributes.position; for (let i = 0; i < bp.count; i++) { const r = Math.hypot(bp.getX(i), bp.getY(i)); bp.setZ(i, 0.28 * r * r); } bloomG.computeVertexNormals();
  const flower = mesh(bloomG, flat(textures.bougainvillea)); flower.material.envMapIntensity = 0.75; tray.add(flower);
  const pool = glass(mesh(cushion(outlines.drop, 0.4), resin({ glow: 0.6, absorb: [0.01, 0.05, 0.1], inside: textures.insideFlower }))); tray.add(pool);
  const thread = glass(mesh(new THREE.CylinderGeometry(0.06, 0.018, 1, 18, 1, true), resin({ thick: 0.1, glow: 0.7, absorb: [0.01, 0.06, 0.12] }))); tray.add(thread);
  const lampTex = spot([[0, 'rgba(190,160,255,.95)'], [0.3, 'rgba(140,100,255,.4)'], [1, 'rgba(120,80,255,0)']]), lamp = mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: lampTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false })); lamp.renderOrder = 5; bench.add(lamp);
  const benchChain = new THREE.Group(); { const c = (s) => new THREE.QuadraticBezierCurve3(V(0, 0), V(s * 0.95, 3.1, -0.1), V(s * 2.5, 9.2, -0.3)); benchChain.add(chain(c(1), 0.118, 0.075, gold), chain(c(-1), 0.118, 0.075, gold)); bench.add(benchChain); }
  const benchShade = shade(), benchGlow = caustic(); scene.add(benchShade, benchGlow);

  let vw = 1, vh = 1, aspect = 1, tall = false, unit = 1, quality = 1, copy = null, box = {}, last = null, clock = 0, start = reduced ? 1 : 0, px = 0, py = 0, sx = 0, sy = 0, prevY = 0, hAng = 0, hVel = 0, bAng = 0, bVel = 0, grab = 0, ch = 0, mk = 0, drawn = '';
  function layout() {
    vw = document.documentElement.clientWidth; vh = canvas.clientHeight; aspect = vw / vh; tall = aspect < 0.9; unit = VIEW / vh; const dpr = Math.min(devicePixelRatio || 1, tall ? 2 : 1.6) * quality;
    renderer.setPixelRatio(dpr); renderer.setSize(vw, vh, false); cam.aspect = aspect; cam.updateProjectionMatrix(); const w = Math.floor(vw * dpr), h = Math.floor(vh * dpr); shared.res.value.set(w, h); copy?.dispose(); copy = new THREE.FramebufferTexture(w, h); copy.minFilter = copy.magFilter = THREE.LinearFilter; shared.behind.value = copy;
    document.querySelectorAll('[data-stage]').forEach((el) => { const r = el.getBoundingClientRect(); box[el.dataset.stage] = [r.top + scrollY, Math.max(1, r.height - innerHeight), r.height]; }); const now = `${vw} ${dpr} ${type.map((t) => t.el.offsetWidth + ' ' + t.el.offsetHeight + ' ' + (t.el.closest('.sticky') ? 0 : t.el.getBoundingClientRect().top + scrollY)).join()}`;
    if (now !== drawn) { drawn = now; type.forEach((t) => { t.draw(dpr); renderer.initTexture(t.tex); }); }
  }
  const pendulum = (a, v, f, dt, k = 26, d = 1.5) => { v += (-k * Math.sin(a) - d * v + f) * dt; return [clamp(a + v * dt, -0.9, 0.9), v]; };
  const word = (id) => type.find((t) => t.el.dataset.gl === id);

  function frameAt(y, dt) {
    clock += reduced ? 0 : dt; const u = shared; u.t.value = clock; const k = 1 - Math.exp(-dt * 5); sx = lerp(sx, px, k); sy = lerp(sy, py, k); u.look.value.set(sx, sy); const speed = clamp((y - prevY) / Math.max(dt, 0.008) / 1000, -3, 3); prevY = y; start = Math.min(1, start + dt / 2.6);
    const W = VIEW * aspect / 2, hero = y / vh, cIn = (y - box.moments[0]) / box.moments[1] * CHAPTERS.length, mIn = (y - box.make[0]) / box.make[1], eIn = (y - box.end[0] + vh) / vh, smooth = reduced ? 1 : 1 - Math.exp(-dt * 11);
    ch = Math.abs(cIn - ch) > 0.8 ? cIn : lerp(ch, cIn, smooth); mk = Math.abs(mIn - mk) > 0.5 ? mIn : lerp(mk, mIn, smooth); const c = ch;
    const inMoments = y > box.moments[0] - vh && y < box.moments[0] + box.moments[2], inMake = y > box.make[0] - vh && y < box.make[0] + box.make[2], inEnd = eIn > 0, inHero = hero < 1.05;

    // cloth changes while a full-screen moment hides it
    let a = 'paper', b = 'paper', m = 0; if (inMoments && c > -0.02) { const i = clamp(Math.floor(c), 0, 4), f = c - i; a = CHAPTERS[i]; b = a; if (f > 0.93 && i < 4) { b = CHAPTERS[i + 1]; m = ease((f - 0.93) / 0.07); } }
    ground.userData.set(a, b, m); ground.material.uniforms.slide.value = c > 0 && inMoments ? ease(span(c % 1, 0.74, 1)) + Math.floor(c) : 0;

    type.forEach((t) => { const on = t.place(y, vw, vh, unit), id = t.el.dataset.gl; t.mat.opacity = 1; t.mesh.visible = on; const i = CHAPTERS.indexOf(id); if (i >= 0) { const f = c - i; t.mesh.visible = on && f > 0.02 && f < 1; t.mesh.position.x -= ease(span(f, 0.72, 1)) * W * 1.9 - (1 - out(span(f, 0.1, 0.46))) * W * 0.35; } });

    // ---- hero and closing scene share the branch ----
    const closing = !inHero && inEnd; branch.visible = inHero || inEnd; heroShade.visible = heroGlow.visible = branch.visible; heroDrop.visible = branch.visible;
    if (branch.visible) {
      const grow = closing ? (reduced ? 1 : span(eIn, 0.35, 1)) : start, w = closing ? grow : 1 - Math.pow(1 - clamp(grow * 1.15), 2.2); stemG.setDrawRange(0, Math.floor(stemN * w / 72) * 72);
      const s = tall ? 0.62 : Math.min(1.06, aspect / 1.55), at = closing ? (tall ? [0.1 * W, 2.1] : [0.28 * W, 1.6]) : tall ? [0.12 * W, -0.2] : [0.4 * W, 1.2], lift = closing ? (1 - Math.min(1, eIn)) * -VIEW * 0.9 : hero * VIEW;
      branch.position.set(at[0] + sx * 0.12, at[1] + lift + sy * 0.08, 0); branch.scale.setScalar(s); branch.rotation.set(-sy * 0.03, sx * 0.07, 0);
      leaves.forEach((g) => { const d = g.userData, q = out(span(w, d.at - 0.03, d.at - 0.03 + 0.02) * 0 + span(grow, 0.5 + d.i * 0.045, 0.86 + d.i * 0.025)), br = Math.sin(clock * 0.8 + d.i * 1.7) * 0.035 + hAng * 0.12; g.scale.setScalar(Math.max(0.0001, d.s * q)); g.rotation.set(0.3 * (1 - q) + br, d.ry + br * 2 + (1 - q) * 1.4, d.a + (1 - q) * 0.9 + br); });
      const form = out(span(grow, 0.62, 1)), fall = closing ? 0 : ease(span(hero, 0.12, 1)), S = 1.5 * form;
      if (!reduced) [hAng, hVel] = pendulum(hAng, hVel, speed * -1.6 + Math.sin(clock * 0.9) * 0.28 + (sx - hAng) * 0.5 + grab, dt); hang.rotation.z = hAng * (1 - fall); hang.scale.setScalar(1);
      const cx = -branch.position.x / s, cy = -branch.position.y / s, big = SH.rain[3] / s; bob.position.set(lerp(0, cx, ease(span(fall, 0.15, 0.9))), lerp(-0.34 - 1.26 * S, cy, ease(span(fall, 0.05, 0.9))), fall * 0.2); const z = lerp(S, big, Math.pow(fall, 2.6)); bob.scale.set(z, z, lerp(S, 1.6, fall)); bob.rotation.y = hAng * 1.4 + sx * 0.25 + (1 - form) * 2; heroCap.visible = fall < 0.22; loop.visible = fall < 0.02 && form > 0.01; heroCap.visible = heroCap.visible && form > 0.01; heroDrop.visible = form > 0.01;
      const hm = heroDrop.material.uniforms; hm.thick.value = z * s * 0.9; hm.fill.value = closing ? 0 : ease(span(fall, 0.02, 0.5)); hm.cover.value = ease(span(fall, 0.45, 0.95)); hm.flakes.value = 1 - ease(span(fall, 0.05, 0.4));
      const wx = branch.position.x + Math.sin(hAng) * 2 * s, wy = branch.position.y - 2 * s, sh = form * (1 - ease(fall * 2)); heroShade.position.set(wx + 0.75, wy - 0.65, -0.5); heroShade.scale.set(3.6 * s, 4 * s, 1); heroShade.material.opacity = sh * 0.5; heroGlow.position.set(wx + 0.55, wy - 0.95, -0.5); heroGlow.scale.set(1.9 * s, 1.7 * s, 1); heroGlow.material.opacity = sh * 0.7;
    }

    // ---- five moments ----
    const s0 = tall ? Math.min(1.5, W * 0.68) : 2.2, px0 = tall ? 0 : W * 0.43, py0 = tall ? 5 - (0.15 + 0.35 * aspect) * 10 - s0 * 1.1 + 0.3 : -0.1;
    pend.forEach((p, i) => {
      const f = c - i, on = inMoments && f > -0.3 && f < 1.02 && (hero > 0.985 || i > 0); p.g.visible = on; p.stone.visible = on; if (!on) return;
      const sweep = i ? ease(span(f, -0.27, 0)) : 1, shrink = reduced ? (f > 0.12 ? 1 : 0) : ease(span(f, 0.08, 0.4)), leave = i < 4 ? ease(span(f, 0.7, 1)) : 0, big = p.big * Math.max(1, aspect / 1.6) * (tall ? 0.72 : 1), s = big * Math.pow(s0 / big, shrink), cover = (1 - ease(span(shrink, 0.25, 0.85))) * ease(span(sweep, 0.6, 1)), home = 1 - leave;
      if (!reduced) [p.ang, p.vel] = pendulum(p.ang, p.vel, speed * 2.4 + Math.sin(clock * 0.7 + i) * 0.3 + sx * 0.6 + grab, dt); const ang = p.ang * shrink;
      const x = lerp((W + big * 1.05) * (1 - sweep), px0, shrink) - leave * W * 2.1, yy = lerp(p.n === 'bloom' ? -big * 0.12 : 0, py0, shrink); p.g.position.set(x, 8.5, 0); p.swing.rotation.z = ang * 0.5; p.body.position.set(0, yy - 8.5, 0); p.body.scale.set(s, s, lerp(1.8, s, shrink)); p.body.rotation.set(-sy * 0.16 * shrink, (sx * 0.42 + ang * 0.9 + Math.sin(clock * 0.45 + i) * 0.16) * shrink, ang * 0.35);
      p.necklace.position.set(0, yy - 8.5 + s * (p.top + 0.05) + 0.17 * 0.9 * s, 0); p.necklace.visible = p.cap.visible = shrink > 0.02; if (p.rim) p.rim.visible = shrink > 0.3;
      const mu = p.mat.uniforms; mu.cover.value = cover; mu.thick.value = Math.min(s, 3) * 0.75; const d = ease(span(shrink, 0.55, 1)) * home; p.sh.position.set(0.5 * s0 * 0.7, yy - 8.5 - 0.42 * s0, -0.6); p.sh.scale.set(s0 * 2.9, s0 * 3.1, 1); p.sh.material.opacity = d * (p.n === 'bloom' ? 0.55 : 0.95); p.gl.position.set(0.5 * s0, yy - 8.5 - 0.78 * s0, -0.6); p.gl.scale.set(s0 * 1.5, s0 * 1.0, 1); p.gl.material.opacity = d * 0.5;
    });
    CHAPTERS.forEach((n, j) => { // rain falls, bubbles rise, petals tumble, sparks fly, blossom drifts
      const o = air[n], f = c - j, w = inMoments ? ease(span(f, 0.12, 0.42)) * (1 - ease(span(f, 0.74, 0.98))) : 0; o.visible = w > 0.01; if (!o.visible) return;
      for (let i = 0; i < o.count; i++) { const r1 = R(i, 1), r2 = R(i, 2), r3 = R(i, 3), up = n === 'ocean' || n === 'ember' ? 1 : -1, v = { rain: 0.16, ocean: 0.045, bloom: 0.05, ember: 0.09, field: 0.03 }[n] * (0.6 + r3), q = ((r2 + clock * v + c * 0.35) % 1 + 1) % 1, z = (r3 - 0.62) * 9, spread = W * 1.25;
        dummy.position.set((r1 * 2 - 1) * spread + Math.sin(clock * (0.4 + r3) + i) * (n === 'rain' ? 0.02 : 0.35), up * (q * 14 - 7), z); let sc = { rain: 0.05 + 0.09 * r3 * r3, ocean: 0.05 + 0.2 * r2 * r3, bloom: 0.2 + 0.26 * r3, ember: 0.07 + 0.16 * r3 * (0.6 + 0.4 * Math.sin(clock * 6 + i * 3)), field: 0.22 + 0.36 * r3 }[n]; sc *= w; if (!tall && dummy.position.x < W * 0.1 && dummy.position.y < -1.2) sc *= clamp((dummy.position.x - W * 0.02) / (W * 0.08)) + clamp((dummy.position.y + 1.9) / 0.7);
        if (n === 'rain') dummy.rotation.set(0, 0, 0); else if (n === 'ember') dummy.rotation.set(0, 0, 0); else dummy.rotation.set(clock * (0.3 + r1) + i, clock * (0.25 + r2) + i * 2, clock * 0.2 * r3 + i); dummy.scale.setScalar(sc); if (n === 'rain') dummy.scale.y = sc * 1.25; dummy.updateMatrix(); o.setMatrixAt(i, dummy.matrix); } o.instanceMatrix.needsUpdate = true; });

    // ---- made by hand ----
    bench.visible = inMake; pool.visible = thread.visible = false; benchShade.visible = benchGlow.visible = inMake;
    if (inMake) {
      const q = mk, up = ease(span(q, 0.74, 0.92)), s = tall ? Math.min(1.6, W * 0.72) : 2.15, bx = tall ? 0 : W * 0.36, by = (tall ? 0.45 : -0.15) + (1 - span(y, box.make[0] - vh, box.make[0])) * -VIEW * (y < box.make[0] ? 1 : 0) + (y > box.make[0] + box.make[1] ? (y - box.make[0] - box.make[1]) * unit : 0);
      if (!reduced) [bAng, bVel] = pendulum(bAng, bVel, (speed * 2 + sx * 0.6 + Math.sin(clock * 0.7) * 0.3) * up + grab * up, dt);
      bench.position.set(bx, by, 0); tilt.rotation.set(lerp(-0.92, 0, up) - sy * 0.06, lerp(0, sx * 0.4 + bAng, up), lerp(0.2, bAng * 0.4, up)); tray.scale.setScalar(s); frameG.setDrawRange(0, Math.floor(frameN * ease(span(q, -0.12, 0.1)) / 60) * 60); frameCap.scale.setScalar(Math.max(0.001, out(span(q, 0.05, 0.13))));
      const land = span(q, 0.08, 0.27), e = 1 - Math.pow(1 - land, 2.4); flower.visible = land > 0; flower.position.set(Math.sin(land * 7) * 0.5 * (1 - e), -0.2 + (1 - e) * 1.2, lerp(3.6, 0.06, e)); flower.rotation.set((1 - e) * 1.5, (1 - e) * 1.1, 0.5 + (1 - e) * 4.5); flower.scale.setScalar(lerp(1, 0.94, e));
      const fill = span(q, 0.31, 0.55), r = out(fill); pool.visible = fill > 0.001; pool.scale.set(Math.max(0.02, Math.pow(r, 0.8) * 0.985), Math.max(0.02, Math.pow(r, 0.8) * 0.985), Math.max(0.05, r)); pool.position.y = -0.2 * (1 - r); const held = ease(span(fill, 0.3, 0.75)), pu = pool.material.uniforms; pu.hasInside.value = held; pu.thick.value = s * (0.05 + 0.45 * ease(span(fill, 0.72, 1))); pu.insideScale.value = lerp(0.62, 0.53, held) / pool.scale.x; pu.place.value.set(0, (-0.2 - pool.position.y) / pool.scale.x, 0.5); if (held > 0.99) flower.visible = false; const cure = span(q, 0.58, 0.72), lit = Math.sin(cure * PI); pool.material.uniforms.tint.value.setRGB(1 - 0.14 * lit, 1 - 0.2 * lit, 1); pool.material.uniforms.glow.value = 0.45 + lit * 0.7; pool.material.uniforms.warm.value = lampTint.lerpColors(WARM, VIOLET, lit); pool.material.uniforms.flakes.value = 0.9 * ease(span(q, 0.36, 0.52));
      const pour = span(q, 0.29, 0.33) * (1 - span(q, 0.5, 0.56)); thread.visible = pour > 0.01; if (thread.visible) { const len = 5, top = span(q, 0.5, 0.56) * 4.2; thread.position.set(0.02 * Math.sin(clock * 5), -0.2, 0.2 + top + len - (len * span(q, 0.29, 0.33)) / 2); thread.rotation.x = PI / 2; thread.scale.set(1, len * Math.max(0.05, span(q, 0.29, 0.33)), 1); }
      lamp.visible = lit > 0.01; lamp.position.set(lerp(-3.4, 3.4, cure), 0.6, 1.2); lamp.scale.set(5.5, 8, 1); lamp.material.opacity = lit * 0.5;
      benchChain.visible = q > 0.7; benchChain.position.set(Math.sin(bAng * 0.4) * -s, s * 1.17 + 0.17 * 0.9 * s + (1 - out(span(q, 0.78, 0.92))) * 9, 0); benchChain.rotation.z = bAng * 0.3 * up;
      benchShade.position.set(bx + lerp(0.12, 0.6, up), by - lerp(0.35, 0.9, up), -1.5); benchShade.scale.set(s * 2.6, s * lerp(1.9, 3, up), 1); benchShade.material.opacity = 0.5 * span(q, -0.05, 0.1); benchGlow.position.set(bx + lerp(0.5, 0.8, up), by - lerp(0.9, 1.6, up), -1.5); benchGlow.scale.set(s * 1.5, s * 1.1, 1); benchGlow.material.opacity = 0.75 * r;
    }
    grab *= Math.exp(-dt * 5);
    cam.layers.set(0); renderer.clear(); renderer.render(scene, cam); renderer.copyFramebufferToTexture(copy); cam.layers.set(GLASS); renderer.render(scene, cam); cam.layers.set(0); last = { c, q: mk, hero, eIn, inMoments, inMake };
    return last;
  }
  const WARM = shared.warm.value.clone(), VIOLET = new THREE.Color('#cdbcff'), lampTint = new THREE.Color(); pool.material.uniforms.warm = { value: lampTint };
  async function warm() { // prepare every later scene in the background, so none of them stutters the first time it appears
    await renderer.compileAsync(scene, cam);
    const hidden = []; scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true; } }); const cull = []; scene.traverse((o) => { if (o.frustumCulled) { cull.push(o); o.frustumCulled = false; } });
    for (const l of [0, GLASS]) { cam.layers.set(l); renderer.clear(); renderer.render(scene, cam); } cam.layers.set(0); hidden.forEach((o) => { o.visible = false; }); cull.forEach((o) => { o.frustumCulled = true; }); if (last) frameAt(prevY, 0.001);
  }
  return { layout, warm, frame: frameAt, pointer(x, y) { px = x; py = y; }, push(v) { grab = clamp(v, -14, 14); }, setQuality(q) { quality = q; layout(); }, renderer };
}
