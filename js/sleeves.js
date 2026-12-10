/*
  Sleeve art. Seven hand-set sleeves on one label, drawn as SVG on a 400 x 400 grid.
  Shared label system: catalog number + side/track in Barlow Condensed along the foot,
  the label mark (a small record) beside it, paper grain + ring wear added in CSS (.sleeve).
*/
import { THEMES, RECORDS } from '../data/moments.js?v=20';
/* "No. 3 of 7": position in the collection (display only) */
const recNo = rec => Math.max(1, RECORDS.findIndex(r => r.id === rec.id) + 1);
import { esc } from './util.js?v=20';

let uidN = 0;
const U = () => 's' + (++uidN);

function rng(seed) { let s = seed % 2147483647; if (s <= 0) s += 2147483646; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

const SVG = (inner, { label = '', cls = '' } = {}) =>
  `<svg class="sv ${cls}" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true" focusable="false"'} preserveAspectRatio="xMidYMid meet">${inner}</svg>`;

/* the label mark: a tiny record */
const mark = (x, y, c, bg) => `<g transform="translate(${x} ${y})"><circle r="7" fill="${c}"/><circle r="2.6" fill="${bg}"/><circle r=".9" fill="${c}"/></g>`;

const foot = (rec, c, bg, y = 380, opacity = 1) => `<g class="tc" font-size="11" fill="${c}" opacity="${opacity}">
  ${mark(31, y - 4, c, bg)}<text x="44" y="${y}" letter-spacing="1.3">${rec.cat}</text>
  <text x="376" y="${y}" text-anchor="end" letter-spacing="1.3">NO. ${recNo(rec)} OF ${RECORDS.length}</text></g>`;

// a light cover (paper) takes the photo more faintly so the type on it stays readable
const isLightHex = c => { const m = /^#?([0-9a-f]{6})$/i.exec(c || ''); if (!m) return false; const v = parseInt(m[1], 16); return (0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255)) > 150; };
function photoLayer(rec, t) {
  if (!rec.photo) return '';
  const id = U(), light = isLightHex(t.cover);
  return `<filter id="${id}"><feColorMatrix type="saturate" values="0"/><feComponentTransfer><feFuncR type="linear" slope="1.1"/><feFuncG type="linear" slope="1.1"/><feFuncB type="linear" slope="1.1"/></feComponentTransfer></filter>
  <image href="${esc(rec.photo)}" x="0" y="0" width="400" height="400" preserveAspectRatio="xMidYMid slice" filter="url(#${id})" opacity="${light ? .26 : .55}"/>
  <rect width="400" height="400" fill="${t.cover}" opacity=".55" style="mix-blend-mode:multiply"/>`;
}

/* ---------------- 01 THE FAMILY BRACKET: Swiss, bracket tree in hairlines ---------------- */
function bracket(rec, t) {
  const ink = '#1b1915', paper = t.cover, acc = t.a600;
  const top = 206, gap = 19.5, xs = [24, 58, 90, 120, 150, 172];
  let thin = '', hot = '';
  const side = (flip) => {
    const X = x => (flip ? 400 - x : x);
    let ys = Array.from({ length: 8 }, (_, i) => top + i * gap);
    let d = '';
    ys.forEach(y => { d += `M${X(xs[0])} ${y}H${X(xs[1])}`; });
    let hl = flip ? 2 : 5; let hd = '';
    if (true) { const y = ys[hl]; hd += `M${X(xs[0])} ${y}H${X(xs[1])}`; }
    for (let r = 1; r <= 3; r++) {
      const next = [];
      for (let i = 0; i < ys.length; i += 2) {
        const a = ys[i], b = ys[i + 1], m = (a + b) / 2;
        d += `M${X(xs[r])} ${a}V${b}M${X(xs[r])} ${m}H${X(xs[r + 1])}`;
        if (hl === i || hl === i + 1) { hd += `M${X(xs[r])} ${ys[hl]}V${m}H${X(xs[r + 1])}`; }
        next.push(m);
      }
      hl = Math.floor(hl / 2); ys = next;
    }
    d += `M${X(xs[4])} ${ys[0]}H${X(xs[5])}`;
    if (!flip) hd += `M${X(xs[4])} ${ys[0]}H${X(xs[5])}`;
    thin += d; if (!flip) hot += hd;
  };
  side(false); side(true);
  const cy = top + 3.5 * gap;
  // seed names as short rules (no invented teams): tiny tick lines at each entrant
  const ticks = Array.from({ length: 8 }, (_, i) => `M${xs[0]} ${top + i * gap - 4}h14M${400 - xs[0] - 14} ${top + i * gap - 4}h14`).join('');
  return `<rect width="400" height="400" fill="${paper}"/>${photoLayer(rec, t)}
  <rect x="24" y="24" width="352" height="3" fill="${acc}"/>
  <g class="tc" font-size="11.5" fill="${ink}" letter-spacing="1.6"><text x="24" y="48">MARCH MADNESS</text><text x="376" y="48" text-anchor="end">2026</text></g>
  <text class="ts" x="21" y="118" font-size="58" fill="${ink}" letter-spacing=".5">THE FAMILY</text>
  <text class="ts" x="19" y="180" font-size="74" fill="${acc}" letter-spacing=".5">BRACKET</text>
  <path d="${thin}" stroke="${ink}" stroke-width=".9" fill="none" opacity=".78"/>
  <path d="${hot}" stroke="${acc}" stroke-width="2.2" fill="none" stroke-linecap="square"/>
  <rect x="172" y="${cy - 13}" width="56" height="26" fill="${ink}"/>
  <text class="tc" x="200" y="${cy + 4}" font-size="11" text-anchor="middle" fill="${paper}" letter-spacing="1.6">LIVE</text>
  <circle cx="221" cy="${cy}" r="2.2" fill="${t.a500}"/>
  ${foot(rec, ink, paper)}`;
}

/* ---------------- 02 SOLD: rubber stamp + price tag ---------------- */
function sold(rec, t) {
  const bg = t.cover, cream = '#f3e7dc';
  const r = rng(22); const mid = U();
  let specks = '';
  for (let i = 0; i < 70; i++) specks += `<circle cx="${(70 + r() * 260).toFixed(1)}" cy="${(130 + r() * 165).toFixed(1)}" r="${(0.6 + r() * 2.1).toFixed(2)}"/>`;
  for (let i = 0; i < 14; i++) { const x = 70 + r() * 260, y = 130 + r() * 165; specks += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(6 + r() * 18).toFixed(1)}" height="${(0.8 + r() * 1.2).toFixed(1)}" transform="rotate(${(-12 + r() * 10).toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; }
  return `<rect width="400" height="400" fill="${bg}"/>${photoLayer(rec, t)}
  <mask id="${mid}" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="400"><rect width="400" height="400" fill="#fff"/><g fill="#000">${specks}</g></mask>
  <g class="tc" fill="${cream}" font-size="11.5" letter-spacing="1.8"><text x="24" y="40">LYDS SKIN BAR</text><text x="24" y="56" opacity=".62">CO-FOUNDED WITH LYDIA</text></g>
  <path d="M318 0 C 318 22, 312 40, 316 61" stroke="${cream}" stroke-width=".9" fill="none" opacity=".7"/>
  <g transform="rotate(9 318 64)">
    <path d="M288 72 L300 60 H336 L348 72 V130 H288 Z" fill="${cream}"/>
    <circle cx="318" cy="68" r="3.2" fill="${bg}"/>
    <text class="ts" x="318" y="104" font-size="30" text-anchor="middle" fill="${bg}">5.0</text>
    <text class="tc" x="318" y="120" font-size="8.4" text-anchor="middle" fill="${bg}" letter-spacing=".6">230 REVIEWS</text>
  </g>
  <g mask="url(#${mid})" opacity=".93"><g transform="rotate(-8 200 214)">
    <rect x="72" y="146" width="256" height="136" rx="12" fill="none" stroke="${cream}" stroke-width="5"/>
    <rect x="82" y="156" width="236" height="116" rx="6" fill="none" stroke="${cream}" stroke-width="1.4"/>
    <text class="tw" x="200" y="232" font-size="64" text-anchor="middle" fill="${cream}" letter-spacing="1">SOLD</text>
    <path d="M104 247 H296" stroke="${cream}" stroke-width="1.2"/>
    <text class="tc" x="200" y="264" font-size="13.5" text-anchor="middle" fill="${cream}" letter-spacing="4">MAY \u00b7 2026</text>
  </g></g>
  <text class="tc" x="24" y="346" font-size="11.5" fill="${cream}" letter-spacing="1.8" opacity=".72">AUG 2022 TO MAY 2026</text>
  <path d="M24 358 H376" stroke="${cream}" stroke-width=".8" opacity=".3"/>
  ${foot(rec, cream, bg)}`;
}

/* ---------------- 03 70.3: the course drawn to scale ---------------- */
function boulder(rec, t) {
  const bg = t.cover, fg = t.light, acc = t.a400;
  const k = 352 / 56; // px per mile
  const bars = [['SWIM', 1.2, '1.2 MI'], ['BIKE', 56, '56 MI'], ['RUN', 13.1, '13.1 MI']];
  let g = '';
  bars.forEach(([n, mi, lab], i) => {
    const y = 214 + i * 38;
    g += `<text class="tc" x="24" y="${y}" font-size="11.5" fill="${fg}" letter-spacing="1.6" opacity=".8">${n}</text>
    <text class="tc" x="${24 + mi * k + (mi > 40 ? 0 : 6)}" y="${y + (mi > 40 ? 0 : 16.5)}" font-size="11.5" fill="${fg}" letter-spacing="1.2" ${mi > 40 ? 'text-anchor="end"' : ''}>${lab}</text>
    <rect x="24" y="${y + 7}" width="${(mi * k).toFixed(2)}" height="11" fill="${acc}"/>`;
  });
  let ticks = '';
  for (let m = 0; m <= 56; m += 2) { const x = 24 + m * k; ticks += `M${x.toFixed(2)} 334v${m % 10 === 0 ? 7 : 3.5}`; }
  ticks += `M${24 + 56 * k} 334v7`;
  const nums = [0, 10, 20, 30, 40].map(m => `<text x="${24 + m * k}" y="353" text-anchor="${m ? 'middle' : 'start'}">${m}</text>`).join('');
  return `<rect width="400" height="400" fill="${bg}"/>${photoLayer(rec, t)}
  <text class="ts" x="16" y="160" font-size="166" fill="${fg}" letter-spacing="-2">70.3</text>
  <g class="tc" font-size="11.5" fill="${fg}" letter-spacing="1.8"><text x="376" y="40" text-anchor="end">IRONMAN 70.3</text><text x="376" y="56" text-anchor="end" opacity=".62">BOULDER \u00b7 JUN 2026</text></g>
  ${g}
  <path d="M24 334H376${ticks}" stroke="${fg}" stroke-width=".8" fill="none" opacity=".55"/>
  <g class="tc" font-size="9" fill="${fg}" opacity=".55" letter-spacing=".6">${nums}<text x="376" y="353" text-anchor="end">56</text><text x="376" y="196" text-anchor="end" font-size="9.5" letter-spacing="1.4">MILES, DRAWN TO SCALE</text></g>
  ${foot(rec, fg, bg)}`;
}

/* ---------------- 04 SUMMER AT EY: ledger paper + audit tick marks ---------------- */
function ey(rec, t) {
  const paper = t.cover, ink = '#2b2213', rule = '#d6c08c', red = '#b0402e';
  let rules = '';
  for (let y = 128; y <= 330; y += 22) rules += `M0 ${y}H400`;
  const tick = (x, y) => `<path d="M${x} ${y - 5} l4.2 5.6 l8.6 -13" stroke="${red}" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const circleTick = (x, y) => `<circle cx="${x + 6}" cy="${y - 5}" r="8.5" stroke="${red}" stroke-width="1.4" fill="none"/>${tick(x + 0.5, y + 1)}`;
  const caret = (x, y) => `<path d="M${x} ${y} l5 -9 l5 9" stroke="${red}" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  const rows = [['JUN', 'Assurance intern, Salt Lake City', 172], ['JUL', 'Assurance intern, Salt Lake City', 194], ['AUG', 'Assurance intern, Salt Lake City', 216]];
  let rr = '';
  rows.forEach(([m, d, y], i) => {
    rr += `<text class="tc" x="78" y="${y - 4}" font-size="13" fill="${ink}" letter-spacing="1.2">${m}</text>
    <text class="tb" x="114" y="${y - 4}" font-size="12.5" fill="${ink}" opacity=".78" font-style="italic">${d}</text>
    <text class="tc" x="332" y="${y - 4}" font-size="13" fill="${ink}" text-anchor="end">1</text>
    ${i === 1 ? circleTick(346, y - 3) : tick(347, y - 3)}`;
  });
  return `<rect width="400" height="400" fill="${paper}"/>${photoLayer(rec, t)}
  <path d="${rules}" stroke="${rule}" stroke-width=".8" opacity=".85"/>
  <path d="M62 102V360M66 102V360" stroke="${red}" stroke-width=".8" opacity=".55"/>
  <path d="M300 102V360M340 102V360" stroke="${rule}" stroke-width=".8"/>
  <path d="M0 106H400" stroke="${ink}" stroke-width="1.2" opacity=".75"/>
  <text class="ts" x="22" y="68" font-size="52" fill="${ink}">SUMMER AT EY</text>
  <g class="tc" font-size="11" fill="${ink}" letter-spacing="1.6" opacity=".7"><text x="24" y="92">ASSURANCE \u00b7 SALT LAKE CITY</text><text x="376" y="92" text-anchor="end">JUN TO AUG 2026</text></g>
  <g class="tc" font-size="10" fill="${ink}" letter-spacing="1.4" opacity=".55"><text x="78" y="122">MONTH</text><text x="332" y="122" text-anchor="end">MO.</text></g>
  ${rr}
  <path d="M306 224H334" stroke="${ink}" stroke-width="1"/>
  <text class="tc" x="78" y="256" font-size="13" fill="${ink}" letter-spacing="1.2">TOTAL</text>
  <text class="ts" x="332" y="258" font-size="26" fill="${ink}" text-anchor="end">3</text>
  <path d="M306 263H334M306 267H334" stroke="${ink}" stroke-width="1"/>
  ${caret(345, 256)}
  <text class="tb" x="78" y="298" font-size="12.5" fill="${red}" font-style="italic">Next: full time, EY Los Angeles</text>
  <path d="M286 294 h24 m-6 -5 l6 5 l-6 5" stroke="${red}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  ${foot(rec, ink, paper)}`;
}

/* ---------------- 05 MAYFLOWER: blueprint sheet with title block ---------------- */
function mayflower(rec, t) {
  const bg = t.cover, w = '#eef3ff';
  let grid = '';
  for (let i = 16; i < 400; i += 16) grid += `M${i} 0V400M0 ${i}H400`;
  // outer wall with window gaps (top wall) and door gap (bottom wall)
  const walls = 'M48 70H84M140 70H212M262 70H352V286H232M196 286H48V70';
  const inner = 'M176 70V150M176 186V214H48M260 70V128M260 164V214H300M330 214H352M176 214V286';
  const win = (x1, x2, y) => `M${x1} ${y - 3}H${x2}M${x1} ${y}H${x2}M${x1} ${y + 3}H${x2}`;
  return `<rect width="400" height="400" fill="${bg}"/>${photoLayer(rec, t)}
  <path d="${grid}" stroke="${w}" stroke-width=".5" opacity=".1"/>
  <g class="tc" font-size="11.5" fill="${w}" letter-spacing="1.8"><text x="24" y="40">AI + OPERATIONS</text><text x="24" y="56" opacity=".62">CONSULTANT</text><text x="376" y="40" text-anchor="end">SHEET B1</text><text x="376" y="56" text-anchor="end" opacity=".62">AUG 2026</text></g>
  <g transform="translate(24 80) scale(.86) translate(-48 -44)">
  <g stroke="${w}" fill="none" stroke-linecap="square">
    <path d="${walls}" stroke-width="5"/>
    <path d="${inner}" stroke-width="2.6"/>
    <path d="${win(84, 140, 70)}${win(212, 262, 70)}" stroke-width=".9"/>
    <path d="M196 286 A36 36 0 0 1 232 250 M232 286V250" stroke-width=".9" opacity=".85"/>
    <path d="M176 150 A36 36 0 0 1 212 186 M176 186H212" stroke-width=".9" opacity=".85"/>
    <path d="M260 128 A36 36 0 0 0 224 164" stroke-width=".9" opacity=".85"/>
    <path d="M300 214 A30 30 0 0 1 330 184 M330 214V184" stroke-width=".9" opacity=".85"/>
    <path d="M48 50H352M48 44V56M176 44V56M260 44V56M352 44V56" stroke-width=".9" opacity=".75"/>
    <path d="M370 70V286M364 70H376M364 214H376M364 286H376" stroke-width=".9" opacity=".75"/>
  </g>
  <g fill="${w}" opacity=".9"><path d="M48 50l6 -2.4v4.8zM352 50l-6 -2.4v4.8zM176 50l-6 -2.4v4.8zM176 50l6 -2.4v4.8zM260 50l-6 -2.4v4.8zM260 50l6 -2.4v4.8z"/></g>
  <g class="tc" font-size="12.5" fill="${w}" letter-spacing="1.8" text-anchor="middle">
    <text x="112" y="146">TAKEOFF</text><text x="218" y="118">KEYSTONE</text><text x="306" y="142">OPS</text><text x="112" y="254">STUDIO</text><text x="294" y="256">ENTRY</text>
  </g>
  </g>
  <g transform="translate(350 118)" stroke="${w}" fill="none"><circle r="12" stroke-width=".8" opacity=".8"/><path d="M0 -9.5 L4.4 5.4 L0 2.2 L-4.4 5.4Z" fill="${w}" stroke="none"/></g>
  <text class="tc" x="350" y="148" font-size="9" fill="${w}" text-anchor="middle" letter-spacing="1.2" opacity=".8">N</text>
  <path d="M24 298H376" stroke="${w}" stroke-width=".8" opacity=".35"/>
  <text class="ts" x="21" y="347" font-size="56" fill="${w}" letter-spacing=".5">MAYFLOWER</text>
  <path d="M24 358H376" stroke="${w}" stroke-width=".8" opacity=".3"/>
  ${foot(rec, w, bg)}`;
}
/* ---------------- 06 THIRTY BUILDS: Swiss grid of thirty small records ---------------- */
function thirty(rec, t) {
  const bg = t.cover, fg = t.light, acc = t.a400;
  let g = '';
  for (let r = 0; r < 6; r++) for (let c = 0; c < 5; c++) {
    const x = 196 + c * 40, y = 124 + r * 38.4;
    g += `<g transform="translate(${x} ${y})"><circle r="14" fill="${acc}"/><circle r="10" fill="none" stroke="${bg}" stroke-width=".5" opacity=".45"/><circle r="5" fill="${fg}"/><circle r="1.3" fill="${bg}"/></g>`;
  }
  return `<rect width="400" height="400" fill="${bg}"/>${photoLayer(rec, t)}
  <path d="M176 24V356M24 98H376" stroke="${fg}" stroke-width=".8" opacity=".22"/>
  <text class="tw" x="20" y="84" font-size="78" fill="${fg}" letter-spacing="-1">30</text>
  <g class="tc" font-size="11.5" fill="${fg}" letter-spacing="1.8"><text x="376" y="44" text-anchor="end">ALL YEAR</text><text x="376" y="60" text-anchor="end" opacity=".62">2026</text></g>
  <text class="ts" x="22" y="150" font-size="44" fill="${fg}">THIRTY</text>
  <text class="ts" x="22" y="192" font-size="44" fill="${acc}">BUILDS</text>
  <g class="tc" font-size="11" fill="${fg}" letter-spacing="1.4" opacity=".72"><text x="24" y="250">FROM GOLFLIVE</text><text x="24" y="266">AND RULLO</text><text x="24" y="282">TO COUGAR VAULT</text></g>
  ${g}
  ${foot(rec, fg, bg)}`;
}

/* ---------------- 07 MONTANA 140.6: unpressed kraft, one contour line ---------------- */
function montana(rec, t) {
  const bg = t.cover, ink = t.dark, acc = t.a600;
  const line = 'M24 300 C 44 296, 56 288, 72 284 S 96 270, 110 272 S 130 250, 142 246 S 160 252, 170 236 S 190 204, 202 200 S 222 186, 232 172 S 246 164, 252 168 S 266 186, 278 192 S 296 214, 310 222 S 330 238, 344 248 S 366 262, 376 266';
  return `<rect width="400" height="400" fill="${bg}"/>${photoLayer(rec, t)}
  <rect x="10" y="10" width="380" height="380" fill="none" stroke="${ink}" stroke-width=".6" opacity=".22" stroke-dasharray="2 3"/>
  <text class="ts" x="22" y="78" font-size="62" fill="${ink}">MONTANA</text>
  <text class="ts" x="22" y="128" font-size="44" fill="${acc}" font-style="italic">140.6</text>
  <path d="${line}" stroke="${ink}" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <path d="M246 165V144" stroke="${ink}" stroke-width=".8" stroke-dasharray="2 2.5"/>
  <circle cx="246" cy="165" r="2.6" fill="${ink}"/>
  <g class="tc" font-size="11" fill="${ink}" letter-spacing="1.6" opacity=".75"><text x="24" y="330">2.4 SWIM \u00b7 112 BIKE \u00b7 26.2 RUN</text></g>
  <g transform="rotate(-6 312 102)">
    <circle cx="312" cy="96" r="46" fill="${t.a400}"/>
    <circle cx="312" cy="96" r="41" fill="none" stroke="${ink}" stroke-width=".7" opacity=".5"/>
    <text class="tc" x="312" y="84" font-size="11" text-anchor="middle" fill="${ink}" letter-spacing="1.8">COMING</text>
    <text class="ts" x="312" y="110" font-size="26" text-anchor="middle" fill="${ink}">AUG 15</text>
    <text class="tc" x="312" y="125" font-size="10.5" text-anchor="middle" fill="${ink}" letter-spacing="2">2027</text>
  </g>
  <g transform="rotate(-4 120 356)" opacity=".7"><rect x="24" y="342" width="148" height="24" fill="none" stroke="${acc}" stroke-width="1.4"/><text class="tc" x="98" y="359" font-size="11.5" text-anchor="middle" fill="${acc}" letter-spacing="2.2">IN TRAINING</text></g>
  <g class="tc" font-size="11" fill="${ink}"><text x="376" y="380" text-anchor="end" letter-spacing="1.3">${rec.cat} \u00b7 NO. ${recNo(rec)} OF ${RECORDS.length}</text></g>`;
}

const LAYOUTS = { bracket, sold, boulder, ey, mayflower, thirty, montana };

export function sleeveSVG(rec, { label = false } = {}) {
  const t = THEMES[rec.theme];
  const fn = LAYOUTS[rec.id] || thirty;
  return SVG(fn(rec, t), { label: label ? rec.alt : '' });
}

/* sleeve element: SVG + CSS paper grain, lighting and ring wear */
export function sleeveHTML(rec, opts = {}) {
  const t = THEMES[rec.theme];
  const light = ['bracket', 'ey', 'montana'].includes(rec.id);
  return `<div class="sleeve ${light ? 'is-light' : 'is-dark'}" data-id="${esc(rec.id)}" style="--cover:${t.cover}">${sleeveSVG(rec, opts)}</div>`;
}

/* center label for the vinyl: title on a curve */
export function labelSVG(rec) {
  const t = THEMES[rec.theme]; const id = U();
  if (rec.unpressed) {
    return `<svg class="lbl" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="100" fill="#efe6d6"/>
    <circle cx="100" cy="100" r="92" fill="none" stroke="${t.dark}" stroke-width=".8" opacity=".25" stroke-dasharray="3 4"/>
    <text class="tc" x="100" y="70" font-size="13" text-anchor="middle" fill="${t.dark}" letter-spacing="2.4" opacity=".7">COMING</text>
    <text class="ts" x="100" y="148" font-size="22" text-anchor="middle" fill="${t.a600}" font-style="italic">Aug 15, 2027</text>
    <circle class="hole" cx="100" cy="100" r="6"/></svg>`;
  }
  const lc = rec.id === 'ey' || rec.id === 'bracket' ? t.a500 : rec.id === 'thirty' ? t.a400 : t.a600;
  const ink = rec.id === 'thirty' || rec.id === 'ey' ? '#1b1915' : t.light;
  return `<svg class="lbl" viewBox="0 0 200 200" aria-hidden="true">
  <defs><path id="${id}a" d="M100 100 m-70 0 a70 70 0 1 1 140 0"/><path id="${id}b" d="M100 100 m-78 0 a78 78 0 0 0 156 0"/></defs>
  <circle cx="100" cy="100" r="100" fill="${lc}"/>
  <circle cx="100" cy="100" r="94" fill="none" stroke="${ink}" stroke-width=".6" opacity=".4"/>
  <text class="tc" font-size="17" fill="${ink}" letter-spacing="2.6"><textPath href="#${id}a" startOffset="50%" text-anchor="middle">${esc(rec.title.toUpperCase())}</textPath></text>
  <text class="tc" font-size="10" fill="${ink}" letter-spacing="2" opacity=".75"><textPath href="#${id}b" startOffset="50%" text-anchor="middle">${rec.cat} \u00b7 33\u2153 RPM \u00b7 STEREO</textPath></text>
  <text class="tc" x="64" y="105" font-size="12" fill="${ink}" text-anchor="middle" letter-spacing="1.5">NO. ${recNo(rec)}</text>
  <text class="tc" x="138" y="105" font-size="12" fill="${ink}" text-anchor="middle" letter-spacing="1.5">OF ${RECORDS.length}</text>
  <circle class="hole" cx="100" cy="100" r="6"/></svg>`;
}

export function vinylHTML(rec, { small = false } = {}) {
  return `<div class="vinyl${rec.unpressed ? ' is-blank' : ''}${small ? ' is-small' : ''}" aria-hidden="true"><div class="disc"><div class="grooves"></div><div class="label">${labelSVG(rec)}</div></div><div class="sheen"></div></div>`;
}

/* coming in 2027: pre-order sleeves */
export function comingSVG(c) {
  const t = THEMES[c.theme];
  let art = '';
  if (c.id === 'baby27') {
    // a small hand-set announcement card on warm cream: one fine rule, nothing else
    const f = U();
    art = `<defs><filter id="${f}" x="-20%" y="-20%" width="140%" height="140%"><feDropShadow dx="0" dy="6" stdDeviation="9" flood-color="#5a3d0a" flood-opacity=".16"/></filter></defs>
    <rect width="400" height="400" fill="${t.cover}"/>
    <g transform="rotate(-1.2 200 196)"><rect x="66" y="60" width="268" height="272" rx="1.5" fill="#fffaf0" filter="url(#${f})"/>
    <text class="tc" x="200" y="110" font-size="11.5" text-anchor="middle" fill="${t.a600}" letter-spacing="3.6">COMING IN 2027</text>
    <text class="ts" x="200" y="184" font-size="60" text-anchor="middle" fill="${t.a600}" font-style="italic">Baby</text>
    <text class="ts" x="200" y="240" font-size="58" text-anchor="middle" fill="${t.dark}" letter-spacing="1">HANSEN</text>
    <path d="M176 266H224" stroke="${t.dark}" stroke-width=".8" opacity=".55"/>
    <text class="tc" x="200" y="294" font-size="12.5" text-anchor="middle" fill="${t.dark}" letter-spacing="3.4" opacity=".8">DUE MAY 2027</text></g>`;
  } else if (c.id === 'montana27') {
    art = `<rect width="400" height="400" fill="${t.cover}"/>
    <path d="M24 290 C 70 286, 96 262, 130 250 S 176 214, 204 196 S 240 160, 252 170 S 300 220, 376 252" stroke="${t.dark}" stroke-width="1.4" fill="none"/>
    <text class="ts" x="24" y="92" font-size="58" fill="${t.dark}">MONTANA</text><text class="ts" x="24" y="140" font-size="44" fill="${t.a600}" font-style="italic">140.6</text>`;
  } else if (c.id === 'grad27') {
    art = `<rect width="400" height="400" fill="${t.dark}"/>
    <g stroke="${t.light}" stroke-width=".8" opacity=".35">${Array.from({ length: 9 }, (_, i) => `<path d="M24 ${170 + i * 18}H376"/>`).join('')}</g>
    <text class="ts" x="24" y="92" font-size="54" fill="${t.light}">GRADUATION</text>
    <text class="tc" x="24" y="128" font-size="13" fill="${t.light}" letter-spacing="2.4" opacity=".8">MASTER OF ACCOUNTANCY \u00b7 BYU</text>
    <text class="tw" x="24" y="330" font-size="64" fill="${t.a400}">MACC</text>`;
  } else {
    art = `<rect width="400" height="400" fill="${t.cover}"/>
    <circle cx="276" cy="238" r="72" fill="${t.a500}"/>
    <rect x="0" y="238" width="400" height="162" fill="${t.cover}"/>
    <g stroke="#2b2213" stroke-width="1" opacity=".55">${Array.from({ length: 6 }, (_, i) => `<path d="M24 ${252 + i * 16}H376"/>`).join('')}</g>
    <path d="M0 238H400" stroke="#2b2213" stroke-width="1.4"/>
    <text class="ts" x="24" y="88" font-size="56" fill="#2b2213">EY</text><text class="ts" x="24" y="140" font-size="56" fill="#2b2213">LOS ANGELES</text>`;
  }
  return SVG(`${art}
  ${`<g class="tc" font-size="11" fill="${c.id === 'grad27' ? t.light : t.dark}" letter-spacing="1.6" opacity=".8"><text x="24" y="382">NH-2027 \u00b7 COMING</text><text x="376" y="382" text-anchor="end">${esc(c.date.toUpperCase())}</text></g>`}`,
  { label: `Coming in 2027: ${c.title}, ${c.date}. ${c.note}.` });
}

/* By the numbers: a square cover for one number, on the same 400 grid and label system as the records.
   Light covers for the paler themes, the record color for coral and cobalt. */
const NUM_LIGHT = { orange: 1, gold: 1, brown: 1, sage: 1, teal: 1 };
export function numberCoverColors(theme) {
  const t = THEMES[theme] || THEMES.coral;
  if (NUM_LIGHT[theme]) return { bg: theme === 'sage' || theme === 'teal' ? t.light : t.cover, ink: t.dark, acc: t.a600, light: true };
  return { bg: t.cover, ink: t.light, acc: t.a400, light: false };
}
const GLYPH = ch => (/[0-9]/.test(ch) ? 0.5 : /[.,]/.test(ch) ? 0.24 : /[A-Z]/.test(ch) ? 0.58 : /\s/.test(ch) ? 0.25 : 0.44);
export function numberFigureSize(fig, maxW = 352, max = 250) {
  const em = [...String(fig)].reduce((a, ch) => a + GLYPH(ch), 0) || 1;
  return Math.round(Math.min(max, maxW / em));
}
/* n: { figure, unit, label, source, theme, art }, i: position (1-based).
   art: optional SVG markup (a drawing from js/watermarks.js) placed behind the figure. */
export function numberSVG(n, i = 1) {
  const c = numberCoverColors(n.theme);
  const fs = numberFigureSize(n.figure);
  const fig = String(i).padStart(2, '0');
  const src = String(n.source || '').toUpperCase();
  const label = String(n.label || '').toUpperCase();
  return SVG(`<rect width="400" height="400" fill="${c.bg}"/>
  <rect x="24" y="24" width="352" height="3" fill="${c.acc}"/>
  <g class="tc" font-size="12" fill="${c.ink}" letter-spacing="2.2"><text x="24" y="52">BY THE NUMBERS</text><text x="376" y="52" text-anchor="end" opacity=".75">FIG. ${fig}</text></g>
  ${n.art || ''}
  <text class="ts num-fig" x="18" y="${Math.round(286 - (250 - fs) * 0.18)}" font-size="${fs}" fill="${c.ink}" letter-spacing="-2">${esc(n.figure)}</text>
  ${n.unit ? `<text class="ts" x="376" y="112" font-size="34" text-anchor="end" fill="${c.acc}" font-style="italic">${esc(n.unit)}</text>` : ''}
  <text class="tc num-lbl" x="24" y="328" font-size="16" fill="${c.ink}" letter-spacing="2.2">${esc(label)}</text>
  <rect x="24" y="352" width="352" height=".8" fill="${c.ink}" opacity=".25"/>
  ${mark(31, 377, c.ink, c.bg)}
  <g class="tc" font-size="11" fill="${c.ink}" letter-spacing="1.6"><text x="44" y="381">NH-2026 \u00b7 FIG. ${fig}</text><text class="num-src" x="376" y="381" text-anchor="end" opacity=".75">${esc(src)}</text></g>`);
}
export function numberSleeveHTML(n, i) {
  const c = numberCoverColors(n.theme);
  return `<div class="sleeve ${c.light ? 'is-light' : 'is-dark'}" style="--cover:${c.bg}">${numberSVG(n, i)}</div>`;
}
