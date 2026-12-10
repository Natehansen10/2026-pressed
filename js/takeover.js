/*
  Record takeover: camera zoom on the wall, sleeve FLIP into the stage, vinyl slides out,
  liner notes wipe in. Also runs "Play the year" as auto-advancing story slides.
*/
import { RECORDS, THEMES, SITE } from '../data/moments.js?v=20';
import { $, $$, h, esc, reduced, applyTheme, clearTheme, daysUntil, fmt } from './util.js?v=20';
import { openLightbox } from './lightbox.js?v=20';
import { sleeveHTML, vinylHTML } from './sleeves.js?v=20';
import { sound } from './sound.js?v=20';
import { markEls } from './marks.js?v=20';
import { narration } from './narration.js?v=20';

const END_THEME = { light: '#f3e7dc', dark: '#24100b', a400: '#e9b68f', a500: '#b4593b', a600: '#7a2a1a', cover: '#24100b' };
const ICON = {
  play: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4l8.4-5.2z" fill="currentColor"/></svg>',
  pause: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.8h3v10.4H4zM9 2.8h3v10.4H9z" fill="currentColor"/></svg>',
  prev: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 3 5 8l5 5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  next: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m6 3 5 5-5 5" stroke="currentColor" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  close: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 3.5 9 9m0-9-9 9" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
  text: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 4h11M2.5 8h11M2.5 12h7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>',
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
// narration: voice = the open record (or intro) has a usable audio file
let voice = false, voiceSrc = '', pendingCount = false, readOpen = false, readUser = false, readTouched = 0;
const VOICE_BAR = `<div class="tk-voice" data-voice hidden>
      <span class="tk-t" data-el>0:00</span>
      <div class="tk-scrub" role="slider" tabindex="0" aria-label="Narration position" aria-valuemin="0" aria-valuemax="0" aria-valuenow="0" aria-valuetext="0:00"><i></i><b></b></div>
      <span class="tk-t" data-tot>--:--</span>
    </div>`;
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
    <figure class="tk-photo"></figure>
    ${TONEARM}
    <button class="tk-drop" type="button" data-act="play" tabindex="-1" aria-hidden="true"><i></i>${ICON.play}</button>
    <button class="tap-zone prev" type="button" data-act="prev" tabindex="-1" aria-hidden="true"></button>
    <button class="tap-zone next" type="button" data-act="next" tabindex="-1" aria-hidden="true"></button>
  </div>
  <div class="tk-copy">
    <p class="eyebrow tk-month" style="--i:0"></p>
    <h2 class="serif tk-title" id="tkTitle" style="--i:1" tabindex="-1"></h2>
    <p class="tk-line" style="--i:2"></p>
    <blockquote class="tk-why" style="--i:3"><p></p><cite>Nate, on why it made the record</cite></blockquote>
    <dl class="tk-nums" style="--i:4"></dl>
    <div class="tk-feat" style="--i:5"><p class="tk-feat-h">Featuring</p><div class="tk-marks"></div></div>
    <div class="tk-read" style="--i:6">
      <button class="tk-read-btn" type="button" data-act="read" aria-expanded="false" aria-controls="tkScript">${ICON.text}<span>Read along</span></button>
      <div class="tk-script" id="tkScript" role="region" aria-label="Transcript" tabindex="0" hidden><p></p></div>
    </div>
  </div>
  <div class="tk-ctrl">
    ${VOICE_BAR}
    <button class="btn btn-icon" type="button" data-act="prev">${ICON.prev}</button>
    <button class="btn btn-primary" type="button" data-act="play" aria-pressed="false">${ICON.play}<span>Play</span></button>
    <button class="btn btn-icon" type="button" data-act="next">${ICON.next}</button>
    <span class="spacer"></span>
    <button class="btn btn-sm tk-story-only" type="button" data-act="skip">${ICON.skip}<span>Skip to the end</span></button>
  </div>
  <section class="tk-intro" aria-labelledby="tkIntroTitle">
    <div class="tk-intro-inner">
      <p class="eyebrow">Play the year \u00b7 Intro</p>
      <h2 class="serif" id="tkIntroTitle" tabindex="-1">My 2026 on Vinyl</h2>
      <p class="tk-intro-by">Nate Hansen</p>
      <p class="tk-intro-script"></p>
      ${VOICE_BAR}
      <div class="acts">
        <button class="btn btn-primary" type="button" data-act="play" aria-pressed="false">${ICON.play}<span>Play</span></button>
        <button class="btn" type="button" data-act="next"><span>Start record one</span>${ICON.next}</button>
      </div>
    </div>
  </section>
  <section class="tk-end" aria-labelledby="tkEndTitle">
    <div class="tk-end-inner">
      <div class="mini-sleeves" aria-hidden="true">${RECORDS.map(r => sleeveHTML(r)).join('')}</div>
      <p class="eyebrow">That's the year</p>
      <h2 class="serif" id="tkEndTitle" tabindex="-1">That was my 2026.</h2>
      <p>Thanks for listening.</p>
      <div class="acts">
        <button class="btn btn-primary" type="button" data-act="to-charts"><span>See what's most played</span></button>
        <button class="btn" type="button" data-act="to-plant"><span>Make your own</span></button>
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
    feat: $('.tk-feat', root), marks: $('.tk-marks', root), read: $('.tk-read', root), readBtn: $('.tk-read-btn', root), script: $('.tk-script', root),
    voices: $$('[data-voice]', root), intro: $('.tk-intro', root), introTitle: $('#tkIntroTitle', root), introPlay: $('.tk-intro [data-act="play"]', root),
    drop: $('.tk-drop', root),
  };

  root.addEventListener('click', e => {
    const b = e.target.closest('[data-act]');
    if (b) { act(b.dataset.act, e); return; }
    if (e.target.closest('.tk-vinyl')) { togglePlay(); }
  });
  root.addEventListener('keydown', onKey);
  // Esc and Tab still work while focus is outside the dialog (mid-animation, after a mouse click)
  document.addEventListener('keydown', e => { if (state.open && !root.contains(e.target) && (e.key === 'Escape' || e.key === 'Tab')) onKey(e); });
  sound.onChange(syncSoundBtn);
  initVoice();

  // swipe between records on touch
  let sx = 0, sy = 0, st = 0;
  els.stage.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; st = Date.now(); if (state.story && !voice) { holdPaused = true; syncStory(); } });
  addEventListener('pointerup', e => {
    if (!state.open) return;
    if (holdPaused) { holdPaused = false; syncStory(); }
    if (!st) return; const dx = e.clientX - sx, dy = e.clientY - sy; const quick = Date.now() - st < 600; st = 0;
    if (quick && Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) act(dx < 0 ? 'next' : 'prev');
  });
  // pause the story while reading with the pointer over the notes (desktop)
  els.copy.addEventListener('mouseenter', () => { if (state.story && !voice) { holdPaused = true; syncStory(); } });
  els.copy.addEventListener('mouseleave', () => { if (state.story) { holdPaused = false; syncStory(); } });
  document.addEventListener('visibilitychange', syncStory);
  return { show, hide, get isOpen() { return state.open; }, get current() { return state.id; } };
}

/* ---------------- content ---------------- */
function fill(rec) {
  const t = THEMES[rec.theme];
  applyTheme(document.documentElement, t);
  const i = idx(rec.id);
  els.where.textContent = `Record ${i + 1} of 7${state.story ? ' \u00b7 Playing the year' : ''}`;
  els.month.textContent = `Record ${i + 1} of 7 \u00b7 ${rec.unpressed ? 'Coming ' + rec.when : rec.when}`;
  els.title.textContent = rec.title;
  els.line.textContent = rec.line;
  els.why.textContent = rec.why;
  els.nums.replaceChildren(...rec.numbers.map(n => h('div', {}, h('dt', { text: n.label }), h('dd', { class: n.small ? 'is-small' : '', text: n.value }))));
  if (rec.countdown) {
    const d = daysUntil(rec.countdown);
    if (d > 0) els.nums.append(h('div', {}, h('dt', { text: d === 1 ? 'day to race day' : 'days to race day' }), h('dd', { text: fmt(d) })));
  }
  els.marks.replaceChildren(...markEls(rec, { scale: 1.6 }));
  els.feat.hidden = !els.marks.childElementCount;
  els.script.querySelector('p').textContent = rec.script || '';
  els.read.hidden = !rec.script;
  setRead(readUser && !!rec.script);
  const nx = RECORDS[i + 1];
  setVoice(rec.audio, rec.title, nx && nx.audio);
  els.photo.replaceChildren();
  if (rec.photo) {
    const alt = rec.photoAlt || `Photo for ${rec.title}`;
    const b = h('button', { type: 'button', class: 'tk-photo-btn', 'aria-label': `Open photo larger: ${alt}` }, h('img', { src: rec.photo, alt: '', loading: 'lazy' }));
    b.onclick = e => { e.stopPropagation(); openLightbox([{ src: rec.photo, alt }], 0, b); };
    els.photo.append(b);
  }
  els.sleeve.innerHTML = sleeveHTML(rec, { label: true });
  els.vinyl.innerHTML = vinylHTML(rec);
  els.progress.forEach((li, k) => { li.className = k < i ? 'is-done' : k === i ? 'is-cur' : ''; li.style.removeProperty('--p'); });
  const prev = RECORDS[i - 1], next = RECORDS[i + 1];
  els.prev.disabled = !prev && !state.story;
  els.prev.setAttribute('aria-label', prev ? `Previous record: ${prev.title}` : state.story ? 'Restart this record' : 'No previous record');
  els.next.disabled = !next && !state.story;
  els.next.setAttribute('aria-label', next ? `Next record: ${next.title}` : state.story ? 'Finish: that\u2019s the year' : 'No next record');
  root.classList.toggle('is-story', state.story);
}

function setPlaying(on, { count = true } = {}) {
  if (voice) {
    if (on) {
      pendingCount = count && !!state.id && !state.intro;
      narration.play().catch(err => {
        if (!state.open) return;
        pendingCount = false;
        if (err && err.name === 'NotAllowedError') { reflect(false, false); if (state.story) setStoryPaused(true); }
        else if (err && err.name === 'AbortError') { /* replaced by a newer load */ }
        else voiceFailed();
      });
    } else { narration.pause(); reflect(false, false); }
    return;
  }
  reflect(on, count);
}
function reflect(on, count) {
  state.playing = on;
  root.classList.toggle('is-playing', on);
  [els.play, els.introPlay].forEach(b => { b.setAttribute('aria-pressed', String(on)); b.innerHTML = (on ? ICON.pause : ICON.play) + `<span>${on ? 'Pause' : 'Play'}</span>`; });
  els.drop.innerHTML = '<i></i>' + (on ? ICON.pause : ICON.play);
  if (on) { sound.duck(voice); sound.needleDown(); if (count && state.id) api.onPlay?.(state.id); }
  else sound.needleUp();
  // with a voice the story button mirrors the narration; the visitor's own pause choice (userPaused) is untouched
  if (voice && state.story) { els.pauseBtn.setAttribute('aria-pressed', String(!on)); els.pauseBtn.querySelector('span').textContent = on ? 'Pause' : 'Resume'; }
}
function setStoryPaused(p, sync = true) {
  userPaused = p;
  els.pauseBtn.setAttribute('aria-pressed', String(p));
  els.pauseBtn.querySelector('span').textContent = p ? 'Resume' : 'Pause';
  if (sync) syncStory();
}

/* ---------------- narration ---------------- */
function setVoice(src, title, next) {
  voice = narration.usable(src);
  voiceSrc = voice ? src : '';
  root.classList.toggle('has-voice', voice);
  els.voices.forEach(v => { v.hidden = !voice; });
  narration.load(voiceSrc, { title });
  if (voice) { showTime(0, narration.duration(src)); if (next) narration.prefetch(next); }
  if (!voice && state.story) setStoryPaused(userPaused, false);
  syncSoundBtn();
}
function voiceFailed() {
  if (!voice) return;
  const wasStory = state.story && !state.end, intro = state.intro;
  voice = false; voiceSrc = '';
  root.classList.remove('has-voice');
  els.voices.forEach(v => { v.hidden = true; });
  syncSoundBtn();
  if (intro) { leaveIntro(); return; }
  setRead(true);
  if (state.story) setStoryPaused(userPaused, false);
  if (wasStory && !storyAnim && root.classList.contains('is-ready')) { reflect(true, false); startStory(); }
}
function showTime(t, d) {
  const ok = isFinite(d) && d > 0, p = ok ? Math.min(1, t / d) : 0;
  els.voices.forEach(v => {
    v.querySelector('[data-el]').textContent = narration.fmt(t);
    v.querySelector('[data-tot]').textContent = narration.fmt(ok ? d : NaN);
    const sc = v.querySelector('.tk-scrub');
    sc.style.setProperty('--v', p.toFixed(4));
    sc.setAttribute('aria-valuemax', String(ok ? Math.round(d) : 0));
    sc.setAttribute('aria-valuenow', String(Math.round(t)));
    sc.setAttribute('aria-valuetext', ok ? `${narration.fmt(t)} of ${narration.fmt(d)}` : narration.fmt(t));
  });
  if (state.story && !state.intro && !state.end) { const li = els.progress[idx(state.id)]; if (li) li.style.setProperty('--p', p.toFixed(4)); }
  if (readOpen && state.playing && Date.now() - readTouched > 4000) {
    const sc = els.script, max = sc.scrollHeight - sc.clientHeight;
    if (max > 4) sc.scrollTop = Math.round(max * p);
  }
}
function setRead(open) {
  readOpen = open;
  els.script.hidden = !open;
  els.readBtn.setAttribute('aria-expanded', String(open));
  els.readBtn.querySelector('span').textContent = open ? 'Hide transcript' : 'Read along';
}
function syncSoundBtn() {
  const b = els.soundBtn; if (!b) return;
  const on = voice ? !narration.muted : sound.enabled;
  b.setAttribute('aria-pressed', String(on));
  b.querySelector('span').textContent = voice ? (on ? 'Voice on' : 'Voice muted') : (on ? 'Sound on' : 'Sound off');
}
function initVoice() {
  narration.on('state', on => {
    if (!state.open || !voice) return;
    if (on === state.playing) return;
    reflect(on, on && pendingCount); if (on) pendingCount = false;
  });
  narration.on('time', (t, d) => { if (state.open && voice) showTime(t, d); });
  narration.on('ended', src => {
    if (!state.open || !voice || src !== voiceSrc) return;
    if (state.intro) { leaveIntro(); return; }
    if (state.story && !state.end) act('next');
  });
  narration.on('error', src => { if (state.open && voice && src === voiceSrc) voiceFailed(); });
  narration.setHandlers({
    play: () => { if (state.open && !state.playing) setPlaying(true); },
    pause: () => { if (state.open && state.playing) setPlaying(false); },
    nexttrack: () => state.open && act('next'),
    previoustrack: () => state.open && act('prev'),
    seekto: d => narration.seek(d.seekTime),
  });
  els.script.addEventListener('wheel', () => { readTouched = Date.now(); }, { passive: true });
  els.script.addEventListener('pointerdown', () => { readTouched = Date.now(); });
  els.voices.forEach(v => {
    const sc = v.querySelector('.tk-scrub');
    let drag = false;
    const at = e => { const r = sc.getBoundingClientRect(); narration.seek(Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)) * (narration.total || 0)); };
    sc.addEventListener('pointerdown', e => { e.stopPropagation(); drag = true; sc.setPointerCapture?.(e.pointerId); sc.classList.add('is-drag'); at(e); });
    sc.addEventListener('pointermove', e => { if (drag) at(e); });
    const end = () => { drag = false; sc.classList.remove('is-drag'); };
    sc.addEventListener('pointerup', end); sc.addEventListener('pointercancel', end);
    sc.addEventListener('keydown', e => {
      const d = narration.total || 0, t = narration.time;
      const step = { ArrowLeft: -5, ArrowDown: -5, ArrowRight: 5, ArrowUp: 5, PageDown: -15, PageUp: 15 }[e.key];
      if (step != null) narration.seek(t + step);
      else if (e.key === 'Home') narration.seek(0);
      else if (e.key === 'End') narration.seek(Math.max(0, d - 0.25));
      else return;
      e.preventDefault(); e.stopPropagation();
    });
  });
}

/* ---------------- intro title card (only when SITE.intro has audio) ---------------- */
function enterIntro() {
  state.intro = true;
  applyTheme(document.documentElement, END_THEME);
  root.classList.add('is-intro');
  $('.tk-intro-script', root).textContent = SITE.intro.script;
  els.where.textContent = 'Play the year \u00b7 Intro';
  setVoice(SITE.intro.audio, 'My 2026 on Vinyl. Intro', RECORDS[0].audio);
}
function leaveIntro() {
  if (!state.intro) return;
  state.intro = false;
  narration.pause(); reflect(false, false);
  root.classList.remove('is-intro');
  const rec = RECORDS.find(r => r.id === state.id);
  fill(rec);
  els.title.focus({ preventScroll: true });
  if (state.story) { setPlaying(true); startStory(); }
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
  state.intro = false;
  const intro = story && rec.id === RECORDS[0].id && SITE.intro && narration.usable(SITE.intro.audio);
  openShell(rec, { story, source, intro });
}

function openShell(rec, { story, source, intro = false }) {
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
  if (intro) enterIntro();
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
    if (state.intro) { els.introTitle.focus({ preventScroll: true }); setPlaying(true); return; }
    (state.story ? els.title : els.play).focus({ preventScroll: true });
    if (state.story) { setPlaying(true); startStory(); }
    else if (api.consumeAutoplay?.(state.id)) setPlaying(true);
  }, reduced() ? 0 : 380);
}

function switchTo(rec) {
  stopStory();
  if (state.intro) { state.intro = false; root.classList.remove('is-intro'); }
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
  narration.stop(); pendingCount = false;
  if (state.playing) reflect(false, false);
  state.intro = false; root.classList.remove('is-intro');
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
  if (voice) return; // the narration drives the progress and advances on 'ended'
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
  if (state.intro) { state.intro = false; root.classList.remove('is-intro'); }
  setVoice('', '');
  state.end = true; state.story = true;
  applyTheme(document.documentElement, END_THEME);
  els.progress.forEach(li => { li.className = 'is-done'; });
  root.classList.add('is-in', 'is-story', 'is-end', 'is-solid');
  root.classList.remove('is-out', 'is-ready');
  els.where.textContent = 'That\u2019s the year';
  setTimeout(() => els.endTitle.focus({ preventScroll: true }), reduced() ? 0 : 200);
}
function leaveEnd() { state.end = false; root.classList.remove('is-end'); }

/* ---------------- actions ---------------- */
function act(a) {
  const i = idx(state.id);
  switch (a) {
    case 'close': api.closeRoute(); break;
    case 'play': togglePlay(); break;
    case 'sound':
      if (voice) { narration.muted = !narration.muted; syncSoundBtn(); }
      else sound.toggle();
      break;
    case 'read':
      setRead(!readOpen); readUser = readOpen;
      if (readOpen) { els.script.scrollTop = 0; const cb = els.copy.getBoundingClientRect(), sb = els.script.getBoundingClientRect(); if (sb.bottom > cb.bottom - 8) els.copy.scrollTo({ top: els.copy.scrollTop + sb.bottom - cb.bottom + 24, behavior: reduced() ? 'auto' : 'smooth' }); }
      break;
    case 'prev':
      if (state.intro) { narration.seek(0); setPlaying(true); break; }
      if (state.end) { api.go('#/play/' + RECORDS[6].id, { replace: true }); break; }
      if (i > 0) api.go(`#/${state.story ? 'play' : 'record'}/${RECORDS[i - 1].id}`, { replace: true });
      else if (state.story) { if (voice) { narration.seek(0); setPlaying(true); } else startStory(); }
      break;
    case 'next':
      if (state.end) break;
      if (state.intro) { leaveIntro(); break; }
      if (i < RECORDS.length - 1) api.go(`#/${state.story ? 'play' : 'record'}/${RECORDS[i + 1].id}`, { replace: true });
      else if (state.story) api.go('#/play/end', { replace: true });
      break;
    case 'skip': api.go('#/play/end', { replace: true }); break;
    case 'story-pause':
      if (voice) { setPlaying(!state.playing); break; }
      setStoryPaused(!userPaused); break;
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
