// The same ?v= as this script: scripts/icons.mjs changes it with the content.
const { prefix, icons, categories } = await fetch(`./mrp.json${new URL(import.meta.url).search}`).then((r) => r.json());
const form = document.querySelector('form');
const status = document.querySelector('#status');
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

for (const [group, names] of Object.entries(categories)) {
  const list = document.querySelector(`[data-group="${group}"] ul`);
  for (const name of names) {
    const item = document.createElement('li');
    item.dataset.name = name;
    item.innerHTML = `<span class="glyph"></span><span class="name">${name}</span>
      <span class="actions"><button type="button" data-copy="name">Nom</button><button type="button" data-copy="svg">SVG</button></span>`;
    list.append(item);
  }
  list.addEventListener('click', ({ target }) => {
    const kind = target.dataset.copy;
    if (!kind) return;
    const { name } = target.closest('li').dataset;
    if (kind === 'name') copy(`${prefix}:${name}`, `${prefix}:${name} copié`);
    else copy(toSvg(name), `SVG de ${name} copié`);
  });
}

function render() {
  const query = form.search.value.trim().toLowerCase();
  document.body.style.setProperty('--icon', form.colour.value);
  for (const item of document.querySelectorAll('li')) {
    item.hidden = !item.dataset.name.includes(query);
    item.querySelector('.glyph').innerHTML = toSvg(item.dataset.name);
  }
  for (const section of document.querySelectorAll('section')) section.hidden = !section.querySelector('li:not([hidden])');
  document.querySelector('#empty').hidden = !!document.querySelector('section:not([hidden])');
}

form.addEventListener('input', render);
form.addEventListener('submit', (event) => event.preventDefault());
render();
