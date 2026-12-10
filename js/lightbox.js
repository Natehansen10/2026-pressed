/* Full-screen photo viewer. open(list, index, opener): list is [{ src, alt, caption }].
   A native <dialog>, so focus stays inside and the page behind is inert. Close with the button,
   Esc, or a tap outside the photo. Arrows, the arrow keys or a swipe move through a gallery.
   Focus goes back to whatever opened it. */
import { h, reduced } from './util.js?v=19';

const ICON = {
  close: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  prev: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M17 10H4M9 5l-5 5 5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

let dlg, img, cap, count, prevB, nextB, items = [], at = 0, back = null;

function build() {
  img = h('img', { class: 'lb-img', alt: '', decoding: 'async' });
  cap = h('p', { class: 'lb-cap' });
  count = h('p', { class: 'lb-count', 'aria-live': 'polite' });
  const close = h('button', { type: 'button', class: 'lb-btn lb-close', 'aria-label': 'Close photo' });
  prevB = h('button', { type: 'button', class: 'lb-btn lb-prev', 'aria-label': 'Previous photo' });
  nextB = h('button', { type: 'button', class: 'lb-btn lb-next', 'aria-label': 'Next photo' });
  close.innerHTML = ICON.close; prevB.innerHTML = ICON.prev; nextB.innerHTML = ICON.next;
  const stage = h('div', { class: 'lb-stage' }, img);
  dlg = h('dialog', { class: 'lb', 'aria-label': 'Photo' }, stage, h('div', { class: 'lb-foot' }, count, cap), prevB, nextB, close);
  document.body.append(dlg);

  close.onclick = () => dlg.close();
  prevB.onclick = () => go(-1);
  nextB.onclick = () => go(1);
  // a tap anywhere that is not the photo or a button closes it
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target === stage) dlg.close(); });
  // keys stay inside the viewer (the record view behind listens for Esc and arrows too)
  dlg.addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
  });
  dlg.addEventListener('cancel', e => e.stopPropagation());
  dlg.addEventListener('close', () => {
    document.documentElement.classList.remove('lb-open');
    const b = back; back = null;
    if (b && b.isConnected) b.focus({ preventScroll: true });
  });
  // swipe
  let x0 = null, y0 = 0;
  stage.addEventListener('touchstart', e => { if (e.touches.length === 1) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; } }, { passive: true });
  stage.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
  }, { passive: true });
}

function show(i, dir = 0) {
  at = (i + items.length) % items.length;
  const p = items[at];
  const set = () => { img.src = p.src; img.alt = p.alt || ''; };
  if (dir && !reduced()) {
    img.classList.add('is-out');
    img.style.setProperty('--dx', (dir * -18) + 'px');
    setTimeout(() => { set(); const on = () => requestAnimationFrame(() => img.classList.remove('is-out')); img.complete ? on() : img.addEventListener('load', on, { once: true }); }, 160);
  } else set();
  cap.textContent = p.caption || p.alt || '';
  const many = items.length > 1;
  count.textContent = many ? `${at + 1} / ${items.length}` : '';
  prevB.hidden = nextB.hidden = !many;
  // warm the next photo
  if (many) { const n = new Image(); n.src = items[(at + 1) % items.length].src; }
}
const go = d => { if (items.length > 1) show(at + d, d); };

export function openLightbox(list, index = 0, opener = null) {
  if (!list || !list.length) return;
  if (!dlg) build();
  items = list; back = opener || document.activeElement;
  show(index);
  document.documentElement.classList.add('lb-open');
  if (!dlg.open) dlg.showModal();
}
