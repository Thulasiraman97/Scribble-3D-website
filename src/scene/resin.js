import * as THREE from 'three';

// Clear resin. It bends the picture behind it like a thick lens, can hold a moving picture, gold leaf or pressed flowers on a plane
// inside, and reflects a tall paned window. Colours are written straight to the screen (sRGB in, sRGB out).
export const shared = { behind: { value: null }, res: { value: new THREE.Vector2(1, 1) }, t: { value: 0 }, look: { value: new THREE.Vector2() }, warm: { value: new THREE.Color('#ffe9cf') } };

const vert = `
varying vec3 Po, No, Co, Pv, Nv;
void main(){
  mat4 M = modelMatrix;
  #ifdef USE_INSTANCING
  M = modelMatrix * instanceMatrix;
  #endif
  mat4 MV = viewMatrix * M; vec4 p = MV * vec4(position,1.);
  Po = position; No = normal; Co = (inverse(M) * vec4(cameraPosition,1.)).xyz; Pv = p.xyz;
  Nv = transpose(inverse(mat3(MV))) * normal; gl_Position = projectionMatrix * p;
}`;
const frag = `
uniform sampler2D behind, film, inside; uniform vec2 res, look, filmSize; uniform mat4 projectionMatrix; uniform vec3 absorb, warm, tint, place; uniform float t, fill, cover, flakes, hasInside, insideScale, thick, glow, bright, zin;
varying vec3 Po, No, Co, Pv, Nv;
float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
vec2 h2(vec2 p){ return vec2(h1(p),h1(p+19.7)); }
float box(vec2 p,vec2 c,vec2 s,float b){ vec2 d=abs(p-c)-s; return 1.-smoothstep(0.,b,max(d.x,d.y)); }
float window(vec3 d){ d.xy+=look*.25; vec2 p=vec2(atan(d.x,d.z),asin(clamp(d.y,-1.,1.)));
  float a=box(p,vec2(-.82,.5),vec2(.3,.46),.05); a*=1.-.85*box(p,vec2(-.82,.5),vec2(.012,.6),.02); a*=1.-.85*box(p,vec2(-.82,.62),vec2(.4,.012),.02);
  return a*1.15+.55*box(p,vec2(1.05,.15),vec2(.05,.75),.08)+.35*box(p,vec2(.2,-1.05),vec2(.7,.1),.15); }
vec3 see(vec2 q){ return texture2D(behind,clamp(q,.002,.998)).rgb; }
vec2 screen(vec3 p){ vec4 c=projectionMatrix*vec4(p,1.); return c.xy/c.w*.5+.5; }
vec2 coverUv(vec2 q,float a){ float f=filmSize.x/filmSize.y; return a>f ? vec2(q.x,(q.y-.5)*f/a+.5) : vec2((q.x-.5)*a/f+.5,q.y); }
// irregular scraps of gold leaf: a few cells are kept, each with a ragged outline and its own tilt
vec4 leaf(vec2 q,float s){ vec2 g=floor(q*s),f=fract(q*s); vec4 o=vec4(0.); for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){ vec2 c=g+vec2(x,y); float r=h1(c+s);
  if(r<.72+.2*smoothstep(-.6,.5,q.y)) continue; vec2 d=f-vec2(x,y)-.2-.6*h2(c+3.1); float a=atan(d.y,d.x),w=.09+.2*h1(c+8.); w*=.8+.2*sin(a*2.+r*40.)+.12*sin(a*3.+r*90.)+.07*sin(a*8.+r*17.)+.05*sin(a*17.+r*31.); d.x*=1.+.7*h1(c+5.);
  float m=1.-smoothstep(w*.86,w,length(d)); if(m<=0.) continue; float s1=.5+.5*sin(r*60.+look.x*5.+look.y*3.+t*.35+d.x*9.); o=vec4(mix(vec3(.55,.33,.08),vec3(1.,.85,.45),s1*s1)+.5*pow(s1,12.),max(o.a,m)); } return o; }
void main(){
  vec3 n=normalize(Nv), v=normalize(-Pv); if(dot(n,v)<0.) n=-n; float nv=clamp(dot(n,v),0.,1.), fr=.04+.96*pow(1.-nv,5.);
  float wide=thick*(1.-cover); vec3 c; vec3 k=vec3(1.43,1.46,1.5);
  for(int i=0;i<3;i++){ vec3 r=refract(-v,n,1./k[i]); vec3 q=Pv+r*wide+normalize(r*2.+v)*wide*1.7; c[i]=see(screen(q))[i]; }
  float free=1.-cover; vec2 sq=gl_FragCoord.xy/res;
  vec3 ro=refract(normalize(Po-Co),normalize(No),1./1.46); vec2 q=Po.xy+ro.xy*clamp((zin-Po.z)/min(ro.z,-.05),0.,3.);
  float edge=1.-smoothstep(.28,.62,1.-nv);                                   // contents stay in the body; the rim is bare resin
  if(fill>0.){ vec2 fo=coverUv(q*.46+.5,1.), fs=coverUv(sq-n.xy*.09*(1.-nv),res.x/res.y); vec3 m=texture2D(film,clamp(mix(fo,fs,cover),.003,.997)).rgb; c=mix(c,m,fill*max(edge,cover)); }
  if(flakes>0.){ vec4 a=leaf(q*1.02+.13,3.1), b=leaf(q*1.3+4.7,4.3); c=mix(c,b.rgb,b.a*flakes*edge*free*.9); c=mix(c,a.rgb,a.a*flakes*edge*free); }
  if(hasInside>0.){ vec2 ic=q-place.xy; float cr=cos(place.z), sr=sin(place.z); vec2 iq=vec2(cr*ic.x+sr*ic.y,-sr*ic.x+cr*ic.y)/insideScale*.5+.5; vec4 a=texture2D(inside,iq); a.a*=step(0.,iq.x)*step(iq.x,1.)*step(0.,iq.y)*step(iq.y,1.); vec2 s=iq+vec2(.02,-.03)-ro.xy*.05; float sh=texture2D(inside,clamp(s,0.,1.)).a; c*=1.-.3*sh*edge*hasInside; c=mix(c,a.rgb,a.a*hasInside*edge); }
  c*=mix(vec3(1.),exp(-absorb*(.35+.9*nv)),free); c=mix(c,c*tint,free*.6);
  float rim=smoothstep(.62,.2,nv)*smoothstep(.0,.16,nv); c*=1.-.5*rim*free;   // light trapped near the edge leaves it darker
  float far=pow(clamp(dot(n,normalize(vec3(.45,-.75,.3))),0.,1.),2.4); c+=far*warm*glow*free*(.35+.65*(1.-fill)); // and pools on the far side
  vec3 rl=reflect(-v,n); float w=window(rl); c=mix(c,warm*.9,fr*.45*free); c+=w*(.34+.66*fr)*bright*mix(1.,.0,cover);
  gl_FragColor=vec4(c,1.);
}`;
const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;
export function resin(o = {}) {
  const u = (value) => ({ value });
  return new THREE.ShaderMaterial({ vertexShader: vert, fragmentShader: frag, side: o.side || THREE.FrontSide, uniforms: { ...shared, film: u(o.film || blank), filmSize: u(new THREE.Vector2(1062, 720)), inside: u(o.inside || blank), hasInside: u(o.inside ? 1 : 0), insideScale: u(o.insideScale || 0.9), place: u(new THREE.Vector3()),
    absorb: u(new THREE.Vector3(...(o.absorb || [0.05, 0.07, 0.1]))), tint: u(new THREE.Color(o.tint || '#ffffff').convertLinearToSRGB()), fill: u(o.fill || 0), cover: u(0), flakes: u(o.flakes || 0), thick: u(o.thick || 1), glow: u(o.glow ?? 0.5), bright: u(o.bright ?? 0.9), zin: u(o.zin || 0) } });
}

// ---- Shapes: an outline blown up like a cushion ----
const TAU = Math.PI * 2;
export const outlines = {
  drop: (a) => { const x = Math.sin(a) * Math.pow(Math.sin(a / 2), 1.35); return [x * 0.86, Math.cos(a) * 1.12 + 0.02]; },
  round: (a) => { const r = 1 + 0.012 * Math.sin(a * 5 + 1) + 0.01 * Math.sin(a * 9); return [Math.sin(a) * r, Math.cos(a) * r]; },
  heart: (a) => [Math.pow(Math.sin(a), 3) * 1.08, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 15.2 + 0.12],
  pebble: (a) => { const r = 1 + 0.07 * Math.sin(a * 2 + 0.6) + 0.05 * Math.sin(a * 3 + 2) + 0.02 * Math.sin(a * 5); return [Math.sin(a) * r * 0.9, Math.cos(a) * r * 1.02]; },
};
export function cushion(outline, depth = 0.5, { nu = 120, nv = 48, puff = 0.82 } = {}) {
  const S = (u, w) => { const [x, y] = outline(u * TAU), f = w * Math.PI, s = Math.pow(Math.sin(f), 0.9), c = Math.cos(f); return [x * s, y * s, depth * Math.sign(c) * Math.pow(Math.abs(c), puff)]; };
  const pos = [], nor = [], idx = [], e = 0.003, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const u = i / nu, w = j / nv, p = S(u, w), w2 = Math.min(0.985, Math.max(0.015, w)), a = sub(S(u + e, w2), S(u - e, w2)), b = sub(S(u, w2 + e), S(u, w2 - e));
    let n = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = Math.hypot(...n) || 1; n = n.map((v) => v / l);
    if (n[0] * p[0] + n[1] * p[1] + n[2] * p[2] < 0) n = n.map((v) => -v); if (j === 0) n = [0, 0, 1]; if (j === nv) n = [0, 0, -1]; pos.push(...p); nor.push(...n);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return orient(g);
}
function orient(g) { // make sure the faces point outwards
  const p = g.attributes.position, ix = g.index.array, a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(); let s = 0;
  for (let i = 0; i < ix.length; i += 3) { a.fromBufferAttribute(p, ix[i]); b.fromBufferAttribute(p, ix[i + 1]); c.fromBufferAttribute(p, ix[i + 2]); s += a.dot(b.cross(c)); }
  if (s < 0) for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } return g;
}
export function teardrop(seg = 96) { // turned, for the hero: truly round
  const pts = []; for (let i = 0; i <= 64; i++) { const a = (i / 64) * Math.PI, [x, y] = outlines.drop(a); pts.push(new THREE.Vector2(Math.max(0.0005, x), y)); } pts.reverse();
  return new THREE.LatheGeometry(pts, seg);
}
