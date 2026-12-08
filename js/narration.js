/* Voice narration. One shared <audio> element for the whole site, metadata-only preloading,
   a light prefetch of the next track, Media Session metadata, and a pause when the tab hides.
   It never starts on its own: play() is only called from a tap (or from the end of a track the
   visitor started). Files that fail are remembered and the record falls back to the timer. */

const el = new Audio();
el.preload = 'metadata';
const failed = new Set();
const durations = new Map();
const subs = { time: new Set(), state: new Set(), ended: new Set(), error: new Set(), duration: new Set() };
const emit = (k, ...a) => subs[k].forEach(fn => { try { fn(...a); } catch (e) { console.error(e); } });
let current = '', meta = null, hiddenPause = false, prefetched = new Set();

const abs = src => { try { return new URL(src, document.baseURI).href; } catch { return src; } };
const fmtTime = s => { if (!isFinite(s) || s < 0) return '--:--'; s = Math.round(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

function known(src, d) {
  if (!src || !isFinite(d) || d <= 0) return;
  if (durations.get(src) === d) return;
  durations.set(src, d); emit('duration', src, d);
}

el.addEventListener('loadedmetadata', () => { known(current, el.duration); emit('time', el.currentTime, el.duration); });
el.addEventListener('durationchange', () => known(current, el.duration));
el.addEventListener('timeupdate', () => emit('time', el.currentTime, el.duration));
el.addEventListener('seeked', () => emit('time', el.currentTime, el.duration));
el.addEventListener('playing', () => emit('state', true));
el.addEventListener('pause', () => emit('state', false));
el.addEventListener('ended', () => { emit('time', el.duration, el.duration); emit('ended', current); });
el.addEventListener('error', () => { if (!current) return; failed.add(current); const s = current; emit('error', s); });

document.addEventListener('visibilitychange', () => {
  if (document.hidden && !el.paused) { hiddenPause = true; el.pause(); }
  else if (!document.hidden && hiddenPause) { hiddenPause = false; el.play().catch(() => {}); }
});

function session() {
  const ms = navigator.mediaSession;
  if (!ms || !meta) return;
  try {
    ms.metadata = new MediaMetadata({ title: meta.title, artist: 'Nate Hansen', album: 'My 2026 on Vinyl', artwork: [{ src: abs('assets/og.png'), sizes: '1200x630', type: 'image/png' }] });
  } catch {}
}

export const narration = {
  el,
  fmt: fmtTime,
  usable: src => !!src && !failed.has(src),
  duration: src => durations.get(src),
  on(k, fn) { subs[k].add(fn); return () => subs[k].delete(fn); },
  /* point the shared element at a file; loads metadata only */
  load(src, m) {
    meta = m || meta; hiddenPause = false;
    if (current === src) { session(); return; }
    current = src;
    if (!el.paused) el.pause();
    if (!src) { el.removeAttribute('src'); el.load(); return; }
    el.src = src; el.load(); session();
  },
  get src() { return current; },
  get playing() { return !el.paused && !el.ended; },
  get time() { return el.currentTime; },
  get total() { return el.duration; },
  play() {
    if (!current || failed.has(current)) return Promise.reject(new Error('no audio'));
    hiddenPause = false;
    if (el.ended) el.currentTime = 0;
    session();
    return el.play();
  },
  pause() { hiddenPause = false; if (!el.paused) el.pause(); },
  stop() { hiddenPause = false; if (!el.paused) el.pause(); try { if (el.readyState) el.currentTime = 0; } catch {} },
  seek(t) { if (!isFinite(el.duration)) return; el.currentTime = Math.max(0, Math.min(el.duration, t)); emit('time', el.currentTime, el.duration); },
  set muted(v) { el.muted = !!v; },
  get muted() { return el.muted; },
  /* warm the HTTP cache for the next track; never plays */
  prefetch(src) {
    if (!src || failed.has(src) || prefetched.has(src) || src === current) return;
    prefetched.add(src);
    try { fetch(src, { priority: 'low' }).then(r => { if (!r.ok) failed.add(src); }).catch(() => {}); } catch {}
  },
  /* read a file's duration without touching the shared element (tracklist) */
  probe(src) {
    if (!src || failed.has(src) || durations.has(src)) return;
    const a = new Audio(); a.preload = 'metadata'; a.muted = true;
    let fin = false;
    const done = () => { fin = true; a.removeAttribute('src'); a.load(); };
    a.addEventListener('loadedmetadata', () => { if (fin) return; known(src, a.duration); done(); });
    a.addEventListener('error', () => { if (fin) return; failed.add(src); emit('duration', src, NaN); done(); });
    a.src = src;
  },
  setHandlers(map) {
    const ms = navigator.mediaSession;
    if (!ms) return;
    for (const [k, fn] of Object.entries(map)) { try { ms.setActionHandler(k, fn); } catch {} }
  },
};
