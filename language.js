const selector = document.querySelector('.languages');
const options = selector.querySelectorAll('button');
const preference = 'foamKingz.language';
const translations = Array.from(document.querySelectorAll('[data-en]'), element => {
  const property = element.tagName === 'META' ? 'content' : 'textContent';
  const es = element[property], en = element.dataset.en;
  if (!element.closest('header, main') || element.closest('h1, #about-title, article ul')) {
    return { element, property, es, en };
  }

  // The hidden translation shares the visible text's grid cell, so wrapping
  // in either language contributes to the layout at the current width.
  const frame = document.createElement('span');
  frame.className = 'translation';
  const value = document.createElement('span');
  frame.append(value);
  element.replaceChildren(frame);
  return { element: value, property, es, en, frame };
});

// Size a package list as a whole to preserve natural spacing between items.
for (const list of document.querySelectorAll('article ul')) {
  const frame = document.createElement('div');
  frame.className = 'package-list';
  list.replaceWith(frame);
  const alternate = list.cloneNode(true);
  alternate.setAttribute('aria-hidden', 'true');
  const items = alternate.querySelectorAll('li');
  list.querySelectorAll('li').forEach((item, index) => {
    translations.push({ element: items[index], property: 'textContent',
      es: item.dataset.en, en: item.textContent });
    items[index].removeAttribute('data-en');
  });
  frame.append(list, alternate);
}

const contactChannels = document.querySelector('#contacto .channels');
const quoteDialog = document.querySelector('#quote');
const quoteChannels = contactChannels.cloneNode(false);
quoteDialog.querySelector('.quote-options').append(quoteChannels);
const quoteText = document.querySelector('#quote-text');
const statusMessage = quoteDialog.querySelector('[role="status"]');
const phone = contactChannels.querySelector('.call').getAttribute('href').slice(4);
const waBase = contactChannels.querySelector('.whatsapp').href;
const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
  (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

function quoteMessage(english, service) {
  if (english) {
    const subject = service ? 'the ' + service + ' package' : 'car detailing';
    return 'Hi Foam Kingz! Could I get a quote for ' + subject + '?';
  }
  const subject = service ? 'el paquete ' + service : 'un detallado';
  return 'Hola, Foam Kingz. ¿Me pueden cotizar ' + subject + ' para mi auto?';
}

function fillContactLinks(channels, message) {
  const body = encodeURIComponent(message);
  channels.querySelector('.sms').href =
    'sms:' + phone + (appleMobile ? '&body=' : '?body=') + body;
  channels.querySelector('.whatsapp').href = waBase + '?text=' + body;
}

function setLanguage(locale) {
  const english = locale === 'en-US';
  document.documentElement.lang = locale;
  selector.setAttribute('aria-label', english ? 'Language' : 'Idioma');
  for (const option of options) {
    option.setAttribute('aria-pressed', String(option.dataset.lang === locale));
  }
  for (const { element, property, es, en, frame } of translations) {
    element[property] = english ? en : es;
    if (frame) frame.dataset.alt = english ? es : en;
  }

  fillContactLinks(contactChannels, quoteMessage(english));
}

for (const trigger of document.querySelectorAll('[data-quote]')) {
  if (typeof quoteDialog.showModal !== 'function') break;
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.setAttribute('aria-controls', 'quote');
  trigger.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    const english = document.documentElement.lang === 'en-US';
    const service = trigger.closest('article')?.querySelector('h3').textContent;
    const message = quoteMessage(english, service);
    // Reuse the translated contact options for this quote.
    quoteChannels.replaceChildren(...contactChannels.cloneNode(true).children);
    fillContactLinks(quoteChannels, message);
    document.querySelector('#quote-title').textContent =
      service || (english ? 'Get a quote' : 'Pedir cotización');
    quoteText.textContent = message;
    statusMessage.textContent = '';
    quoteDialog.showModal();
  });
}

quoteDialog.querySelector('.dismiss').addEventListener('click', () => quoteDialog.close());
quoteDialog.addEventListener('click', event => {
  if (event.target === quoteDialog) quoteDialog.close();
});
document.querySelector('#copy-quote').addEventListener('click', async () => {
  const english = document.documentElement.lang === 'en-US';
  try {
    await navigator.clipboard.writeText(quoteText.textContent);
    statusMessage.textContent = english ? 'Copied!' : '¡Copiado!';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(quoteText);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    statusMessage.textContent = english ? 'Copy the selected text.' : 'Copia el texto seleccionado.';
  }
});

function choose(option) {
  setLanguage(option.dataset.lang);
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
