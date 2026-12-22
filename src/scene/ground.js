import * as THREE from 'three';
import { shared } from './resin.js';

// The cloth or paper behind everything. `silk` folds the cloth, `sun` lays moving leaf shadows over paper.
const frag = `
uniform vec3 deep, mid, light; uniform vec2 res, look; uniform float t, silk, sun, gain, slide; uniform sampler2D leaves;
float h1(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
float fold(vec2 p){ p+=vec2(slide*.9,0.); float h=0.; vec2 q=p+.42*vec2(sin(p.y*1.25+t*.1),sin(p.x*.95-t*.08+1.3)); h+=sin(q.x*1.7+q.y*1.15); q+=.32*vec2(sin(q.y*2.3+1.1-t*.07),cos(q.x*1.9+t*.05)); h+=.55*sin(q.x*2.6-q.y*2.1+.6); q+=.18*vec2(sin(q.y*4.7),cos(q.x*4.1)); h+=.2*sin(q.x*5.3+q.y*4.2); return h; }
void main(){ vec2 uv=gl_FragCoord.xy/res, p=(uv-.5)*vec2(res.x/res.y,1.)*2.6; vec3 c=mid;
  if(silk>.002){ float e=.012, h=fold(p); vec3 n=normalize(vec3(-(fold(p+vec2(e,0.))-h)/e,-(fold(p+vec2(0.,e))-h)/e,2.1));
    vec3 l=normalize(vec3(-.65+look.x*.25,.6+look.y*.2,.62)); float d=max(dot(n,l),0.), s=pow(max(dot(n,normalize(l+vec3(0.,0.,1.))),0.),9.);
    vec3 cl=mix(deep,mid,smoothstep(.1,.85,d)); cl=mix(cl,light,s*.75); cl*=.78+.3*smoothstep(-1.6,1.4,h); c=mix(mid,cl,silk); }
  if(sun>.002){ vec2 a=uv*vec2(res.x/res.y,1.); float s1=texture2D(leaves,a*.62+vec2(.04+.012*sin(t*.31),.02*sin(t*.23))).r, s2=texture2D(leaves,a*.95+vec2(.37+.02*sin(t*.4),.31+.016*cos(t*.3))).r;
    float g=smoothstep(1.5,.0,distance(uv,vec2(.12,1.))); c=mix(c,c*vec3(.83,.755,.7),sun*(s1*.75*g+s2*.35*smoothstep(.5,1.,uv.x)*uv.y)); c+=sun*.03*g; }
  float v=smoothstep(1.25,.35,length((uv-.5)*vec2(1.15,1.))); c*=mix(1.,.72+.28*v,silk); c+=(h1(gl_FragCoord.xy+fract(t))-.5)/170.; gl_FragColor=vec4(c*gain,1.); }`;
function leafShadows() {
  const s = 1024, c = document.createElement('canvas'); c.width = c.height = s; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, s, s); x.filter = 'blur(15px)'; x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = 7;
  let r = 7; const rnd = () => (r = (r * 16807) % 2147483647) / 2147483647;
  for (const [bx, by, a, n] of [[-60, 260, -0.25, 9], [120, 900, -0.75, 8], [640, 1080, -1.15, 9], [560, 420, -0.1, 7]]) { x.save(); x.translate(bx, by); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(240, -40, 520, 0); x.stroke();
    for (let i = 1; i <= n; i++) { const px = i * 56, sd = i % 2 ? 1 : -1; x.save(); x.translate(px, -18 * Math.sin(i / n * 3.1)); x.rotate(sd * (0.6 + rnd() * 0.35)); const L = 95 + rnd() * 60; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(L * 0.45, -L * 0.28, L, 0); x.quadraticCurveTo(L * 0.45, L * 0.28, 0, 0); x.fill(); x.restore(); } x.restore(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; return t;
}
const raw = (h) => new THREE.Color(h).convertLinearToSRGB();
export const CLOTH = {
  paper: { deep: raw('#e9d6c8'), mid: raw('#f4e9e0'), light: raw('#fffaf4'), silk: 0, sun: 1 },
  rain: { deep: raw('#160b06'), mid: raw('#4f2f1e'), light: raw('#c08a5c'), silk: 1, sun: 0 },
  ocean: { deep: raw('#16020a'), mid: raw('#560e1a'), light: raw('#b8323f'), silk: 1, sun: 0 },
  bloom: { deep: raw('#d3b9a8'), mid: raw('#f1e3d6'), light: raw('#fffaf3'), silk: 1, sun: 0.7 },
  ember: { deep: raw('#060303'), mid: raw('#271714'), light: raw('#a2482a'), silk: 1, sun: 0 },
  field: { deep: raw('#020203'), mid: raw('#16161a'), light: raw('#6d6a72'), silk: 1, sun: 0 },
};
export function createGround() {
  const u = { res: shared.res, t: shared.t, look: shared.look, leaves: { value: leafShadows() }, deep: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, light: { value: new THREE.Color() }, silk: { value: 0 }, sun: { value: 1 }, gain: { value: 1 }, slide: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, vertexShader: 'void main(){ gl_Position=vec4(position.xy,1.,1.); }', fragmentShader: frag })); m.frustumCulled = false; m.renderOrder = -10;
  m.userData.set = (a, b, k) => { for (const n of ['deep', 'mid', 'light']) u[n].value.lerpColors(CLOTH[a][n], CLOTH[b][n], k); for (const n of ['silk', 'sun']) u[n].value = CLOTH[a][n] + (CLOTH[b][n] - CLOTH[a][n]) * k; }; return m;
}
