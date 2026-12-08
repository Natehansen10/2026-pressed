/* Small shared helpers: DOM, storage, motion, scroll loop, theming. */

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];

export const reduceMQ = matchMedia('(prefers-reduced-motion: reduce)');
export const reduced = () => reduceMQ.matches;
export const fineMQ = matchMedia('(hover: hover) and (pointer: fine)');

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* localStorage that never throws (private mode, blocked storage): falls back to memory */
export const storage = (() => {
  try {
    const k = '__yir_test';
    localStorage.setItem(k, '1'); localStorage.removeItem(k);
    return {
      ok: true,
      get: k => { try { return localStorage.getItem(k); } catch { return null; } },
      set: (k, v) => { try { localStorage.setItem(k, v); } catch {} },
      del: k => { try { localStorage.removeItem(k); } catch {} },
    };
  } catch {
    const m = new Map();
    return { ok: false, get: k => (m.has(k) ? m.get(k) : null), set: (k, v) => m.set(k, String(v)), del: k => m.delete(k) };
  }
})();
export const getJSON = (k, d) => { try { const v = storage.get(k); return v ? JSON.parse(v) : d; } catch { return d; } };
export const setJSON = (k, v) => storage.set(k, JSON.stringify(v));

/* safe element builder: text only via textContent */
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k === 'style') el.style.cssText = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat()) if (c != null) el.append(c.nodeType ? c : document.createTextNode(String(c)));
  return el;
}

/* one shared rAF scroll loop */
export const Scroll = (() => {
  const fns = new Set(); let queued = false;
  const run = () => { queued = false; const y = scrollY; fns.forEach(fn => { try { fn(y); } catch (e) { console.warn(e); } }); };
  const q = () => { if (!queued) { queued = true; requestAnimationFrame(run); } };
  addEventListener('scroll', q, { passive: true });
  addEventListener('resize', q);
  return { add(fn) { fns.add(fn); q(); return () => fns.delete(fn); }, tick: q };
})();

export function applyTheme(target, t) {
  const s = target.style;
  s.setProperty('--t-light', t.light); s.setProperty('--t-dark', t.dark);
  s.setProperty('--t-400', t.a400); s.setProperty('--t-500', t.a500); s.setProperty('--t-600', t.a600);
  s.setProperty('--t-cover', t.cover);
}
export function clearTheme(target) { ['--t-light', '--t-dark', '--t-400', '--t-500', '--t-600', '--t-cover'].forEach(p => target.style.removeProperty(p)); }

export const nf = new Intl.NumberFormat('en-US');
export const fmt = n => nf.format(n);

export function timeAgo(iso) {
  const t = Date.parse(iso); if (!t) return '';
  const s = Math.max(1, Math.round((Date.now() - t) / 1000));
  if (s < 60) return 'just now';
  const m = Math.round(s / 60); if (m < 60) return m + ' min ago';
  const hr = Math.round(m / 60); if (hr < 24) return hr + (hr === 1 ? ' hour ago' : ' hours ago');
  const d = Math.round(hr / 24); if (d < 30) return d + (d === 1 ? ' day ago' : ' days ago');
  return new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

let toastTimer = 0;
export function toast(msg) {
  const el = document.getElementById('toast'); if (!el) return;
  el.textContent = msg; el.classList.add('is-on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('is-on'), 3200);
}

export function scrollToId(id, focus = true) {
  const el = document.getElementById(id); if (!el) return;
  el.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' });
  if (focus) { if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true }); }
}

export const daysUntil = iso => {
  const [y, m, d] = iso.split('-').map(Number);
  const now = new Date(); const a = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((Date.UTC(y, m - 1, d) - a) / 86400000);
};

export async function copyText(text) {
  try { await navigator.clipboard.writeText(text); return true; }
  catch {
    const ta = h('textarea', { style: 'position:fixed;opacity:0;top:0;left:0', readonly: true }); ta.value = text;
    document.body.append(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch {}
    ta.remove(); return ok;
  }
}
