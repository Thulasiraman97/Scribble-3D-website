import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const V = (x, y, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2;
export const goldMat = (o = {}) => new THREE.MeshStandardMaterial({ color: '#e2ad57', metalness: 1, roughness: 0.24, envMapIntensity: 1.15, ...o });

// A wire whose thickness follows r(t). Its triangles run along the length, so a draw range makes it write itself.
export function wire(points, r, { seg = 160, side = 12, closed = false } = {}) {
  const curve = new THREE.CatmullRomCurve3(points, closed, 'centripetal'), g = new THREE.TubeGeometry(curve, seg, 1, side, closed), p = g.attributes.position, c = new THREE.Vector3(), v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) { curve.getPointAt(closed ? (i % seg) / seg : i / seg, c); const w = typeof r === 'function' ? r(i / seg) : r; for (let j = 0; j <= side; j++) { const k = i * (side + 1) + j; v.fromBufferAttribute(p, k).sub(c).normalize().multiplyScalar(w).add(c); p.setXYZ(k, v.x, v.y, v.z); } }
  g.userData.curve = curve; return g;
}

// A veined leaf, length 1, growing along +y, curled in z.
export function leaf(seed = 0) {
  const w = (t) => Math.sin(Math.pow(t, 0.72) * Math.PI) * (0.25 + 0.02 * Math.sin(seed)), bend = (x, y) => -0.16 * y * y + 0.9 * x * x + 0.05 * Math.sin(y * 4 + seed), P = (x, y) => V(x + 0.1 * Math.sin(y * 2.2) * Math.cos(seed), y, bend(x, y));
  const rim = []; for (let i = 0; i <= 22; i++) rim.push(P(w(i / 22), i / 22)); for (let i = 21; i > 0; i--) rim.push(P(-w(i / 22), i / 22));
  const wires = [wire(rim, 0.0085, { seg: 110, side: 8, closed: true }), wire([V(0, -0.14), V(0, -0.05), ...[0, 0.25, 0.5, 0.75, 1].map((y) => P(0, y))], (t) => 0.014 - 0.009 * t, { seg: 50, side: 8 })];
  for (let i = 1; i < 8; i++) for (const s of [-1, 1]) { const y = 0.07 + i * 0.105, e = Math.min(0.97, y + 0.17), x = w(e) * 0.94; wires.push(wire([P(0, y), P(s * x * 0.5, y + (e - y) * 0.4), P(s * x, e)], (t) => 0.0046 - 0.003 * t, { seg: 12, side: 5 })); }
  const nx = 10, ny = 26, pos = [], uv = [], idx = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const y = j / ny, x = (i / nx * 2 - 1) * w(y), p = P(x, y); pos.push(p.x, p.y, p.z); uv.push(i / nx, y); }
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; idx.push(a, a + 1, a + nx + 1, a + 1, a + nx + 2, a + nx + 1); }
  const skin = new THREE.BufferGeometry(); skin.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); skin.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); skin.setIndex(idx); skin.computeVertexNormals();
  wires.forEach((g) => { g.userData = {}; }); return { wires: mergeGeometries(wires), skin };
}
export const skinMat = () => new THREE.MeshStandardMaterial({ color: '#f0cf9a', metalness: 0.35, roughness: 0.42, transparent: true, opacity: 0.42, side: THREE.DoubleSide, depthWrite: false });

// Cable chain along a curve: one instanced link, every other one turned a quarter.
export function chain(curve, pitch = 0.118, size = 0.075, mat = goldMat()) {
  const g = new THREE.TorusGeometry(size, size * 0.23, 7, 18); g.scale(0.72, 1.12, 1); const n = Math.floor(curve.getLength() / pitch), m = new THREE.InstancedMesh(g, mat, n), o = new THREE.Object3D(), up = V(0, 1, 0), tan = V(0, 0, 0), q = new THREE.Quaternion();
  for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; curve.getPointAt(t, o.position); curve.getTangentAt(t, tan); o.quaternion.setFromUnitVectors(up, tan); q.setFromAxisAngle(up, (i % 2) * Math.PI / 2 + 0.5); o.quaternion.multiply(q); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }
  m.frustumCulled = false; return m;
}
export function bezel(outline, r = 0.045, z = 0) { // hammered rim
  const pts = []; for (let i = 0; i < 64; i++) { const a = i / 64 * TAU, [x, y] = outline(a); pts.push(V(x * 1.005, y * 1.005, z)); } return wire(pts, (t) => r * (1 + 0.1 * Math.sin(t * 132) + 0.08 * Math.sin(t * 57)), { seg: 260, side: 10, closed: true });
}
export function cap(y, s = 1) { // cap, bail and ring at the top of a pendant
  const a = new THREE.LatheGeometry([[0.12, -0.13], [0.15, -0.125], [0.158, -0.1], [0.142, -0.07], [0.1, -0.005], [0.062, 0.03], [0.055, 0.06], [0.04, 0.09], [0.001, 0.1]].map(([x, h]) => new THREE.Vector2(x * s, h * s)), 28), b = new THREE.TorusGeometry(0.085 * s, 0.02 * s, 10, 28);
  a.translate(0, y, 0); b.translate(0, y + 0.17 * s, 0); return mergeGeometries([a, b]);
}
