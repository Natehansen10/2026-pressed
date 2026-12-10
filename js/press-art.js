/*
  Visitor sleeves, drawn on canvas so the live preview, the crate and the 1080px PNG
  come from one renderer. Four layouts on the house grid (400 units, scaled).
*/
import { THEMES } from '../data/moments.js?v=13';

export const SLEEVES = [
  { id: 'bulletin', name: 'Bulletin' },
  { id: 'disc', name: 'Disc' },
  { id: 'grid', name: 'Grid' },
  { id: 'stripe', name: 'Stripe' },
];
export const THEME_IDS = ['coral', 'sage', 'cobalt', 'gold', 'orange', 'brown', 'teal'];
export const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
export const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const F = {
  serif: s => `400 ${s}px "Instrument Serif", Georgia, serif`,
  cond: (s, w = 500) => `${w} ${s}px "Barlow Condensed", "Arial Narrow", sans-serif`,
  wide: s => `800 ${s}px Archivo, "Arial Black", sans-serif`,
};

let fontsP = null;
export function fontsReady() {
  if (!fontsP) {
    // wait for the Google Fonts stylesheet to register its faces, then load the exact faces the canvas uses
    const f = document.fonts;
    fontsP = !f ? Promise.resolve() : f.ready.then(() => Promise.all([
      f.load('400 40px "Instrument Serif"'), f.load('500 20px "Barlow Condensed"'), f.load('600 20px "Barlow Condensed"'), f.load('800 40px Archivo'),
    ])).then(() => { if (!f.check('400 40px "Instrument Serif"')) fontsP = null; }, () => { fontsP = null; });
  }
  return fontsP;
}

const seg = typeof Intl !== 'undefined' && Intl.Segmenter ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
const graphemes = s => (seg ? [...seg.segment(s)].map(x => x.segment) : [...s]);
export const isRTL = s => { const m = String(s).match(/[A-Za-z\u00C0-\u024F\u0370-\u03FF\u0400-\u04FF\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/); return !!m && /[\u0590-\u08FF\uFB1D-\uFDFF\uFE70-\uFEFF]/.test(m[0]); };

function wrap(ctx, text, maxW) {
  const words = text.split(/\s+/).filter(Boolean);
  const lines = []; let line = '';
  const push = w => {
    // break a single word that is wider than the line, keeping emoji/graphemes intact
    if (ctx.measureText(w).width <= maxW) return [w];
    const parts = []; let cur = '';
    for (const g of graphemes(w)) {
      if (ctx.measureText(cur + g + '-').width > maxW && cur) { parts.push(cur + '-'); cur = g; } else cur += g;
    }
    if (cur) parts.push(cur);
    return parts;
  };
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width <= maxW) { line = test; continue; }
    if (line) lines.push(line);
    const parts = push(w);
    lines.push(...parts.slice(0, -1));
    line = parts[parts.length - 1];
  }
  if (line) lines.push(line);
  return lines;
}

function fit(ctx, text, { font, maxW, maxH, max, min, lh }) {
  // first choice: the largest size where no word has to be split
  const words = text.split(/\s+/).filter(Boolean);
  for (let s = max; s >= min; s -= 2) {
    ctx.font = font(s);
    if (words.some(w => ctx.measureText(w).width > maxW)) continue;
    const lines = wrap(ctx, text, maxW);
    if (lines.length * s * lh <= maxH) return { size: s, lines };
  }
  // a single very long word: split it with hyphens at the largest size that fits
  for (let s = max; s >= min; s -= 2) {
    ctx.font = font(s);
    const lines = wrap(ctx, text, maxW);
    if (lines.length * s * lh <= maxH) return { size: s, lines };
  }
  ctx.font = font(min);
  const lines = wrap(ctx, text, maxW);
  const cap = Math.max(1, Math.floor(maxH / (min * lh)));
  if (lines.length > cap) { lines.length = cap; lines[cap - 1] = lines[cap - 1].replace(/.?$/, '\u2026'); }
  return { size: min, lines };
}

function textBlock(ctx, text, box, opts, color, rtl) {
  const r = fit(ctx, text, { ...opts, maxW: box.w, maxH: box.h });
  ctx.font = opts.font(r.size); ctx.fillStyle = color; ctx.textBaseline = 'alphabetic';
  ctx.direction = rtl ? 'rtl' : 'ltr';
  ctx.textAlign = rtl ? 'right' : 'left';
  const x = rtl ? box.x + box.w : box.x;
  const step = r.size * opts.lh;
  const startY = opts.anchor === 'bottom' ? box.y + box.h - (r.lines.length - 1) * step - r.size * 0.12 : box.y + r.size * 0.86;
  r.lines.forEach((l, i) => ctx.fillText(l, x, startY + i * step));
  ctx.direction = 'ltr'; ctx.textAlign = 'left';
  return r;
}

function label(ctx, str, x, y, color, { size = 11.5, align = 'left', spacing = 1.6, alpha = 1, w = 500, maxW = 0 } = {}) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.font = F.cond(size, w); ctx.textAlign = align;
  if ('letterSpacing' in ctx) ctx.letterSpacing = spacing + 'px';
  if (maxW && ctx.measureText(str).width > maxW) { while (str.length > 4 && ctx.measureText(str + '\u2026').width > maxW) str = str.slice(0, -1); str += '\u2026'; }
  ctx.fillText(str, x, y); ctx.restore();
}

function markAt(ctx, x, y, c, bg) {
  ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
  ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(x, y, 2.6, 0, 7); ctx.fill();
}

let noiseCanvas = null;
function grain(ctx, dark) {
  if (!noiseCanvas) {
    noiseCanvas = document.createElement('canvas'); noiseCanvas.width = noiseCanvas.height = 128;
    const c = noiseCanvas.getContext('2d'); const d = c.createImageData(128, 128);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    c.putImageData(d, 0, 0);
  }
  ctx.save(); ctx.globalAlpha = dark ? 0.07 : 0.09; ctx.globalCompositeOperation = 'overlay';
  ctx.fillStyle = ctx.createPattern(noiseCanvas, 'repeat'); ctx.fillRect(0, 0, 400, 400); ctx.restore();
  // ring wear: an uneven pale ring where the record pressed through the sleeve
  ctx.save(); ctx.lineWidth = 9; ctx.strokeStyle = dark ? '#ffffff' : '#000000';
  const segs = [0.05, 0.035, 0.06, 0.02, 0.045, 0.03, 0.055, 0.025];
  segs.forEach((a, i) => { ctx.globalAlpha = a; ctx.beginPath(); ctx.arc(200, 200, 176, (i / segs.length) * Math.PI * 2, ((i + 1) / segs.length) * Math.PI * 2); ctx.stroke(); });
  ctx.restore();
  // soft light from the top left
  const g = ctx.createLinearGradient(0, 0, 400, 400);
  g.addColorStop(0, 'rgba(255,255,255,.07)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.08)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 400, 400);
}

const two = n => String(n).padStart(2, '0');

/*
  p: { title, month (1-12), theme, sleeve, id? }
  opts: { host } prints "made at <host>" along the foot
*/
export function drawPressing(canvas, p, { host = '' } = {}) {
  const ctx = canvas.getContext('2d');
  const s = canvas.width / 400;
  const t = THEMES[p.theme] || THEMES.coral;
  const title = (p.title || '').trim() || 'Your best moment';
  const rtl = isRTL(title);
  const up = title.toLocaleUpperCase();
  const mon = MONTHS[(p.month || 1) - 1] || 'JAN';
  const cat = p.id && !String(p.id).startsWith('local-') ? 'VP-' + String(p.id).replace(/-/g, '').slice(0, 5).toUpperCase() : (p.id ? 'VP-PENDING' : 'VP-PREVIEW');
  const hostLine = host ? 'MADE AT ' + host.toUpperCase() : '';
  // p.listen = { kind: 'BOOK' | 'PODCAST', who: 'AUTHOR OR SHOW', num: '03', cat: 'NH-BK-03' } draws a listening cover
  const L = p.listen || null;
  const Lwho = L ? String(L.who || '').toLocaleUpperCase() : '';
  const catX = L ? L.cat : cat, footX = L ? 'LISTENED IN 2026' : (hostLine || 'ONE OF ONE');
  const big = L ? L.num : two(p.month || 1);
  ctx.setTransform(s, 0, 0, s, 0, 0);
  ctx.clearRect(0, 0, 400, 400);
  let dark = false;

  if (p.sleeve === 'disc') {
    dark = true;
    const bg = t.dark, fg = t.light;
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 400, 400);
    ctx.fillStyle = t.a500; ctx.beginPath(); ctx.arc(258, 150, 126, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,.16)'; ctx.lineWidth = 0.8;
    for (let r = 52; r < 122; r += 5) { ctx.beginPath(); ctx.arc(258, 150, r, 0, 7); ctx.stroke(); }
    ctx.fillStyle = fg; ctx.beginPath(); ctx.arc(258, 150, 40, 0, 7); ctx.fill();
    ctx.fillStyle = bg; ctx.beginPath(); ctx.arc(258, 150, 4, 0, 7); ctx.fill();
    label(ctx, L ? L.kind : mon + ' 2026', 24, 44, fg, {});
    label(ctx, L ? Lwho : 'MY 2026 ON VINYL', 24, 60, fg, { alpha: .6, maxW: L ? 110 : 0 });
    ctx.save(); ctx.font = F.wide(22); ctx.fillStyle = t.dark; ctx.textAlign = 'center'; ctx.fillText(big, 258, 158); ctx.restore();
    textBlock(ctx, up, { x: 24, y: 288, w: 352, h: 70 }, { font: F.serif, max: 64, min: 16, lh: 0.95, anchor: 'bottom' }, fg, rtl);
    ctx.fillStyle = fg; ctx.globalAlpha = .25; ctx.fillRect(24, 362, 352, 0.8); ctx.globalAlpha = 1;
    markAt(ctx, 31, 377, fg, bg); label(ctx, catX, 44, 381, fg, { size: 11 }); label(ctx, footX, 376, 381, fg, { size: 9, align: 'right', alpha: .75, spacing: .7, maxW: 264 });
  } else if (p.sleeve === 'grid') {
    dark = true;
    const bg = t.a600, fg = '#fffcf5';
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 400, 400);
    ctx.strokeStyle = 'rgba(255,252,245,.28)'; ctx.lineWidth = 0.8;
    [112, 200, 288].forEach(x => { ctx.beginPath(); ctx.moveTo(x, 24); ctx.lineTo(x, 356); ctx.stroke(); });
    [112, 200].forEach(y => { ctx.beginPath(); ctx.moveTo(24, y); ctx.lineTo(376, y); ctx.stroke(); });
    ctx.save(); ctx.font = F.wide(92); ctx.fillStyle = fg; ctx.textAlign = 'right'; ctx.fillText(big, 380, 100); ctx.restore();
    label(ctx, L ? L.kind : mon, 24, 44, fg, {}); label(ctx, '2026', 24, 60, fg, { alpha: .7 });
    label(ctx, L ? Lwho : 'BEST MOMENT', 120, 132, fg, { alpha: .7, maxW: L ? 250 : 0 });
    textBlock(ctx, up, { x: 24, y: 212, w: 352, h: 136 }, { font: F.wide, max: 52, min: 14, lh: 1.02 }, fg, rtl);
    markAt(ctx, 31, 377, fg, bg); label(ctx, catX, 44, 381, fg, { size: 11 }); label(ctx, footX, 376, 381, fg, { size: 9, align: 'right', alpha: .8, spacing: .7, maxW: 264 });
  } else if (p.sleeve === 'stripe') {
    const bg = t.light, ink = '#1b1915';
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 400, 400);
    [[t.a400, 0], [t.a500, 26], [t.a600, 52]].forEach(([c, o], i) => { ctx.fillStyle = c; ctx.fillRect(o, 40 + i * 34, 400 - o, 26); });
    ctx.fillStyle = t.dark; ctx.fillRect(78, 142, 322, 8);
    label(ctx, L ? L.kind + ' \u00b7 ' + Lwho : mon + ' \u00b7 2026', 24, 28, ink, { alpha: .8, maxW: L ? 352 : 0 });
    textBlock(ctx, up, { x: 24, y: 176, w: 352, h: 156 }, { font: s2 => F.cond(s2, 600), max: 88, min: 16, lh: 0.94 }, ink, rtl);
    ctx.fillStyle = ink; ctx.globalAlpha = .2; ctx.fillRect(24, 362, 352, 0.8); ctx.globalAlpha = 1;
    markAt(ctx, 31, 377, ink, bg); label(ctx, catX, 44, 381, ink, { size: 11 }); label(ctx, footX, 376, 381, ink, { size: 9, align: 'right', alpha: .7, spacing: .7, maxW: 264 });
  } else {
    // bulletin
    const bg = t.light, ink = '#1b1915';
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 400, 400);
    ctx.fillStyle = t.a600; ctx.fillRect(24, 24, 352, 4);
    label(ctx, L ? L.kind : 'MY 2026 ON VINYL', 24, 50, ink, {}); label(ctx, L ? '2026' : mon, 376, 50, ink, { align: 'right' });
    textBlock(ctx, up, { x: 24, y: 70, w: 352, h: 214 }, { font: F.serif, max: 118, min: 18, lh: 0.9 }, ink, rtl);
    ctx.fillStyle = ink; ctx.globalAlpha = .25; ctx.fillRect(24, 300, 352, 0.8); ctx.globalAlpha = 1;
    ctx.save(); ctx.font = F.wide(46); ctx.fillStyle = t.a600; ctx.fillText(big, 20, 354); ctx.restore();
    label(ctx, L ? Lwho : 'BEST MOMENT OF THE YEAR', 376, 326, ink, { align: 'right', alpha: .7, maxW: L ? 250 : 0 });
    markAt(ctx, 31, 377, ink, bg); label(ctx, catX, 44, 381, ink, { size: 11 }); label(ctx, footX, 376, 381, ink, { size: 9, align: 'right', alpha: .7, spacing: .7, maxW: 264 });
  }
  grain(ctx, dark);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
}

export function describePressing(p) {
  const t = THEMES[p.theme] || THEMES.coral;
  const sl = SLEEVES.find(x => x.id === p.sleeve) || SLEEVES[0];
  return `Visitor record: "${p.title}", ${MONTHS_LONG[(p.month || 1) - 1]} 2026. ${t.name} ${sl.name.toLowerCase()} cover.`;
}
