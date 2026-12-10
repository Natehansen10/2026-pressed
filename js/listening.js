/* listening.html: every book and podcast as a record cover drawn here (no real cover art).
   Favorites first with my note, then Books, then Podcasts. A cover opens a small takeover. */
import { THEMES } from '../data/moments.js?v=19';
import { $, $$, h, esc, reduced, applyTheme } from './util.js?v=19';
import { drawPressing, fontsReady, SLEEVES, THEME_IDS, MONTHS_LONG } from './press-art.js?v=19';
import { books, podcasts } from './figures.js?v=19';
import { initFooterGlow, initFooterLinks } from './chrome.js?v=19';

const html = document.documentElement;
const main = $('#lib-main');
const KIND = { book: { one: 'Book', many: 'Books', code: 'BK', cover: 'BOOK' }, podcast: { one: 'Podcast', many: 'Podcasts', code: 'PC', cover: 'PODCAST' } };
const two = n => String(n).padStart(2, '0');

/* stable look per item: its own theme if set, otherwise a rotation; the four layouts rotate too */
function decorate(items, offset) {
  return items.map((it, i) => ({
    ...it,
    themeId: THEMES[it.theme] ? it.theme : THEME_IDS[(i * 3 + offset) % THEME_IDS.length],
    sleeve: SLEEVES[(i + offset) % SLEEVES.length].id,
    no: i + 1,
  }));
}
const B = decorate(books(), 0), P = decorate(podcasts(), 2), ALL = [...B, ...P];
const pressing = it => ({
  title: it.title, month: it.month || 1, theme: it.themeId, sleeve: it.sleeve,
  listen: { kind: KIND[it.kind].cover, who: it.author || '', num: two(it.no), cat: `NH-${KIND[it.kind].code}-${two(it.no)}` },
});

/* covers draw lazily, sharp at the size they are shown */
const pending = new Set();
let fontsOk = false;
function paint(c) {
  const it = c._item; if (!it) return;
  const px = Math.min(900, Math.max(200, Math.round((c.clientWidth || 200) * Math.min(2, devicePixelRatio || 1))));
  if (c.width !== px) c.width = c.height = px;
  drawPressing(c, pressing(it));
}
const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { io.unobserve(e.target); if (fontsOk) paint(e.target); else pending.add(e.target); } }), { rootMargin: '400px 0px' }) : null;
function coverCanvas(it) {
  const c = h('canvas', { width: 400, height: 400, 'aria-hidden': 'true' }); c._item = it;
  if (io) io.observe(c); else pending.add(c);
  return c;
}

function card(it, { fav = false } = {}) {
  const who = it.author ? (it.kind === 'book' ? 'by ' + it.author : it.author) : '';
  const btn = h('button', { class: 'lc-btn', type: 'button', 'aria-haspopup': 'dialog' },
    h('span', { class: 'lc-art' }, coverCanvas(it)),
    h('span', { class: 'lc-title', text: it.title }),
    who ? h('span', { class: 'lc-who', text: who }) : null);
  btn.addEventListener('click', () => openTakeover(it, btn));
  return h('li', { class: 'lc' + (fav ? ' is-fav' : ''), 'data-kind': it.kind },
    btn, fav && it.note ? h('p', { class: 'lc-note', text: '\u201c' + it.note + '\u201d' }) : null);
}

function section(key, title, items, fav) {
  if (!items.length) return null;
  return h('section', { class: 'lib-sec', 'data-sec': key, 'aria-labelledby': 'lib-' + key },
    h('h2', { class: 'lib-h', id: 'lib-' + key }, title, h('span', { class: 'tnum', text: String(items.length) })),
    h('ul', { class: 'lib-grid' + (fav ? ' is-fav' : '') }, ...items.map(it => card(it, { fav }))));
}

/* ---------- takeover ---------- */
let lt, ltCard, lastBtn = null, closeT = 0;
function labelSVG(it, t) {
  const id = 'lb' + Math.random().toString(36).slice(2, 7);
  return `<svg class="lbl" viewBox="0 0 200 200" aria-hidden="true"><defs><path id="${id}" d="M100 100 m-70 0 a70 70 0 1 1 140 0"/></defs>
  <circle cx="100" cy="100" r="100" fill="${t.a500}"/><circle cx="100" cy="100" r="94" fill="none" stroke="${t.light}" stroke-width=".6" opacity=".4"/>
  <text class="tc" font-size="15" fill="${t.light}" letter-spacing="2.4"><textPath href="#${id}" startOffset="50%" text-anchor="middle">${esc(it.title.toUpperCase().slice(0, 30))}</textPath></text>
  <text class="tc" x="100" y="150" font-size="11" fill="${t.light}" text-anchor="middle" letter-spacing="2" opacity=".8">${KIND[it.kind].cover} \u00b7 2026</text>
  <circle class="hole" cx="100" cy="100" r="6"/></svg>`;
}
function buildTakeover() {
  lt = h('div', { class: 'lt', id: 'lt', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'ltTitle', hidden: true });
  lt.innerHTML = `<div class="lt-scrim" data-close></div>
  <div class="lt-card">
    <button class="lt-close" type="button" data-close aria-label="Close"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>
    <div class="lt-stage"><div class="lt-vinyl vinyl"><div class="disc"><div class="grooves"></div><div class="label"></div></div><div class="sheen"></div></div><div class="lt-sleeve"><canvas width="800" height="800" aria-hidden="true"></canvas></div></div>
    <div class="lt-copy"><p class="lt-kind"></p><h2 class="serif lt-title" id="ltTitle" tabindex="-1"></h2><p class="lt-who"></p><blockquote class="lt-note"></blockquote></div>
  </div>`;
  document.body.append(lt);
  ltCard = $('.lt-card', lt);
  lt.addEventListener('click', e => { if (e.target.closest('[data-close]')) closeTakeover(); });
  lt.addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); closeTakeover(); return; }
    if (e.key !== 'Tab') return;
    const f = $$('button, a[href], [tabindex]:not([tabindex="-1"])', ltCard);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (document.activeElement === first || !ltCard.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
}
const bgEls = () => [$('#nav'), main, $('#footer'), $('.skip')].filter(Boolean);
function openTakeover(it, btn) {
  if (!lt) buildTakeover();
  clearTimeout(closeT);
  lastBtn = btn;
  const t = THEMES[it.themeId];
  applyTheme(lt, t);
  $('.label', lt).innerHTML = labelSVG(it, t);
  drawPressing($('.lt-sleeve canvas', lt), pressing(it));
  $('.lt-kind', lt).textContent = KIND[it.kind].one + (it.month && MONTHS_LONG[it.month - 1] ? ' \u00b7 ' + MONTHS_LONG[it.month - 1] : '') + (it.favorite ? ' \u00b7 Favorite' : '');
  $('.lt-title', lt).textContent = it.title;
  $('.lt-who', lt).textContent = it.author ? (it.kind === 'book' ? 'by ' + it.author : it.author) : '';
  const note = $('.lt-note', lt); note.textContent = it.note || ''; note.hidden = !it.note;
  lt.hidden = false;
  bgEls().forEach(el => (el.inert = true));
  html.classList.add('is-locked');
  requestAnimationFrame(() => requestAnimationFrame(() => lt.classList.add('is-open')));
  $('.lt-close', lt).focus({ preventScroll: true });
}
function closeTakeover() {
  if (!lt || lt.hidden) return;
  lt.classList.remove('is-open');
  bgEls().forEach(el => (el.inert = false));
  html.classList.remove('is-locked');
  closeT = setTimeout(() => { lt.hidden = true; }, reduced() ? 0 : 320);
  lastBtn?.focus({ preventScroll: true });
}

/* ---------- page ---------- */
function renderEmpty() {
  html.classList.add('lib-none');
  main.replaceChildren(h('div', { class: 'np-missing lib-empty' },
    h('p', { class: 'eyebrow', text: '2026' }),
    h('h1', { class: 'serif', text: 'Nothing here yet' }),
    h('p', { text: 'The books and podcasts from my year are on their way.' }),
    h('a', { class: 'btn btn-big', href: 'index.html' }, h('span', { text: 'Back to the year' }))));
}

function render() {
  const favs = ALL.filter(x => x.favorite);
  const restB = B.filter(x => !x.favorite), restP = P.filter(x => !x.favorite);
  const both = B.length && P.length;
  const lede = both ? `${B.length} ${B.length === 1 ? 'book' : 'books'} and ${P.length} ${P.length === 1 ? 'podcast' : 'podcasts'} from my year, each with a cover of its own.`
    : B.length ? `${B.length} ${B.length === 1 ? 'book' : 'books'} from my year, each with a cover of its own.` : `${P.length} ${P.length === 1 ? 'podcast' : 'podcasts'} from my year, each with a cover of its own.`;
  const head = h('header', { class: 'lib-head' },
    h('p', { class: 'eyebrow', text: '2026' }),
    h('h1', { class: 'serif lib-title', text: 'What I listened to' }),
    h('p', { class: 'lib-lede', text: lede }));
  let pills = null;
  if (both) {
    pills = h('div', { class: 'lib-filter', role: 'group', 'aria-label': 'Show' },
      ...[['all', 'All'], ['book', 'Books'], ['podcast', 'Podcasts']].map(([k, l]) => h('button', { type: 'button', 'data-f': k, 'aria-pressed': String(k === 'all'), text: l })));
    head.append(pills);
  }
  const secs = [section('fav', 'Favorites', favs, true), section('book', 'Books', restB), section('podcast', 'Podcasts', restP)].filter(Boolean);
  main.replaceChildren(head, ...secs);
  const status = h('p', { class: 'sr-only', 'aria-live': 'polite' }); main.append(status);
  pills?.addEventListener('click', e => {
    const b = e.target.closest('button[data-f]'); if (!b) return;
    const f = b.dataset.f;
    $$('button', pills).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $$('.lib-sec', main).forEach(sec => {
      const lis = $$('.lc', sec);
      lis.forEach(li => (li.hidden = f !== 'all' && li.dataset.kind !== f));
      sec.hidden = lis.every(li => li.hidden);
      const n = lis.filter(li => !li.hidden).length; const c = $('.lib-h .tnum', sec); if (c) c.textContent = String(n);
    });
    status.textContent = f === 'all' ? 'Showing everything' : 'Showing ' + KIND[f].many.toLowerCase();
  });
}

try { if (ALL.length) render(); else renderEmpty(); }
catch (e) { console.error(e); renderEmpty(); }
initFooterLinks(); initFooterGlow();
fontsReady().then(() => { fontsOk = true; pending.forEach(paint); pending.clear(); }, () => { fontsOk = true; pending.forEach(paint); pending.clear(); });
// repaint sharp after a big resize
let rw = innerWidth; addEventListener('resize', () => { if (Math.abs(innerWidth - rw) < 120) return; rw = innerWidth; $$('.lc-art canvas', main).forEach(c => { if (c.width > 0 && fontsOk) paint(c); }); });
html.classList.add('lib-ready');
window.__libReady = true;
