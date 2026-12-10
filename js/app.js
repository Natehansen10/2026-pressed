/* My 2026 on Vinyl. App bootstrap: cover wall, routing, sections, charts. */
import { RECORDS, THEMES, SITE, COMING } from '../data/moments.js?v=21';
import { shownNumbers, figureText, decimalsOf, unitWord, cardHref, pageHref, babyComing, handoff } from './figures.js?v=21';
import { initFooterGlow, initFooterLinks } from './chrome.js?v=21';
import { $, $$, h, esc, reduced, reduceMQ, fineMQ, Scroll, getJSON, setJSON, fmt, scrollToId, toast } from './util.js?v=21';
import { sleeveHTML, vinylHTML, comingSVG } from './sleeves.js?v=21';
import { store } from './store.js?v=21';
import { sound } from './sound.js?v=21';
import { initTakeover } from './takeover.js?v=21';
import { markEls } from './marks.js?v=21';
import { narration } from './narration.js?v=21';
import { watermarkHTML } from './watermarks.js?v=21';
import { initPlant, crate } from './plant.js?v=21';

const html = document.documentElement;
const safe = (name, fn) => { try { return fn(); } catch (e) { console.error('[' + name + ']', e); } };

/* =============== state: spins =============== */
let spins = null;
// what this visitor played; kept per backend so mock or local testing never blocks a real first spin
const MINE_KEY = store.status.mode === 'remote' ? 'yir.mine' : 'yir.' + store.status.mode + '.mine';
const mine = new Set(getJSON(MINE_KEY, []));
const spinSubs = new Set();
const emitSpins = () => spinSubs.forEach(fn => safe('spins', () => fn(spins)));
const totalSpins = () => (spins ? Object.values(spins).reduce((a, b) => a + b, 0) : 0);

async function loadSpins() {
  const s = await store.getSpins();
  // keep optimistic bumps that the server has not seen yet
  spins = s; emitSpins();
}
function onPlay(id) {
  if (mine.has(id)) return;
  mine.add(id); setJSON(MINE_KEY, [...mine]);
  if (spins) { spins[id] = (spins[id] || 0) + 1; emitSpins(); }
  store.addSpin(id).then(n => { if (n != null && spins) { spins[id] = Math.max(n, 1); emitSpins(); } });
}

/* =============== cover wall =============== */
const LAYOUTS = {
  desktop: { cols: 6, rows: 3, cells: ['f1', 'bracket', 'sold', 'title', 'boulder', 'f2', 'f3', 'sides', 'ey', 'mayflower', 'spins', 'f4', 'f5', 'thirty', 'liner', 'montana', 'yours', 'f6'] },
  tablet: { cols: 4, rows: 4, cells: ['title', 'bracket', 'sold', 'f1', 'f2', 'boulder', 'ey', 'sides', 'mayflower', 'spins', 'thirty', 'f3', 'f4', 'liner', 'montana', 'yours'] },
  phone: { cols: 3, rows: 4, cells: ['title', 'bracket', 'sold', 'boulder', 'ey', 'sides', 'mayflower', 'spins', 'thirty', 'liner', 'montana', 'yours'] },
  wide: { cols: 6, rows: 2, cells: ['title', 'bracket', 'sold', 'boulder', 'ey', 'sides', 'mayflower', 'thirty', 'montana', 'spins', 'liner', 'yours'] },
};
const MQ = {
  wide: matchMedia('(orientation: landscape) and (max-height: 540px)'),
  tablet: matchMedia('(min-width: 600px) and (max-width: 1099px) and (orientation: portrait)'),
  phone: matchMedia('(max-width: 767px) and (orientation: portrait)'),
};
const layoutName = () => (MQ.wide.matches ? 'wide' : MQ.tablet.matches ? 'tablet' : MQ.phone.matches ? 'phone' : 'desktop');

const tiles = new Map();
let layout = null;

function buildWall() {
  const grid = $('#grid');
  RECORDS.forEach(rec => {
    const b = h('button', { class: 'tile is-record', type: 'button', 'data-key': rec.id, 'data-record': rec.id });
    b.innerHTML = `<div class="card">${vinylHTML(rec, { small: true }).replace('class="vinyl', 'class="vinyl peep')}<div class="cover">${sleeveHTML(rec)}</div></div><span class="sr-only">${esc(rec.title)}, ${esc(rec.when)}. ${esc(rec.alt)} Open the record.</span>`;
    tiles.set(rec.id, b);
  });
  const allList = () => RECORDS.map((r, i) => `<li><b>${i + 1}</b>${esc(r.title)}</li>`).join('');
  const special = {
    title: () => { const d = h('div', { class: 'tile is-title', 'data-key': 'title' }); d.innerHTML = `<div class="card"><div class="cover"><div class="tile-art ta-title"><p class="t-eyebrow">${esc(SITE.name)}</p><p class="t-big" aria-hidden="true">My 2026<br><em>on Vinyl</em></p><p class="t-meta" aria-hidden="true"><span>7 records</span></p></div></div></div>`; return d; },
    sides: () => { const b = h('button', { class: 'tile', type: 'button', 'data-key': 'sides', 'data-go': 'tracklist', 'aria-label': 'The seven records. See all seven.' }); b.innerHTML = `<div class="card"><div class="cover"><div class="tile-art ta-sides" aria-hidden="true"><p class="side-h">The seven records</p><ol>${allList()}</ol></div></div></div>`; return b; },
    spins: () => { const b = h('button', { class: 'tile', type: 'button', 'data-key': 'spins', 'data-go': 'charts', 'aria-label': 'Most played. Total plays, all visitors.' }); b.innerHTML = `<div class="card"><div class="cover"><div class="tile-art ta-spins"><p class="t-eyebrow">Most played</p><div><p class="t-num" data-total>0</p><p class="t-sub">Total plays,<br>all visitors</p></div></div></div></div>`; return b; },
    yours: () => { const b = h('button', { class: 'tile', type: 'button', 'data-key': 'yours', 'data-go': 'plant', 'aria-label': 'Your record here. Make your own 2026 record.' }); b.innerHTML = `<div class="card"><div class="cover"><div class="tile-art ta-yours" aria-hidden="true"><span class="t-ring"></span><p class="t-eyebrow">Open spot</p><p class="t-big">Your<br>record<br>here</p><p class="t-eyebrow">Make yours \u2192</p></div></div></div>`; return b; },
    liner: () => { const b = h('button', { class: 'tile', type: 'button', 'data-key': 'liner', 'data-go': 'story', 'aria-label': 'About Nate Hansen. Jump to the story.' }); b.innerHTML = `<div class="card"><div class="cover"><div class="tile-art ta-liner" aria-hidden="true"><p class="t-eyebrow">About</p><p class="t-big">Nate<br>Hansen</p><p>MAcc, BYU. Graduating April 2027.</p></div></div></div>`; return b; },
  };
  Object.entries(special).forEach(([k, fn]) => tiles.set(k, fn()));
  const fillerColors = ['#c06a15', '#8a2727', '#4a8022', '#a68a42', '#2952b5', '#2b8f8b'];
  for (let i = 1; i <= 6; i++) {
    const d = h('div', { class: 'tile is-filler', 'data-key': 'f' + i, 'aria-hidden': 'true' });
    d.innerHTML = `<div class="card"><div class="cover"><div class="tile-art ta-filler" style="--lc:${fillerColors[i - 1]}"><span class="hole"></span></div></div></div>`;
    tiles.set('f' + i, d);
  }
  tiles.forEach(t => grid.append(t));

  grid.addEventListener('click', e => {
    const t = e.target.closest('.tile'); if (!t || t.classList.contains('is-filler')) return;
    if (html.classList.contains('intro')) endIntro();
    if (t.dataset.record) router.go('#/record/' + t.dataset.record, { source: t });
    else if (t.dataset.go) scrollToId(t.dataset.go);
  });
  grid.addEventListener('keydown', onWallKey);
  grid.addEventListener('focusin', e => { const t = e.target.closest('.tile'); if (t) setRoving(t); });
  arrange();
  [MQ.wide, MQ.tablet, MQ.phone].forEach(m => m.addEventListener('change', arrange));
}

function arrange() {
  const name = layoutName(); if (name === layout) return; layout = name;
  const L = LAYOUTS[name];
  const cx = (L.cols + 1) / 2, maxd = cx - 1 || 1;
  tiles.forEach(t => { t.hidden = true; t._pos = null; });
  L.cells.forEach((key, i) => {
    const t = tiles.get(key); if (!t) return;
    const row = Math.floor(i / L.cols) + 1, col = (i % L.cols) + 1;
    t.hidden = false; t._pos = { row, col };
    t.style.gridArea = `${row} / ${col}`;
    const rb = L.rows - row, d = Math.abs(col - cx) / maxd;
    const a = rb * 0.13 + (d) * -0.07 + 0.08;
    t.style.setProperty('--fa', Math.max(0, a).toFixed(3));
    t.style.setProperty('--fb', (Math.max(0, a) + 0.3).toFixed(3));
  });
  // roving tabindex: one tab stop for the whole wall
  const focusables = [...tiles.values()].filter(t => !t.hidden && t.tagName === 'BUTTON');
  focusables.forEach(t => t.tabIndex = -1);
  (focusables.find(t => t.dataset.record) || focusables[0]).tabIndex = 0;
}
function setRoving(t) { tiles.forEach(x => { if (x.tagName === 'BUTTON') x.tabIndex = x === t ? 0 : -1; }); }
function onWallKey(e) {
  const t = e.target.closest('.tile'); if (!t || !t._pos) return;
  const d = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
  const L = LAYOUTS[layout];
  let next = null;
  if (d) {
    let { row, col } = t._pos;
    for (let n = 0; n < 12; n++) {
      row += d[0]; col += d[1];
      if (row < 1 || row > L.rows || col < 1 || col > L.cols) break;
      const c = [...tiles.values()].find(x => !x.hidden && x._pos && x._pos.row === row && x._pos.col === col && x.tagName === 'BUTTON');
      if (c) { next = c; break; }
    }
  } else if (e.key === 'Home' || e.key === 'End') {
    const list = [...tiles.values()].filter(x => !x.hidden && x.tagName === 'BUTTON').sort((a, b) => a._pos.row - b._pos.row || a._pos.col - b._pos.col);
    next = e.key === 'Home' ? list[0] : list[list.length - 1];
  } else return;
  e.preventDefault();
  if (next) { setRoving(next); next.focus(); }
}

function runIntro() {
  if (!html.classList.contains('intro')) return;
  const L = LAYOUTS[layout], cx = (L.cols + 1) / 2;
  const order = [...tiles.values()].filter(t => !t.hidden).sort((a, b) => (a._pos.row - b._pos.row) || (Math.abs(a._pos.col - cx) - Math.abs(b._pos.col - cx)));
  order.forEach((t, i) => { t.firstElementChild.style.transitionDelay = `${i * 55}ms`; });
  requestAnimationFrame(() => requestAnimationFrame(() => html.classList.remove('intro')));
  setTimeout(endIntro, order.length * 55 + 800);
}
function endIntro() {
  html.classList.remove('intro');
  tiles.forEach(t => { if (t.firstElementChild) t.firstElementChild.style.transitionDelay = ''; });
}

/* =============== scroll effects (one loop) =============== */
function initScroll() {
  const hero = $('#hero'), scrim = $('.scrim', hero), foot = $('.hero-foot', hero), nav = $('#nav');
  const sda = CSS.supports && CSS.supports('animation-timeline: scroll()');
  if (sda) html.classList.add('sda');
  const darks = $$('[data-nav="dark"]');
  const story = $('#story'), photo = $('.story-photo', story);
  const deskMQ = matchMedia('(min-width: 900px) and (hover: hover) and (pointer: fine)');
  const ease = t => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
  Scroll.add(y => {
    const vh = innerHeight, p = y / vh;
    if (!sda && !reduced() && !hero.classList.contains('is-active')) {
      tiles.forEach(t => {
        if (t.hidden) return;
        const a = +t.style.getPropertyValue('--fa'), b = +t.style.getPropertyValue('--fb');
        const k = Math.min(1, Math.max(0, (p - a) / (b - a)));
        t.style.opacity = String(1 - ease(k));
      });
    }
    if (!html.classList.contains('intro') && !hero.classList.contains('is-active')) {
      scrim.style.opacity = String(1 - Math.min(1, p / 0.3));
      foot.style.opacity = String(1 - Math.min(1, p / 0.12));
      foot.style.visibility = p > 0.14 ? 'hidden' : '';
    }
    hero.classList.toggle('is-past', p > 1.05 && !html.classList.contains('tk-open'));
    let dark = false;
    for (const s of darks) { const r = s.getBoundingClientRect(); if (r.top <= 40 && r.bottom >= 40) { dark = true; break; } }
    nav.classList.toggle('on-dark', dark);
    // headshot parallax: desktop only, a few pixels, never with reduced motion
    if (photo && !reduced() && deskMQ.matches) {
      const r = story.getBoundingClientRect();
      if (r.bottom > 0 && r.top < vh) photo.style.setProperty('--py', Math.max(-22, Math.min(22, (r.top + r.height / 2 - vh / 2) * -0.025)).toFixed(1) + 'px');
    } else if (photo) photo.style.removeProperty('--py');
  });
}

/* =============== router =============== */
const router = (() => {
  let tk = null;
  const parse = () => {
    const m = location.hash.match(/^#\/(record|play|crate)\/([\w-]+)$/);
    return m ? { type: m[1], id: m[2] } : { type: 'none' };
  };
  function route(source = null) {
    const r = parse();
    if (r.type === 'record' || r.type === 'play') tk.show(r.id, { story: r.type === 'play', source });
    else {
      if (tk.isOpen) tk.hide();
      if (r.type === 'crate') crate.highlight(r.id);
    }
  }
  return {
    attach(t) { tk = t; addEventListener('popstate', () => route()); addEventListener('hashchange', () => route()); },
    route,
    go(hash, { replace = false, source = null } = {}) {
      if (location.hash === hash) { route(source); return; }
      const url = location.pathname + location.search + hash;
      if (replace) history.replaceState(history.state, '', url);
      else history.pushState({ yir: 1 }, '', url);
      route(source);
    },
    close() {
      if (history.state && history.state.yir) history.back();
      else { history.replaceState(null, '', location.pathname + location.search); route(); }
    },
  };
})();

/* =============== sections =============== */
function buildStory() {
  $('#storyEyebrow').textContent = SITE.story.eyebrow;
  $('#story-title').textContent = SITE.story.headline;
  $('#storyBody').replaceChildren(...SITE.story.body.map(t => h('p', { text: t })));
  const img = $('.story-photo img');
  if (img) { const on = () => img.closest('.story-photo').classList.add('is-loaded'); if (img.complete && img.naturalWidth) on(); else img.addEventListener('load', on, { once: true }); }
}

const PLAY_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4l8.4-5.2z" fill="currentColor"/></svg>';
function buildTracklist() {
  const wrap = $('#tracks');
  {
    const list = h('div', { class: 'd-list', role: 'list' });
    RECORDS.forEach((rec, i) => {
      const t = THEMES[rec.theme];
      const card = h('article', { class: 'd-card', role: 'listitem', 'data-record': rec.id, style: `--t-600:${t.a600}` });
      const meta = h('p', { class: 'd-meta' }, `No. ${i + 1} \u00b7 ${rec.when}`, h('span', { class: 'd-dur', 'data-dur': rec.audio || '' }));
      const art = h('div', { class: 'd-art' }); art.innerHTML = sleeveHTML(rec, { label: true });
      const open = h('button', { type: 'button', 'aria-label': `${rec.title}. Open the record` }, rec.title);
      open.onclick = () => router.go('#/record/' + rec.id, { source: art });
      const pill = h('button', { class: 'pill', type: 'button', 'aria-label': `Play ${rec.title}` });
      pill.innerHTML = PLAY_ICON + '<span class="pill-x"><span data-spins>Play</span></span>';
      pill.onclick = () => { autoplay = rec.id; router.go('#/record/' + rec.id, { source: art }); };
      card.append(art,
        meta,
        h('h4', { class: 'd-title serif' }, open),
        h('p', { class: 'd-line', text: rec.line }),
        h('p', { class: 'd-why', text: '\u201c' + rec.why + '\u201d' }),
        rec.marks && rec.marks.length ? h('div', { class: 'd-marks' }, h('span', { class: 'sr-only', text: 'Featuring ' }), markEls(rec, { scale: 0.85, links: false })) : null,
        h('div', { class: 'd-acts' }, pill, h('span', { class: 'you', 'data-you': '' })));
      list.append(card);
    });
    wrap.append(list);
  }
  // narration length shows once it is known (metadata only, probed when the tracklist is near)
  const durs = $$('[data-dur]', wrap).filter(x => x.dataset.dur);
  const showDur = (src, d) => durs.forEach(x => { if (x.dataset.dur === src) x.textContent = isFinite(d) && d > 0 ? ` \u00b7 ${narration.fmt(d)}` : ''; });
  narration.on('duration', showDur);
  if (durs.length) {
    const probe = () => durs.forEach(x => narration.probe(x.dataset.dur));
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); probe(); } }, { rootMargin: '600px 0px' }); io.observe(wrap); }
    else probe();
  }
  spinSubs.add(s => {
    $$('.d-card', wrap).forEach(c => {
      const id = c.dataset.record, n = s ? s[id] || 0 : 0;
      c.classList.toggle('is-mine', mine.has(id));
      c.querySelector('[data-you]').textContent = s ? `${fmt(n)} play${n === 1 ? '' : 's'}${mine.has(id) ? ' \u00b7 including yours' : ''}` : '';
    });
  });
}
let autoplay = null;

/* By the numbers: a native scroll-snap carousel. Arrows and the position only show when it overflows. */
const ARROW = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const numFmt = (v, dec) => v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec });
function buildNumbers() {
  const list = shownNumbers(), sec = $('#numbers'), track = $('#numsTrack');
  if (!list.length) { sec.hidden = true; return; }
  const total = list.length;
  const cards = list.map((n, i) => {
    const t = THEMES[n.theme], fig = figureText(n), dec = decimalsOf(n), href = cardHref(n);
    const a = h('a', { class: 'nc', href, 'data-id': n.id, style: `--c-light:${t.light};--c-dark:${t.dark};--c-acc:${t.a600}` },
      h('p', { class: 'nc-top', 'aria-hidden': 'true' }, h('span', { text: 'Fig. ' + String(i + 1).padStart(2, '0') }), n.asOf ? h('span', { text: n.asOf }) : null),
      h('p', { class: fig.length > 6 ? 'nc-fig is-long' : 'nc-fig' },
        h('span', { class: 'sr-only', text: fig + (n.unit ? ' ' + unitWord(n) : '') + ', ' }),
        h('span', { class: 'n-vis', 'aria-hidden': 'true', 'data-to': n.display ? '' : String(n.value), 'data-dec': String(dec), text: fig }),
        n.unit ? h('span', { class: 'nc-unit', 'aria-hidden': 'true', text: n.unit }) : null),
      h('p', { class: 'nc-label', text: n.label }),
      // the source line is always there (blank when empty) so labels line up across cards
      n.source ? h('p', { class: 'nc-src' }, h('span', { class: 'sr-only', text: '. Source: ' }), n.source) : h('p', { class: 'nc-src', 'aria-hidden': 'true', text: '\u00a0' }),
      h('span', { class: 'nc-more' }, h('span', { text: 'See more' })));
    a.lastChild.insertAdjacentHTML('beforeend', ARROW);
    const wm = n.mark && watermarkHTML(n.mark);
    if (wm) { a.classList.add('has-wm', 'wm-' + n.mark); a.insertAdjacentHTML('afterbegin', `<span class="nc-wm" aria-hidden="true">${wm}</span>`); }
    a.addEventListener('click', e => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (href !== pageHref(n)) return;
      // page-color handoff + a named element for cross-document view transitions (both optional)
      handoff(t.dark);
      try { sessionStorage.setItem('yir.from', 'home'); } catch {}
      a.style.viewTransitionName = 'num-hero';
    });
    return h('li', { class: 'nc-li' }, a);
  });
  track.replaceChildren(...cards);
  // pageshow from the back/forward cache: drop the transition name so the next click can use it again
  addEventListener('pageshow', () => $$('.nc', track).forEach(a => (a.style.viewTransitionName = '')));
  const links = $$('.nc', track), ctl = $('#numsCtl'), prev = $('#numsPrev'), next = $('#numsNext'), pos = $('#numsPos');
  const step = () => (links.length > 1 ? links[1].parentNode.offsetLeft - links[0].parentNode.offsetLeft : track.clientWidth) || 1;
  const pad = () => parseFloat(getComputedStyle(track).paddingLeft) || 0;
  const perPage = () => Math.max(1, Math.floor((track.clientWidth - pad()) / step()));
  const behavior = () => (reduced() ? 'auto' : 'smooth');
  let queued = false;
  const update = () => {
    queued = false;
    const max = track.scrollWidth - track.clientWidth, over = max > 2;
    ctl.hidden = !over; sec.classList.toggle('is-scroller', over);
    if (!over) { links.forEach(a => a.parentNode.classList.remove('is-past')); return; }
    const sl = track.scrollLeft, atEnd = sl >= max - 2;
    prev.disabled = sl <= 2; next.disabled = atEnd;
    // cards already scrolled past the left edge of the text column fade back, so the eye lands on the
    // first unread card; the position shows which cards are fully in view ("4–6 / 11")
    const tr = track.getBoundingClientRect(), start = tr.left + pad(), end = tr.right - pad();
    let first = 0, last = 0;
    links.forEach((a, i) => {
      const r = a.parentNode.getBoundingClientRect();
      a.parentNode.classList.toggle('is-past', r.left + r.width * 0.5 < start);
      if (r.left >= start - 4 && r.right <= end + 4) { if (!first) first = i + 1; last = i + 1; }
    });
    if (!first) first = last = Math.min(total, Math.round(sl / step()) + 1);
    pos.textContent = first === last ? `${first} / ${total}` : `${first}\u2013${last} / ${total}`;
  };
  const q = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  track.addEventListener('scroll', update, { passive: true });
  track.addEventListener('scrollend', update);
  if ('ResizeObserver' in window) new ResizeObserver(q).observe(track); else addEventListener('resize', q);
  prev.onclick = () => track.scrollBy({ left: -perPage() * step(), behavior: behavior() });
  next.onclick = () => track.scrollBy({ left: perPage() * step(), behavior: behavior() });
  track.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key) || e.altKey || e.metaKey || e.ctrlKey) return;
    const idx = links.indexOf(document.activeElement);
    if (idx >= 0) {
      const j = e.key === 'Home' ? 0 : e.key === 'End' ? total - 1 : idx + (e.key === 'ArrowRight' ? 1 : -1);
      if (!links[j]) return;
      e.preventDefault(); links[j].focus({ preventScroll: true });
      links[j].parentNode.scrollIntoView({ inline: 'start', block: 'nearest', behavior: behavior() });
      return;
    }
    if (e.target !== track) return;
    e.preventDefault();
    if (e.key === 'Home') track.scrollTo({ left: 0, behavior: behavior() });
    else if (e.key === 'End') track.scrollTo({ left: track.scrollWidth, behavior: behavior() });
    else track.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * step(), behavior: behavior() });
  });
  // big figures shrink to fit their card if a long number would overflow
  const fit = () => $$('.nc-fig', track).forEach(f => { f.style.fontSize = ''; const k = f.clientWidth / f.scrollWidth; if (k < 1) f.style.fontSize = (parseFloat(getComputedStyle(f).fontSize) * k * 0.97).toFixed(1) + 'px'; });
  fit(); document.fonts?.ready.then(fit); addEventListener('resize', () => requestAnimationFrame(fit));
  update();
  // watermarks arrive once, the first time their card is mostly on screen (CSS holds the start pose only under .wm-pre)
  const marked = links.filter(a => a.classList.contains('has-wm'));
  if (marked.length && !reduced() && 'IntersectionObserver' in window) {
    marked.forEach(a => a.classList.add('wm-pre'));
    const wio = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; wio.unobserve(e.target); const t = e.target; requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('wm-in'))); }), { threshold: 0.55 });
    marked.forEach(a => wio.observe(a));
  }
  // count-up: a visual layer only, for cards that come into view later. The real value is in the DOM.
  if (reduced() || !('IntersectionObserver' in window)) return;
  const seen = el => { const r = el.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && r.left < innerWidth && r.right > 0; };
  const todo = links.filter(a => a.querySelector('.n-vis').dataset.to && !seen(a));
  todo.forEach(a => { const d = a.querySelector('.n-vis'); d.textContent = numFmt(0, +d.dataset.dec); });
  const run = d => {
    const to = +d.dataset.to, dec = +d.dataset.dec, t0 = performance.now(), D = 1400;
    const stepF = now => { const k = Math.min(1, (now - t0) / D), ek = 1 - Math.pow(1 - k, 4); d.textContent = numFmt(k < 1 ? to * ek : to, dec); if (k < 1) requestAnimationFrame(stepF); };
    requestAnimationFrame(stepF);
  };
  const io = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; io.unobserve(e.target); run(e.target.querySelector('.n-vis')); }), { threshold: 0.6 });
  todo.forEach(a => io.observe(a));
}

function buildCharts() {
  const ol = $('#chart'), empty = $('#chartEmpty'), total = $('#chartTotal'), you = $('#chartYou'), note = $('#chartsNote');
  const rows = new Map();
  RECORDS.forEach(rec => {
    const t = THEMES[rec.theme];
    const art = h('div', { class: 'ch-art' }); art.innerHTML = sleeveHTML(rec);
    const btn = h('button', { type: 'button', text: rec.title }); btn.onclick = () => router.go('#/record/' + rec.id, { source: art });
    const li = h('li', { class: 'ch-row', style: `--c:${t.a500}` },
      h('span', { class: 'ch-pos', 'aria-hidden': 'true', text: '\u00b7' }), art,
      h('div', { class: 'ch-main' }, h('p', { class: 'ch-title' }, btn), h('div', { class: 'ch-bar', 'aria-hidden': 'true' }, h('i'))),
      h('p', { class: 'ch-count' }, h('span', { 'data-n': '' }, '0'), h('small', { text: 'plays' })));
    rows.set(rec.id, li); ol.append(li);
  });
  ol.classList.add('is-loading');
  const render = s => {
    if (!s) return;
    ol.classList.remove('is-loading');
    const sum = totalSpins();
    const sorted = [...RECORDS].sort((a, b) => (s[b.id] || 0) - (s[a.id] || 0) || RECORDS.indexOf(a) - RECORDS.indexOf(b));
    const max = Math.max(1, ...Object.values(s));
    const first = new Map([...rows].map(([id, li]) => [id, li.getBoundingClientRect().top]));
    let rank = 0, prev = -1;
    sorted.forEach((rec, i) => {
      const li = rows.get(rec.id), n = s[rec.id] || 0;
      if (n !== prev) { rank = i + 1; prev = n; }
      ol.append(li);
      li.querySelector('.ch-pos').textContent = n > 0 ? String(rank) : '\u00b7';
      li.querySelector('[data-n]').textContent = fmt(n);
      li.querySelector('small').textContent = n === 1 ? 'play' : 'plays';
      li.querySelector('.ch-bar i').style.width = n > 0 ? Math.max(2, (n / max) * 100) + '%' : '0%';
      const tt = li.querySelector('.ch-title');
      let tag = tt.querySelector('.ch-you');
      if (mine.has(rec.id) && !tag) tt.append(h('span', { class: 'ch-you', text: 'You' }));
      li.setAttribute('aria-label', `${n > 0 ? 'Number ' + rank + ': ' : 'Unranked: '}${rec.title}, ${fmt(n)} ${n === 1 ? 'play' : 'plays'}${mine.has(rec.id) ? ', including yours' : ''}`);
    });
    if (!reduced()) rows.forEach((li, id) => {
      const dy = first.get(id) - li.getBoundingClientRect().top;
      if (Math.abs(dy) > 2) li.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: 600, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    });
    empty.hidden = sum > 0;
    total.textContent = `${fmt(sum)} ${sum === 1 ? 'play' : 'plays'} so far`;
    you.textContent = mine.size ? `You have played ${mine.size} of 7` : 'You have not played one yet';
  };
  spinSubs.add(render);
  const setNote = st => {
    if (st.mode === 'local') { note.hidden = false; note.className = 'mode-note'; note.textContent = 'Local mode: plays are counted on this device only'; }
    else if (st.degraded) { note.hidden = false; note.className = 'mode-note is-warn'; note.textContent = 'Can\u2019t reach the shared counts. Showing this device only'; }
    else note.hidden = true;
  };
  store.onStatus(setNote); setNote(store.status);
  // refresh while the charts are on screen
  let timer = 0;
  new IntersectionObserver(([e]) => {
    clearInterval(timer);
    if (e.isIntersecting && store.status.mode !== 'local') { loadSpins(); timer = setInterval(loadSpins, 30000); }
  }).observe($('#charts'));
  $$('[data-action="play-year"]').forEach(b => b.onclick = () => router.go('#/play/' + RECORDS[0].id));
}

function buildComing() {
  $('#comingRow').append(...[babyComing(), ...COMING].filter(Boolean).map(c => {
    const li = h('li', { class: 'cm-item', 'data-id': c.id });
    const t = THEMES[c.theme];
    const sl = h('div', { class: 'cm-sleeve' });
    sl.innerHTML = `<div class="sleeve ${c.id === 'grad27' ? 'is-dark' : 'is-light'}" style="--cover:${t.cover}">${comingSVG(c)}</div>`;
    // the baby card prints its own date, so it skips the round sticker
    if (c.id !== 'baby27') sl.append(h('span', { class: 'cm-sticker', 'aria-hidden': 'true' }, 'Coming', h('b', { text: c.sticker || c.date })));
    li.append(sl, h('h3', { class: 'serif cm-title', text: c.title }), h('p', { class: 'cm-note', text: `${c.note}. ${c.date}.` }));
    return li;
  }));
}

function initReveal() {
  const els = $$('.reveal');
  if (reduced() || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('is-in')); return; }
  const io = new IntersectionObserver((es, o) => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); o.unobserve(e.target); } }), { threshold: 0.2, rootMargin: '0px 0px -12% 0px' });
  els.forEach(e => io.observe(e));
}


function initNav() {
  const btn = $('#soundBtn');
  sound.onChange(on => { btn.setAttribute('aria-pressed', String(on)); btn.querySelector('.lbl-txt').textContent = on ? 'Sound on' : 'Sound off'; btn.setAttribute('aria-label', on ? 'Sound is on. Turn sound off' : 'Sound is off. Turn sound on'); });
  btn.onclick = () => { const on = sound.toggle(); toast(on ? 'Sound on: crackle and needle drops' : 'Sound off'); };
  // in-page links scroll without touching the hash (the hash belongs to records)
  document.addEventListener('click', e => {
    const a = e.target.closest('a[data-scroll], a[href^="#"]:not([href^="#/"])');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey) return;
    const id = a.dataset.scroll || a.getAttribute('href').slice(1);
    if (!id || !document.getElementById(id)) return;
    e.preventDefault();
    if (id === 'top') { scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }); $('#grid .tile[tabindex="0"]')?.focus({ preventScroll: true }); return; }
    scrollToId(id);
  });
  $('#playYear').onclick = () => { if (html.classList.contains('intro')) endIntro(); router.go('#/play/' + RECORDS[0].id); };
}

/* =============== boot =============== */
function boot() {
  safe('wall', buildWall);
  safe('nav', initNav);
  const tk = initTakeover({
    go: (hash, o) => router.go(hash, o),
    closeRoute: () => router.close(),
    getTile: id => (tiles.get(id) && !tiles.get(id).hidden && scrollY < innerHeight ? tiles.get(id) : document.querySelector(`.d-card[data-record="${id}"] .d-title button`)),
    onPlay,
    scrollTo: id => scrollToId(id),
    consumeAutoplay: id => { const ok = autoplay === id; autoplay = null; return ok; },
  });
  router.attach(tk);
  window.__yirReady = true;
  safe('story', buildStory);
  safe('tracklist', buildTracklist);
  safe('numbers', buildNumbers);
  safe('charts', buildCharts);
  safe('coming', buildComing);
  safe('reveal', initReveal);
  safe('scroll', initScroll);
  safe('footer', initFooterGlow);
  safe('footer-links', initFooterLinks);
  safe('plant', () => initPlant().catch(e => console.error(e)));
  safe('crate', () => crate.init());
  spinSubs.add(s => { const el = $('[data-total]'); if (el) el.textContent = s ? fmt(totalSpins()) : '0'; });
  loadSpins().catch(e => console.warn(e));
  const r = location.hash;
  if (/^#\/(record|play)\//.test(r)) { html.classList.remove('intro'); router.route(); }
  else {
    runIntro();
    if (/^#\/crate\//.test(r)) router.route();
    else if (/^#[\w-]+$/.test(r) && document.getElementById(r.slice(1))) {
      // plain anchors (e.g. index.html#numbers from a number page): land on the section, once more after layout settles
      const el = document.getElementById(r.slice(1)), land = () => el.scrollIntoView({ block: 'start' });
      requestAnimationFrame(land); setTimeout(() => { if (Math.abs(el.getBoundingClientRect().top) > 160) return; land(); }, 400);
    }
  }
  reduceMQ.addEventListener?.('change', () => location.reload());
}

try { boot(); }
catch (e) { console.error(e); window.__yirFail && window.__yirFail(); }
