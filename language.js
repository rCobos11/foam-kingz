const selector = document.querySelector('.languages');
const options = selector.querySelectorAll('button');
const preference = 'foamKingz.language';
const translations = Array.from(document.querySelectorAll('[data-en]'), element => {
  const property = element.tagName === 'META' ? 'content' : 'textContent';
  return { element, property, es: element[property], en: element.dataset.en };
});

function setLanguage(locale) {
  const english = locale === 'en-US';
  document.documentElement.lang = locale;
  selector.setAttribute('aria-label', english ? 'Language' : 'Idioma');
  for (const option of options) {
    option.setAttribute('aria-pressed', String(option.dataset.lang === locale));
  }
  for (const { element, property, es, en } of translations) {
    element[property] = english ? en : es;
  }

  const messageLink = text => document.querySelector('header .btn').href + '?text=' + encodeURIComponent(text);
  document.querySelector('.hero .btn').href = messageLink(english
    ? 'Hi Foam Kingz, I’d like a quote for car detailing.'
    : 'Hola Foam Kingz, quiero cotizar un detallado.');
  for (const card of document.querySelectorAll('article')) {
    const name = card.querySelector('h3').textContent;
    card.querySelector('a').href = messageLink(english
      ? 'Hi Foam Kingz, I’d like a quote for the ' + name + ' package. I drive a '
      : 'Hola Foam Kingz, quiero cotizar el paquete ' + name + '. Mi auto es un ');
  }
}

function choose(option) {
  // Translated package descriptions can move the section below them.
  const about = document.getElementById('nosotros');
  const aligned = Math.abs(about.getBoundingClientRect().top -
    document.querySelector('header').getBoundingClientRect().bottom) < 2;
  setLanguage(option.dataset.lang);
  if (aligned) about.scrollIntoView({ block: 'start' });
  try { localStorage.setItem(preference, option.dataset.lang); } catch {}
}

let saved;
try { saved = localStorage.getItem(preference); } catch {}
setLanguage(saved === 'en-US' ? 'en-US' : 'es-MX');

for (const option of options) {
  option.addEventListener('click', event => {
    if (!swiped || event.detail === 0) choose(option);
  });
}
selector.addEventListener('keydown', event => {
  if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
  event.preventDefault();
  const option = options[event.key === 'ArrowLeft' ? 0 : 1];
  choose(option);
  option.focus();
});

let startX, swiped = false;
selector.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  swiped = false;
  startX = event.clientX;
  event.target.setPointerCapture(event.pointerId);
});
selector.addEventListener('pointercancel', () => { startX = undefined; });
selector.addEventListener('pointerup', event => {
  if (!event.isPrimary || startX === undefined) return;
  const distance = event.clientX - startX;
  startX = undefined;
  if (Math.abs(distance) < 15) return;
  swiped = true;
  choose(options[distance < 0 ? 0 : 1]);
});
