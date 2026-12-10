/* Shared page chrome for every page: the footer glow and the footer links that depend on data. */
import { $, h, reduced, fineMQ } from './util.js?v=13';
import { shownNumbers, hasListening } from './figures.js?v=13';

export function initFooterGlow() {
  const con = $('#console'), blob = $('#blob');
  if (!con || !blob || reduced() || !fineMQ.matches) return;
  let bx = 240, by = 120, vx = 0.9, vy = 0.6, mx = 0, my = 0, over = false, raf = 0, last = performance.now();
  con.addEventListener('mouseenter', () => (over = true));
  con.addEventListener('mouseleave', () => (over = false));
  con.addEventListener('mousemove', e => { const r = con.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
  const tick = t => {
    const dt = Math.min(3, (t - last) / 16.67); last = t;
    if (over) { bx += (mx - bx) * 0.1 * dt; by += (my - by) * 0.1 * dt; }
    else { bx += vx * dt; by += vy * dt; if (bx < 0 || bx > con.offsetWidth) vx *= -1; if (by < 0 || by > con.offsetHeight) vy *= -1; }
    blob.style.transform = `translate3d(${bx - 380}px, ${by - 380}px, 0)`;
    raf = requestAnimationFrame(tick);
  };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
    else if (!e.isIntersecting && raf) { cancelAnimationFrame(raf); raf = 0; }
  }).observe(con);
}

/* "By the numbers" stays while there is at least one number; "What I listened to" appears only with content */
export function initFooterLinks() {
  const nl = $('[data-numbers-link]');
  if (nl && !shownNumbers().length) nl.remove();
  if (!hasListening() || $('[data-listening-link]')) return;
  const here = /listening\.html$/.test(location.pathname);
  const a = h('a', { href: 'listening.html', 'data-listening-link': '', 'aria-current': here ? 'page' : null, text: 'What I listened to' });
  const anchor = $('[data-numbers-link]');
  if (anchor) anchor.after(a); else $('.links div')?.append(a);
}
