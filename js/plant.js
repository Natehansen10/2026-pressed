/* The pressing plant (form + live preview + press animation) and the crate (shared wall of visitor records). */
import { THEMES } from '../data/moments.js?v=15';
import { $, $$, h, reduced, getJSON, setJSON, storage, timeAgo, toast, copyText, scrollToId, applyTheme } from './util.js?v=15';
import { store } from './store.js?v=15';
import { sound } from './sound.js?v=15';
import { drawPressing, fontsReady, SLEEVES, THEME_IDS, MONTHS, MONTHS_LONG, describePressing } from './press-art.js?v=15';

const PAGE = 24;
const COOLDOWN = 60_000, MAX_PRESSES = 5;
const MODE = store.status.mode;
const K = { presses: 'yir.presses', reported: 'yir.reported', mine: MODE === 'remote' ? 'yir.mypressings' : 'yir.' + MODE + '.mypressings' };

/* ---------------- validation (mirrors the server rules, friendlier words) ---------------- */
// Mirrors the server: a few stems blocked anywhere, the rest only as whole words (so "Dickens" and "grapes" pass).
// ROT13 keeps the source readable.
const rot = s => s.split(' ').map(w => w.replace(/[a-z]/g, c => String.fromCharCode((c.charCodeAt(0) - 97 + 13) % 26 + 97)));
const BAD_STEMS = rot('shpx fuvg ovgpu phag avtt nffubyr');
const BAD_WORDS = new Set(rot('snt snttbg encr encrq encvfg juber fyhg qvpx chffl ergneq ergneqrq xvxr fcvp puvax'));
const PHONE = /[0-9]{3}[ ().-]{0,2}[0-9]{3}[ .-]?[0-9]{4}/;
const LEET = { '0': 'o', '1': 'i', '3': 'e', '4': 'a', '5': 's', '7': 't', '$': 's', '@': 'a', '!': 'i' };
export const codepoints = s => [...s].length;
export function validate(raw) {
  const t = String(raw).replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim();
  const n = codepoints(t);
  if (n === 0) return 'Give your moment a name first.';
  if (n < 2) return 'Give it at least 2 characters.';
  if (n > 48) return `Keep it to 48 characters. You're at ${n}.`;
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(t)) return 'No email addresses, please. Everyone can see it.';
  if (/(https?:|www\.|\.(com|net|org|io|co|app|dev|xyz|ly|me|gg|tv|us|info|biz)\b)/i.test(t)) return 'Links can\u2019t go on a record. Name the moment itself.';
  if (/@/.test(t)) return 'No @handles. Keep it anonymous.';
  if (PHONE.test(t)) return 'That looks like a phone number. Leave contact info off the record.';
  const low = t.toLowerCase().replace(/[013457$@!]/g, c => LEET[c]);
  const flat = low.replace(/[^a-z]/g, '');
  const words = low.split(/[^a-z]+/).filter(Boolean);
  if (BAD_STEMS.some(w => flat.includes(w)) || words.some(w => BAD_WORDS.has(w) || (w.endsWith('s') && BAD_WORDS.has(w.slice(0, -1)))))
    return 'Let\u2019s keep the wall friendly. Try different wording.';
  return '';
}
const SERVER_MSG = {
  'title must be 2 to 48 characters': 'Keep it to 2 to 48 characters.',
  'no links or contact details': 'No links or contact details, please.',
  'please keep it friendly': 'Let\u2019s keep the wall friendly. Try different wording.',
  'the plant is busy, try again in a minute': 'Lots of people are making records right now. Try again in a minute.',
  'the crate is full': 'The wall is full. Thanks for visiting.',
  'bad month': 'Pick a month first.',
};
/* server messages arrive in the database's words; show them in plain ones */
const plainMsg = m => SERVER_MSG[String(m || '').trim().toLowerCase()] || m;

function pressLog() { return getJSON(K.presses, []).filter(x => typeof x === 'number'); }
function limitState() {
  const log = pressLog();
  if (log.length >= MAX_PRESSES) return { max: true };
  const last = log[log.length - 1] || 0, wait = last + COOLDOWN - Date.now();
  return { wait: wait > 0 ? Math.ceil(wait / 1000) : 0, left: MAX_PRESSES - log.length };
}

function shareUrl(id) { return location.origin + location.pathname + '#/crate/' + id; }
function siteHost() {
  const u = (window.YIR_CONFIG && window.YIR_CONFIG.siteUrl) || (location.origin + location.pathname);
  try { const x = new URL(u); return (x.host + x.pathname).replace(/\/(index\.html)?$/, ''); } catch { return location.host; }
}

/* ---------------- plant ---------------- */
let form, input, count, err, btn, meta, statusEl, canvas, stageEl;
let sel = { month: new Date().getMonth() + 1, theme: 'coral', sleeve: 'bulletin' };
let busy = false, lastPressed = null, drawQueued = false, againBtn = null;
function pressAnother() {
  statusEl.className = 'press-status'; statusEl.replaceChildren(); againBtn = null;
  input.focus({ preventScroll: true });
  input.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'center' });
}

export async function initPlant() {
  form = $('#plantForm'); input = $('#pTitle'); count = $('#pCount'); err = $('#pErr'); btn = $('#pressBtn');
  meta = $('#pressMeta'); statusEl = $('#pressStatus'); canvas = $('#previewCanvas'); stageEl = $('#pressStage');

  $('#pMonths').append(...MONTHS.map((m, i) => h('label', { class: 'chip' },
    h('input', { type: 'radio', name: 'month', value: String(i + 1), checked: i + 1 === sel.month, 'aria-label': MONTHS_LONG[i] }), h('span', { text: m, 'aria-hidden': 'true' }))));
  $('#pThemes').append(...THEME_IDS.map(id => { const t = THEMES[id];
    return h('label', { class: 'swatch' }, h('input', { type: 'radio', name: 'theme', value: id, checked: id === sel.theme }),
      h('span', {}, h('i', { style: `--l:${t.light};--a:${t.a500};--d:${t.dark}`, 'aria-hidden': 'true' }), t.name)); }));
  const layoutCanvases = [];
  $('#pLayouts').append(...SLEEVES.map(s => { const c = h('canvas', { width: 200, height: 200, 'aria-hidden': 'true' }); layoutCanvases.push([c, s.id]);
    return h('label', { class: 'layout-opt' }, h('input', { type: 'radio', name: 'sleeve', value: s.id, checked: s.id === sel.sleeve }), h('span', {}, c, s.name)); }));

  const drawThumbs = () => layoutCanvases.forEach(([c, id]) => drawPressing(c, { title: input.value || 'Your best moment', month: sel.month, theme: sel.theme, sleeve: id }));
  const redraw = () => { if (drawQueued) return; drawQueued = true; requestAnimationFrame(() => { drawQueued = false; drawPreview(); drawThumbs(); }); };

  form.addEventListener('change', e => {
    const t = e.target; if (t.name in sel) { sel[t.name] = t.name === 'month' ? +t.value : t.value; redraw(); }
  });
  input.addEventListener('input', e => { if (!e.isComposing) clampInput();
    updateCount(); if (input.getAttribute('aria-invalid') === 'true') showErr(validate(input.value)); redraw(); });
  input.addEventListener('compositionend', () => { clampInput(); updateCount(); });
  input.addEventListener('blur', () => { if (input.value.trim()) showErr(validate(input.value)); });
  form.addEventListener('submit', e => { e.preventDefault(); press(); });

  sizeCanvas(); addEventListener('resize', () => { sizeCanvas(); redraw(); });
  updateCount(); updateLimits(); setInterval(updateLimits, 1000);
  drawPreview(); drawThumbs();
  fontsReady().then(() => { drawPreview(); drawThumbs(); });
}

function sizeCanvas() {
  const px = Math.min(1080, Math.round((stageEl.clientWidth || 400) * Math.min(2, devicePixelRatio || 1)));
  if (canvas.width !== px) { canvas.width = canvas.height = px; }
}
function current() { return { title: input.value, month: sel.month, theme: sel.theme, sleeve: sel.sleeve }; }
function drawPreview() {
  drawPressing(canvas, current(), { host: siteHost() });
  canvas.setAttribute('aria-label', 'Live preview: ' + describePressing({ ...current(), title: input.value.trim() || 'Your best moment' }));
}
// hard cap at 48 characters (code points, so an emoji counts once); typing stops, pastes are trimmed with a note
function clampInput() {
  const chars = [...input.value];
  if (chars.length <= 48) return;
  const pos = input.selectionStart;
  input.value = chars.slice(0, 48).join('');
  try { input.setSelectionRange(Math.min(pos, input.value.length), Math.min(pos, input.value.length)); } catch {}
  err.textContent = 'Trimmed to 48 characters, the most a label can hold.';
  clearTimeout(clampInput.t); clampInput.t = setTimeout(() => { if (err.textContent.startsWith('Trimmed')) err.textContent = ''; }, 4000);
}
function updateCount() {
  const n = codepoints(input.value.trim());
  count.textContent = `${n} / 48`;
  count.classList.toggle('is-over', n > 48);
}
function showErr(msg) {
  err.textContent = msg || '';
  input.setAttribute('aria-invalid', msg ? 'true' : 'false');
}
function updateLimits() {
  if (busy) return;
  const l = limitState();
  if (againBtn && againBtn.isConnected) {
    againBtn.disabled = !!(l.max || l.wait);
    againBtn.firstChild.textContent = l.max ? 'Five records is the limit on one device' : l.wait ? `You can make another in ${l.wait} second${l.wait === 1 ? '' : 's'}` : 'Make another';
  }
  if (l.max) { btn.disabled = true; meta.textContent = 'Five records from this device. That is the limit, thank you.'; return; }
  if (l.wait) { btn.disabled = true; meta.textContent = `You can make another in ${l.wait} second${l.wait === 1 ? '' : 's'}`; return; }
  btn.disabled = false;
  meta.textContent = l.left < MAX_PRESSES ? `You can make ${l.left} more on this device` : '';
}

async function press() {
  if (busy) return;
  const msg = validate(input.value);
  if (msg) { showErr(msg); input.focus(); return; }
  const l = limitState();
  if (l.max || l.wait) { updateLimits(); return; }
  showErr('');
  busy = true; btn.disabled = true; btn.querySelector('span').textContent = 'Making\u2026';
  statusEl.className = 'press-status'; statusEl.replaceChildren();
  const p = current();
  const anim = pressAnimation();
  let row = null, failure = null;
  try { row = await store.addPressing(p); }
  catch (e) { failure = e; }
  await anim;
  busy = false; btn.querySelector('span').textContent = 'Create my record';
  if (failure && failure.server) {
    // the server's own words, verbatim
    showErr(plainMsg(failure.message));
    updateLimits(); input.focus();
    return;
  }
  const log = pressLog(); log.push(Date.now()); setJSON(K.presses, log);
  updateLimits();
  if (failure) {
    const saved = failure.saved;
    crate.addLocal(saved, { pending: true });
    renderStatusPending(saved);
    return;
  }
  sound.press();
  const mine = getJSON(K.mine, []); mine.push(row.id); setJSON(K.mine, mine);
  lastPressed = row;
  crate.addLocal(row, { fly: true });
  renderStatusOk(row);
}

function pressAnimation() {
  if (reduced()) return Promise.resolve();
  const platen = $('.platen', stageEl), flash = $('.press-flash', stageEl);
  const e1 = 'cubic-bezier(0.4, 0, 1, 1)', e2 = 'cubic-bezier(0.16, 1, 0.3, 1)';
  platen.animate([{ transform: 'translateY(-104%)' }, { transform: 'translateY(-104%)', offset: .1 }, { transform: 'translateY(92%)', offset: .38, easing: 'ease-out' }, { transform: 'translateY(92%)', offset: .62, easing: e1 }, { transform: 'translateY(-104%)' }], { duration: 1500, easing: e1 });
  canvas.animate([{ transform: 'none' }, { transform: 'none', offset: .36 }, { transform: 'scale(1.015, .965)', offset: .42 }, { transform: 'scale(.995, 1.006)', offset: .64 }, { transform: 'none' }], { duration: 1500, easing: e2 });
  flash.animate([{ opacity: 0 }, { opacity: 0, offset: .4 }, { opacity: 1, offset: .46 }, { opacity: 0, offset: .8 }], { duration: 1500 });
  setTimeout(() => sound.press(), 560);
  return new Promise(r => setTimeout(r, 1500));
}

function pngFor(row) {
  const c = document.createElement('canvas'); c.width = c.height = 1080;
  drawPressing(c, row, { host: siteHost() });
  return new Promise(res => c.toBlob(b => res(b), 'image/png'));
}
async function downloadPng(row) {
  await fontsReady();
  const blob = await pngFor(row);
  if (!blob) { toast('Could not render the image'); return; }
  const name = 'my-2026-record-' + (row.title.toLowerCase().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 32) || 'record') + '.png';
  const file = typeof File === 'function' ? new File([blob], name, { type: 'image/png' }) : null;
  const url = URL.createObjectURL(blob);
  const a = h('a', { href: url, download: name }); document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast('Cover saved as PNG');
  return file;
}

function renderStatusOk(row) {
  statusEl.className = 'press-status is-ok';
  applyTheme(statusEl, THEMES[row.theme] || THEMES.coral);
  const shared = store.status.mode !== 'local';
  statusEl.replaceChildren(
    h('p', { class: 'ps-eyebrow', text: shared ? 'Your record is on the wall.' : 'Saved on this device' }),
    h('h3', { dir: 'auto', text: row.title }),
    h('p', { text: shared ? 'Everyone who visits after you will see it. Download the cover, or send someone the link.' : 'This site is in local mode right now, so the record is saved on this device only.' }),
    h('div', { class: 'acts' },
      h('button', { class: 'btn', type: 'button', onclick: () => downloadPng(row) }, h('span', { text: 'Download cover' })),
      shared ? h('button', { class: 'btn btn-outline', type: 'button', onclick: async () => toast((await copyText(shareUrl(row.id))) ? 'Link copied. It opens straight to your record.' : 'Copy failed. Long-press the address bar instead.') }, h('span', { text: 'Copy link' })) : null,
      h('button', { class: 'btn btn-outline', type: 'button', onclick: () => crate.highlight(row.id) }, h('span', { text: 'See it on the wall' })),
    ),
    h('div', { class: 'ps-again' }, againBtn = h('button', { class: 'btn-text', type: 'button', onclick: pressAnother }, h('span', { text: 'Make another' }))),
  );
  updateLimits();
  input.value = ''; input.dispatchEvent(new Event('input'));
  statusEl.querySelector('h3').setAttribute('tabindex', '-1'); statusEl.querySelector('h3').focus({ preventScroll: true });
}

function renderStatusPending(saved) {
  statusEl.className = 'press-status is-warn';
  const retry = h('button', { class: 'btn', type: 'button' }, h('span', { text: 'Retry now' }));
  retry.onclick = async () => {
    retry.disabled = true; retry.querySelector('span').textContent = 'Retrying\u2026';
    try {
      const row = await store.retryPending(saved.id);
      crate.replaceLocal(saved.id, row);
      const mine = getJSON(K.mine, []); mine.push(row.id); setJSON(K.mine, mine);
      renderStatusOk(row);
    } catch (e) {
      if (e.server) { store.dropPending(saved.id); crate.removeLocal(saved.id); statusEl.className = 'press-status is-warn'; statusEl.replaceChildren(h('p', { text: plainMsg(e.message) })); return; }
      retry.disabled = false; retry.querySelector('span').textContent = 'Retry now';
      toast('Still offline. Your record is kept on this device.');
    }
  };
  statusEl.replaceChildren(
    h('h3', { text: 'Made, not shared yet' }),
    h('p', { text: 'We couldn\u2019t reach the wall, so your record is kept on this device for now. Retry when you are back online and it will join everyone else\u2019s.' }),
    h('div', { class: 'acts' }, retry, h('button', { class: 'btn btn-outline', type: 'button', onclick: () => downloadPng(saved) }, h('span', { text: 'Download cover' }))),
  );
  input.value = ''; input.dispatchEvent(new Event('input'));
}

/* ---------------- crate ---------------- */
const crate = (() => {
  let grid, empty, errorEl, more, noteEl, notice;
  let rows = [], cursor = null, loading = false, done = false, highlightId = null, wantScroll = false; const justMade = []; let startedOnce = false;
  const reported = () => new Set(getJSON(K.reported, []));

  function item(row, { pending = false, isNew = false } = {}) {
    const c = h('canvas', { width: 360, height: 360, role: 'img', 'aria-label': describePressing(row) });
    const li = h('li', { class: 'cr-item' + (pending ? ' is-pending' : '') + (isNew ? ' is-new' : ''), 'data-id': row.id }, c);
    const own = !pending && getJSON(K.mine, []).includes(row.id);
    if (pending) li.append(h('span', { class: 'badge', text: 'On this device' }));
    else if (own) li.append(h('span', { class: 'badge', text: 'Yours' }));
    li.append(h('p', { class: 'cr-title', dir: 'auto', text: row.title }));
    const m = h('div', { class: 'cr-meta' }, h('span', { text: `${MONTHS[(row.month || 1) - 1]} \u00b7 ${pending ? 'not shared yet' : timeAgo(row.created_at)}` }));
    if (pending) m.append(shareBtn(row, li));
    else if (!own && !reported().has(row.id)) m.append(reportBtn(row, li));
    li.append(m);
    const draw = () => { const px = Math.min(720, Math.round((li.clientWidth || 180) * Math.min(2, devicePixelRatio || 1))); if (px > 40 && c.width !== px) c.width = c.height = px; drawPressing(c, row); };
    requestAnimationFrame(draw); fontsReady().then(draw);
    return li;
  }

  // a record kept on this device can be shared from the crate itself, later or after a reload
  function shareBtn(row, li) {
    const b = h('button', { class: 'cr-report', type: 'button', 'data-retry': '', 'aria-label': `Share "${row.title}" to the wall now` }, 'Share now');
    b.onclick = async () => {
      if (b.disabled) return;
      b.disabled = true; b.textContent = 'Sharing\u2026';
      try {
        const shared = await store.retryPending(row.id);
        const mine = getJSON(K.mine, []); mine.push(shared.id); setJSON(K.mine, mine);
        rows = rows.filter(x => x.id !== row.id); rows.unshift(shared);
        li.replaceWith(item(shared, { isNew: !reduced() })); syncEmpty();
        toast('Shared. It is on the wall for everyone now.');
      } catch (e) {
        if (e.server) { store.dropPending(row.id); li.remove(); syncEmpty(); toast(plainMsg(e.message)); return; }
        b.disabled = false; b.textContent = 'Share now';
        toast('Still offline. Your record is kept on this device.');
      }
    };
    return b;
  }
  function reportBtn(row, li) {
    const b = h('button', { class: 'cr-report', type: 'button', 'aria-label': `Report "${row.title}"` }, 'Report');
    b.onclick = () => {
      const yes = h('button', { type: 'button', text: 'Yes, report' }), no = h('button', { type: 'button', text: 'Cancel' });
      const box = h('span', { class: 'cr-confirm', role: 'group', 'aria-label': 'Confirm report' }, yes, no);
      b.replaceWith(box); yes.focus();
      no.onclick = () => { box.replaceWith(b); b.focus(); };
      yes.onclick = async () => {
        const r = reported(); r.add(row.id); setJSON(K.reported, [...r]);
        li.style.opacity = '0';
        const nextFocus = li.nextElementSibling?.querySelector('button, a') || li.previousElementSibling?.querySelector('button, a');
        setTimeout(() => {
          const had = li.contains(document.activeElement);
          li.remove(); rows = rows.filter(x => x.id !== row.id); syncEmpty();
          if (had || document.activeElement === document.body) (nextFocus && nextFocus.isConnected ? nextFocus : grid.closest('section')).focus?.({ preventScroll: true });
        }, reduced() ? 0 : 500);
        toast('Reported. It is hidden for you, and three reports hide it for everyone.');
        try { await store.flagPressing(row.id); } catch {}
      };
    };
    return b;
  }

  const records = () => grid.querySelectorAll('.cr-item:not(.cr-skel):not(.cr-slot)');
  function syncEmpty() {
    const any = records().length > 0;
    empty.hidden = any || loading || !errorEl.hidden;
    fillSlots();
  }
  // Empty die-cut slots finish the shelf so a sparse crate reads as "waiting", never as fake records.
  function fillSlots() {
    grid.querySelectorAll('.cr-slot').forEach(s => s.remove());
    const list = [...records()];
    list.forEach((li, i) => li.classList.toggle('is-front', i === 0));
    if (loading || !errorEl.hidden) return;
    const cols = Math.max(1, getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length);
    const n = list.length;
    const min = cols * (cols <= 3 ? 2 : 1);
    const want = n < min ? min - n : (cols - (n % cols)) % cols;
    if (!want || (!done && n >= min)) return;
    for (let i = 0; i < want; i++) {
      const no = String(n + i + 1).padStart(3, '0');
      const first = i === 0;
      const inner = [h('span', { class: 'slot-cut', 'aria-hidden': 'true' }), h('span', { class: 'slot-no', 'aria-hidden': 'true', text: `No. ${no}` }), h('span', { class: 'slot-cta', text: first ? 'Make yours' : 'Open spot' })];
      const li = h('li', { class: 'cr-item cr-slot' + (first ? ' is-next' : ''), 'aria-hidden': first ? null : 'true' },
        first ? h('a', { class: 'slot-card', href: '#plant', 'data-scroll': 'plant', 'aria-label': `Open spot number ${n + 1}. Make your own record.` }, ...inner) : h('div', { class: 'slot-card' }, ...inner));
      grid.append(li);
    }
  }

  function skeleton(n = 6) {
    grid.setAttribute('aria-busy', 'true');
    return Array.from({ length: n }, () => h('li', { class: 'cr-item cr-skel', 'aria-hidden': 'true' }, h('canvas', { width: 10, height: 10 }), h('div', { class: 'sk' }), h('div', { class: 'sk' })));
  }

  async function load(first = false) {
    if (loading || (done && !first)) return;
    loading = true; startedOnce = true; errorEl.hidden = true; more.hidden = true;
    grid.querySelectorAll('.cr-slot').forEach(s => s.remove());
    const sk = skeleton(first ? 6 : 3); grid.append(...sk);
    syncEmpty();
    try {
      const page = await store.listPressings({ limit: PAGE, before: first ? undefined : cursor });
      sk.forEach(s => s.remove());
      if (first) {
        rows = []; grid.replaceChildren();
        store.pending().forEach(p => grid.append(item(p, { pending: true })));
      }
      const hiddenSet = reported();
      const fresh = page.filter(r => !hiddenSet.has(r.id) && !rows.some(x => x.id === r.id));
      rows.push(...fresh);
      grid.querySelectorAll('.cr-slot').forEach(s => s.remove());
      grid.append(...fresh.map(r => item(r)));
      // keep records made during this visit even if this list was requested before they were saved
      if (first) justMade.filter(r => !rows.some(x => x.id === r.id)).forEach(r => { rows.unshift(r); grid.prepend(item(r)); });
      if (page.length) cursor = page[page.length - 1].created_at;
      done = page.length < PAGE;
      more.hidden = done;
    } catch (e) {
      sk.forEach(s => s.remove());
      if (first) store.pending().forEach(p => { if (!grid.querySelector(`[data-id="${CSS.escape(p.id)}"]`)) grid.append(item(p, { pending: true })); });
      errorEl.hidden = false;
    }
    loading = false; grid.setAttribute('aria-busy', 'false');
    syncEmpty();
    if (highlightId) highlight(highlightId, { scroll: wantScroll });
  }

  // scroll an element into view and correct once more after offscreen sections (content-visibility) settle
  function reveal(el, block = 'center') {
    const go = b => el.scrollIntoView({ behavior: b, block });
    go(reduced() ? 'auto' : 'smooth');
    // sections above can change height as they render, so re-check a few times unless the visitor takes over
    let stop = false; const off = () => { stop = true; };
    ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(ev => addEventListener(ev, off, { once: true, passive: true }));
    [900, 1600, 2600, 4000].forEach(ms => setTimeout(() => { if (stop || !el.isConnected) return; const r = el.getBoundingClientRect(); if (r.top < 0 || r.bottom > innerHeight) go('auto'); }, ms));
  }
  async function highlight(id, { scroll = true } = {}) {
    highlightId = id; wantScroll = false;
    let li = grid.querySelector(`[data-id="${CSS.escape(id)}"]`);
    if (!li && !loading) {
      notice.hidden = true;
      let row = null, failed = false;
      try { row = await store.getPressing(id); } catch { failed = true; }
      if (row) { li = item(row, { isNew: true }); grid.prepend(li); syncEmpty(); }
      else {
        notice.hidden = false;
        notice.replaceChildren(h('p', { class: 'serif', style: 'font-size:28px', text: failed ? 'Couldn\u2019t look that record up.' : 'This record is no longer on the wall.' }),
          h('p', { text: failed ? 'The wall did not answer. Try the link again in a moment.' : 'It may have been removed after visitors reported it. Everything else is still here, newest first.' }));
        highlightId = null;
        if (scroll) reveal(notice, 'start');
        return;
      }
    }
    if (!li) return;
    grid.querySelectorAll('.is-highlight').forEach(x => x.classList.remove('is-highlight'));
    li.classList.add('is-highlight');
    if (!li.querySelector('.badge')) li.append(h('span', { class: 'badge', text: 'Shared with you' }));
    if (scroll) setTimeout(() => reveal(li), 120);
    highlightId = null;
  }

  return {
    init() {
      grid = $('#crateGrid'); empty = $('#crateEmpty'); errorEl = $('#crateError'); more = $('#crateMore'); noteEl = $('#crateNote'); notice = $('#crateNotice');
      more.onclick = () => load(false);
      addEventListener('online', () => grid.querySelectorAll('.is-pending [data-retry]').forEach(b => b.click()));
      let rz = 0; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(fillSlots, 150); });
      $('#crateRetry').onclick = () => load(true);
      const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); if (!startedOnce) load(true); } }, { rootMargin: '600px 0px' });
      io.observe($('#crate'));
      const setNote = s => {
        if (s.mode === 'local') { noteEl.hidden = false; noteEl.className = 'mode-note'; noteEl.textContent = storage.ok ? 'Local mode: records you make are saved on this device only' : 'Local mode, and this browser blocks storage: records last until you leave'; }
        else if (s.degraded) { noteEl.hidden = false; noteEl.className = 'mode-note is-warn'; noteEl.textContent = 'Can\u2019t reach the shared wall right now'; }
        else noteEl.hidden = true;
      };
      store.onStatus(setNote); setNote(store.status);
    },
    highlight(id, o) { if (!grid) return; if (loading || !rows.length) { highlightId = id; wantScroll = o?.scroll !== false; if (!loading) load(true); return; } highlight(id, o); },
    addLocal(row, { pending = false, fly = false } = {}) {
      if (!grid) return;
      // never show the same record twice (the wall may have loaded it a moment before the save returned)
      grid.querySelectorAll(`[data-id="${CSS.escape(row.id)}"]`).forEach(x => x.remove());
      rows = rows.filter(x => x.id !== row.id);
      rows.unshift(row); if (!pending) justMade.push(row);
      const li = item(row, { pending, isNew: !reduced() });
      grid.prepend(li); errorEl.hidden = true; syncEmpty();
    },
    replaceLocal(localId, row) { const li = grid.querySelector(`[data-id="${CSS.escape(localId)}"]`); const n = item(row, { isNew: !reduced() }); if (li) li.replaceWith(n); else grid.prepend(n); },
    removeLocal(localId) { grid.querySelector(`[data-id="${CSS.escape(localId)}"]`)?.remove(); syncEmpty(); },
  };
})();

export { crate };
