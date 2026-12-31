// node check.mjs <what>... [--out sheet.png]
//   <what>: an SVG file, a folder of them, lucide:flame,circle, or a sketch file (.mjs) whose default
//   export is { name: ['M12 2…', '<circle cx="12" cy="12" r="3"/>'] }
// Measures each icon and draws them all: large with the tight places in red, at real sizes, then blurred.
// Needs Node 22 and Chrome or Chromium (CHROME=/path/to/it when it is not found).
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const args = process.argv.slice(2);
const flag = args.indexOf('--out');
const out = resolve(flag < 0 ? join(tmpdir(), 'icons.png') : args.splice(flag, 2)[1]);
const chrome = [
  process.env.CHROME,
  '/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/snap/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].find((path) => path && existsSync(path));
if (!args.length || !chrome) {
  console.error(chrome ? 'Usage: node check.mjs <file|folder|sketches.mjs|lucide:name,…>... [--out sheet.png]' : 'Chrome not found: set CHROME');
  process.exit(1);
}

const inner = (svg) => svg.match(/<svg[^>]*>([\s\S]*)<\/svg>/)[1];
async function lucide(name) {
  const answer = await fetch(`https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/${name}.svg`);
  if (!answer.ok) throw new Error(`Lucide has no ${name}`);
  return inner(await answer.text());
}

/** What the file itself must respect; the drawing is measured in the page. */
function fileFaults(svg) {
  const body = inner(svg);
  const faults = [];
  if (!svg.includes('viewBox="0 0 24 24"')) faults.push('viewBox is not 0 0 24 24');
  const tags = [...body.matchAll(/<([\w]+)/g)].map((m) => m[1]);
  const odd = tags.filter((tag) => !['path', 'line', 'polygon', 'polyline', 'circle', 'ellipse', 'rect'].includes(tag));
  if (odd.length) faults.push(`<${odd[0]}> not allowed`);
  if (/\s(transform|style|filter|fill)=/.test(body)) faults.push('transform, style, filter or fill');
  if (/\.\d{4}/.test(body)) faults.push('more than 3 decimals');
  if ((body.match(/stroke-width="2"/g) ?? []).length !== tags.length) faults.push('a stroke is not 2');
  return faults;
}

const icons = {};
const faults = {};
const addFile = (file) => {
  const svg = readFileSync(file, 'utf8');
  const name = basename(file, '.svg');
  icons[name] = inner(svg);
  faults[name] = fileFaults(svg);
};
for (const what of args) {
  if (what.startsWith('lucide:')) for (const name of what.slice(7).split(',')) icons[`lucide:${name}`] = await lucide(name);
  else if (statSync(what).isDirectory()) for (const f of readdirSync(what).sort()) f.endsWith('.svg') && addFile(join(what, f));
  else if (what.endsWith('.svg')) addFile(what);
  else {
    const sketches = (await import(pathToFileURL(resolve(what)))).default;
    for (const [name, shapes] of Object.entries(sketches)) icons[name] = shapes.map((s) => (s.startsWith('<') ? s : `<path d="${s}"/>`)).join('');
  }
}

async function inPage(icons, circle, square) {
  const PX = 20; // pixels per icon unit
  const PAD = 2;
  const N = (24 + 2 * PAD) * PX;
  const svg = (body, size, stroke) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="${stroke}" stroke-linecap="round" stroke-linejoin="round">${body.replace(/currentColor/g, '#fff').replace(/stroke-width="[^"]*"/g, `stroke-width="${stroke}"`)}</svg>`;

  /** Squared distance of every pixel to the mask (Felzenszwalb). */
  const distance = (mask) => {
    const grid = Float64Array.from(mask, (on) => (on ? 0 : 1e12));
    const [f, z] = [new Float64Array(N), new Float64Array(N + 1)];
    const v = new Int32Array(N);
    const pass = (start, step) => {
      for (let i = 0; i < N; i++) f[i] = grid[start + i * step];
      const meet = (q, p) => (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p);
      let k = 0;
      v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
      for (let q = 1; q < N; q++) {
        let s = meet(q, v[k]);
        while (s <= z[k]) s = meet(q, v[--k]);
        v[++k] = q; z[k] = s; z[k + 1] = Infinity;
      }
      k = 0;
      for (let q = 0; q < N; q++) {
        while (z[k + 1] < q) k++;
        grid[start + q * step] = (q - v[k]) ** 2 + f[v[k]];
      }
    };
    for (let i = 0; i < N; i++) pass(i, N);
    for (let i = 0; i < N; i++) pass(i * N, 1);
    return grid;
  };

  const results = {};
  for (const [name, body] of Object.entries(icons)) {
    const image = new Image();
    image.src = `data:image/svg+xml,${encodeURIComponent(svg(body, 24 * PX, 2))}`;
    await image.decode();
    const canvas = Object.assign(document.createElement('canvas'), { width: N, height: N });
    const draw = canvas.getContext('2d');
    draw.drawImage(image, PAD * PX, PAD * PX);
    const pixels = draw.getImageData(0, 0, N, N).data;
    const ink = Uint8Array.from({ length: N * N }, (_, i) => (pixels[i * 4 + 3] > 127 ? 1 : 0));

    let [count, left, right, top, bottom] = [0, N, 0, N, 0];
    const part = new Int32Array(N * N);
    let parts = 0;
    for (let i = 0; i < N * N; i++) {
      if (!ink[i]) continue;
      const [x, y] = [i % N, Math.floor(i / N)];
      count++; left = Math.min(left, x); right = Math.max(right, x + 1); top = Math.min(top, y); bottom = Math.max(bottom, y + 1);
      if (part[i]) continue;
      part[i] = ++parts;
      for (const stack = [i]; stack.length;) {
        const p = stack.pop();
        for (const d of [1, -1, N, -N, N + 1, N - 1, 1 - N, -N - 1]) if (ink[p + d] && !part[p + d]) { part[p + d] = parts; stack.push(p + d); }
      }
    }

    // The smallest space between two separate parts.
    let gap = Infinity;
    for (let a = 1; a < parts; a++) {
      const from = distance(part.map((p) => (p === a ? 1 : 0)));
      for (let i = 0; i < N * N; i++) if (part[i] > a) gap = Math.min(gap, from[i]);
    }

    // The background a 2-pixel circle cannot reach.
    const reach = distance(distance(ink).map((d) => (d >= (PX * 0.985) ** 2 ? 1 : 0)));
    let tight = 0;
    const picture = draw.createImageData(N, N);
    for (let i = 0; i < N * N; i++) {
      const narrow = !ink[i] && reach[i] > PX ** 2;
      if (narrow) tight++;
      picture.data.set(narrow ? [255, 66, 69, 255] : ink[i] ? [255, 255, 255, 255] : [31, 35, 54, 255], i * 4);
    }
    draw.putImageData(picture, 0, 0);

    // Closed spaces where a 2-pixel circle does not fit.
    const toInk = distance(ink);
    const seen = new Uint8Array(N * N);
    const closed = [];
    for (let i = 0; i < N * N; i++) {
      if (ink[i] || seen[i]) continue;
      let [size, x, y, free] = [0, 0, 0, 0];
      seen[i] = 1;
      for (const stack = [i]; stack.length;) {
        const p = stack.pop();
        size++; x += p % N; y += Math.floor(p / N); free = Math.max(free, toInk[p]);
        for (const d of [1, -1, N, -N]) if (p + d >= 0 && p + d < N * N && !ink[p + d] && !seen[p + d]) { seen[p + d] = 1; stack.push(p + d); }
      }
      if (free < (PX * 0.93) ** 2 && size > PX) closed.push([x / size / PX - PAD, y / size / PX - PAD]);
    }

    // Corners left sharp: a sudden turn where no other line passes. Lucide keeps the ones of an open zigzag (chevron, bolt).
    const holder = Object.assign(document.createElement('div'), { innerHTML: svg(body, 24, 2) });
    document.body.append(holder);
    const lines = [...holder.querySelectorAll('svg > *')].flatMap((shape) => {
      const [length, runs] = [shape.getTotalLength(), [[]]];
      for (let i = 0; i <= length / 0.02; i++) {
        const { x, y } = shape.getPointAtLength(i * 0.02);
        const last = runs.at(-1).at(-1);
        if (last && Math.hypot(x - last[0], y - last[1]) > 0.1) runs.push([]);
        runs.at(-1).push([x, y]);
      }
      return runs.filter((run) => run.length > 20);
    });
    holder.remove();
    const corners = [];
    const angle = (a, b, c, d) => Math.abs(Math.atan2((b[0] - a[0]) * (d[1] - c[1]) - (b[1] - a[1]) * (d[0] - c[0]), (b[0] - a[0]) * (d[0] - c[0]) + (b[1] - a[1]) * (d[1] - c[1]))) * 180 / Math.PI;
    for (const line of lines) {
      const loop = Math.hypot(line[0][0] - line.at(-1)[0], line[0][1] - line.at(-1)[1]) < 0.05;
      const at = (i) => line[loop ? (i + line.length) % line.length : Math.max(0, Math.min(line.length - 1, i))];
      for (let i = loop ? 0 : 8; i < line.length - (loop ? 0 : 8); i++) {
        if (angle(at(i - 3), at(i - 1), at(i + 1), at(i + 3)) < 20 || corners.some((c) => Math.hypot(c[0] - line[i][0], c[1] - line[i][1]) < 0.5)) continue;
        const straight = [[-3, -13, -23], [3, 13, 23]].every(([a, b, c]) => angle(at(i + a), at(i + b), at(i + b), at(i + c)) < 3);
        const inside = 180 - angle(at(i - 8), at(i - 3), at(i + 3), at(i + 8));
        const crossed = lines.some((other) => other !== line && other.some((p) => Math.hypot(p[0] - line[i][0], p[1] - line[i][1]) < 0.35));
        if (!crossed && !(straight && !loop && inside > 40)) corners.push(line[i]);
      }
    }
    draw.strokeStyle = '#ffffff20';
    for (let i = 0; i <= 24; i++) { draw.strokeRect((i + PAD) * PX, PAD * PX, 0, 24 * PX); draw.strokeRect(PAD * PX, (i + PAD) * PX, 24 * PX, 0); }
    draw.strokeStyle = '#ef466f';
    draw.strokeRect((1 + PAD) * PX, (1 + PAD) * PX, 22 * PX, 22 * PX);

    results[name] = {
      margin: Math.min(left, top, N - right, N - bottom) / PX - PAD,
      weight: Math.round(count / PX ** 2),
      gap: parts > 1 ? Math.sqrt(gap) / PX : null,
      tight: tight / PX ** 2,
      closed, corners,
    };
    const card = document.createElement('div');
    const small = [24, 20, 18, 16].map((size) => svg(body, size, 1.5)).join('');
    card.innerHTML = `<div class="row">${small}</div><div class="row blur">${[body, circle, square].map((b) => svg(b, 32, 2)).join('')}</div><p></p>`;
    card.querySelector('p').textContent = name;
    card.prepend(canvas);
    document.body.append(card);
  }
  document.body.append(Object.assign(document.createElement('pre'), { id: 'results', hidden: true, textContent: btoa(JSON.stringify(results)) }));
}

const data = [icons, '<circle cx="12" cy="12" r="10"/>', '<rect width="18" height="18" x="3" y="3" rx="2"/>'].map((v) => JSON.stringify(v).replaceAll('<', '\\u003c'));
const columns = Math.min(5, Object.keys(icons).length);
const rows = Math.ceil(Object.keys(icons).length / columns);
const folder = mkdtempSync(join(tmpdir(), 'icons-'));
let page;
try {
  writeFileSync(join(folder, 'page.html'), `<!DOCTYPE html><meta charset="utf-8"><style>
    body { margin: 0; padding: 10px; display: grid; grid-template-columns: repeat(${columns}, 230px); gap: 10px; background: #141725; color: #fff; font: 13px sans-serif; }
    body > div { height: 340px; } canvas { width: 230px; display: block; } p { margin: 8px 0 0; }
    .row { display: flex; align-items: center; gap: 14px; height: 38px; } .blur svg { filter: blur(3px); }
    </style><body><script>(${inPage})(${data.join(',')})</script>`);
  page = execFileSync(chrome, [
    '--headless', '--disable-gpu', '--no-first-run', '--hide-scrollbars', '--force-device-scale-factor=2', '--virtual-time-budget=60000',
    `--user-data-dir=${join(folder, 'profile')}`, `--window-size=${columns * 240 + 10},${rows * 350 + 10}`,
    `--screenshot=${out}`, '--dump-dom', pathToFileURL(join(folder, 'page.html')).href,
  ], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 120_000 });
} finally {
  rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
const found = page.match(/id="results"[^>]*>([^<]+)</);
if (!found) throw new Error('Chrome drew nothing: a shape is probably malformed');

let failed = false;
const table = {};
const places = (points) => points.map(([x, y]) => `${+x.toFixed(1)},${+y.toFixed(1)}`).join(' ');
for (const [name, { margin, weight, gap, tight, closed, corners }] of Object.entries(JSON.parse(atob(found[1])))) {
  const wrong = [...(faults[name] ?? [])];
  if (margin < 0.95) wrong.push('margin under 1');
  if (gap !== null && gap < 1.95) wrong.push('gap under 2');
  if (closed.length) wrong.push(`closed space under 2 at ${places(closed)}`);
  if (corners.length) wrong.push(`sharp corner at ${places(corners)}`);
  if (weight < 105 || weight > 215) wrong.push(weight < 105 ? 'light' : 'heavy');
  if (wrong.length && !name.startsWith('lucide:')) failed = true;
  table[name] = { margin: +margin.toFixed(2), weight, gap: gap && +gap.toFixed(2), tight: +tight.toFixed(1), 'to fix': wrong.join(', ') };
}
console.table(table);
console.log(out);
process.exitCode = failed ? 1 : 0;
