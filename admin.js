const manual = document.querySelector('.manual');
const search = manual.querySelector('input');
const results = manual.querySelector('.results');
const statusLine = results.querySelector('[role=status]');
const clearSearch = results.querySelector('button');
const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const matchesQuery = text => normalize(search.value).split(' ').every(word => text.includes(word));
function report(count) {
  statusLine.textContent = count ? count + (count === 1 ? ' guide' : ' guides') : 'No guides found. Try a different search.';
}

function setupHub() {
  // Keep previously published topic and guide URLs working.
  function followBookmark() {
    const id = location.hash.slice(1);
    if (!id || id === 'overview') return;
    for (const book of guideIndex) {
      if (id === book.topic) return location.replace(book.file);
      if (book.entries.some(entry => entry.id === id)) return location.replace(book.file + '#' + id);
    }
  }
  followBookmark();
  window.addEventListener('hashchange', followBookmark);
  const products = manual.querySelector('.products');
  const heading = manual.querySelector('.directory h2');
  const matches = manual.querySelector('#matches');
  function filter() {
    const active = !!normalize(search.value);
    products.hidden = active;
    heading.textContent = active ? 'Search results' : 'Product guides';
    results.hidden = !active;
    matches.replaceChildren();
    if (!active) return;
    for (const book of guideIndex) {
      for (const entry of book.entries) {
        if (!matchesQuery(normalize(book.product) + ' ' + entry.terms)) continue;
        const link = document.createElement('a');
        link.href = book.file + '#' + entry.id;
        const product = document.createElement('small');
        product.textContent = book.product;
        link.append(product, entry.title);
        matches.append(link);
      }
    }
    report(matches.childElementCount);
  }
  return filter;
}

function setupBook() {
  document.querySelector('#nav a[href="admin.html"]').setAttribute('aria-current', 'location');
  const topics = manual.querySelector('#topics');
  const chapters = [...manual.querySelectorAll('section[data-topic]')];
  const guides = [...manual.querySelectorAll('details')];
  const text = guides.map(item => normalize(item.parentNode.querySelector('h2').textContent + ' ' + item.textContent));
  for (const chapter of chapters) {
    const link = document.createElement('a');
    link.href = '#' + chapter.id;
    link.textContent = chapter.querySelector('h2').textContent;
    topics.append(link);
  }
  manual.querySelector('aside').hidden = false;
  function filter() {
    let count = 0;
    guides.forEach((item, i) => {
      item.hidden = !matchesQuery(text[i]);
      if (!item.hidden) count++;
    });
    chapters.forEach((chapter, i) => {
      chapter.hidden = !chapter.querySelector('details:not([hidden])');
      topics.children[i].hidden = chapter.hidden;
    });
    results.hidden = !search.value;
    report(count);
  }
  function followGuide() {
    const target = document.getElementById(location.hash.slice(1));
    if (!target || !manual.contains(target)) return;
    if (target.hidden) {
      search.value = '';
      filter();
    }
    if (target.matches('details')) {
      target.open = true;
      target.querySelector('summary').focus({preventScroll: true});
    }
    target.scrollIntoView();
  }
  window.addEventListener('hashchange', followGuide);
  manual.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (link && link.hash === location.hash) followGuide();
  });
  followGuide();
  return filter;
}

const filterManual = manual.classList.contains('hub') ? setupHub() : setupBook();
manual.querySelector('.lookup').hidden = false;
search.addEventListener('input', filterManual);
clearSearch.addEventListener('click', () => {
  search.value = '';
  filterManual();
  search.focus();
});
window.addEventListener('pageshow', filterManual);
filterManual();
