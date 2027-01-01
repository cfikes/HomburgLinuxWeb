const manual = document.querySelector('.manual');
const search = manual.querySelector('input');
const topics = manual.querySelector('#topics');
const statusLine = manual.querySelector('[role=status]');
const clearFilters = manual.querySelector('.results button');
const sections = [...manual.querySelectorAll('[data-topic]')];
const guides = [...manual.querySelectorAll('details')];
const normalize = text => text.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const guideText = guides.map(guide => normalize(
  guide.parentElement.querySelector('h2').textContent + ' ' + guide.textContent
));
let topic = '';

function filterGuides() {
  const words = normalize(search.value).split(' ');
  let count = 0;
  guides.forEach((guide, i) => {
    guide.hidden = (topic && guide.parentElement.dataset.topic !== topic) ||
      !words.every(word => guideText[i].includes(word));
    if (!guide.hidden) count++;
  });
  for (const section of sections) section.hidden = !section.querySelector('details:not([hidden])');
  for (const button of topics.children) button.setAttribute('aria-pressed', button.value === topic);
  clearFilters.hidden = !topic && !search.value;
  statusLine.textContent = count ? count + (count === 1 ? ' guide' : ' guides') : 'No guides found. Try a different search.';
}

function addTopic(key, label, total) {
  const button = document.createElement('button');
  button.type = 'button';
  button.value = key;
  const badge = document.createElement('small');
  badge.textContent = total;
  button.append(label, badge);
  button.addEventListener('click', () => {
    history.replaceState(null, '', key ? '#' + key : location.pathname + location.search);
    topic = key;
    filterGuides();
    if (statusLine.getBoundingClientRect().top < 84) {
      manual.querySelector('.library').scrollIntoView();
    }
  });
  topics.append(button);
}

addTopic('', 'All guides', guides.length);
for (const section of sections) {
  addTopic(section.dataset.topic, section.querySelector('h2').textContent, section.querySelectorAll('details').length);
}
for (const control of manual.querySelectorAll('.lookup, aside, .results')) control.hidden = false;
search.addEventListener('input', filterGuides);
function resetGuides() {
  topic = '';
  search.value = '';
  filterGuides();
}
clearFilters.addEventListener('click', () => {
  history.replaceState(null, '', location.pathname + location.search);
  resetGuides();
  search.focus();
});

function openGuide() {
  if (!location.hash || location.hash === '#overview') {
    resetGuides();
    return;
  }
  const group = sections.find(section => section.id && '#' + section.id === location.hash);
  if (group) {
    search.value = '';
    topic = group.dataset.topic;
    filterGuides();
    group.querySelector('h2').tabIndex = -1;
    group.querySelector('h2').focus({preventScroll: true});
    manual.querySelector('.library').scrollIntoView();
    return;
  }
  const guide = guides.find(item => '#' + item.id === location.hash);
  if (!guide) return;
  if (guide.hidden) {
    topic = guide.parentElement.dataset.topic;
    search.value = '';
    filterGuides();
  }
  guide.open = true;
  guide.querySelector('summary').focus({preventScroll: true});
  guide.scrollIntoView();
}
window.addEventListener('hashchange', openGuide);
manual.addEventListener('click', event => {
  const link = event.target.closest('a[href^="#"]');
  if (link && link.hash === location.hash) openGuide();
});
filterGuides();
openGuide();
