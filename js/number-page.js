/* number.html?n=<id>: one number, laid out like an Acquired episode page.
   Left: a cover for the number (sticky). Right: the story, a chart, highlights, the records it goes with. */
import { RECORDS, THEMES } from '../data/moments.js?v=20';
import { $, $$, h, esc, reduced, applyTheme } from './util.js?v=20';
import { sleeveHTML, numberSleeveHTML, numberCoverColors } from './sleeves.js?v=20';
import { watermarkHTML } from './watermarks.js?v=20';
import { openLightbox } from './lightbox.js?v=20';
import { shownNumbers, findNumber, figureText, unitWord, sentence, pageHref, handoff } from './figures.js?v=20';
import { initFooterGlow, initFooterLinks } from './chrome.js?v=20';

const html = document.documentElement;
const main = $('#np-main');
const list = shownNumbers();
const n = findNumber(new URLSearchParams(location.search).get('n') || '');
const SITE_URL = ((window.YIR_CONFIG && window.YIR_CONFIG.siteUrl) || '').replace(/\/?$/, '/');
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const ARROW_L = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M17 10H4M9 5l-5 5 5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ARROW_R = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function setMeta(title, desc, path) {
  document.title = title;
  const set = (sel, v) => { const m = document.querySelector(sel); if (m) m.setAttribute('content', v); };
  set('meta[name="description"]', desc); set('meta[property="og:title"]', title); set('meta[property="og:description"]', desc);
  set('meta[name="twitter:title"]', title); set('meta[name="twitter:description"]', desc);
  if (SITE_URL.length > 1 && path) {
    set('meta[property="og:url"]', SITE_URL + path);
    const c = document.querySelector('link[rel="canonical"]'); if (c) c.href = SITE_URL + path;
  }
}

/* "Back to the year": straight back when we came from the home carousel, so the scroll position is kept */
function backLink(cls) {
  const a = h('a', { class: cls, href: 'index.html#numbers' }); a.innerHTML = ARROW_L + '<span>Back to the year</span>';
  a.addEventListener('click', e => {
    let from = ''; try { from = sessionStorage.getItem('yir.from'); } catch {}
    if (from === 'home' && history.length > 1 && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); history.back(); }
  });
  return a;
}

function chartBlock(series) {
  const pts = (series && Array.isArray(series.points) ? series.points : []).filter(p => p && p.k != null && typeof p.v === 'number' && isFinite(p.v));
  if (!pts.length) return null;
  const fig = h('figure', { class: 'np-chart' });
  const cap = h('figcaption', { class: 'np-h', text: series.label || 'By month' });
  const box = h('div', { class: 'np-chart-box', 'aria-hidden': 'true' });
  const table = h('table', { class: 'sr-only' },
    h('caption', { text: series.label || 'By month' }),
    h('thead', {}, h('tr', {}, h('th', { scope: 'col', text: 'Month' }), h('th', { scope: 'col', text: 'Value' }))),
    h('tbody', {}, ...pts.map(p => h('tr', {}, h('th', { scope: 'row', text: String(p.k) }), h('td', { text: p.v.toLocaleString('en-US') })))));
  fig.append(cap, box, table);
  const max = Math.max(0, ...pts.map(p => p.v)) || 1;
  const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
  let lastW = 0;
  const draw = () => {
    const W = Math.round(box.clientWidth); if (!W || W === lastW) return; lastW = W;
    const H = Math.round(Math.min(320, Math.max(220, W * 0.42))), top = 30, bottom = 34;
    const bw = W / pts.length, barW = Math.max(4, Math.min(48, bw * 0.6)), small = bw < 46;
    const fs = small ? 10.5 : 13;
    const base = H - bottom;
    const bars = pts.map((p, i) => {
      const hh = Math.max(p.v > 0 ? 2 : 0, (p.v / max) * (base - top)), x = i * bw + (bw - barW) / 2, cx = i * bw + bw / 2;
      const val = small && p.v >= 1000 ? compact.format(p.v) : p.v.toLocaleString('en-US');
      return `<g style="--i:${i}"><rect class="bar" x="${x.toFixed(1)}" y="${(base - hh).toFixed(1)}" width="${barW.toFixed(1)}" height="${hh.toFixed(1)}" rx="2"/>
        <text class="v" x="${cx.toFixed(1)}" y="${(base - hh - 8).toFixed(1)}" font-size="${fs}" text-anchor="middle">${esc(val)}</text>
        <text class="k" x="${cx.toFixed(1)}" y="${base + 22}" font-size="${fs}" text-anchor="middle">${esc(String(p.k).toUpperCase())}</text></g>`;
    }).join('');
    box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" focusable="false">${bars}<path class="axis" d="M0 ${base + .5}H${W}"/></svg>`;
  };
  if ('ResizeObserver' in window) new ResizeObserver(() => requestAnimationFrame(draw)).observe(box); else addEventListener('resize', draw);
  requestAnimationFrame(draw);
  if (!reduced() && 'IntersectionObserver' in window) {
    fig.classList.add('is-pre');
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); fig.classList.add('is-in'); } }, { threshold: 0.35 });
    io.observe(fig);
  }
  return fig;
}

function recordRow(rec) {
  const t = THEMES[rec.theme], i = RECORDS.indexOf(rec);
  const art = h('div', { class: 'd-art' }); art.innerHTML = sleeveHTML(rec, { label: true });
  return h('article', { class: 'd-card np-rec', role: 'listitem', style: `--t-600:${t.a600}` },
    art,
    h('p', { class: 'd-meta', text: `No. ${i + 1} \u00b7 ${rec.unpressed ? 'Coming ' + rec.when : rec.when}` }),
    h('h3', { class: 'd-title serif' }, h('a', { href: 'index.html#/record/' + rec.id }, rec.title)),
    h('p', { class: 'd-line', text: rec.line }),
    h('p', { class: 'd-why', text: '\u201c' + rec.why + '\u201d' }));
}

function pnLink(m, dir) {
  const a = h('a', { class: 'np-pn-a is-' + dir, href: pageHref(m), rel: dir === 'prev' ? 'prev' : 'next' },
    h('span', { class: 'np-pn-dir' }, dir === 'prev' ? 'Previous' : 'Next'),
    h('span', { class: 'np-pn-fig serif' }, figureText(m), m.unit ? h('i', { text: ' ' + m.unit }) : null),
    h('span', { class: 'np-pn-lbl', text: m.label }));
  a.firstChild.insertAdjacentHTML(dir === 'prev' ? 'afterbegin' : 'beforeend', dir === 'prev' ? ARROW_L : ARROW_R);
  a.addEventListener('click', () => { handoff(THEMES[m.theme].dark); try { sessionStorage.removeItem('yir.from'); } catch {} });
  return a;
}

function renderMissing() {
  html.classList.add('np-none');
  setMeta("That number isn\u2019t here. My 2026 on Vinyl", "Nate Hansen's 2026, by the numbers.", '');
  main.replaceChildren(h('div', { class: 'np-missing' },
    h('p', { class: 'eyebrow', text: 'By the numbers' }),
    h('h1', { class: 'serif', text: "That number isn\u2019t here" }),
    h('p', { text: 'The link may be old. Every number from the year is on the home page.' }),
    h('a', { class: 'btn btn-big', href: 'index.html#numbers' }, h('span', { text: 'Back to the year' }))));
}

/* The number's photos: one large, the rest as thumbnails that swap into the frame.
   numbers.js gives either photos: [{ src, alt, caption }] or a single photo / photoAlt / photoCaption.
   Nothing shows until there is at least one; a photo that fails to load drops out. */
function photoList(n) {
  if (Array.isArray(n.photos) && n.photos.length) return n.photos.filter(p => p && p.src);
  return n.photo ? [{ src: n.photo, alt: n.photoAlt || '', caption: n.photoCaption || '' }] : [];
}
function photoBlock(n) {
  const list = photoList(n);
  if (!list.length) return null;
  let cur = 0;
  const main = h('img', { src: list[0].src, alt: list[0].alt || '', decoding: 'async' });
  const EXPAND = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M12 3h5v5M8 17H3v-5M17 3l-6 6M3 17l6-6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const frame = h('button', { type: 'button', class: 'np-photo-frame', 'aria-label': 'Open photo larger' }, main, h('span', { class: 'np-zoom', 'aria-hidden': 'true' }));
  frame.lastChild.innerHTML = EXPAND;
  frame.onclick = () => openLightbox(list, cur, frame);
  const cap = h('figcaption', { text: list[0].caption || '' });
  cap.hidden = !list[0].caption;
  const fig = h('figure', { class: 'np-photo' + (list.length > 1 ? ' has-thumbs' : '') }, frame);
  // portrait photos get a taller frame (4:5), everything else 4:3, so the frame never jumps between photos
  const setShape = () => fig.classList.toggle('is-tall', main.naturalHeight > main.naturalWidth * 1.05);
  main.addEventListener('load', setShape, { once: true });
  main.addEventListener('error', () => { if (list.length === 1) fig.remove(); });
  if (list.length > 1) {
    const btns = list.map((p, i) => {
      const b = h('button', { type: 'button', class: 'np-thumb', 'aria-label': `Show photo ${i + 1} of ${list.length}${p.alt ? ': ' + p.alt : ''}`, 'aria-pressed': String(i === 0) },
        h('img', { src: p.src, alt: '', loading: 'lazy', decoding: 'async' }));
      b.querySelector('img').addEventListener('error', () => b.remove());
      b.onclick = () => show(i);
      return b;
    });
    const show = i => {
      if (i === cur) return;
      cur = i; const p = list[i];
      btns.forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
      cap.textContent = p.caption || ''; cap.hidden = !p.caption;
      const swap = () => { main.src = p.src; main.alt = p.alt || ''; };
      if (reduced()) return swap();
      main.classList.add('is-out');
      setTimeout(() => { swap(); const done = () => requestAnimationFrame(() => main.classList.remove('is-out')); main.complete ? done() : main.addEventListener('load', done, { once: true }); }, 220);
    };
    fig.append(h('div', { class: 'np-thumbs', role: 'group', 'aria-label': 'Photos' }, ...btns));
  }
  fig.append(cap);
  if (!reduced()) { fig.classList.add('is-pre'); const go = () => requestAnimationFrame(() => fig.classList.remove('is-pre')); main.complete && main.naturalWidth ? go() : main.addEventListener('load', go, { once: true }); }
  return fig;
}

function render() {
  const t = THEMES[n.theme], idx = list.indexOf(n), fig = figureText(n);
  applyTheme(html, t);
  html.classList.add('np-themed');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t.dark);
  const say = cap(sentence(n));
  setMeta(`${say}. Nate Hansen's 2026 by the numbers`, n.story && n.story[0] ? n.story[0] : `${say}, from Nate Hansen's 2026.`, pageHref(n));

  // left: cover + details
  const cover = h('div', { class: 'np-cover', style: 'view-transition-name: num-hero' });
  // the cover's art is the number's own drawing, larger and stronger than on the card
  const cc = numberCoverColors(n.theme);
  const art = n.mark ? watermarkHTML(n.mark, `x="132" y="64" width="276" height="276" style="color:${cc.acc};--wm-cut:${cc.bg};opacity:${cc.light ? .38 : .5}"`) : '';
  cover.innerHTML = numberSleeveHTML({ figure: fig, unit: n.unit, label: n.label, source: n.source, theme: n.theme, art }, idx + 1);
  // it arrives with the page, and plays again on hover or tap
  if (art && !reduced()) {
    const play = () => { cover.classList.remove('wm-pre', 'wm-in'); void cover.offsetWidth; cover.classList.add('wm-pre'); requestAnimationFrame(() => requestAnimationFrame(() => cover.classList.add('wm-in'))); };
    play();
    let last = 0;
    const again = () => { const now = performance.now(); if (now - last > 3200) { last = now; play(); } };
    cover.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') again(); });
    cover.addEventListener('click', again);
  }
  const meta = [['Unit', n.unit ? cap(unitWord({ ...n, value: 2 })) : ''], ['Source', n.source], ['As of', n.asOf]].filter(([, v]) => v);
  const side = h('aside', { class: 'np-side', 'aria-label': 'About this number' },
    cover,
    h('p', { class: 'np-kicker' }, h('span', { text: 'By the numbers' }), h('span', { class: 'tnum', text: `${idx + 1} of ${list.length}` })),
    h('h1', { class: 'serif np-title', id: 'np-title', tabindex: '-1' }, h('span', { class: 'sr-only', text: fig + (n.unit ? ' ' + unitWord(n) : '') + ': ' }), n.label),
    meta.length ? h('dl', { class: 'np-meta' }, ...meta.map(([k, v]) => h('div', {}, h('dt', { text: k }), h('dd', { text: v })))) : null,
    backLink('btn np-back'));

  // right: story, chart, highlights, goes with, prev/next
  const story = (n.story || []).filter(p => String(p || '').trim());
  const highs = (n.highlights || []).filter(x => x && String(x.value ?? '').trim());
  const rel = (n.related || []).map(id => RECORDS.find(r => r.id === id)).filter(Boolean);
  const prevN = list[idx - 1], nextN = list[idx + 1];
  const body = h('div', { class: 'np-body' },
    h('p', { class: 'np-lede' }, h('span', { class: 'np-lede-fig tnum', text: fig + (n.unit ? ' ' + unitWord(n) : '') }), ' ', say.slice((fig + (n.unit ? ' ' + unitWord(n) : '')).length).trim() + '.'),
    story.length ? h('div', { class: 'np-story' }, ...story.map(p => h('p', { text: p }))) : null,
    photoBlock(n),
    n.series ? chartBlock(n.series) : null,
    highs.length ? h('section', { class: 'np-highs-wrap', 'aria-labelledby': 'np-highs-h' },
      h('h2', { class: 'np-h', id: 'np-highs-h', text: 'Highlights' }),
      h('dl', { class: 'np-highs' }, ...highs.map(x => h('div', {}, h('dt', { text: x.label || '' }), h('dd', { class: 'tnum', text: String(x.value) }))))) : null,
    rel.length ? h('section', { class: 'np-rel', 'aria-labelledby': 'np-rel-h' },
      h('h2', { class: 'np-h', id: 'np-rel-h', text: 'Goes with' }),
      h('div', { class: 'd-list', role: 'list' }, ...rel.map(recordRow))) : null,
    prevN || nextN ? h('nav', { class: 'np-pn', 'aria-label': 'More numbers' }, prevN ? pnLink(prevN, 'prev') : h('span'), nextN ? pnLink(nextN, 'next') : h('span')) : null);
  main.replaceChildren(h('div', { class: 'np-grid' }, side, body));

  // the lede starts with the figure; keep the rest of the sentence lower-case like a line of copy
  // sticky column lets go when it is taller than the screen
  const navH = () => parseFloat(getComputedStyle(html).getPropertyValue('--h-nav')) || 80;
  const checkTall = () => side.classList.toggle('is-tall', side.offsetHeight > innerHeight - navH() - 32);
  if ('ResizeObserver' in window) new ResizeObserver(checkTall).observe(side);
  addEventListener('resize', checkTall); checkTall();

  // fit the big figure, the label and the source on the cover once the fonts are in
  const fitCover = () => {
    const svg = $('svg', cover); if (!svg) return;
    const shrink = (el, maxW) => { if (!el) return; el.removeAttribute('textLength'); const w = el.getComputedTextLength(); if (w > maxW) { el.setAttribute('textLength', String(maxW)); el.setAttribute('lengthAdjust', 'spacingAndGlyphs'); } };
    const f = $('.num-fig', svg);
    if (f) { const base = +f.dataset.fs || +f.getAttribute('font-size'); f.dataset.fs = base; f.setAttribute('font-size', base); const w = f.getComputedTextLength(); if (w > 360) f.setAttribute('font-size', Math.floor(base * 360 / w)); }
    shrink($('.num-lbl', svg), 352); shrink($('.num-src', svg), 190);
  };
  fitCover(); document.fonts?.ready.then(fitCover);

  // phones: a thumb-reachable back link once the one under the title has scrolled away
  const dock = $('#npDock');
  if (dock && 'IntersectionObserver' in window) {
    dock.replaceChildren(backLink('btn np-back'));
    const sideBack = $('.np-back', side), foot = $('#footer');
    let a = true, b = false;
    const sync = () => dock.classList.toggle('is-on', !a && !b);
    new IntersectionObserver(([e]) => { a = e.isIntersecting || e.boundingClientRect.top > 0; sync(); }).observe(sideBack);
    new IntersectionObserver(([e]) => { b = e.isIntersecting; sync(); }).observe(foot);
  }
}

try {
  if (n) render(); else renderMissing();
} catch (e) { console.error(e); renderMissing(); }
try { sessionStorage.removeItem('yir.handoff'); } catch {}
initFooterLinks(); initFooterGlow();
html.classList.add('np-ready');
window.__npReady = true;
