/*
  Data adapter. One async API, three backends:
  - remote: Supabase PostgREST over plain fetch (config.js)
  - mock:   ?mock=remote, a simulated remote with latency and occasional failure
  - local:  localStorage (used when config is blank or with ?mock=local, and as the fallback when remote fails)

  API: getSpins(), addSpin(id), listPressings({limit, before}), getPressing(id),
       addPressing({title, month, theme, sleeve}), flagPressing(id), retryPending(localId), pending()
*/
import { storage, getJSON, setJSON } from './util.js?v=15';

const RECORD_IDS = ['bracket', 'sold', 'boulder', 'ey', 'mayflower', 'thirty', 'montana'];
const cfg = window.YIR_CONFIG || {};
const qs = new URLSearchParams(location.search);
const mockParam = qs.get('mock');
const failRate = qs.has('fail') ? Math.min(1, Math.max(0, parseFloat(qs.get('fail')) || 1)) : 0.18;

const mode = mockParam === 'remote' ? 'mock' : mockParam === 'local' ? 'local' : (cfg.supabaseUrl && cfg.supabaseAnonKey ? 'remote' : 'local');

const listeners = new Set();
const status = { mode, shared: mode !== 'local', degraded: false, storage: storage.ok };
function setDegraded(v) {
  if (status.degraded === v) return;
  status.degraded = v;
  listeners.forEach(fn => { try { fn(status); } catch (e) { console.warn(e); } });
}

const zeroSpins = () => Object.fromEntries(RECORD_IDS.map(id => [id, 0]));
const uid = () => (crypto.randomUUID ? crypto.randomUUID() : 'x' + Math.random().toString(16).slice(2) + Date.now().toString(16));
const sleep = ms => new Promise(r => setTimeout(r, ms));

export class StoreError extends Error {
  constructor(message, { server = false, saved = null } = {}) { super(message); this.server = server; this.saved = saved; }
}

/* ---------------- local backend (this device) ---------------- */
const LK = { spins: 'yir.local.spins', press: 'yir.local.pressings', pending: 'yir.pending.pressings', pendingSpins: 'yir.pending.spins' };
const local = {
  async getSpins() { return { ...zeroSpins(), ...getJSON(LK.spins, {}) }; },
  async addSpin(id) { const s = await local.getSpins(); s[id] = (s[id] || 0) + 1; setJSON(LK.spins, s); return s[id]; },
  async listPressings({ limit = 12, before } = {}) {
    let rows = getJSON(LK.press, []).filter(r => !r.hidden);
    rows.sort((a, b) => b.created_at.localeCompare(a.created_at));
    if (before) rows = rows.filter(r => r.created_at < before);
    return rows.slice(0, limit).map(clean);
  },
  async getPressing(id) { const r = getJSON(LK.press, []).find(r => r.id === id && !r.hidden); return r ? clean(r) : null; },
  async addPressing(p) {
    const row = { id: uid(), title: normalizeTitle(p.title), month: p.month, theme: p.theme, sleeve: p.sleeve, created_at: new Date().toISOString(), flags: 0, hidden: false };
    const all = getJSON(LK.press, []); all.push(row); setJSON(LK.press, all);
    return clean(row);
  },
  async flagPressing(id) {
    const all = getJSON(LK.press, []); const r = all.find(x => x.id === id);
    if (r) { r.flags = (r.flags || 0) + 1; if (r.flags >= 3) r.hidden = true; setJSON(LK.press, all); }
  },
};
function clean(r) { return { id: r.id, title: r.title, month: r.month, theme: r.theme, sleeve: r.sleeve, created_at: r.created_at }; }
export function normalizeTitle(t) { return String(t).replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim(); }

/* ---------------- remote backend (Supabase PostgREST) ---------------- */
async function req(path, { method = 'GET', body } = {}) {
  const url = cfg.supabaseUrl.replace(/\/+$/, '') + path;
  const headers = { apikey: cfg.supabaseAnonKey, Authorization: 'Bearer ' + cfg.supabaseAnonKey, 'Content-Type': 'application/json' };
  let lastErr;
  for (let attempt = 0; attempt < 2; attempt++) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 6000);
    try {
      const res = await fetch(url, { method, headers, body: body ? JSON.stringify(body) : undefined, signal: ctrl.signal });
      clearTimeout(t);
      if (res.status === 400) {
        // validation errors from the RPCs: surface the server's message verbatim, never retry
        let msg = 'That record could not be saved. Try different wording.';
        try { const j = await res.json(); if (j && j.message) msg = j.message; } catch {}
        throw new StoreError(msg, { server: true });
      }
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const text = await res.text();
      return text ? JSON.parse(text) : null;
    } catch (e) {
      clearTimeout(t);
      if (e instanceof StoreError) throw e;
      lastErr = e;
      if (attempt === 0) await sleep(700);
    }
  }
  throw new StoreError('network', { server: false, cause: lastErr });
}
const remote = {
  async getSpins() {
    const rows = await req('/rest/v1/spins?select=record_id,count');
    const s = zeroSpins();
    (rows || []).forEach(r => { if (r && r.record_id in s) s[r.record_id] = Number(r.count) || 0; });
    return s;
  },
  async addSpin(id) { const n = await req('/rest/v1/rpc/spin', { method: 'POST', body: { p_record: id } }); return Number(n) || 0; },
  async listPressings({ limit = 12, before } = {}) {
    let q = `/rest/v1/pressings?select=id,title,month,theme,sleeve,created_at&order=created_at.desc&limit=${limit | 0}`;
    if (before) q += '&created_at=lt.' + encodeURIComponent(before);
    return ((await req(q)) || []).map(clean);
  },
  async getPressing(id) {
    if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
    const rows = await req(`/rest/v1/pressings?select=id,title,month,theme,sleeve,created_at&id=eq.${id}&limit=1`);
    return rows && rows[0] ? clean(rows[0]) : null;
  },
  async addPressing(p) { return clean(await req('/rest/v1/rpc/press', { method: 'POST', body: { p_title: p.title, p_month: p.month, p_theme: p.theme, p_sleeve: p.sleeve } })); },
  async flagPressing(id) { await req('/rest/v1/rpc/flag', { method: 'POST', body: { p_id: id } }); },
};

/* ---------------- mock remote: same contract, simulated server ---------------- */
const MK = { spins: 'yir.mock.spins', press: 'yir.mock.pressings' };
async function mockNet() {
  await sleep(350 + Math.random() * 900);
  if (Math.random() < failRate) throw new StoreError('network', { server: false });
}
const mock = {
  async getSpins() { await mockNet(); return { ...zeroSpins(), ...getJSON(MK.spins, {}) }; },
  async addSpin(id) {
    await mockNet();
    if (!RECORD_IDS.includes(id)) throw new StoreError('unknown record', { server: true });
    const s = { ...zeroSpins(), ...getJSON(MK.spins, {}) }; s[id]++; setJSON(MK.spins, s); return s[id];
  },
  async listPressings({ limit = 12, before } = {}) {
    await mockNet();
    let rows = getJSON(MK.press, []).filter(r => !r.hidden).sort((a, b) => b.created_at.localeCompare(a.created_at));
    if (before) rows = rows.filter(r => r.created_at < before);
    return rows.slice(0, limit).map(clean);
  },
  async getPressing(id) { await mockNet(); const r = getJSON(MK.press, []).find(r => r.id === id && !r.hidden); return r ? clean(r) : null; },
  async addPressing(p) {
    await mockNet();
    const t = normalizeTitle(p.title);
    const n = [...t].length;
    if (n < 2 || n > 48) throw new StoreError('title must be 2 to 48 characters', { server: true });
    if (/(https?:|www\.|\.com|\.net|\.org|\.io|@|[0-9][0-9 ().-]{6,}[0-9])/i.test(t)) throw new StoreError('no links or contact details', { server: true });
    const row = { id: uid(), title: t, month: p.month, theme: p.theme, sleeve: p.sleeve, created_at: new Date().toISOString(), flags: 0, hidden: false };
    const all = getJSON(MK.press, []); all.push(row); setJSON(MK.press, all); return clean(row);
  },
  async flagPressing(id) { await mockNet(); const all = getJSON(MK.press, []); const r = all.find(x => x.id === id); if (r) { r.flags++; if (r.flags >= 3) r.hidden = true; setJSON(MK.press, all); } },
};

const backend = mode === 'remote' ? remote : mode === 'mock' ? mock : local;

/* ---------------- public API with graceful fallback ---------------- */
export const store = {
  status,
  onStatus(fn) { listeners.add(fn); return () => listeners.delete(fn); },

  async getSpins() {
    if (backend === local) return local.getSpins();
    try {
      const s = await backend.getSpins();
      setDegraded(false);
      flushPendingSpins();
      return s;
    } catch (e) {
      setDegraded(true);
      // fall back to what this device knows: its own queued spins
      const s = zeroSpins();
      getJSON(LK.pendingSpins, []).forEach(id => { if (id in s) s[id]++; });
      return s;
    }
  },

  async addSpin(id) {
    if (!RECORD_IDS.includes(id)) return null;
    if (backend === local) return local.addSpin(id);
    try { const n = await backend.addSpin(id); setDegraded(false); return n; }
    catch (e) {
      if (e.server) return null;
      setDegraded(true);
      const q = getJSON(LK.pendingSpins, []); q.push(id); setJSON(LK.pendingSpins, q);
      return null;
    }
  },

  async listPressings(opts = {}) {
    if (backend === local) return local.listPressings(opts);
    try { const rows = await backend.listPressings(opts); setDegraded(false); return rows; }
    catch (e) { setDegraded(true); throw e; }
  },

  async getPressing(id) {
    if (id.startsWith('local-')) { const p = pendingList().find(x => x.id === id); return p || null; }
    if (backend === local) return local.getPressing(id);
    return backend.getPressing(id);
  },

  /* Returns the saved row. On network failure throws StoreError with .saved = the locally kept row. */
  async addPressing(p) {
    const input = { title: normalizeTitle(p.title), month: p.month | 0, theme: String(p.theme).toLowerCase(), sleeve: String(p.sleeve).toLowerCase() };
    if (backend === local) return local.addPressing(input);
    try { const row = await backend.addPressing(input); setDegraded(false); return row; }
    catch (e) {
      if (e.server) throw e;
      setDegraded(true);
      const saved = { id: 'local-' + uid(), ...input, created_at: new Date().toISOString(), pending: true };
      const q = pendingList(); q.unshift(saved); setJSON(LK.pending, q);
      throw new StoreError('network', { server: false, saved });
    }
  },

  /* Retry a pressing kept on this device. Resolves to the shared row or throws. */
  async retryPending(localId) {
    const q = pendingList(); const item = q.find(x => x.id === localId);
    if (!item) return null;
    const row = await backend.addPressing(item);
    setJSON(LK.pending, pendingList().filter(x => x.id !== localId));
    setDegraded(false);
    return row;
  },
  dropPending(localId) { setJSON(LK.pending, pendingList().filter(x => x.id !== localId)); },
  pending() { return backend === local ? [] : pendingList(); },

  async flagPressing(id) {
    if (id.startsWith('local-')) return;
    if (backend === local) return local.flagPressing(id);
    return backend.flagPressing(id);
  },
};

function pendingList() { return getJSON(LK.pending, []); }

async function flushPendingSpins() {
  const q = getJSON(LK.pendingSpins, []);
  if (!q.length) return;
  setJSON(LK.pendingSpins, []);
  for (const id of q) { try { await backend.addSpin(id); } catch { const r = getJSON(LK.pendingSpins, []); r.push(id); setJSON(LK.pendingSpins, r); } }
}
