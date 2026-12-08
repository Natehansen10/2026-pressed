/*
  Record takeover: camera zoom on the wall, sleeve FLIP into the stage, vinyl slides out,
  liner notes wipe in. Also runs "Play the year" as auto-advancing story slides.
*/
import { RECORDS, THEMES } from '../data/moments.js';
import { $, $$, h, esc, reduced, applyTheme, clearTheme, daysUntil, fmt } from './util.js';
import { sleeveHTML, vinylHTML } from './sleeves.js';
import { sound } from './sound.js';

const END_THEME = { light: '#f3e7dc', dark: '#24100b', a400: '#e9b68f', a500: '#b4593b', a600: '#7a2a1a', cover: '#24100b' };
const ICON = {
  play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4l8.4-5.2z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.8h3v10.4H4zM9 2.8h3v10.4H9z" fill="currentColor"/></svg>',
  prev: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  close: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 3.5 9 9m0-9-9 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  skip: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l6 5-6 5zM10 3l6 5-6 5z" fill="currentColor" transform="scale(.82) translate(1 2)"/></svg>',
};
const TONEARM = `<svg class="tonearm" viewBox="0 0 200 300" aria-hidden="true">
  <defs><linearGradient id="armg" x1="0" x2="1"><stop offset="0" stop-color="#d9d4cb"/><stop offset=".5" stop-color="#f7f3ec"/><stop offset="1" stop-color="#a9a399"/></linearGradient></defs>
  <circle cx="157" cy="34" r="25" fill="#1b1915" opacity=".35"/>
  <circle cx="157" cy="34" r="19" fill="url(#armg)"/><circle cx="157" cy="34" r="7" fill="#4a4640"/>
  <path d="M157 34 L181 6" stroke="url(#armg)" stroke-width="6" stroke-linecap="round"/>
  <rect x="172" y="-6" width="20" height="16" rx="3" fill="#2b2824" transform="rotate(42 182 2)"/>
  <path d="M157 34 L66 236" stroke="url(#armg)" stroke-width="5.5" stroke-linecap="round"/>
  <path d="M66 236 L44 270" stroke="url(#armg)" stroke-width="5.5" stroke-linecap="round"/>
  <rect x="30" y="262" width="26" height="22" rx="3" fill="#2b2824" transform="rotate(32 43 273)"/>
  <path d="M38 282 l-2 6" stroke="#e9e4da" stroke-width="1.4"/></svg>`;

let root, els = {}, api = {};
let state = { open: false, id: null, story: false, end: false, playing: false, sourceTile: null, lastFocus: null, busy: false };
let storyAnim = null, userPaused = false, holdPaused = false;
const idx = id => RECORDS.findIndex(r => r.id === id);

export function initTakeover(opts) {
  api = opts; // { go(hash, {replace}), closeRoute(), getTile(id), getThumb(id), onPlay(id), scrollTo(id) }
  root = $('#takeover');
  root.innerHTML = `
  <div class="tk-wash"></div>
  <div class="tk-top">
    <ol class="tk-progress" aria-hidden="true">${RECORDS.map(() => '<li><i></i></li>').join('')}</ol>
    <div class="tk-bar">
      <p class="eyebrow tk-where" aria-live="polite"></p>
      <button class="btn btn-sm btn-outline tk-story-only" type="button" data-act="story-pause" aria-pressed="false"><span>Pause</span></button>
      <button class="btn btn-sm btn-outline tk-sound" type="button" data-act="sound" aria-pressed="false"><span>Sound off</span></button>
      <button class="btn btn-sm" type="button" data-act="close" aria-label="Close record">${ICON.close}<span>Close</span></button>
    </div>
  </div>
  <div class="tk-stage">
    <div class="tk-vinyl"></div>
    <div class="tk-sleeve"></div>
    ${TONEARM}
    <button class="tap-zone prev" type="button" data-act="prev" tabindex="-1" aria-hidden="true"></button>
    <button class="tap-zone next" type="button" data-act="next" tabindex="-1" aria-hidden="true"></button>
  </div>
  <div class="tk-copy">
    <p class="eyebrow tk-month" style="--i:0"></p>
    <h2 class="serif tk-title" id="tkTitle" style="--i:1" tabindex="-1"></h2>
    <p class="tk-line" style="--i:2"></p>
    <blockquote class="tk-why" style="--i:3"><p></p><cite>Nate, on why it made the record</cite></blockquote>
    <dl class="tk-nums" style="--i:4"></dl>
    <figure class="tk-photo" style="--i:5"></figure>
  </div>
  <div class="tk-ctrl">
    <button class="btn btn-icon" type="button" data-act="prev">${ICON.prev}</button>
    <button class="btn btn-primary" type="button" data-act="play" aria-pressed="false">${ICON.play}<span>Play</span></button>
    <button class="btn btn-icon" type="button" data-act="next">${ICON.next}</button>
    <span class="spacer"></span>
    <button class="btn btn-sm tk-story-only" type="button" data-act="skip">${ICON.skip}<span>Skip to the end</span></button>
  </div>
  <section class="tk-end" aria-labelledby="tkEndTitle">
    <div class="tk-end-inner">
      <div class="mini-sleeves" aria-hidden="true">${RECORDS.map(r => sleeveHTML(r)).join('')}</div>
      <p class="eyebrow">End of side B</p>
      <h2 class="serif" id="tkEndTitle" tabindex="-1">Thank you for listening.</h2>
      <p>That was my 2026 in seven tracks, with one still waiting at the plant. See which records everyone else played most, or press your own year into the crate.</p>
      <div class="acts">
        <button class="btn btn-primary" type="button" data-act="to-charts"><span>See the charts</span></button>
        <button class="btn" type="button" data-act="to-plant"><span>Press your own</span></button>
        <button class="btn" type="button" data-act="replay"><span>Play it again</span></button>
      </div>
    </div>
  </section>`;
  els = {
    wash: $('.tk-wash', root), where: $('.tk-where', root), progress: $$('.tk-progress li', root),
    stage: $('.tk-stage', root), sleeve: $('.tk-sleeve', root), vinyl: $('.tk-vinyl', root),
    copy: $('.tk-copy', root), month: $('.tk-month', root), title: $('.tk-title', root), line: $('.tk-line', root),
    why: $('.tk-why p', root), nums: $('.tk-nums', root), photo: $('.tk-photo', root),
    play: $('[data-act="play"]', root.querySelector('.tk-ctrl')), prev: $('.tk-ctrl [data-act="prev"]', root), next: $('.tk-ctrl [data-act="next"]', root),
    pauseBtn: $('[data-act="story-pause"]', root), soundBtn: $('[data-act="sound"]', root), endTitle: $('#tkEndTitle', root),
  };

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (b) { act(b.dataset.act, e); return; }
    if (e.target.closest('.tk-vinyl')) { togglePlay(); }
  });
  root.addEventListener('keydown', onKey);
  // Esc and Tab still work while focus is outside the dialog (mid-animation, after a mouse click)
  document.addEventListener('keydown', e => { if (state.open && !root.contains(e.target) && (e.key === 'Escape' || e.key === 'Tab')) onKey(e); });
  sound.onChange(on => { els.soundBtn.setAttribute('aria-pressed', String(on)); els.soundBtn.querySelector('span').textContent = on ? 'Sound on' : 'Sound off'; });

  // swipe between records on touch
  let sx = 0, sy = 0, st = 0;
  els.stage.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; st = Date.now(); if (state.story) { holdPaused = true; syncStory(); } });
  addEventListener('pointerup', e => {
    if (!state.open) return;
    if (holdPaused) { holdPaused = false; syncStory(); }
    if (!st) return; const dx = e.clientX - sx, dy = e.clientY - sy; const quick = Date.now() - st < 600; st = 0;
    if (quick && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) act(dx < 0 ? 'next' : 'prev');
  });
  // pause the story while reading with the pointer over the notes (desktop)
  els.copy.addEventListener('mouseenter', () => { if (state.story) { holdPaused = true; syncStory(); } });
  els.copy.addEventListener('mouseleave', () => { if (state.story) { holdPaused = false; syncStory(); } });
  document.addEventListener('visibilitychange', syncStory);
  return { show, hide, get isOpen() { return state.open; }, get current() { return state.id; } };
}

/* ---------------- content ---------------- */
function fill(rec) {
  const t = THEMES[rec.theme];
  applyTheme(document.documentElement, t);
  const i = idx(rec.id);
  els.where.textContent = `Side ${rec.side} \u00b7 Track ${rec.track} of 7${state.story ? ' \u00b7 Playing the year' : ''}`;
  els.month.textContent = `Side ${rec.side}, track ${rec.track} \u00b7 ${rec.unpressed ? 'Next: ' + rec.when : rec.when}`;
  els.title.textContent = rec.title;
  els.line.textContent = rec.line;
  els.why.textContent = rec.why;
  els.nums.replaceChildren(...rec.numbers.map(n => h('div', {}, h('dt', { text: n.label }), h('dd', { class: n.small ? 'is-small' : '', text: n.value }))));
  if (rec.countdown) {
    const d = daysUntil(rec.countdown);
    if (d > 0) els.nums.append(h('div', {}, h('dt', { text: d === 1 ? 'day to race day' : 'days to race day' }), h('dd', { text: fmt(d) })));
  }
  els.photo.replaceChildren();
  if (rec.photo) els.photo.append(h('img', { src: rec.photo, alt: `Photo for ${rec.title}`, loading: 'lazy' }));
  els.sleeve.innerHTML = sleeveHTML(rec, { label: true });
  els.vinyl.innerHTML = vinylHTML(rec);
  els.progress.forEach((li, k) => { li.className = k < i ? 'is-done' : k === i ? 'is-cur' : ''; li.style.removeProperty('--p'); });
  const prev = RECORDS[i - 1], next = RECORDS[i + 1];
  els.prev.disabled = !prev && !state.story;
  els.prev.setAttribute('aria-label', prev ? `Previous record: ${prev.title}` : state.story ? 'Restart this record' : 'No previous record');
  els.next.disabled = !next && !state.story;
  els.next.setAttribute('aria-label', next ? `Next record: ${next.title}` : state.story ? 'Finish: end of side B' : 'No next record');
  root.classList.toggle('is-story', state.story);
}

function setPlaying(on, { count = true } = {}) {
  state.playing = on;
  root.classList.toggle('is-playing', on);
  els.play.setAttribute('aria-pressed', String(on));
  els.play.innerHTML = (on ? ICON.pause : ICON.play) + `<span>${on ? 'Pause' : 'Play'}</span>`;
  if (on) { sound.needleDown(); if (count && state.id) api.onPlay?.(state.id); }
  else sound.needleUp();
}
function togglePlay() { if (state.open && !state.end) setPlaying(!state.playing); }

/* ---------------- open / close ---------------- */
function show(id, { story = false, source = null } = {}) {
  if (id === 'end') { if (!state.open) openShell(null, { story: true }); goEnd(); return; }
  const rec = RECORDS.find(r => r.id === id);
  if (!rec) { api.closeRoute(); return; }
  if (state.open) {
    if (state.end) leaveEnd();
    if (state.id === id && state.story === story) return;
    state.story = story;
    switchTo(rec);
    return;
  }
  openShell(rec, { story, source });
}

function openShell(rec, { story, source }) {
  state.open = true; state.story = story; state.end = false; state.id = rec ? rec.id : null;
  const ae = document.activeElement && document.activeElement !== document.body ? document.activeElement : null;
  state.lastFocus = ae || (source && (source.closest?.('button') || source.closest?.('.d-card')?.querySelector('.d-title button') || source.closest?.('.ch-row')?.querySelector('button'))) || null;
  // reduced motion: Play the year never advances on its own; the visitor taps Next or turns auto-advance on
  userPaused = !!story && reduced(); holdPaused = false; els.pauseBtn.setAttribute('aria-pressed', String(userPaused)); els.pauseBtn.querySelector('span').textContent = userPaused ? 'Auto-advance' : 'Pause';
  const html = document.documentElement;
  html.classList.add('tk-open', 'is-locked');
  ['.hero-section', 'main', '#footer', '#nav'].forEach(s => { const n = $(s); if (n) n.inert = true; });
  root.hidden = false;
  root.classList.remove('is-in', 'is-ready', 'is-out', 'is-playing', 'is-end', 'is-solid');
  if (rec) fill(rec);
  const hero = $('#hero');
  const tile = source && source.closest?.('.tile');
  const heroVisible = scrollY < innerHeight * 0.25;
  const camera = !!(tile && heroVisible && !reduced());
  state.sourceTile = tile && heroVisible ? tile : null;
  root.classList.toggle('is-solid', !camera);
  void root.offsetWidth;
  root.classList.add('is-in');

  if (camera) {
    const r = tile.getBoundingClientRect();
    const grid = $('#grid');
    const dx = innerWidth / 2 - (r.left + r.width / 2), dy = innerHeight / 2 - (r.top + r.height / 2);
    const s = Math.min(2.75, Math.max(1.05, (Math.min(innerWidth, innerHeight) * 0.45) / r.width));
    tile.classList.add('is-focus');
    hero.classList.add('is-active');
    grid.style.transform = `translate3d(${dx * 0.5}px, ${dy * 0.5}px, 0) scale(${s})`;
  }
  const from = !reduced() && rec && source ? (camera ? null : source.getBoundingClientRect()) : null;
  if (reduced() || !rec) { land(); return; }
  if (camera) setTimeout(() => state.open && state.id === rec.id && flip(tile.querySelector('.cover').getBoundingClientRect(), rec), 420);
  else if (from && from.width > 0) flip(from, rec);
  else { els.stage.animate([{ opacity: 0, transform: 'translateY(16px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 700, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }); setTimeout(land, 250); }
}

function flip(from, rec) {
  const to = els.sleeve.getBoundingClientRect();
  const clone = h('div', { class: 'fly-clone', 'aria-hidden': 'true' });
  clone.innerHTML = sleeveHTML(rec);
  Object.assign(clone.style, { left: to.left + 'px', top: to.top + 'px', width: to.width + 'px', height: to.height + 'px' });
  document.body.append(clone);
  els.sleeve.style.opacity = '0';
  const sx = from.width / to.width;
  const a = clone.animate([
    { transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${sx})` },
    { transform: 'none' },
  ], { duration: 620, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
  const done = () => { els.sleeve.style.opacity = ''; clone.remove(); land(); };
  a.onfinish = done; a.oncancel = done;
}

function land() {
  if (!state.open) return;
  root.classList.add('is-out');
  setTimeout(() => {
    if (!state.open) return;
    root.classList.add('is-ready');
    if (state.end) return;
    (state.story ? els.title : els.play).focus({ preventScroll: true });
    if (state.story) { setPlaying(true); startStory(); }
    else if (api.consumeAutoplay?.(state.id)) setPlaying(true);
  }, reduced() ? 0 : 380);
}

function switchTo(rec) {
  stopStory();
  const wasPlaying = state.playing;
  if (state.playing) setPlaying(false);
  state.id = rec.id;
  const dur = reduced() ? 0 : 260;
  const out = reduced() ? null : els.stage.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-28px)' }], { duration: dur, easing: 'cubic-bezier(0.4, 0, 1, 1)', fill: 'forwards' });
  if (!reduced()) els.copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: dur, fill: 'forwards' });
  const swap = () => {
    root.classList.remove('is-ready', 'is-out');
    fill(rec);
    out?.cancel(); els.copy.getAnimations().forEach(a => a.cancel());
    if (!reduced()) els.stage.animate([{ opacity: 0, transform: 'translateX(36px)' }, { opacity: 1, transform: 'none' }], { duration: 560, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });
    void root.offsetWidth;
    setTimeout(() => {
      if (state.id !== rec.id) return;
      root.classList.add('is-out', 'is-ready');
      if (state.story) { setPlaying(true); startStory(); }
      else if (wasPlaying) setPlaying(true);
    }, reduced() ? 0 : 220);
  };
  if (out) out.onfinish = swap; else swap();
}

function hide() {
  if (!state.open) return;
  stopStory();
  if (state.playing) setPlaying(false, { count: false });
  const html = document.documentElement, hero = $('#hero'), grid = $('#grid');
  root.classList.remove('is-ready', 'is-out', 'is-in', 'is-end');
  hero.classList.remove('is-active');
  grid.style.transform = '';
  const tile = state.sourceTile;
  setTimeout(() => tile && tile.classList.remove('is-focus'), reduced() ? 0 : 240);
  state.open = false; state.end = false;
  const finish = () => {
    if (state.open) return;
    root.hidden = true;
    clearTheme(html);
    html.classList.remove('tk-open', 'is-locked');
    ['.hero-section', 'main', '#footer', '#nav'].forEach(s => { const n = $(s); if (n) n.inert = false; });
    const back = state.lastFocus && document.contains(state.lastFocus) && state.lastFocus.offsetParent !== null ? state.lastFocus : (state.id && api.getTile(state.id));
    back?.focus?.({ preventScroll: true });
    state.id = null; state.sourceTile = null;
  };
  if (reduced()) finish(); else setTimeout(finish, 520);
}

/* ---------------- story mode ---------------- */
function storyDuration(rec) {
  const words = (rec.line + ' ' + rec.why).split(/\s+/).length;
  return Math.min(13000, Math.max(7000, words * 300));
}
function startStory() {
  stopStory();
  const i = idx(state.id); if (i < 0) return;
  const bar = els.progress[i].querySelector('i');
  storyAnim = bar.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: storyDuration(RECORDS[i]), easing: 'linear', fill: 'forwards' });
  storyAnim.onfinish = () => { storyAnim = null; act('next'); };
  syncStory();
}
function stopStory() { if (storyAnim) { storyAnim.onfinish = null; storyAnim.cancel(); storyAnim = null; } }
function syncStory() {
  if (!storyAnim) return;
  const paused = userPaused || holdPaused || document.hidden;
  if (paused && storyAnim.playState === 'running') storyAnim.pause();
  else if (!paused && storyAnim.playState === 'paused') storyAnim.play();
}

function goEnd() {
  stopStory();
  if (state.playing) setPlaying(false, { count: false });
  state.end = true; state.story = true;
  applyTheme(document.documentElement, END_THEME);
  els.progress.forEach(li => { li.className = 'is-done'; });
  root.classList.add('is-in', 'is-story', 'is-end', 'is-solid');
  root.classList.remove('is-out', 'is-ready');
  els.where.textContent = 'End of side B';
  setTimeout(() => els.endTitle.focus({ preventScroll: true }), reduced() ? 0 : 200);
}
function leaveEnd() { state.end = false; root.classList.remove('is-end'); }

/* ---------------- actions ---------------- */
function act(a) {
  const i = idx(state.id);
  switch (a) {
    case 'close': api.closeRoute(); break;
    case 'play': togglePlay(); break;
    case 'sound': sound.toggle(); break;
    case 'prev':
      if (state.end) { api.go('#/play/' + RECORDS[6].id, { replace: true }); break; }
      if (i > 0) api.go(`#/${state.story ? 'play' : 'record'}/${RECORDS[i - 1].id}`, { replace: true });
      else if (state.story) startStory();
      break;
    case 'next':
      if (state.end) break;
      if (i < RECORDS.length - 1) api.go(`#/${state.story ? 'play' : 'record'}/${RECORDS[i + 1].id}`, { replace: true });
      else if (state.story) api.go('#/play/end', { replace: true });
      break;
    case 'skip': api.go('#/play/end', { replace: true }); break;
    case 'story-pause':
      userPaused = !userPaused;
      els.pauseBtn.setAttribute('aria-pressed', String(userPaused));
      els.pauseBtn.querySelector('span').textContent = userPaused ? 'Resume' : 'Pause';
      syncStory(); break;
    case 'to-charts': api.closeRoute(); setTimeout(() => api.scrollTo('charts'), reduced() ? 0 : 560); break;
    case 'to-plant': api.closeRoute(); setTimeout(() => api.scrollTo('plant'), reduced() ? 0 : 560); break;
    case 'replay': api.go('#/play/' + RECORDS[0].id, { replace: true }); break;
  }
}

function onKey(e) {
  if (e.key === 'Escape') { e.preventDefault(); act('close'); return; }
  if (e.key === 'Tab') {
    const f = $$('button:not([disabled]):not([tabindex="-1"]), a[href], [tabindex="0"]', root).filter(x => x.offsetParent !== null && !x.closest('[hidden]') && getComputedStyle(x).visibility !== 'hidden');
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (!root.contains(document.activeElement)) { e.preventDefault(); (e.shiftKey ? last : first).focus(); }
    else if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    return;
  }
  if (state.end) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); act('next'); }
  else if (e.key === 'ArrowLeft') { e.preventDefault(); act('prev'); }
  else if ((e.key === ' ' || e.key === 'k') && !e.target.closest('button, a')) { e.preventDefault(); togglePlay(); }
  if (state.story && e.target.closest('.tk-ctrl, .tk-bar') && e.key !== 'Tab') { /* interacting with controls counts as engagement */ }
}
