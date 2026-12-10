/* Watermarks for the "By the numbers" cards: a faint drawing behind the figure, in the card's own color.
   A card opts in with `mark: '<name>'` in data/numbers.js. Every drawing is plain SVG drawn here,
   painted with currentColor (the card's accent) and cut with --wm-cut (the card's background), so each
   one reads like a pressed disc: fine grooves, a label ring, a center hole.

   Motion is CSS only (main.css, "Card watermarks"). Parts carry a class that says how they arrive:
     .wm-a     the whole drawing (fade and settle), optionally with a named arrival (wm-slap, wm-roll, wm-rock, wm-heart)
     .wm-draw  a line that draws itself (needs pathLength="1")
     .wm-pop   pops in place
     .wm-grow  grows from its middle, like a level meter
     .wm-drop  drops into place
     .wm-sl / .wm-sr  slides in from the left / right
   --i on a part staggers it. With reduced motion, or before the card is seen, nothing moves:
   the drawing is simply there. */

const VB = 'viewBox="0 0 200 200"';
const CUT = 'var(--wm-cut)';
const f1 = v => +v.toFixed(1);

/* concentric grooves, a label ring and a center hole */
function grooves(cx, cy, r0, r1, step = 5.2, hole = true) {
  let s = `<g fill="none" stroke="${CUT}" stroke-width="1.1" opacity=".55">`;
  for (let r = r0; r <= r1; r += step) s += `<circle cx="${cx}" cy="${cy}" r="${f1(r)}"/>`;
  s += '</g>';
  if (hole) s += `<circle cx="${cx}" cy="${cy}" r="${f1(r0 * .75)}" fill="none" stroke="${CUT}" stroke-width="1.6" opacity=".7"/><circle cx="${cx}" cy="${cy}" r="${f1(Math.max(2, r0 * .15))}" fill="${CUT}"/>`;
  return s;
}
/* a small whole disc */
const disc = (cx, cy, r, extra = '') => `<g ${extra}><circle cx="${cx}" cy="${cy}" r="${r}" fill="currentColor"/>${grooves(cx, cy, r * .42, r - 2, Math.max(2.4, r / 6))}</g>`;
/* point on a circle, angle in degrees, 0 = 12 o'clock, clockwise */
const pt = (cx, cy, r, a) => { const t = (a - 90) * Math.PI / 180; return [f1(cx + r * Math.cos(t)), f1(cy + r * Math.sin(t))]; };
const arc = (cx, cy, r, a0, a1) => { const [x0, y0] = pt(cx, cy, r, a0), [x1, y1] = pt(cx, cy, r, a1); return `M${x0} ${y0}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
const star = (cx, cy, R, r, n = 5) => {
  let d = '';
  for (let k = 0; k < n * 2; k++) { const [x, y] = pt(cx, cy, k % 2 ? r : R, k * 180 / n); d += (k ? 'L' : 'M') + x + ' ' + y; }
  return d + 'Z';
};
const sparkle = (cx, cy, s) => `M${cx} ${cy - s}Q${cx} ${cy} ${cx + s} ${cy}Q${cx} ${cy} ${cx} ${cy + s}Q${cx} ${cy} ${cx - s} ${cy}Q${cx} ${cy} ${cx} ${cy - s}Z`;
const svg = (body, defs = '', arrive = '') => `<svg ${VB} aria-hidden="true" focusable="false">${defs ? `<defs>${defs}</defs>` : ''}<g class="wm-a${arrive ? ' ' + arrive : ''}">${body}</g></svg>`;

/* Fig: new heart. A whole heart cut like a record; arrives with one heartbeat. */
const HEART = 'M100 182C58 152 12 120 12 70C12 38 36 18 64 18C82 18 94 28 100 42C106 28 118 18 136 18C164 18 188 38 188 70C188 120 142 152 100 182Z';
function heart(uid) {
  return svg(`<g class="wm-beat"><g clip-path="url(#${uid})"><path d="${HEART}" fill="currentColor"/>${grooves(100, 94, 22, 104)}</g></g>`,
    `<clipPath id="${uid}"><path d="${HEART}"/></clipPath>`, 'wm-heart');
}

/* Tokens: an audio waveform. Each bar rises like a level meter, left to right. */
function wave() {
  const n = 25, x0 = 16, w = 168 / n;
  let s = '';
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), env = Math.sin(Math.PI * t) ** .8;
    const jit = .45 + .55 * Math.abs(Math.sin(i * 2.17) * Math.cos(i * .73));
    const hgt = Math.max(8, 150 * env * jit);
    s += `<rect class="wm-grow" style="--i:${i}" x="${f1(x0 + i * w + w * .2)}" y="${f1(100 - hgt / 2)}" width="${f1(w * .6)}" height="${f1(hgt)}" rx="${f1(w * .3)}" fill="currentColor"/>`;
  }
  return svg(s + `<line x1="10" y1="100" x2="190" y2="100" stroke="currentColor" stroke-width="1.4" opacity=".6"/>`);
}

/* Pull requests: a branch that leaves the main line and merges back. The commits are small records. */
function merge() {
  return svg(`<g fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round">
      <path class="wm-draw" style="--i:0" pathLength="1" d="M66 24V176"/>
      <path class="wm-draw" style="--i:2" pathLength="1" d="M66 44C66 80 140 66 140 100C140 134 66 120 66 156"/>
    </g>
    ${disc(66, 32, 22, 'class="wm-pop" style="--i:0"')}${disc(140, 100, 30, 'class="wm-pop" style="--i:3"')}${disc(66, 168, 22, 'class="wm-pop" style="--i:5"')}`);
}

/* Flights: a record with a flight path drawn around it and a plane at the end. */
function flight() {
  const plane = 'M0 -13L3 -4L13 2L13 5L3 2L2 9L6 12L6 14L0 12.5L-6 14L-6 12L-2 9L-3 2L-13 5L-13 2L-3 -4Z';
  return svg(`<circle cx="94" cy="112" r="56" fill="currentColor"/>${grooves(94, 112, 18, 54, 4.6)}
    <path class="wm-draw" style="--i:0" pathLength="1" d="M24 170C4 122 28 46 96 30C128 23 150 30 162 42" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-dasharray="1"/>
    <g transform="translate(166 50) rotate(52)"><path class="wm-pop" style="--i:6" d="${plane}" fill="currentColor" transform="scale(1.6)"/></g>`);
}

/* Weddings: two rings, each cut like a record, that slide together and interlock. */
function rings() {
  const ring = (cx, cls) => `<g class="${cls}"><circle cx="${cx}" cy="100" r="50" fill="none" stroke="currentColor" stroke-width="18"/>
    <circle cx="${cx}" cy="100" r="50" fill="none" stroke="${CUT}" stroke-width="1.1" opacity=".6"/>
    <circle cx="${cx}" cy="100" r="44.5" fill="none" stroke="${CUT}" stroke-width="1.1" opacity=".5"/>
    <circle cx="${cx}" cy="100" r="55.5" fill="none" stroke="${CUT}" stroke-width="1.1" opacity=".5"/></g>`;
  return svg(ring(70, 'wm-sl') + ring(130, 'wm-sr'));
}

/* Baby on the way: a crescent moon cut like a record, with two small stars. Rocks once, like a cradle. */
function moon(uid) {
  return svg(`<g mask="url(#${uid})"><circle cx="92" cy="104" r="70" fill="currentColor"/>${grooves(92, 104, 22, 68, 5.2, false)}</g>
    <path class="wm-pop" style="--i:2" d="${sparkle(150, 54, 14)}" fill="currentColor"/>
    <path class="wm-pop" style="--i:4" d="${sparkle(170, 98, 8)}" fill="currentColor"/>`,
    `<mask id="${uid}"><rect width="200" height="200" fill="#fff"/><circle cx="128" cy="78" r="58" fill="#000"/></mask>`, 'wm-rock');
}

/* Projects: a stack of records, dropping on one at a time. */
function stack() {
  let s = '';
  const ys = [150, 118, 86, 54];
  ys.forEach((y, i) => {
    s += `<g class="wm-drop" style="--i:${i}">
      <path d="M22 ${y}V${y + 10}A78 22 0 0 0 178 ${y + 10}V${y}Z" fill="currentColor"/>
      <ellipse cx="100" cy="${y}" rx="78" ry="22" fill="currentColor" stroke="${CUT}" stroke-width="1.4"/>
      <g fill="none" stroke="${CUT}" stroke-width="1.1" opacity=".55">${[66, 56, 46, 36].map(r => `<ellipse cx="100" cy="${y}" rx="${r}" ry="${f1(r * 22 / 78)}"/>`).join('')}</g>
      <ellipse cx="100" cy="${y}" rx="20" ry="5.6" fill="none" stroke="${CUT}" stroke-width="1.6" opacity=".7"/>
      <ellipse cx="100" cy="${y}" rx="3.4" ry="1.2" fill="${CUT}"/></g>`;
  });
  return svg(s);
}

/* Race rings: a record ringed by the race, one arc per leg, sized by its share of the distance.
   done = the 70.3 I raced (solid arcs). Otherwise the 140.6 still to go (hollow track, a start dot). */
function legs(parts, done) {
  const total = parts.reduce((a, b) => a + b, 0), gap = 7, R = 84, min = 10;
  // give tiny legs (the swim) enough room to be seen
  const raw = parts.map(p => (p / total) * (360 - gap * parts.length));
  const extra = raw.reduce((a, v) => a + Math.max(0, min - v), 0), big = raw.reduce((a, v) => a + (v > min ? v : 0), 0);
  const ang = raw.map(v => (v < min ? min : v - (v / big) * extra));
  let a = gap / 2, s = `<circle cx="100" cy="100" r="62" fill="currentColor"/>${grooves(100, 100, 18, 60, 4.8)}`;
  ang.forEach((v, i) => {
    const d = arc(100, 100, R, a, a + v);
    s += done
      ? `<path class="wm-draw" style="--i:${i * 2}" pathLength="1" d="${d}" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="butt"/>`
      : `<path class="wm-draw" style="--i:${i * 2}" pathLength="1" d="${d}" fill="none" stroke="currentColor" stroke-width="13"/><path d="${d}" fill="none" stroke="${CUT}" stroke-width="8"/>`;
    a += v + gap;
  });
  if (!done) { const [x, y] = pt(100, 100, R, gap / 2 - 3); s += `<circle class="wm-pop" style="--i:1" cx="${x}" cy="${y}" r="9" fill="currentColor"/>`; }
  return svg(s);
}

/* Business sold: a round sticker with a scalloped edge, the kind slapped on a record's shrink wrap. */
function sticker() {
  let d = '';
  const n = 22;
  for (let k = 0; k < n; k++) {
    const [x0, y0] = pt(100, 100, 78, (k * 360) / n), [xc, yc] = pt(100, 100, 92, ((k + .5) * 360) / n), [x1, y1] = pt(100, 100, 78, ((k + 1) * 360) / n);
    d += (k ? '' : `M${x0} ${y0}`) + `Q${xc} ${yc} ${x1} ${y1}`;
  }
  return svg(`<path d="${d}Z" fill="currentColor"/>${grooves(100, 100, 26, 74, 5.4)}`, '', 'wm-slap');
}

/* Reviews: five stars over a record, lighting up one at a time. */
function stars() {
  let s = `<circle cx="100" cy="128" r="58" fill="currentColor"/>${grooves(100, 128, 18, 56, 4.8)}`;
  for (let i = 0; i < 5; i++) {
    const [x, y] = pt(100, 128, 82, -52 + i * 26);
    s += `<path class="wm-pop" style="--i:${i}" d="${star(x, y, 15, 6.4)}" fill="currentColor"/>`;
  }
  return svg(s);
}

/* Miles run: a winding route that draws itself, from a start dot to a small record at the finish. */
function route() {
  return svg(`<path class="wm-draw" style="--i:0" pathLength="1" d="M28 170C70 176 92 150 74 124C56 98 36 86 58 62C80 38 120 64 136 46C150 30 150 24 160 22" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round"/>
    <circle cx="28" cy="170" r="9" fill="currentColor"/>${disc(162, 34, 24, 'class="wm-pop" style="--i:8"')}`);
}

/* Miles biked: a bicycle wheel whose hub is a record. Rolls in. */
function wheel() {
  let sp = '';
  for (let i = 0; i < 18; i++) { const [x0, y0] = pt(100, 100, 26, i * 20), [x1, y1] = pt(100, 100, 74, i * 20 + 30); sp += `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}"/>`; }
  return svg(`<circle cx="100" cy="100" r="80" fill="none" stroke="currentColor" stroke-width="12"/>
    <circle cx="100" cy="100" r="80" fill="none" stroke="${CUT}" stroke-width="1.1" opacity=".55"/>
    <g stroke="currentColor" stroke-width="2.2">${sp}</g>${disc(100, 100, 28)}`, '', 'wm-roll');
}

/* Miles swum: a record rising out of the water like the sun, with lane waves that draw themselves underneath. */
function swim(uid) {
  /* a gentle sine line across the drawing, n half-waves, alternating up and down */
  const wave = (y, amp, n = 4) => {
    const x0 = 12, w = 176 / n;
    let d = `M${x0} ${y}`;
    for (let k = 0; k < n; k++) { const x = x0 + k * w, c = k % 2 ? y + amp : y - amp; d += `C${f1(x + w * .35)} ${c} ${f1(x + w * .65)} ${c} ${f1(x + w)} ${y}`; }
    return d;
  };
  const line = wave(112, 10);
  return svg(`<g clip-path="url(#${uid})"><circle cx="100" cy="104" r="72" fill="currentColor"/>${grooves(100, 104, 22, 70, 5.2)}</g>
    <g fill="none" stroke="currentColor" stroke-linecap="round">
      <path class="wm-draw" style="--i:1" pathLength="1" d="${line}" stroke-width="7"/>
      <path class="wm-draw" style="--i:3" pathLength="1" d="${wave(140, 8)}" stroke-width="6"/>
      <path class="wm-draw" style="--i:5" pathLength="1" d="${wave(166, 6)}" stroke-width="5"/>
    </g>`,
    `<clipPath id="${uid}"><path d="${line}V0H12Z"/></clipPath>`);
}

/* Books: an open book whose pages are ruled like grooves. The pages fan open from the spine. */
function book() {
  const page = (side, i) => {
    const m = side < 0 ? -1 : 1, x = 100 + m * 4;
    const d = `M${x} 58C${100 + m * 30} 44 ${100 + m * 66} 44 ${100 + m * 88} 54V160C${100 + m * 66} 150 ${100 + m * 30} 150 ${x} 164Z`;
    let lines = '';
    for (let k = 0; k < 9; k++) { const y = 70 + k * 10; lines += `<path d="M${100 + m * 14} ${y - 2}C${100 + m * 34} ${y - 8} ${100 + m * 58} ${y - 8} ${100 + m * 76} ${y - 2}"/>`; }
    return `<g class="${side < 0 ? 'wm-sl' : 'wm-sr'}" style="--i:${i}"><path d="${d}" fill="currentColor"/><g fill="none" stroke="${CUT}" stroke-width="1.6" opacity=".6">${lines}</g></g>`;
  };
  return svg(page(-1, 0) + page(1, 0) + `<path d="M100 60V166" stroke="${CUT}" stroke-width="2"/>`);
}

/* Podcasts: a studio microphone with its grille cut like grooves; sound rings open on both sides. */
function mic(uid) {
  const cap = 'M76 56A24 24 0 0 1 124 56V108A24 24 0 0 1 76 108Z';
  let rings = '';
  [0, 1, 2].forEach(i => {
    const r = 46 + i * 18;
    rings += `<path class="wm-pop" style="--i:${2 + i * 2}" d="${arc(100, 82, r, 52, 128)}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>`;
    rings += `<path class="wm-pop" style="--i:${2 + i * 2}" d="${arc(100, 82, r, 232, 308)}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round"/>`;
  });
  let grille = '';
  for (let y = 44; y <= 120; y += 7) grille += `<line x1="70" y1="${y}" x2="130" y2="${y}"/>`;
  return svg(`<g clip-path="url(#${uid})"><path d="${cap}" fill="currentColor"/><g stroke="${CUT}" stroke-width="1.4" opacity=".6">${grille}</g></g>
    <path d="M62 98A38 38 0 0 0 138 98" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>
    <path d="M100 136V170M76 172H124" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"/>${rings}`,
    `<clipPath id="${uid}"><path d="${cap}"/></clipPath>`);
}

const MARKS = {
  heart, wave, merge, flight, rings, moon, stack, sticker, stars, route, wheel, swim, book, mic,
  'race-done': () => legs([1.2, 56, 13.1], true),
  'race-next': () => legs([2.4, 112, 26.2], false),
};

let n = 0;
/* SVG markup for a mark, or '' if the name is unknown. Ids are unique per call so several cards can share a mark. */
export function watermarkHTML(name, attrs = '') {
  const f = MARKS[name];
  return f ? f('wm' + ++n).replace('<svg ', `<svg class="wm-box" ${attrs} `) : '';
}
export const WATERMARKS = Object.keys(MARKS);
