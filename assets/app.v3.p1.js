/* כיסופים — אתר שיעורי הרב דוד גבירצמן. קובץ מקור (מפוצל לפרקים בהעלאה). */
(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const isEn = () => !!(window.KI18N && window.KI18N.lang === 'en');
const num = (n) => Number(n || 0).toLocaleString(isEn() ? 'en-US' : 'he-IL');
const fmtDur = (sec) => {
  sec = Math.max(0, Math.round(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  if (h) return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
  return m + ':' + String(s).padStart(2, '0');
};
const fmtDurHe = (sec) => {
  sec = Math.max(0, Math.round(sec || 0));
  const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60);
  if (isEn()) {
    if (h) return h + ' hr' + (m ? ' ' + m + ' min' : '');
    if (m) return m + ' min';
    return sec + ' sec';
  }
  if (h) return h + ' ש׳' + (m ? ' ' + m + ' דק׳' : '');
  if (m) return m + ' דק׳';
  return sec + ' שנ׳';
};
const heDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso.length <= 10 ? iso + 'T12:00:00' : iso);
  if (isNaN(d)) return '';
  try { return d.toLocaleDateString(isEn() ? 'en-GB' : 'he-IL', { day: 'numeric', month: 'short', year: 'numeric' }); }
  catch { return iso; }
};
const enDate = (iso) => {
  if (!iso) return '';
  const d = new Date(iso.length <= 10 ? iso + 'T12:00:00' : iso);
  if (isNaN(d)) return '';
  try { return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); }
  catch { return iso; }
};
const heDays = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
const norm = (s) => String(s || '').replace(/[֑-ׇ]/g, '').replace(/["״׳'`’“”]/g, '').replace(/ך/g, 'כ').replace(/ם/g, 'מ').replace(/ן/g, 'נ').replace(/ף/g, 'פ').replace(/ץ/g, 'צ').replace(/\s+/g, ' ').trim().toLowerCase();
const ICON = {
  play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" stroke="none"/></svg>',
  pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="5" width="3.8" height="14" rx="1.2" fill="currentColor" stroke="none"/><rect x="13.7" y="5" width="3.8" height="14" rx="1.2" fill="currentColor" stroke="none"/></svg>',
  yt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/></svg>',
  sp: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="M7 9.6c3.3-1 7-.7 10 .9M7.5 12.6c2.8-.8 5.8-.5 8.2.8M8 15.4c2.2-.6 4.4-.4 6.2.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
  kh: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="3" width="16" height="18" rx="4" fill="currentColor" stroke="none"/><path d="M9 10v4M12 8.5v7M15 10v4" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 2 5 13.5h5.5L9 22l9-12.5h-5.8z"/></svg>',
  book: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z"/></svg>',
  share: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.3 10.8 7.4-4.4M8.3 13.2l7.4 4.4"/></svg>',
  wa: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z"/><path d="M8.8 8.6c.3-.6 1-.6 1.3-.1l.8 1.4c.2.4.1.8-.2 1.1l-.5.5c.6 1.3 1.6 2.2 2.8 2.8l.5-.5c.3-.3.7-.4 1.1-.2l1.4.8c.5.3.5 1 0 1.4-1.3 1-3.2 1-5.4-.5-1.9-1.3-3.2-3.2-3.4-5.2-.1-.6.2-1.1.6-1.5z" fill="currentColor" stroke="none"/></svg>',
  link: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.8-2.8a4.5 4.5 0 0 0-6.4-6.4L11.5 6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-2.8 2.8a4.5 4.5 0 0 0 6.4 6.4L12.5 18"/></svg>',
  clock: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  cal: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
  phone: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l1.5 4-2 1.5a12 12 0 0 0 6 6L16 13.5 20 15v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
  mail: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
  heart: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7-4.4-7-9.4A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.6c0 5-7 9.4-7 9.4z"/></svg>',
  tv: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="m8 3 4 3 4-3M8 21h8"/></svg>',
  grid: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="4" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>',
  back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
  install: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 19.5h16"/></svg>',
  vol: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 6v12l-4.8-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 6v12l-4.8-3.5H4z"/><path d="m16 9.5 4.5 5M20.5 9.5l-4.5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
  full: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>',
  search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
  up: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>',
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  replay: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5V2L7 6l5 4V7a5.5 5.5 0 1 1-5.4 6.5l-2 .4A7.5 7.5 0 1 0 12 5z"/></svg>'
};
const SPOTIFY_SHOW = 'https://open.spotify.com/show/4Pg193G2e1G7CWjan0jvwT';
const KH_RAV = 'https://www.kolhalashon.com/he/regularSite/ravs/3042';
const KH_PLAY = 'https://www.kolhalashon.com/he/regularSite/playShiur/';
const YT_CHANNEL = 'https://www.youtube.com/@kisufim';
const WA_GROUP = 'https://chat.whatsapp.com/CsJVVGrKvIBAslzrdE0yNE?s=cl&p=a&iam=2';
const NEWS_URL = (window.KISUFIM_CONFIG && window.KISUFIM_CONFIG.newsUrl) || 'https://lp.vp4.me/khna';
const TIKTOK = 'https://www.tiktok.com/@rabbidavidgvirtzm';
const LINKTREE = 'https://linktr.ee/Rabbi_David_Gvirtzman';
const PHONE = '02-664-6201';
const PHONE_TEL = 'tel:+97226646201';
const EMAIL = 'k6646201@gmail.com';
const DONATE = 'https://nedar.im/DrRg';
const DONATE2 = 'https://matara.pro/nedarimplus/online?mosad=7001556';
const WHATSAPP_OFFICE = 'https://api.whatsapp.com/send?phone=972548566566';
const PODCAST_CDN = 'https://episodes.captivate.fm/episode/';
const wazeUrl = (q) => 'https://waze.com/ul?q=' + encodeURIComponent(q) + '&navigate=yes';

const S = {
  rows: [], byId: new Map(), series: [], places: [], stats: {}, generated: '',
  schedule: null, dataLoaded: false, rowCounts: [], catalog: [], uniqueTotal: 0, latest: null, byYt: new Set(),
  lib: { q: '', type: 'all', series: -1, sort: 'order', list: [], rendered: 0, resume: false },
  ser: { si: -1, list: [], rendered: 0 },
  timers: [], obs: [], ytApiReady: null, player: null, playerRow: null, playerSrc: 0,
  tvTimer: null, tvPaused: false, installEvt: null, podGuids: null, podLoading: null, tk: null, _yt: null
};
const PROG_KEY = 'kisufim:progress:v1';
const USER_KEY = 'kisufim:user:v1';
const getProgress = () => { try { return JSON.parse(localStorage.getItem(PROG_KEY) || '{}') || {}; } catch { return {}; } };
const saveProgress = (id, t, d) => {
  try {
    const p = getProgress();
    if (t > 8 && (!d || t < d - 12)) { p[id] = { t: Math.round(t), d: Math.round(d || 0), ts: Date.now() }; }
    else if (d && t >= d - 12) { delete p[id]; }
    const keys = Object.keys(p).sort((a, b) => p[b].ts - p[a].ts).slice(0, 80);
    const out = {}; keys.forEach((k) => { out[k] = p[k]; });
    localStorage.setItem(PROG_KEY, JSON.stringify(out));
  } catch { /* ignore */ }
};
const clearProgress = (id) => { try { const p = getProgress(); delete p[id]; localStorage.setItem(PROG_KEY, JSON.stringify(p)); } catch {} };
let toastT = null;
const toast = (msg) => {
  const el = $('#toast'); if (!el) return;
  el.textContent = msg; el.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2400);
};

async function loadData() {
  const r = await fetch('data/lessons.json?v=4');
  if (!r.ok) throw new Error('data ' + r.status);
  const j = await r.json();
  S.series = j.series; S.places = j.places; S.stats = j.stats; S.generated = j.generated;
  const idx = Object.fromEntries(j.cols.map((c, i) => [c, i]));
  S.rows = j.rows.map((r, ord) => {
    const si = r[idx.se], title = r[idx.ti], topic = r[idx.to] || '', place = r[idx.pl] || '', nu = r[idx.nu] || '';
    return {
      id: r[idx.id], src: r[idx.src], title, si, series: j.series[si], num: nu, place, dur: r[idx.du],
      date: r[idx.da], yt: r[idx.yt], kh: r[idx.kh], flags: r[idx.fl], also: r[idx.al] || [], topic, ord,
      raw: norm(title + ' ' + j.series[si] + ' ' + topic + ' ' + place + ' ' + nu)
    };
  });
  S.byId = new Map(S.rows.map((r) => [r.id, r]));
  /* הקטלוג = סרטוני יוטיוב (שיעור אחד = שורה אחת). אודיו (ספוטיפיי/קול הלשון) נצמד לשיעור תואם לפי שם/מספר. */
  const tKey = (r) => norm(r.title || '').replace(/\d+/g, ' ').replace(/[()[\]\-–—:.,/]/g, ' ').replace(/\s+/g, ' ').trim() || r.id;
  S.catalog = S.rows.filter((r) => r.src === 0);
  S.catalog.forEach((v) => { v.audios = []; v.hasAudio = false; });
  const vidBySi = new Map();
  S.catalog.forEach((r) => { if (!vidBySi.has(r.si)) vidBySi.set(r.si, []); vidBySi.get(r.si).push(r); });
  const audParent = new Map();
  const afind = (x) => { let y = x; while (audParent.get(y) !== y) { audParent.set(y, audParent.get(audParent.get(y))); y = audParent.get(y); } return y; };
  S.rows.forEach((r) => { if (r.src !== 0) audParent.set(r.id, r.id); });
  S.rows.forEach((r) => { if (r.src !== 0) (r.also || []).forEach((a) => { if (audParent.has(a)) { const ra = afind(r.id), rb = afind(a); if (ra !== rb) audParent.set(ra, rb); } }); });
  const audGroups = new Map();
  S.rows.forEach((r) => { if (r.src !== 0) { const k = afind(r.id); if (!audGroups.has(k)) audGroups.set(k, []); audGroups.get(k).push(r); } });
  audGroups.forEach((list) => {
    const pref = list.slice().sort((a, b) => (a.src === 1 ? 0 : 1) - (b.src === 1 ? 0 : 1));
    const a0 = pref.find((x) => x.num > 0) || pref[0];
    const vids = vidBySi.get(a0.si) || [];
    let hit = null;
    if (a0.num > 0) { const c = vids.filter((v) => v.num === a0.num); if (c.length === 1) hit = c[0]; }
    if (!hit) { const tk = tKey(a0); const c = vids.filter((v) => tKey(v) === tk); if (c.length === 1) hit = c[0]; }
    if (hit) {
      list.forEach((a) => { if (!hit.audios.some((x) => x.id === a.id)) hit.audios.push(a); a.attachTo = hit.id; });
    }
  });
  S.catalog.forEach((v) => {
    v.hasAudio = v.audios.length > 0;
    const extra = v.audios.map((a) => a.id).filter((id) => !(v.also || []).includes(id));
    if (extra.length) v.also = (v.also || []).concat(extra);
    v.rawAll = v.raw + (v.audios.length ? ' ' + v.audios.map((a) => a.raw).join(' ') : '');
  });
  S.uniqueTotal = S.catalog.length;
  S.rowCounts = new Array(S.series.length).fill(0);
  S.catalog.forEach((r) => { S.rowCounts[r.si]++; });
  S.seriesOrder = new Map();
  const bySi = new Map();
  S.catalog.forEach((r) => { if (!bySi.has(r.si)) bySi.set(r.si, []); bySi.get(r.si).push(r); });
  bySi.forEach((list, si) => {
    const chrono = list.slice().sort((a, b) => String(a.date || '9999-99-99').localeCompare(String(b.date || '9999-99-99')) || a.ord - b.ord);
    const seen = new Map();
    let n = 0;
    chrono.forEach((r) => { const k = norm(r.title || r.id); if (!seen.has(k)) { n++; seen.set(k, n); } r.seq = seen.get(k); });
    const numbered = list.length > 0 && list.filter((r) => r.num > 0).length >= list.length * 0.6;
    list.forEach((r) => { r.no = numbered && r.num > 0 ? r.num : r.seq; });
    chrono.sort((a, b) => (a.no - b.no) || String(a.date || '').localeCompare(String(b.date || '')) || a.ord - b.ord);
    S.seriesOrder.set(si, chrono);
  });
  try {
    const sr = await fetch('data/schedule.json?v=4'); if (sr.ok) S.schedule = await sr.json();
  } catch {}
  S.byYt = new Set(S.rows.filter((r) => r.yt).map((r) => r.yt));
  S.latest = null;
  try {
    const lr = await fetch('data/latest.json?v=' + Date.now()); if (lr.ok) S.latest = await lr.json();
  } catch {}
  S.dataLoaded = true;
}
const isShort = (r) => !!(r.flags & 1);
const isEnglish = () => false;
const isAudio = (r) => r.src === 1 || r.src === 2;
function thumbUrl(r) {
  if (r.src === 0 && r.yt) return 'https://i.ytimg.com/vi/' + r.yt + (isShort(r) ? '/oar2.jpg' : '/hqdefault.jpg');
  return '';
}
function ytFallback(r) {
  if (r.src === 0 && r.yt) return 'https://i.ytimg.com/vi/' + r.yt + '/hqdefault.jpg';
  return '';
}
const khMp3 = (r) => {
  const id8 = String(r.kh).padStart(8, '0');
  return 'https://www.kolhalashon.com/mp3/NewArchive/' + id8.slice(0, 5) + '/' + id8 + '.mp3';
};
function podcastUrl(r) {
  if (r.src !== 1 || !S.podGuids) return '';
  const n = parseInt(String(r.id).replace(/^s/, ''), 10);
  const g = S.podGuids[n - 1];
  return g ? PODCAST_CDN + g + '.mp3' : '';
}
function ensurePodcast() {
  if (S.podGuids) return Promise.resolve(S.podGuids);
  if (S.podLoading) return S.podLoading;
  S.podLoading = Promise.all([1, 2, 3, 4].map((i) => fetch('data/podcast-' + i + '.json?v=4').then((x) => (x.ok ? x.json() : { g: [] })).catch(() => ({ g: [] }))))
    .then((js) => { S.podGuids = js.flatMap((x) => x.g || []); return S.podGuids; });
  return S.podLoading;
}
function audioUrl(r) {
  if (r.src === 2) return khMp3(r);
  if (r.src === 1) return podcastUrl(r);
  return '';
}
const brandCover = (r, extra = '') => `<span class="bcover ${extra}"><img src="assets/logo-word-mint.webp" alt="" loading="lazy"><span class="bc-line">${esc(r.series)}</span></span>`;
const thumbHtml = (r, cls = '') => {
  if (isAudio(r)) return brandCover(r, cls);
  const img = thumbUrl(r);
  const fb = ytFallback(r);
  return `${img ? `<img class="${cls}" src="${img}" alt="" loading="lazy" decoding="async"${fb ? ` onerror="this.onerror=null;this.src='${fb}'"` : ''}>` : brandCover(r, cls)}`;
};
const srcLabel = (s) => (s === 0 ? 'וידאו' : s === 1 ? 'פודקאסט' : 'קול הלשון');
const srcIcon = (s) => (s === 0 ? 'yt' : s === 1 ? 'sp' : 'kh');
const pctOf = (id) => { const p = getProgress()[id]; return p && p.d ? Math.min(100, Math.round((p.t / p.d) * 100)) : 0; };

const numPad = (n) => (n == null || n === '' ? '' : String(n).padStart(2, '0'));
function lessonCard(r, i = 0) {
  const pct = pctOf(r.id);
  const dateTxt = r.date ? heDate(r.date) : '';
  const noTxt = numPad(r.no);
  const parts = [];
  if (noTxt) parts.push(`<span class="lno">מס׳ ${noTxt}</span>`);
  parts.push(`<span class="lser">${esc(r.series)}</span>`);
  if (dateTxt || r.dur) parts.push(`<span>${esc(dateTxt || fmtDurHe(r.dur))}</span>`);
  return `<a class="lcard" style="--i:${Math.min(i, 12)}" href="#/lesson/${encodeURIComponent(r.id)}">
  <span class="lthumb">${thumbHtml(r)}${pct ? `<span class="pbar"><i style="width:${pct}%"></i></span>` : ''}</span>
  <span class="lbody">
    <span class="ltitle">${esc(r.title || 'שיעור')}</span>
    <span class="lmeta">${parts.join('<i class="dot"></i>')}</span>
  </span>
</a>`;
}
function shortCard(r, i = 0) {
  const img = thumbUrl(r);
  const fb = ytFallback(r);
  return `<a class="short-card" style="--i:${Math.min(i, 12)}" href="#/lesson/${encodeURIComponent(r.id)}?play=1" data-short="${esc(r.id)}">
  <span class="scthumb">${img ? `<img src="${img}" alt="" loading="lazy" decoding="async"${fb ? ` onerror="this.onerror=null;this.src='${fb}'"` : ''}>` : brandCover(r)}</span>
  <span class="sctitle">${esc(r.title || 'חיזוק')}</span>
  <span class="scmeta">${r.dur ? fmtDur(r.dur) : ''}${r.date ? (r.dur ? ' · ' : '') + esc(heDate(r.date)) : ''}</span>
</a>`;
}
function seriesCard(si, i = 0) {
  return `<a class="ser-card" style="--i:${Math.min(i, 12)}" href="#/series/${si}">
