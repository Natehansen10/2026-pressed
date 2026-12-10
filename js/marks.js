/* "Featuring" marks: one-color logos painted in the record's color with a CSS mask.
   Never used on sleeves. Falls back to the name in label type when there is no file
   or when third-party marks are switched off in data/moments.js. */
import { SHOW_THIRD_PARTY_MARKS } from '../data/moments.js?v=20';
import { h } from './util.js?v=20';

// optical sizing: wide wordmarks sit a little shorter, square marks a little taller (22 to 28px at size 1)
const heightFor = ratio => Math.round(26 * Math.min(1.08, Math.max(0.85, Math.pow(2 / (ratio || 2), 0.2))));

export function markEls(rec, { scale = 1, links = true } = {}) {
  return (rec.marks || []).map(m => {
    const logo = m.src && (!m.thirdParty || SHOW_THIRD_PARTY_MARKS);
    let face;
    if (logo) {
      const mh = Math.round(Math.min(28, heightFor(m.ratio) * (m.size || 1)) * scale);
      face = h('span', { class: 'mark-logo', 'aria-hidden': 'true' });
      face.style.cssText = `height:${mh}px;width:${Math.round(mh * (m.ratio || 2))}px;-webkit-mask-image:url("${m.src}");mask-image:url("${m.src}")`;
    }
    const kids = logo
      ? [face, m.tag ? h('span', { class: 'mark-tag', 'aria-hidden': 'true', text: m.tag }) : null]
      : [h('span', { class: 'mark-type', 'aria-hidden': 'true', text: m.name })];
    if (links && m.href) {
      return h('a', { class: 'mark', href: m.href, target: '_blank', rel: 'noopener', 'aria-label': `${m.name} (opens in a new tab)` }, ...kids);
    }
    return h('span', { class: 'mark', role: 'img', 'aria-label': m.name }, ...kids);
  });
}
