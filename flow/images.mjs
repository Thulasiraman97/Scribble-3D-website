// node flow/images.mjs [name ...]   Makes the pictures in Google Flow (image quota, no credits). Skips files that exist.
import { spawnSync } from 'node:child_process'; import { existsSync, mkdirSync } from 'node:fs';
const G = process.env.USERPROFILE + '/.local/bin/gflow.exe', P = 'e33f4b86-9ada-4181-a2d9-67506e57878c', out = new URL('./raw/', import.meta.url).pathname.slice(1).replaceAll('%20', ' ');
mkdirSync(out, { recursive: true });
const shop = ' The piece sits in the upper middle of the frame, large and sharp, with quiet empty ground along the bottom edge. Handmade resin jewellery with true small irregularities, macro product photography, 100mm lens, shallow depth of field, directional window light. No text, no logo.';
const umber = 'on deep umber brown silk satin with soft folds, late golden light from the left', red = 'on dark crimson velvet, cool window light', linen = 'on ivory handwoven cotton with soft leaf shadows, bright morning light', rock = 'on rough black volcanic rock, low amber light from the right', black = 'on black silk satin with soft folds, gentle side light';
const worn = ' Cropped from the lips to the chest, no full face, Indian woman, natural skin texture, editorial jewellery photography, 85mm lens, quiet empty space along the bottom edge. No text, no logo.';
const key = ', photographed flat from directly above, whole subject visible and centred with wide margins, even shadowless light, crisp edges, on a perfectly flat solid pure green #00FF00 background. No shadow, no text.';
const hang = (what, bg) => `The same ${what} as in the reference, every detail kept, now hanging freely and perfectly still from its fine gold chain, the chain rising straight up out of the top of the frame, seen exactly from the front, centred in the middle of the frame, large, in front of ${bg} backdrop, soft window light from the left, 100mm lens, photorealistic product photograph. No hands, no stand, no text.`;
const J = {
  'rain-long-drops': ['3:4', `A pair of long slender glass-clear resin raindrop earrings on thin gold hooks, each drop with one tiny air bubble trapped inside, lying side by side ${umber}.` + shop],
  'rain-dew-line': ['3:4', `A delicate bracelet of scattered glass-clear resin dew droplets in three sizes strung on almost invisible wire with a tiny gold clasp, curved in a loose circle ${umber}.` + shop],
  'ocean-lagoon': ['3:4', `A round resin pendant holding a tiny ocean: translucent turquoise to deep blue resin with white lacy wave foam, thin gold rim, on a fine gold chain, ${red}.` + shop],
  'ocean-shoreline-ring': ['3:4', `A ring with a thin gold band and an oval domed resin stone showing a miniature shoreline from above: pale sand, white foam line, clear aqua water, standing upright ${red}.` + shop],
  'ocean-sea-glass': ['3:4', `A necklace of frosted and clear aqua, seafoam and pale blue resin beads like tumbled sea glass on fine wire with gold spacers, gathered in a soft curve ${red}.` + shop],
  'bloom-petal-earrings': ['3:4', `A pair of earrings, each a three-petalled bougainvillea flower in translucent magenta pink resin with fine veins, hanging from small silver hooks, ${linen}.` + shop],
  'bloom-petal-rain': ['3:4', `A fine gold chain necklace with nine tiny translucent pink resin flowers and small clear resin droplets spaced along it, laid in a soft curve ${linen}.` + shop],
  'bloom-hibiscus': ['3:4', `A single hibiscus flower pendant in translucent coral red resin, five thin ruffled petals with fine veins and a gold stamen, on a fine gold chain, ${linen}.` + shop],
  'ember-lava-drop': ['3:4', `A teardrop resin pendant like cooling lava: smoky black resin with glowing translucent molten orange rivers and gold flakes inside, small gold cap, fine gold chain, ${rock}.` + shop],
  'ember-cinder': ['3:4', `A pair of small irregular pebble-shaped stud drop earrings in smoky charcoal resin with a translucent ember orange heart and gold leaf flecks, gold hooks, ${rock}.` + shop],
  'ember-cuff': ['3:4', `An open cuff bracelet in clear to smoky resin with rivers of molten orange and gold leaf suspended inside, standing upright ${rock}.` + shop],
  'field-fern': ['3:4', `An oval glass-clear resin pendant with a thin hammered gold rim, one tiny pressed green fern frond suspended inside, fine gold chain, ${black}.` + shop],
  'field-bangle': ['3:4', `A chunky glass-clear resin bangle with real pressed tiny blue forget-me-nots, white baby's breath and small yellow buds suspended all around inside it, standing upright ${black}.` + shop],
  'field-autumn': ['3:4', `A clear resin hair pin with a small pressed red and amber maple leaf and gold flecks sealed in a smooth organic resin shape, slim gold pin, ${black}.` + shop],
  'm-rain': ['16:9', 'Extreme macro photograph of one heavy clear raindrop hanging from the tip of a dark green leaf in the monsoon, more droplets along the midrib, deep umber and olive dusk background with soft round highlights, the drop in the centre of the frame, cinematic, photorealistic. No text.'],
  'm-ocean': ['16:9', 'Low close photograph of a translucent turquoise wave curling and lit from behind by the sun, lacy white foam and flying droplets, the curl in the centre of the frame, cinematic, photorealistic. No text.'],
  'm-bloom': ['16:9', 'Close photograph of a branch of magenta bougainvillea in soft morning sun, papery translucent petals with fine veins, one flower sharp in the centre, pale cream wall out of focus behind, cinematic, photorealistic. No text.'],
  'm-ember': ['16:9', 'Close photograph of slow lava at dusk, cracked black crust with bright molten orange rivers between, small sparks and heat haze, the brightest river in the centre of the frame, cinematic, photorealistic. No text.'],
  'm-field': ['16:9', 'Close photograph of tiny white wildflowers and baby\'s breath in tall dry grass at golden hour, backlit, floating seeds, one small flower sharp in the centre, dark soft background, cinematic, photorealistic. No text.'],
  'bench-pour': ['16:9', 'Cinematic close photograph of an Indian craftswoman\'s hands at a wooden jewellery bench pouring a thin thread of clear resin from a small glass beaker into a teardrop silicone mould that holds one pink bougainvillea flower, gold leaf sheets, tweezers and dried flowers around, warm cream window light, shallow depth of field, photorealistic. No text.'],
  'worn-rain': ['16:9', 'A woman at a window on a rainy evening wearing a three-strand necklace of tiny glass-clear resin droplets on invisible wire, warm brown light, ivory satin dress, she is on the right side of the frame and soft dark brown space is on the left.' + worn],
  'worn-bloom': ['3:4', 'A woman in a white embroidered cotton dress in a garden wearing small pink resin bougainvillea earrings and a fine gold chain with tiny pink resin flowers, soft morning sun, bougainvillea out of focus behind.' + worn],
  'worn-field': ['3:4', 'A woman in a black silk dress wearing one round gold-rimmed clear resin earring with pressed white flowers inside, dark hair tucked behind the ear, close profile of ear, jaw and neck, dark soft background.' + worn],
  'k-bougainvillea': ['1:1', 'One open magenta bougainvillea flower with three papery bracts and a tiny cream centre' + key],
  'k-blossom': ['1:1', 'One small pressed white five-petalled flower with a yellow centre' + key],
  'k-blue': ['1:1', 'One small pressed sky blue forget-me-not flower with a yellow centre' + key],
  'k-maple': ['1:1', 'One small pressed red and amber maple leaf with fine veins' + key],
  // hanging views, the first frame of each turning film; the third value is the picture of the same piece
  's-lagoon': ['9:16', hang('round pendant with the miniature ocean inside', 'a plain dark crimson'), 'public/pieces/lagoon-l.webp'],
  's-first-drop': ['9:16', hang('clear teardrop pendant with gold leaf inside', 'a plain deep umber brown'), 'public/pieces/first-drop-l.webp'],
  's-lava-drop': ['9:16', hang('smoky teardrop pendant with molten orange rivers inside', 'a plain near-black warm grey'), 'public/pieces/lava-drop-l.webp'],
  's-hibiscus': ['9:16', hang('coral red resin hibiscus pendant', 'a plain soft ivory'), 'public/pieces/hibiscus-l.webp'],
  's-fern': ['9:16', hang('oval clear pendant with the pressed fern inside', 'a plain near-black'), 'public/pieces/fern-l.webp'],
  's-forget-me-not': ['9:16', 'The same clear resin bangle with pressed blue forget-me-nots as in the reference, every detail kept, standing upright on a small round black stone turntable, seen from the front at eye level, centred in the upper middle of the frame, large, in front of a plain near-black backdrop, soft window light, 100mm lens, photorealistic product photograph. No hands, no text.', 'public/pieces/forget-me-not-l.webp'],
};
const pick = process.argv.slice(2);
for (const [n, [aspect, prompt, ref]] of Object.entries(J)) {
  if (pick.length && !pick.includes(n)) continue; const f = `${out}${n}.png`; if (existsSync(f)) continue;
  for (let k = 0; k < 2 && !existsSync(f); k++) {
    const r = spawnSync(G, ['image', ref ? 'i2i' : 't2i', prompt, ...(ref ? ['--ref', new URL('../' + ref, import.meta.url).pathname.slice(1).replaceAll('%20', ' ')] : []), '--model', 'nano3', '--aspect', aspect, '--project', P, '--out-file', f, '--json'], { encoding: 'utf8', env: { ...process.env, PYTHONUTF8: '1', NO_COLOR: '1', GFLOW_CLI_UPDATE_CHECK: '0' } });
    const t = (r.stdout + r.stderr); console.log(n, existsSync(f) ? 'ok' : 'FAIL ' + t.slice(-900), (t.match(/"route": "\w+"/) || [''])[0], (t.match(/"visibility": "\w+"/) || [''])[0]);
  }
}
console.log('DONE');
