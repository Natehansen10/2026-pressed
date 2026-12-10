/* Numbers and listening data, filtered once. Every page reads the numbers through here, so an
   entry whose value is null (or the baby while SHOW_BABY is false) can never leak into a card,
   a page, a prev/next link or the footer. */
import { NUMBERS, SHOW_BABY, BABY_COMING } from '../data/numbers.js?v=17';
import { BOOKS, PODCASTS } from '../data/listening.js?v=17';
import { THEMES } from '../data/moments.js?v=17';

const isReal = v => typeof v === 'number' && isFinite(v);

export const shownNumbers = () => NUMBERS.filter(n => n && n.id && isReal(n.value) && (n.id !== 'baby' || SHOW_BABY) && THEMES[n.theme]);
export const findNumber = id => shownNumbers().find(n => n.id === id) || null;
export const babyComing = () => (SHOW_BABY ? BABY_COMING : null);

const listItems = (arr, kind) => (Array.isArray(arr) ? arr : []).filter(x => x && x.id && String(x.title || '').trim()).map(x => ({ ...x, kind }));
export const books = () => listItems(BOOKS, 'book');
export const podcasts = () => listItems(PODCASTS, 'podcast');
export const hasListening = () => books().length + podcasts().length > 0;

export const decimalsOf = n => { const s = String(n.value); const i = s.indexOf('.'); return i < 0 ? 0 : Math.min(3, s.length - i - 1); };
export const figureText = n => (n.display ? String(n.display) : n.value.toLocaleString('en-US', { minimumFractionDigits: decimalsOf(n), maximumFractionDigits: decimalsOf(n) }));
export const unitWord = n => (!n.unit ? '' : n.unit === 'mi' ? (n.value === 1 ? 'mile' : 'miles') : n.unit);
export const unitShort = n => (!n.unit ? '' : n.unit);
/* one plain sentence, e.g. "70.3 miles raced in one day" */
export const sentence = n => {
  const u = unitWord(n), l = n.label || '';
  const lower = /^[A-Z][a-z]/.test(l) && !/^(Claude|Southwest|Google|Ironman|GitHub|Strava|Libby|Apple)\b/.test(l) ? l[0].toLowerCase() + l.slice(1) : l;
  if (u && /^miles?\b/i.test(l)) return `${figureText(n)} ${lower}`;
  return [figureText(n), u, lower].filter(Boolean).join(' ');
};

export const pageHref = n => 'number.html?n=' + encodeURIComponent(n.id);
export const cardHref = n => (n.href && (!/listening\.html/.test(n.href) || hasListening()) ? n.href : pageHref(n));

/* Acquired-style page-color handoff: the next page paints this color before anything loads */
export const HANDOFF_KEY = 'yir.handoff';
export function handoff(color) { try { sessionStorage.setItem(HANDOFF_KEY, color); } catch {} }
