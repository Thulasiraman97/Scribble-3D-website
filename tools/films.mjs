// node tools/films.mjs   Turns the Flow originals into web films, posters and turning views.
import { execFileSync } from 'node:child_process'; import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
const ff = (...a) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...a]);
const cut = { rain: '0.83:0.05', ocean: '0.83:0.05', bloom: '0.83:0.05', ember: '0.83:0.05', field: '0.83:0.05', bench: '0.88:0', 'worn-rain': '0.88:0' };
for (const [n, c] of Object.entries(cut)) { const f = `flow/raw/v-${n}.mp4`; if (!existsSync(f)) { console.log('missing', n); continue; } const [w, x] = c.split(':'), vf = `crop=trunc(iw*${w}/2)*2:ih:iw*${x}:0`;
  ff('-i', f, '-an', '-vf', vf, '-c:v', 'libx264', '-crf', '21', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `public/film/${n}.mp4`); ff('-i', f, '-frames:v', '1', '-vf', vf, '-q:v', '3', `public/film/${n}.jpg`); }
const turns = {}; for (const f of readdirSync('flow/raw').filter((f) => /^t-.*\.mp4$/.test(f))) { const id = f.slice(2, -4), d = `public/turn/${id}`, N = 48; mkdirSync(d, { recursive: true }); const len = +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `flow/raw/${f}`]).toString();
  ff('-i', `flow/raw/${f}`, '-an', '-vf', `fps=${N / len},crop=iw:iw*1.25:0:(ih-iw*1.25)*0.5,scale=720:-2`, '-frames:v', String(N), '-c:v', 'libwebp', '-quality', '78', `${d}/%02d.webp`); turns[id] = N; }
writeFileSync('src/turns.json', JSON.stringify(turns)); console.log('films ready', turns);
