// node scripts/icons.mjs                      rebuilds docs/mrp.json from docs/icons
// node scripts/icons.mjs --sync <app> [ref]   first copies the app's icons into docs/icons/app
//                                             <app>: a clone of the Minimal Roleplay repository
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const SITE = join(import.meta.dirname, '../docs');
const ICONS = join(SITE, 'icons');
const OUTPUT = join(SITE, 'mrp.json');
// One folder of docs/icons and one section of the page each.
const GROUPS = [
  'app',
  'elements', 'dice', 'races', 'classes', 'roles', 'skills', 'stats', 'conditions', 'magic', 'weapons',
  'equipment', 'items', 'library', 'tabletop', 'music', 'materials', 'creatures', 'places', 'scenery',
  'hazards', 'vehicles', 'factions', 'terrain', 'pins',
  'reserve',
];
const APP_DIR = 'client/app/assets/icons';
// Other companies' marks: the app shows them, they are not ours to hand out.
const LOGOS = ['apple', 'discord', 'google', 'kickstarter', 'revolut'];

// A folder whose icons have all reached the app is gone from the repository.
const list = (group) => (existsSync(join(ICONS, group)) ? readdirSync(join(ICONS, group)) : [])
  .filter((f) => f.endsWith('.svg')).sort();

function sync(app, ref) {
  const git = (...args) => execFileSync('git', ['-C', app, ...args], { encoding: 'utf8' });
  const files = git('ls-tree', '--name-only', `${ref}:${APP_DIR}`).split('\n')
    .filter((f) => f.endsWith('.svg') && !LOGOS.includes(f.slice(0, -4)));
  if (!files.length) throw new Error(`No icon in ${APP_DIR} at ${ref}`);

  const contents = files.map((f) => [f, git('show', `${ref}:${APP_DIR}/${f}`)]);
  for (const f of list('app')) rmSync(join(ICONS, 'app', f));
  for (const [f, svg] of contents) {
    writeFileSync(join(ICONS, 'app', f), svg);
    // An icon that reaches the app leaves the folder it was waiting in.
    for (const group of GROUPS.slice(1)) rmSync(join(ICONS, group, f), { force: true });
  }
  console.log(`${files.length} icons copied from ${ref}`);
}

function read(group, file) {
  const svg = readFileSync(join(ICONS, group, file), 'utf8');
  const fail = (why) => { throw new Error(`${group}/${file}: ${why}`); };
  const [, root, body] = svg.match(/<svg([^>]*)>([\s\S]*)<\/svg>/) ?? fail('not an SVG');
  const box = root.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/) ?? fail('needs a viewBox starting at 0 0');
  if (/<(script|style|image|foreignObject|clipPath|mask|defs)\b|\son\w+=/i.test(body)) fail('shapes only');
  const colours = [...body.matchAll(/(?:fill|stroke)="([^"]*)"/g)].map((m) => m[1]);
  if (!colours.includes('currentColor') || colours.some((c) => !['currentColor', 'none'].includes(c))) {
    fail('colours must be currentColor');
  }
  return { body: body.trim().replace(/\s*\n\s*/g, ' '), width: +box[1], height: +box[2] };
}

function build() {
  const icons = {};
  const categories = {};
  for (const group of GROUPS) {
    categories[group] = [];
    for (const file of list(group)) {
      const name = file.slice(0, -4);
      if (icons[name]) throw new Error(`${name} is in two folders`);
      icons[name] = read(group, file);
      categories[group].push(name);
    }
  }
  const json = `${JSON.stringify({ prefix: 'mrp', icons, categories }, null, 2)}\n`;
  writeFileSync(OUTPUT, json);

  // Cloudflare keeps scripts, styles and JSON for four hours: new content needs a new address.
  const hash = createHash('sha256').update(json);
  for (const file of ['main.js', 'style.css']) hash.update(readFileSync(join(SITE, file)));
  const page = join(SITE, 'index.html');
  const version = hash.digest('hex').slice(0, 8);
  writeFileSync(page, readFileSync(page, 'utf8').replace(/\?v=\w+/g, `?v=${version}`));

  console.log(`docs/mrp.json: ${GROUPS.map((group) => `${categories[group].length} ${group}`).join(', ')}`);
}

const [flag, app, ref = 'HEAD'] = process.argv.slice(2);
if (flag && (flag !== '--sync' || !app)) {
  console.error('Usage: node scripts/icons.mjs [--sync <app repository> [ref]]');
  process.exit(1);
}
if (flag) sync(app, ref);
build();
