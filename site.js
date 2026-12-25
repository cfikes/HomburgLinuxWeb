const menu = document.querySelector('#menu');
const nav = document.querySelector('nav');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', open);
  nav.classList.toggle('open', open);
}
document.addEventListener('click', event => {
  toggleMenu(menu.contains(event.target) && !nav.classList.contains('open'));
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    toggleMenu(false);
    menu.focus();
  }
});
function markLocation() {
  const hash = location.hash || '#overview';
  for (const link of nav.children) {
    if (link.pathname === location.pathname && (link.hash || '#overview') === hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('hashchange', markLocation);
markLocation();

// Keep the last painted frame until the latest selection is decoded.
function imageSelector() {
  let latest = 0;
  return async (image, commit, failed) => {
    const request = ++latest;
    image.loading = 'eager';
    try {
      await image.decode();
    } catch {
      if (request === latest) failed();
      return;
    }
    if (request === latest) commit();
  };
}

function fadeOut(layer, cleanup) {
  if (!layer.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    cleanup?.();
    return;
  }
  const animation = layer.animate([
    {opacity: 1, visibility: 'visible', zIndex: 1},
    {opacity: 0, visibility: 'visible', zIndex: 1}
  ], {duration: 220, easing: 'ease-out'});
  if (cleanup) animation.onfinish = cleanup;
}

function swapImage(previous, image) {
  previous.before(image);
  previous.setAttribute('aria-hidden', 'true');
  fadeOut(previous, () => previous.remove());
}

const screenLink = document.querySelector('.screen');
const editions = document.querySelectorAll('.switch button');
const selectEdition = imageSelector();
editions.forEach(button => button.addEventListener('click', () => {
  const edition = button.textContent;
  const image = new Image(1440, 900);
  image.src = 'assets/ash65/' + edition + '-night.jpg';
  image.alt = 'Homburg ' + edition + ' desktop in dark mode';
  const mark = active => editions.forEach(item => item.setAttribute('aria-pressed', item === active));
  mark(button);
  selectEdition(image, () => {
    screenLink.href = image.src;
    swapImage(screenLink.querySelector('img'), image);
  }, () => mark([...editions].find(item => screenLink.href.endsWith(item.textContent + '-night.jpg'))));
}));

const dialog = document.querySelector('dialog');
const shots = [...document.querySelectorAll('a.zoom:not(.screen)')].filter((link, index, links) => links.findIndex(item => item.href === link.href) === index);
let current = 0;
const selectShot = imageSelector();
const caption = dialog.querySelector('span');
function show(index) {
  current = (index + shots.length) % shots.length;
  const shot = shots[current];
  const image = new Image();
  image.src = shot.href;
  image.alt = shot.querySelector('img').alt;
  if (!dialog.open) {
    dialog.querySelector('img').replaceWith(image);
    caption.textContent = image.alt;
    dialog.showModal();
  }
  selectShot(image, () => {
    const previous = dialog.querySelector('img');
    if (previous !== image) swapImage(previous, image);
    caption.textContent = image.alt;
  }, () => { caption.textContent = 'Unable to load this screenshot.'; });
}
document.querySelectorAll('.zoom').forEach(link => link.addEventListener('click', event => {
  if (event.ctrlKey || event.metaKey || event.shiftKey || !dialog.showModal) return;
  event.preventDefault();
  show(shots.findIndex(shot => shot.href === link.href));
}));
const [previous, next] = dialog.querySelectorAll('div button');
previous.onclick = () => show(current - 1);
next.onclick = () => show(current + 1);
dialog.onkeydown = event => {
  if (event.key === 'ArrowLeft') previous.click();
  if (event.key === 'ArrowRight') next.click();
};
dialog.onclick = event => {
  if (event.target === dialog) dialog.close();
};

const layouts = document.querySelectorAll('.demo button');
layouts.forEach(button => button.addEventListener('click', () => {
  layouts.forEach(item => item.setAttribute('aria-pressed', item === button));
  document.querySelector('#panes').dataset.layout = button.dataset.layout;
  document.querySelector('#layout-name').textContent = button.title;
}));

document.querySelectorAll('.showcase').forEach(panel => {
  const buttons = panel.querySelectorAll('button');
  const figures = panel.querySelectorAll('figure');
  const select = imageSelector();
  let active = 0;
  const mark = index => buttons.forEach((button, i) => button.setAttribute('aria-pressed', i === index));
  figures.forEach((figure, i) => { figure.inert = i !== active; });
  buttons.forEach((button, index) => button.addEventListener('click', () => {
    mark(index);
    select(figures[index].querySelector('img'), () => {
      if (index === active) return;
      const previous = figures[active];
      const next = figures[index];
      next.querySelector('.zoom').getAnimations?.().forEach(animation => animation.cancel());
      next.inert = false;
      previous.inert = true;
      fadeOut(previous.querySelector('.zoom'));
      active = index;
    }, () => mark(active));
  }));
  panel.classList.add('ready');
});

function downloadURL(entry) {
  if (entry?.enabled !== true) return null;
  const value = entry.url;
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim(), document.baseURI);
    return ['https:', 'http:'].includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

function configureDownload(link, url) {
  link.href = url.href;
  link.toggleAttribute('download', url.origin === location.origin);
}

function comingSoon(label, className = 'btn') {
  const button = document.createElement('button');
  button.type = 'button';
  button.disabled = true;
  button.className = className;
  button.textContent = 'Coming Soon';
  button.setAttribute('aria-label', label + ' · Coming Soon');
  return button;
}

async function loadDownloads() {
  const links = document.querySelectorAll('[data-download]');
  let config = {};
  if (location.protocol === 'file:') {
    // Browsers restrict local JSON reads. Preview the catalog without live URLs.
    const labels = {
      ash: ["ASh Desktop · EL10", "ASh Desktop · Fedora 45"],
      support: ["Homburg Support Tool · EL10", "Homburg Support Tool · Fedora 45"],
      studio: ["Homburg Widget Studio · EL10", "ASh Desktop with Widget Studio support · EL10"],
      fleet: ["Homburg Fleet Server"],
    };
    config = {enabled: false, packages: {}};
    for (const [product, names] of Object.entries(labels)) {
      config.packages[product] = Object.fromEntries(names.map(name => [name, {}]));
    }
  } else {
    try {
      const response = await fetch('downloads.json', {cache: 'no-cache'});
      if (!response.ok) throw new Error(response.statusText);
      config = await response.json() ?? {};
    } catch (error) {
      console.error('Unable to load downloads.json', error);
    }
  }

  const paused = config.enabled === false;
  for (const link of links) {
    const [group, key] = link.dataset.download.split('.');
    const entry = config[group]?.[key];
    if (key === 'sha256' && (paused || !downloadURL(config[group]?.iso))) continue;
    if (paused || entry?.enabled === false) {
      if (key === 'sha256') {
        link.replaceWith(document.createTextNode('SHA-256 · Coming Soon'));
      } else if (key === 'sample') {
        link.replaceWith(comingSoon('Desk companion', link.className));
        document.querySelector('.btn[href="#sample"]')?.replaceWith(comingSoon('Desk companion', link.className));
      } else {
        link.replaceWith(comingSoon(link.parentElement.querySelector('h3').textContent));
      }
      continue;
    }
    const url = config.enabled === true && downloadURL(entry);
    if (url) {
      configureDownload(link, url);
      link.hidden = false;
    } else if (key === 'iso') {
      link.nextElementSibling.hidden = false;
    } else if (key === 'sample') {
      link.replaceWith(Object.assign(document.createElement('p'), {
        textContent: 'Sample download unavailable.', className: 'intro'
      }));
      document.querySelector('.btn[href="#sample"]')?.setAttribute('hidden', '');
    }
  }

  for (const section of document.querySelectorAll('[data-packages]')) {
    const packages = config.packages?.[section.dataset.packages];
    for (const [label, value] of Object.entries(packages ?? {})) {
      const disabled = paused || value?.enabled === false;
      const url = config.enabled === true && downloadURL(value);
      if (!disabled && !url) continue;
      const row = document.createElement('div');
      row.className = 'row';
      const name = document.createElement('h3');
      name.textContent = label;
      row.append(name);
      if (disabled) {
        row.append(comingSoon(label));
      } else {
        const link = document.createElement('a');
        link.className = 'btn';
        link.textContent = 'Download';
        link.setAttribute('aria-label', 'Download ' + label);
        configureDownload(link, url);
        row.append(link);
      }
      section.append(row);
      section.hidden = false;
    }
  }
}
if (document.querySelector('[data-download], [data-packages]')) loadDownloads();
