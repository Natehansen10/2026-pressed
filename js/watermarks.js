/* Watermarks for the "By the numbers" cards: a faint drawing behind the figure, in the card's own color.
   A card opts in with `mark: '<name>'` in data/numbers.js. Every drawing is plain SVG drawn here,
   painted with currentColor so the card's theme colors it. Two parts (.wm-a and .wm-b) can move
   on their own; the CSS in main.css decides how each mark arrives. */

const VB = 'viewBox="0 0 200 200"';

/* A heart cut like a record (fine grooves, a label, a center hole) and split down the middle.
   It arrives broken and closes up, leaving the crack as a thin scar. */
const HEART = 'M100 182C58 152 12 120 12 70C12 38 36 18 64 18C82 18 94 28 100 42C106 28 118 18 136 18C164 18 188 38 188 70C188 120 142 152 100 182Z';
const CRACK = '100,42 91,64 105,82 93,102 108,122 95,144 103,162 100,182';
const half = (id, side) => `<clipPath id="${id}"><polygon points="${side === 'a' ? '-10,-10 100,-10' : '210,-10 100,-10'} ${CRACK} ${side === 'a' ? '100,210 -10,210' : '100,210 210,210'}"/></clipPath>`;
const grooves = () => {
  let s = '';
  for (let r = 22; r <= 104; r += 5.2) s += `<circle cx="100" cy="94" r="${r.toFixed(1)}"/>`;
  return s;
};
function heart(uid) {
  const body = `<path d="${HEART}" fill="currentColor"/>
    <g fill="none" stroke="var(--wm-cut)" stroke-width="1.1" opacity=".55">${grooves()}</g>
    <circle cx="100" cy="94" r="17" fill="none" stroke="var(--wm-cut)" stroke-width="1.6" opacity=".7"/>
    <circle cx="100" cy="94" r="3.2" fill="var(--wm-cut)"/>`;
  const clip = `<clipPath id="${uid}-h"><path d="${HEART}"/></clipPath>`;
  return `<svg ${VB} aria-hidden="true" focusable="false"><defs>${clip}${half(uid + '-a', 'a')}${half(uid + '-b', 'b')}</defs>
    <g class="wm-beat">
      <g class="wm-a"><g clip-path="url(#${uid}-a)"><g clip-path="url(#${uid}-h)">${body}</g></g></g>
      <g class="wm-b"><g clip-path="url(#${uid}-b)"><g clip-path="url(#${uid}-h)">${body}</g></g></g>
      <polyline class="wm-scar" points="${CRACK}" fill="none" stroke="var(--wm-cut)" stroke-width="1.4" stroke-linejoin="round"/>
    </g></svg>`;
}

const MARKS = { heart };

let n = 0;
/* SVG markup for a mark, or '' if the name is unknown. Ids are unique per call so several cards can share a mark. */
export function watermarkHTML(name) {
  const f = MARKS[name];
  return f ? f('wm' + ++n) : '';
}
