// node flow/videos.mjs [name ...]   Makes the films in Google Flow. Every run costs credits, so each job is capped and existing files are skipped.
import { spawnSync } from 'node:child_process'; import { existsSync } from 'node:fs';
const G = process.env.USERPROFILE + '/.local/bin/gflow.exe', P = 'e33f4b86-9ada-4181-a2d9-67506e57878c', here = new URL('../', import.meta.url).pathname.slice(1).replaceAll('%20', ' ');
const loop = ' Locked camera, one continuous shot, slow and calm, photorealistic, ends exactly as it began. No text, no sound effects text, no new objects.';
const J = { // name: [first frame, same last frame?, seconds, prompt]
  rain: ['public/film/rain.jpg', 1, 6, 'The heavy raindrop trembles and swells at the tip of the leaf, light shifts inside it, the leaf sways very slightly and small droplets slide along its midrib, soft rain falls out of focus behind.' + loop],
  ocean: ['public/film/ocean.jpg', 1, 6, 'The translucent turquoise wave keeps curling and rolling in slow motion, sunlight glows through it, foam and droplets fly.' + loop],
  bloom: ['public/film/bloom.jpg', 1, 6, 'A light breeze moves the bougainvillea, papery petals flutter and glow in the sun, one loose petal drifts past.' + loop],
  ember: ['public/film/ember.jpg', 1, 6, 'The bright lava river flows slowly between the black crust, its glow pulses, sparks rise and heat haze shimmers.' + loop],
  field: ['public/film/field.jpg', 1, 6, 'The tiny white wildflowers sway in a slow evening breeze, seeds float through the backlight.' + loop],
  bench: ['public/film/bench.jpg', 0, 8, 'The hands keep pouring the thin thread of clear resin into the teardrop mould, the resin slowly rises over the pink flower and settles into a clear dome, light glints on the surface. Locked camera, calm, photorealistic. No text.'],
  'worn-rain': ['public/film/worn-rain.jpg', 1, 8, 'She breathes slowly and turns her shoulders very slightly, the clear droplets of the necklace catch the light and sparkle, rain runs down the window behind.' + loop],
  't-lagoon': ['flow/raw/s-lagoon.png', 1, 5, 'The round pendant turns smoothly around its vertical axis through exactly one full 360 degree turn at constant speed: front, side, back, other side, front. The chain, light, camera and backdrop stay still. Product turntable shot, photorealistic. No text.', '9:16'],
  't-first-drop': ['flow/raw/s-first-drop.png', 1, 5, 'The clear teardrop pendant turns smoothly around its vertical axis through exactly one full 360 degree turn at constant speed: front, side, back, other side, front. The chain, light, camera and backdrop stay still. Product turntable shot, photorealistic. No text.', '9:16'],
  't-lava-drop': ['flow/raw/s-lava-drop.png', 1, 5, 'The teardrop pendant turns smoothly around its vertical axis through exactly one full 360 degree turn at constant speed: front, side, back, other side, front. The chain, light, camera and backdrop stay still. Product turntable shot, photorealistic. No text.', '9:16'],
  't-hibiscus': ['flow/raw/s-hibiscus.png', 1, 5, 'The resin flower pendant turns smoothly around its vertical axis through exactly one full 360 degree turn at constant speed: front, side, back, other side, front. The chain, light, camera and backdrop stay still. Product turntable shot, photorealistic. No text.', '9:16'],
  't-fern': ['flow/raw/s-fern.png', 1, 5, 'The oval pendant turns smoothly around its vertical axis through exactly one full 360 degree turn at constant speed: front, side, back, other side, front. The chain, light, camera and backdrop stay still. Product turntable shot, photorealistic. No text.', '9:16'],
  't-forget-me-not': ['flow/raw/s-forget-me-not.png', 1, 5, 'The bangle turns smoothly around its vertical axis through exactly one full 360 degree turn at constant speed: front, side, back, other side, front. The chain, light, camera and backdrop stay still. Product turntable shot, photorealistic. No text.', '9:16'],
};
const pick = process.argv.slice(2);
for (const [n, [img, same, sec, prompt, aspect = '16:9']] of Object.entries(J)) {
  if (pick.length && !pick.includes(n)) continue; const f = `${here}flow/raw/${n.startsWith('t-') ? n : 'v-' + n}.mp4`; if (existsSync(f)) continue;
  const a = ['video', 'i2v', '--initial-frame', here + img, ...(same ? ['--end-frame', here + img] : []), prompt, '--model', 'omni-1.2-flash', '--duration', String(sec), '--aspect', aspect, '--resolution', '720p', '--project', P, '--max-credits', '25', '--out-file', f, '--json'];
  const r = spawnSync(G, a, { encoding: 'utf8', env: { ...process.env, PYTHONUTF8: '1', NO_COLOR: '1', GFLOW_CLI_UPDATE_CHECK: '0' } }), t = r.stdout + r.stderr; console.log(n, existsSync(f) ? 'ok' : 'FAIL', t.slice(existsSync(f) ? -500 : -1500));
}
