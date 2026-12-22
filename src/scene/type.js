import * as THREE from 'three';

// Draws the page's own headings into the 3D scene at the same place, so resin can bend the letters.
// The HTML text stays in the page for reading aloud, selecting and searching; only its ink is hidden.
export function createType(el) {
  const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), tex = new THREE.CanvasTexture(c), mat = new THREE.MeshBasicMaterial({ map: tex, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, depthTest: false, depthWrite: false, toneMapped: false }), mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
  tex.colorSpace = THREE.SRGBColorSpace; tex.generateMipmaps = false; tex.minFilter = THREE.LinearFilter; mesh.renderOrder = -5; mesh.frustumCulled = false; const box = { x: 0, y: 0, w: 1, h: 1 }, fixed = !!el.closest('.sticky');
  return { el, mesh, mat, tex,
    draw(dpr) {
      const r = el.getBoundingClientRect(), s = getComputedStyle(el), size = parseFloat(s.fontSize), pad = size * 0.3, k = Math.min(dpr, 2400 / (r.width + pad * 2)), host = fixed ? el.closest('.sticky').getBoundingClientRect() : { top: -scrollY, left: 0 };
      c.width = Math.max(2, Math.ceil((r.width + pad * 2) * k)); c.height = Math.max(2, Math.ceil((r.height + pad * 2) * k)); x.setTransform(k, 0, 0, k, pad * k, pad * k); x.font = `${s.fontWeight} ${size}px ${s.fontFamily}`; if ('letterSpacing' in x) x.letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing; x.textBaseline = 'alphabetic'; x.fillStyle = s.getPropertyValue('--type').trim() || s.color;
      for (const line of el.querySelectorAll('span').length ? el.querySelectorAll('span') : [el]) { const b = line.getBoundingClientRect(), m = x.measureText(line.textContent.trim()); x.fillText(line.textContent.trim(), b.left - r.left, b.top - r.top + b.height / 2 + (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2); }
      tex.dispose(); tex.needsUpdate = true; Object.assign(box, { x: r.left - host.left - pad, y: r.top - host.top - pad, w: r.width + pad * 2, h: r.height + pad * 2 });
    },
    place(y, vw, vh, unit) { const top = fixed ? box.y : box.y - y; mesh.scale.set(box.w * unit, box.h * unit, 1); mesh.position.set((box.x + box.w / 2 - vw / 2) * unit, (vh / 2 - top - box.h / 2) * unit, 0); return top < vh && top + box.h > 0; },
  };
}
