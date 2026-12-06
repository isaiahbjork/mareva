// Grades every photo with the same film grade as the hero video (ffmpeg), then encodes AVIF+WebP sizes (sharp)
// and writes site/src/data/dims.json (pixel size of every output, read by the build for width/height attributes).
// Sources: photos-incoming/<src> (the Flow set) or _raw/<id>.jpg (the two Unsplash photos).
import sharp from 'sharp';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const raw = join(here, '../_raw'), incoming = join(here, '../photos-incoming'), out = join(here, '../site/public/img'), tmp = join(here, '../_raw/graded');
mkdirSync(out, { recursive: true }); mkdirSync(tmp, { recursive: true });
const grade = readFileSync(join(here, 'grade.txt'), 'utf8').trim();
const photos = JSON.parse(readFileSync(join(here, 'photos.json'), 'utf8'));
const only = process.argv.slice(2); // optional: keys to (re)build
// set -> [aspect w/h or null (keep), widths]
const spec = { dish: [4 / 5, [240, 480, 800]], film: [null, [360, 720]], tall: [4 / 5, [600, 1000]] };
const dimsFile = join(here, '../site/src/data/dims.json');
const dims = existsSync(dimsFile) ? JSON.parse(readFileSync(dimsFile, 'utf8')) : {};
for (const p of photos) {
  if (only.length && !only.includes(p.key)) continue;
  const src = p.src ? join(incoming, p.src) : join(raw, p.id + '.jpg'), g = join(tmp, p.key + '.png');
  // the Flow frames are already muted, so they get a lighter pass of the same grade
  const vf = p.src ? grade.replace('saturation=0.82', 'saturation=0.9') : grade;
  if (!existsSync(g) || only.length) execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', src, '-vf', vf, g]);
  const [aspect, widths] = spec[p.set];
  const meta = await sharp(g).metadata();
  for (const w of widths) {
    let img = sharp(g);
    // a few dishes are cut in close on the plate, so the tide table doesn't read as one camera position
    if (p.zoom) {
      const cw = Math.round(meta.width / p.zoom), ch = Math.min(meta.height, Math.round(cw / (aspect || 1)));
      const [fx, fy] = p.focus || [0.5, 0.6];
      const left = Math.max(0, Math.min(meta.width - cw, Math.round(fx * meta.width - cw / 2)));
      const top = Math.max(0, Math.min(meta.height - ch, Math.round(fy * meta.height - ch / 2)));
      img = sharp(await sharp(g).extract({ left, top, width: cw, height: ch }).toBuffer());
    }
    if (aspect) img = img.resize(w, Math.round(w / aspect), { fit: 'cover', position: p.pos || 'centre' });
    else img = img.resize({ height: w, width: Math.round(w * meta.width / meta.height) });
    const info = await img.clone().webp({ quality: 74, effort: 6 }).toFile(join(out, `${p.key}-${w}.webp`));
    await img.clone().avif({ quality: 50, effort: 5 }).toFile(join(out, `${p.key}-${w}.avif`));
    dims[`${p.key}-${w}`] = [info.width, info.height];
  }
  console.log(p.key, meta.width + 'x' + meta.height);
}
writeFileSync(dimsFile, JSON.stringify(dims));
// hero posters: the first frame of each film cut
if (!only.length) for (const [file, name] of [['hero-1920.mp4', 'hero-poster'], ['hero-portrait.mp4', 'hero-poster-portrait']]) {
  const f = join(tmp, file + '.png');
  execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', join(here, '../site/public/video', file), '-frames:v', '1', f]);
  const img = name === 'hero-poster' ? sharp(f).resize(1600) : sharp(f);
  await img.clone().avif({ quality: 45 }).toFile(join(out, name + '.avif'));
  await img.clone().webp({ quality: 68 }).toFile(join(out, name + '.webp'));
}
