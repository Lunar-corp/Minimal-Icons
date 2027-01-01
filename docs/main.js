// The same ?v= as this script: scripts/icons.mjs changes it with the content.
const version = new URL(import.meta.url).search;
const load = (file) => fetch(`./${file}${version}`).then((r) => r.json());
const [{ prefix, icons, categories }, { genres, icons: tags }, { createSearch }] = await Promise.all([
  load('mrp.json'), load('tags.json'), import(`./search.js${version}`),
]);
const search = createSearch(Object.entries(tags).map(([name, entry]) => ({ name, ...entry })));
const form = document.querySelector('form');
const status = document.querySelector('#status');
const items = [];
let timer;

/** The icon as the app draws it: every stroke at the chosen width. */
function toSvg(name) {
  const { body, width, height } = icons[name];
  const size = form.size.valueAsNumber || 24;
  const stroke = form.stroke.valueAsNumber || 1.5;
  const drawn = body.replace(/stroke-width="[^"]*"/g, `stroke-width="${stroke}"`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${width} ${height}" fill="none">${drawn}</svg>`;
}

async function copy(text, message) {
  try {
    await navigator.clipboard.writeText(text);
    status.textContent = message;
  } catch {
    status.textContent = 'La copie a été refusée par le navigateur.';
  }
  clearTimeout(timer);
  timer = setTimeout(() => (status.textContent = ''), 2000);
}

for (const genre of genres) form.genre.add(new Option(genre[0].toUpperCase() + genre.slice(1), genre));

for (const [group, names] of Object.entries(categories)) {
  const section = document.querySelector(`[data-group="${group}"]`);
  const list = section.querySelector('ul');
  form.category.add(new Option(section.querySelector('h2').textContent, group));
  for (const name of names) {
    const item = document.createElement('li');
    item.dataset.name = name;
    item.innerHTML = `<span class="glyph"></span><span class="name">${name}</span><span class="label">${tags[name].label}</span>
      <span class="actions"><button type="button" data-copy="name">Nom</button><button type="button" data-copy="svg">SVG</button></span>`;
    list.append(item);
    items.push({ item, name, group });
  }
  list.addEventListener('click', ({ target }) => {
    const kind = target.dataset.copy;
    if (!kind) return;
    const { name } = target.closest('li').dataset;
    if (kind === 'name') copy(`${prefix}:${name}`, `${prefix}:${name} copié`);
    else copy(toSvg(name), `SVG de ${name} copié`);
  });
}

const plural = (count) => `${count} icône${count > 1 ? 's' : ''}`;

function draw() {
  document.body.style.setProperty('--icon', form.colour.value);
  for (const { item, name } of items) item.querySelector('.glyph').innerHTML = toSvg(name);
}

function filter() {
  const { names, all } = search(form.search.value);
  const category = form.category.value;
  const genre = form.genre.value;
  const shown = items.filter(({ item, name, group }) => {
    item.hidden = !names.has(name) || (category && category !== group) || (genre && !tags[name].genres.includes(genre));
    return !item.hidden;
  }).length;
  for (const section of document.querySelectorAll('section')) section.hidden = !section.querySelector('li:not([hidden])');
  document.querySelector('main').classList.toggle('found', Boolean(genre || form.search.value.trim()));
  document.querySelector('#empty').hidden = names.size > 0;
  let count = shown ? plural(shown) : 'Aucune icône';
  if (!shown && names.size) count += ` avec ces filtres, ${plural(names.size)} sans eux`;
  else if (!all && shown) count = `Aucune icône n’a tous ces mots. Les plus proches : ${count}`;
  document.querySelector('#count').textContent = count;
}

form.addEventListener('input', ({ target }) => (['size', 'stroke', 'colour'].includes(target.name) ? draw() : filter()));
form.addEventListener('submit', (event) => event.preventDefault());
draw();
filter();
