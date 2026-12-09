/* Watermarks for the "By the numbers" cards: a faint drawing behind the figure, in the card's own color.
   A card opts in with `mark: '<name>'` in data/numbers.js. Every drawing is plain SVG drawn here,
   painted with currentColor so the card's theme colors it. The .wm-a group is what arrives; the CSS in main.css decides how each mark arrives. */

const VB = 'viewBox="0 0 200 200"';

/* A full heart cut like a record: fine grooves, a label ring and a center hole.
   It fades in and settles with one heartbeat; hover gives it one more. */
const HEART = 'M100 182C58 152 12 120 12 70C12 38 36 18 64 18C82 18 94 28 100 42C106 28 118 18 136 18C164 18 188 38 188 70C188 120 142 152 100 182Z';
const grooves = () => {
  let s = '';
  for (let r = 22; r <= 104; r += 5.2) s += `<circle cx="100" cy="94" r="${r.toFixed(1)}"/>`;
  return s;
};
function heart(uid) {
  return `<svg ${VB} aria-hidden="true" focusable="false"><defs><clipPath id="${uid}-h"><path d="${HEART}"/></clipPath></defs>
    <g class="wm-a"><g class="wm-beat"><g clip-path="url(#${uid}-h)">
      <path d="${HEART}" fill="currentColor"/>
      <g fill="none" stroke="var(--wm-cut)" stroke-width="1.1" opacity=".55">${grooves()}</g>
      <circle cx="100" cy="94" r="17" fill="none" stroke="var(--wm-cut)" stroke-width="1.6" opacity=".7"/>
      <circle cx="100" cy="94" r="3.2" fill="var(--wm-cut)"/>
    </g></g></g></svg>`;
}

const MARKS = { heart };

let n = 0;
/* SVG markup for a mark, or '' if the name is unknown. Ids are unique per call so several cards can share a mark. */
export function watermarkHTML(name) {
  const f = MARKS[name];
  return f ? f('wm' + ++n) : '';
}
