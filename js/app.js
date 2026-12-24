// EaglerOpen

const $ = id => document.getElementById(id);
const game = $('game');

// client cards (see clients/clients.js)
const list = $('clients');
let selected = null; // nothing picked when the launcher opens

// block colors: top, left, right. each client gets the next one
const BLOCKS = [
  ['#86ad52', '#8a6442', '#6f4f34'], // grass
  ['#6fd3cf', '#46a9a8', '#35898a'], // diamond
  ['#f0c94a', '#c99d2b', '#a67f1d'], // gold
  ['#d65a4a', '#ad3d31', '#8b2e25'], // redstone
  ['#a3a19b', '#85837e', '#6b6964'], // stone
];

function blockIcon([top, left, right]) {
  return '<svg viewBox="0 0 40 44" aria-hidden="true">' +
    '<path fill="' + top + '" d="M20 2 38 12 20 22 2 12z"/>' +
    '<path fill="' + left + '" d="M2 12 20 22V42L2 32z"/>' +
    '<path fill="' + right + '" d="M38 12 20 22V42L38 32z"/></svg>';
}

function lastText(c) {
  const last = Number(localStorage.getItem('lastPlayed:' + c.file));
  return last ? text.played + ' ' + new Date(last).toLocaleDateString(text.locale) : text.never;
}

CLIENTS.forEach((c, i) => {
  const card = document.createElement('label');
  card.className = 'card';
  card.innerHTML = '<input type="checkbox">' + blockIcon(BLOCKS[i % BLOCKS.length]) +
    '<span><b></b><small></small></span>';

  card.querySelector('b').textContent = c.name;

  const box = card.querySelector('input');
  // click again to unpick
  box.onchange = () => {
    list.querySelectorAll('input').forEach(other => { if (other !== box) other.checked = false; });
    selected = box.checked ? c : null;
    $('play').disabled = !selected;
    document.querySelector('.view').classList.toggle('ready', !!selected);
  };

  list.appendChild(card);
});

// languages (see js/lang.js)
let text;

function setLanguage(code) {
  if (!LANGUAGES[code]) code = 'en';
  text = LANGUAGES[code];
  localStorage.setItem('lang', code);
  document.documentElement.lang = code;

  document.querySelectorAll('[data-t]').forEach(el => el.innerHTML = text[el.dataset.t]);
  list.querySelectorAll('.card small').forEach((el, i) => {
    const c = CLIENTS[i];
    el.textContent = (c.info ? c.info + ', ' : '') + lastText(c);
  });
  $('langs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.value === code));
}

Object.entries(LANGUAGES).forEach(([code, lang]) => {
  const btn = document.createElement('button');
  btn.value = code;
  btn.textContent = lang.name;
  btn.onclick = () => setLanguage(code);
  $('langs').appendChild(btn);
});

setLanguage(localStorage.getItem('lang') || 'en');

// tabs
const tabs = document.querySelectorAll('nav button');
tabs.forEach(tab => {
  tab.onclick = () => {
    tabs.forEach(t => t.classList.toggle('on', t === tab));
    document.querySelectorAll('.page').forEach(p => p.hidden = p.id !== 'page-' + tab.dataset.page);
  };
});

$('play').onclick = () => {
  localStorage.setItem('lastPlayed:' + selected.file, Date.now());

  const frame = document.createElement('iframe');
  frame.allow = 'fullscreen; autoplay; gamepad; clipboard-read; clipboard-write';
  frame.src = 'clients/' + encodeURIComponent(selected.file);
  frame.onload = () => frame.contentWindow.focus();

  game.appendChild(frame);
  game.hidden = false;
  $('launcher').hidden = true;
};

// don't close the tab by accident while playing
window.addEventListener('beforeunload', e => {
  if (!game.hidden) {
    e.preventDefault();
    e.returnValue = '';
  }
});
