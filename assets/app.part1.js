/* \u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd \u2014 \u05d0\u05ea\u05e8 \u05e1\u05d8\u05d8\u05d9. RTL, \u05d1\u05dc\u05d9 \u05ea\u05dc\u05d5\u05ea \u05d7\u05d9\u05e6\u05d5\u05e0\u05d9\u05ea (\u05d7\u05d5\u05e5 \u05de\u05e4\u05d5\u05e0\u05d8\u05d9\u05dd, \u05d9\u05d5\u05d8\u05d9\u05d5\u05d1, \u05e1\u05e4\u05d5\u05d8\u05d9\u05e4\u05d9\u05d9 \u05d5\u05e7\u05d5\u05dc \u05d4\u05dc\u05e9\u05d5\u05df). */
(() => {
'use strict';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (n) => Number(n || 0).toLocaleString('he-IL');
const fmtDur = (sec) => {
sec = Math.max(0, Math.round(sec || 0));
const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
if (h) return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
return m + ':' + String(s).padStart(2, '0');
};
const fmtDurHe = (sec) => {
sec = Math.max(0, Math.round(sec || 0));
const h = Math.floor(sec / 3600), m = Math.round((sec % 3600) / 60);
if (h) return h + ' \u05e9\u05f3 ' + (m ? m + ' \u05d3\u05e7\u05f3' : '');
if (m) return m + ' \u05d3\u05e7\u05f3';
return sec + ' \u05e9\u05e0\u05f3';
};
const heDate = (iso) => {
if (!iso) return '';
const d = new Date(iso.length <= 10 ? iso + 'T12:00:00' : iso);
if (isNaN(d)) return '';
try { return d.toLocaleDateString('he-IL', { day: 'numeric', month: 'short', year: 'numeric' }); }
catch { return iso; }
};
const heDays = ['\u05e8\u05d0\u05e9\u05d5\u05df', '\u05e9\u05e0\u05d9', '\u05e9\u05dc\u05d9\u05e9\u05d9', '\u05e8\u05d1\u05d9\u05e2\u05d9', '\u05d7\u05de\u05d9\u05e9\u05d9', '\u05e9\u05d9\u05e9\u05d9', '\u05e9\u05d1\u05ea'];
const norm = (s) => String(s || '').replace(/[\u0591-\u05C7]/g, '').replace(/["\u05f4\u05f3'`\u2019\u201c\u201d]/g, '').replace(/\u05da/g, '\u05db').replace(/\u05dd/g, '\u05de').replace(/\u05df/g, '\u05e0').replace(/\u05e3/g, '\u05e4').replace(/\u05e5/g, '\u05e6').replace(/\s+/g, ' ').trim().toLowerCase();
const ICON = {
play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z"/></svg>',
yt: '<svg viewBox="0 0 24 24"><path fill="currentColor" stroke="none" d="M21.6 7.2a2.5 2.5 0 0 0-1.8-1.8C18.2 5 12 5 12 5s-6.2 0-7.8.4A2.5 2.5 0 0 0 2.4 7.2 26 26 0 0 0 2 12a26 26 0 0 0 .4 4.8 2.5 2.5 0 0 0 1.8 1.8C5.8 19 12 19 12 19s6.2 0 7.8-.4a2.5 2.5 0 0 0 1.8-1.8A26 26 0 0 0 22 12a26 26 0 0 0-.4-4.8zM10 15V9l5.2 3z"/></svg>',
sp: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><path d="M7 9.6c3.3-1 7-.7 10 .9M7.5 12.6c2.8-.8 5.8-.5 8.2.8M8 15.4c2.2-.6 4.4-.4 6.2.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>',
kh: '<svg viewBox="0 0 24 24"><rect x="4" y="3" width="16" height="18" rx="4" fill="currentColor" stroke="none"/><path d="M9 10v4M12 8.5v7M15 10v4" stroke="#fff" stroke-width="1.7" stroke-linecap="round"/></svg>',
bolt: '<svg viewBox="0 0 24 24"><path d="M13 2 5 13.5h5.5L9 22l9-12.5h-5.8z"/></svg>',
book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5z"/></svg>',
share: '<svg viewBox="0 0 24 24"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.3 10.8 7.4-4.4M8.3 13.2l7.4 4.4"/></svg>',
wa: '<svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 0 0-7.7 13.6L3 21l4.5-1.2A9 9 0 1 0 12 3z"/><path d="M8.8 8.6c.3-.6 1-.6 1.3-.1l.8 1.4c.2.4.1.8-.2 1.1l-.5.5c.6 1.3 1.6 2.2 2.8 2.8l.5-.5c.3-.3.7-.4 1.1-.2l1.4.8c.5.3.5 1 0 1.4-1.3 1-3.2 1-5.4-.5-1.9-1.3-3.2-3.2-3.4-5.2-.1-.6.2-1.1.6-1.5z" fill="currentColor" stroke="none"/></svg>',
link: '<svg viewBox="0 0 24 24"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l2.8-2.8a4.5 4.5 0 0 0-6.4-6.4L11.5 6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-2.8 2.8a4.5 4.5 0 0 0 6.4 6.4L12.5 18"/></svg>',
clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
cal: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 10h18"/></svg>',
pin: '<svg viewBox="0 0 24 24"><path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
phone: '<svg viewBox="0 0 24 24"><path d="M5 4h4l1.5 4-2 1.5a12 12 0 0 0 6 6L16 13.5 20 15v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/></svg>',
mail: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg>',
doc: '<svg viewBox="0 0 24 24"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 12h6M9 16h6"/></svg>',
heart: '<svg viewBox="0 0 24 24"><path d="M12 20s-7-4.4-7-9.4A4.1 4.1 0 0 1 12 8a4.1 4.1 0 0 1 7 2.6c0 5-7 9.4-7 9.4z"/></svg>',
tv: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="3"/><path d="m8 3 4 3 4-3M8 21h8"/></svg>',
grid: '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="4" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>',
back: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
install: '<svg viewBox="0 0 24 24"><path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 19.5h16"/></svg>',
pause: '<svg viewBox="0 0 24 24"><rect x="6.5" y="5" width="3.8" height="14" rx="1.2"/><rect x="13.7" y="5" width="3.8" height="14" rx="1.2"/></svg>',
replay: '<svg viewBox="0 0 24 24"><path d="M12 5V2L7 6l5 4V7a5.5 5.5 0 1 1-5.4 6.5l-2 .4A7.5 7.5 0 1 0 12 5z"/></svg>',
vol: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.2L12 6v12l-4.8-3.5H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
mute: '<svg viewBox="0 0 24 24"><path d="M4 9.5h3.2L12 6v12l-4.8-3.5H4z"/><path d="m16 9.5 4.5 5M20.5 9.5l-4.5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
expand: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
};
const SPOTIFY_SHOW = 'https://open.spotify.com/show/4Pg193G2e1G7CWjan0jvwT';
const SPOTIFY_EMBED = 'https://open.spotify.com/embed/show/4Pg193G2e1G7CWjan0jvwT?utm_source=generator&theme=0';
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
const S = {
rows: [], byId: new Map(), series: [], places: [], stats: {}, generated: '',
schedule: null, dataLoaded: false, rowCounts: [],
lib: { q: '', src: 'all', series: -1, sort: 'new', list: [], rendered: 0, resume: false },
timers: [], ytApiReady: null, player: null, playerRow: null, playerSrc: 0,
tvTimer: null, installEvt: null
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
clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2200);
};
async function loadData() {
const r = await fetch('data/lessons.json');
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
S.rowCounts = new Array(S.series.length).fill(0);
S.rows.forEach((r) => { S.rowCounts[r.si]++; });
try {
const sr = await fetch('data/schedule.json'); if (sr.ok) S.schedule = await sr.json();
} catch {}
S.dataLoaded = true;
}
const isShort = (r) => !!(r.flags & 1);
const thumbUrl = (r) => {
if (r.src === 0 && r.yt) return 'https://i.ytimg.com/vi/' + r.yt + (isShort(r) ? '/oar2.jpg' : '/hqdefault.jpg');
if (r.src === 2 && r.kh) {
const id8 = String(r.kh).padStart(8, '0');
return 'https://www.kolhalashon.com/imgs/VideoThumbNails/' + id8.slice(0, 5) + '/' + id8 + '.webp';
}
return '';
};
const khMp3 = (r) => {
const id8 = String(r.kh).padStart(8, '0');
return 'https://www.kolhalashon.com/mp3/NewArchive/' + id8.slice(0, 5) + '/' + id8 + '.mp3';
};
const seriesInitial = (name) => String(name || '\u05db').replace(/^\u05ea\u05d5\u05e8\u05d4\s*/, '').trim().slice(0, 1) || '\u05db';
const durText = (r) => (r.dur ? fmtDur(r.dur) : '');
const srcLabel = (s) => (s === 0 ? '\u05d5\u05d9\u05d3\u05d0\u05d5' : s === 1 ? '\u05e4\u05d5\u05d3\u05e7\u05d0\u05e1\u05d8' : '\u05d0\u05d5\u05d3\u05d9\u05d5');
const srcIcon = (s) => (s === 0 ? 'yt' : s === 1 ? 'sp' : 'kh');
function lessonCard(r, i = 0) {
const prog = getProgress()[r.id];
const pct = prog && prog.d ? Math.min(100, Math.round((prog.t / prog.d) * 100)) : 0;
const img = thumbUrl(r);
const dateTxt = r.date ? heDate(r.date) : '';
return `<a class="lcard rise" style="--i:${Math.min(i, 14)}" href="#/lesson/${encodeURIComponent(r.id)}">
<div class="thumb">
<span class="ph">${esc(seriesInitial(r.series))}</span>
${img ? `<img src="${img}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">` : ''}
<span class="srcb src-${srcIcon(r.src)}">${ICON[srcIcon(r.src)]}</span>
${r.dur ? `<span class="dur">${durText(r)}</span>` : ''}
${pct ? `<span class="pbar"><i style="width:${pct}%"></i></span>` : ''}
</div>
<div class="lcard-body">
<h3 class="lcard-title">${esc(r.title || '\u05e9\u05d9\u05e2\u05d5\u05e8')}</h3>
<div class="lcard-meta">
<span class="ser">${esc(r.series)}${r.num ? ' ' + esc(r.num) : ''}</span>
${dateTxt ? `<span class="dot"></span><span>${esc(dateTxt)}</span>` : (r.dur ? `<span class="dot"></span><span>${fmtDurHe(r.dur)}</span>` : '')}
</div>
</div>
</a>`;
}
function shortCard(r, i = 0) {
const img = thumbUrl(r);
const prog = getProgress()[r.id];
const pct = prog && prog.d ? Math.min(100, Math.round((prog.t / prog.d) * 100)) : 0;
return `<a class="short-card rise" style="--i:${Math.min(i, 12)}" href="#/lesson/${encodeURIComponent(r.id)}?play=1">
${img ? `<img src="${img}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">` : ''}
<span class="sc-bolt">${ICON.bolt}</span>
${r.dur ? `<span class="sc-dur">${fmtDur(r.dur)}</span>` : ''}
<span class="sc-title">${esc(r.title || '\u05d7\u05d9\u05d6\u05d5\u05e7')}</span>
${pct ? `<span class="pbar"><i style="width:${pct}%"></i></span>` : ''}
</a>`;
}
function seriesCard(si, i = 0) {
return `<a class="ser-card rise" style="--i:${Math.min(i, 12)}" href="#/lessons?s=${si}">
<span class="ser-ico">${esc(seriesInitial(S.series[si]))}</span>
<span><b>${esc(S.series[si])}</b><small>${num(S.rowCounts[si] || 0)} \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd</small></span>
</a>`;
}
function israelDate(dateStr, timeStr) {
const [y, m, d] = dateStr.split('-').map(Number);
const [hh, mm] = (timeStr || '20:45').split(':').map(Number);
const utcGuess = Date.UTC(y, m - 1, d, hh, mm);
const off = ilOffsetMinutes(new Date(utcGuess));
return new Date(utcGuess - off * 60000);
}
function ilOffsetMinutes(date) {
try {
const fmt = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
const p = Object.fromEntries(fmt.formatToParts(date).map((x) => [x.type, x.value]));
const asIl = Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute);
return Math.round((asIl - date.getTime()) / 60000);
} catch { return 120; }
}
function nextLesson(now = new Date()) {
const sch = S.schedule || { days: [], weekly: [], time: '20:45' };
for (const d of (sch.days || [])) {
const dt = israelDate(d.date, d.time || sch.time);
if (dt.getTime() > now.getTime()) {
const l = (d.lessons && d.lessons[0]) || {};
return { date: d.date, time: d.time || sch.time, series: l.series || '', num: l.num || '', sub: l.sub || '', title: l.title || '', videoId: l.videoId || '', place: l.place || '', slot: d.slot, dt };
}
}
for (let k = 0; k < 21; k++) {
const base = new Date(now.getTime() + k * 86400000);
for (const w of (sch.weekly || [])) {
if (base.getDay() === w.weekday) {
const ds = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit' }).format(base);
const dt = israelDate(ds, w.time || sch.time);
if (dt.getTime() > now.getTime()) return { date: ds, time: w.time || sch.time, series: w.series || '', num: '', sub: '\u05e9\u05d9\u05e2\u05d5\u05e8 \u05e9\u05d1\u05d5\u05e2\u05d9', title: '', videoId: '', place: '', slot: w.key, dt };
}
}
}
return null;
}
function icsForNext(nl) {
const start = nl.dt, end = new Date(start.getTime() + 75 * 60000);
const f = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
const title = '\u05e9\u05d9\u05e2\u05d5\u05e8 ' + (nl.series || '\u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd') + (nl.num ? ' ' + nl.num : '') + (nl.sub && nl.sub !== '\u05e9\u05d9\u05e2\u05d5\u05e8 \u05e9\u05d1\u05d5\u05e2\u05d9' ? ' \u00b7 ' + nl.sub : '');
return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kisufim//Site//HE', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
'UID:kisufim-' + nl.date + '@kisufim', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(start), 'DTEND:' + f(end),
'SUMMARY:' + title.replace(/[,;]/g, ' '), 'DESCRIPTION:\u05e9\u05d9\u05e2\u05d5\u05e8 \u05e9\u05dc \u05d4\u05e8\u05d1 \u05d3\u05d5\u05d3 \u05d2\u05d1\u05d9\u05e8\u05e6\u05de\u05df \u2014 \u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd. \u05d4\u05d0\u05d6\u05e0\u05d4 \u05d5\u05e6\u05e4\u05d9\u05d9\u05d4 \u05d1\u05d0\u05ea\u05e8.',
'LOCATION:' + (nl.place || '\u05d0\u05d5\u05e0\u05dc\u05d9\u05d9\u05df'), 'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
function downloadIcs() {
const nl = nextLesson();
if (!nl) { toast('\u05d0\u05d9\u05df \u05e9\u05d9\u05e2\u05d5\u05e8 \u05de\u05ea\u05d5\u05db\u05e0\u05df \u05db\u05e8\u05d2\u05e2'); return; }
const blob = new Blob([icsForNext(nl)], { type: 'text/calendar;charset=utf-8' });
const a = document.createElement('a');
a.href = URL.createObjectURL(blob); a.download = 'kisufim-lesson.ics';
document.body.appendChild(a); a.click(); a.remove();
setTimeout(() => URL.revokeObjectURL(a.href), 1500);
toast('\u05d4\u05e9\u05d9\u05e2\u05d5\u05e8 \u05e0\u05d5\u05e1\u05e3 \u05dc\u05e7\u05d5\u05d1\u05e5 \u05d9\u05d5\u05de\u05df');
}
function renderHome() {
const latest = S.rows.find((r) => r.src === 0 && r.dur > 150) || S.rows[0];
const shorts = S.rows.filter((r) => r.src === 0 && isShort(r)).slice(0, 14);
const daily = S.rows.filter((r) => r.src === 2 && (r.series === '\u05de\u05e1\u05e8 \u05d9\u05d5\u05de\u05d9' || r.series === '\u05de\u05e1\u05e8 \u05e7\u05e6\u05e8')).slice(0, 6);
const featuredOrder = ['\u05e9\u05d9\u05d7\u05d5\u05ea \u05d4\u05e8\u05f4\u05df', '\u05de\u05e2\u05e9\u05d4 \u05de\u05d1\u05e2\u05e8\u05d2\u05d9\u05e8 \u05d5\u05e2\u05e0\u05d9', '\u05de\u05e2\u05e9\u05d4 \u05de\u05d7\u05db\u05dd \u05d5\u05ea\u05dd', '\u05de\u05e2\u05e9\u05d4 \u05de\u05d0\u05d1\u05d9\u05d3\u05ea \u05d1\u05ea \u05de\u05dc\u05da', '\u05de\u05e2\u05e9\u05d4 \u05de\u05d1\u05df \u05de\u05dc\u05da \u05d5\u05d1\u05df \u05e9\u05e4\u05d7\u05d4', '\u05e4\u05e8\u05e9\u05ea \u05d4\u05e9\u05d1\u05d5\u05e2', '\u05e9\u05d9\u05d7\u05d5\u05ea \u05e9\u05de\u05d0\u05d7\u05d5\u05e8\u05d9 \u05d4\u05de\u05e2\u05e9\u05d9\u05d5\u05ea', '\u05ea\u05d5\u05e8\u05d4 \u05e1\u05d4', '\u05ea\u05d5\u05e8\u05d4 \u05dc\u05d2', '\u05d0\u05de\u05d5\u05e0\u05d4 \u05de\u05e6\u05d9\u05d0\u05d5\u05ea\u05d9\u05ea', '\u05d4\u05e1\u05ea\u05d2\u05dc\u05d5\u05ea \u05dc\u05ea\u05e4\u05d9\u05e1\u05d4 \u05e8\u05d5\u05d7\u05e0\u05d9\u05ea', '\u05de\u05e1\u05e8 \u05d9\u05d5\u05de\u05d9'];
const skip = new Set(['\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05db\u05dc\u05dc\u05d9\u05d9\u05dd', '\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05d1\u05d0\u05e0\u05d2\u05dc\u05d9\u05ea']);
const seriesIdx = S.series.map((n, i) => i).filter((i) => !skip.has(S.series[i]));
seriesIdx.sort((a, b) => (S.rowCounts[b] || 0) - (S.rowCounts[a] || 0));
const ordered = [];
featuredOrder.forEach((n) => { const i = S.series.indexOf(n); if (i >= 0 && !ordered.includes(i)) ordered.push(i); });
seriesIdx.forEach((i) => { if (ordered.length < 12 && !ordered.includes(i)) ordered.push(i); });
const topSeries = ordered.slice(0, 12);
const prog = getProgress();
const cont = Object.entries(prog).sort((a, b) => b[1].ts - a[1].ts).map(([id]) => S.byId.get(id)).filter(Boolean).slice(0, 10);
const nl = nextLesson();
$('#app').innerHTML = `
<div class="wrap">
<section class="hero rise">
<div class="hero-blobs" aria-hidden="true"><span></span><span></span></div>
<div class="hero-in">
<img class="hero-logo" src="assets/logo-full-mint.webp" alt="\u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd \u2014 \u05e4\u05e9\u05d5\u05d8, \u05dc\u05d7\u05d9\u05d5\u05ea \u05e2\u05dd \u05d4\u05e9\u05dd" width="120" height="60">
<span class="hero-kicker"><i></i>\u05e9\u05d9\u05e2\u05d5\u05e8 \u05d7\u05d3\u05e9 \u05db\u05dc \u05e9\u05dc\u05d9\u05e9\u05d9 \u05d5\u05de\u05d5\u05e6\u05f4\u05e9 \u00b7 20:45</span>
<h1>\u05e4\u05e9\u05d5\u05d8, <em>\u05dc\u05d7\u05d9\u05d5\u05ea \u05e2\u05dd \u05d4\u05e9\u05dd</em></h1>
<p class="lead">\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9 \u05d4\u05e8\u05d1 \u05d3\u05d5\u05d3 \u05d2\u05d1\u05d9\u05e8\u05e6\u05de\u05df \u2014 \u05d5\u05d9\u05d3\u05d0\u05d5, \u05d0\u05d5\u05d3\u05d9\u05d5, \u05d7\u05d9\u05d6\u05d5\u05e7\u05d9\u05dd \u05e7\u05e6\u05e8\u05d9\u05dd \u05d5\u05e1\u05d3\u05e8\u05d5\u05ea, \u05d1\u05d1\u05d9\u05ea \u05d0\u05d7\u05d3.</p>
<form class="hero-search" id="heroSearch" role="search">
<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
<input type="search" name="q" placeholder="\u05d7\u05d9\u05e4\u05d5\u05e9 \u05e9\u05d9\u05e2\u05d5\u05e8, \u05e1\u05d3\u05e8\u05d4 \u05d0\u05d5 \u05e0\u05d5\u05e9\u05d0\u2026" aria-label="\u05d7\u05d9\u05e4\u05d5\u05e9 \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd" autocomplete="off">
<button type="submit">\u05d7\u05d9\u05e4\u05d5\u05e9</button>
</form>
<div class="hero-stats">
<span><b>${num(S.stats.total)}</b> \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd</span>
<span><b>${num(S.series.length)}</b> \u05e1\u05d3\u05e8\u05d5\u05ea</span>
<span><b>${num(S.stats.shorts)}</b> \u05d7\u05d9\u05d6\u05d5\u05e7\u05d9\u05dd \u05e7\u05e6\u05e8\u05d9\u05dd</span>
</div>
</div>
</section>
${cont.length ? `
<section class="sec">
<div class="sec-head">
<span class="ico ico-gold">${ICON.clock}</span>
<h2>\u05dc\u05d4\u05de\u05e9\u05d9\u05da \u05de\u05d0\u05d9\u05e4\u05d4 \u05e9\u05d0\u05d7\u05d6\u05ea</h2>
<a class="more" href="#/lessons?resume=1">\u05d4\u05db\u05dc</a>
</div>
<div class="rail">${cont.map((r, i) => lessonCard(r, i)).join('')}</div>
</section>` : ''}
<section class="sec">
<div class="sec-head">
<span class="ico ico-green">${ICON.play}</span>
<h2>\u05d4\u05e9\u05d9\u05e2\u05d5\u05e8 \u05d4\u05d0\u05d7\u05e8\u05d5\u05df</h2>
<a class="more" href="#/lessons">\u05dc\u05db\u05dc \u05d4\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd</a>
</div>
<a class="feature rise" href="#/lesson/${encodeURIComponent(latest.id)}?play=1">
<div class="feature-media">
${latest.yt ? `<img src="${thumbUrl(latest)}" alt="" onerror="this.style.display='none'">` : ''}
<span class="wave"><i></i>\u05e2\u05dc\u05d4 \u05e2\u05db\u05e9\u05d9\u05d5</span>
<span class="play-fab">${ICON.play}</span>
</div>
<div class="feature-body">
<div class="feature-meta">
<span class="chip">${esc(latest.series)}${latest.num ? ' ' + esc(latest.num) : ''}</span>
${latest.place ? `<span class="chip chip-ghost">${esc(latest.place)}</span>` : ''}
${latest.dur ? `<span class="chip chip-ghost">${fmtDur(latest.dur)}</span>` : ''}
</div>
<h3>${esc(latest.title)}</h3>
<p style="color:var(--muted);font-size:14px">\u05d4\u05e8\u05d1 \u05d3\u05d5\u05d3 \u05d2\u05d1\u05d9\u05e8\u05e6\u05de\u05df${latest.date ? ' \u00b7 ' + heDate(latest.date) : ''}</p>
<div><span class="btn btn-primary">${ICON.play} \u05e6\u05e4\u05d9\u05d9\u05d4 \u05e2\u05db\u05e9\u05d9\u05d5</span></div>
</div>
</a>
</section>
<section class="sec">
<div class="sec-head">
<span class="ico ico-gold">${ICON.cal}</span>
<h2>\u05d4\u05e9\u05d9\u05e2\u05d5\u05e8 \u05d4\u05d1\u05d0</h2>
</div>
<div class="next-card rise">
<div>
<div class="next-kicker"><i></i>\u05d4\u05e9\u05d9\u05e2\u05d5\u05e8 \u05d4\u05e9\u05d1\u05d5\u05e2\u05d9</div>
<h3 id="nextTitle">${esc((nl && (nl.series || '\u05e9\u05d9\u05e2\u05d5\u05e8')) || '\u05e9\u05d9\u05e2\u05d5\u05e8')}${nl && nl.num ? ' ' + esc(nl.num) : ''}</h3>
<div class="next-when" id="nextWhen">${nl ? '' : '\u05d0\u05d9\u05df \u05e9\u05d9\u05e2\u05d5\u05e8 \u05de\u05ea\u05d5\u05db\u05e0\u05df \u05db\u05e8\u05d2\u05e2'}</div>
<div class="weekly-slots">
${(S.schedule && S.schedule.weekly || []).map((w) => `<span class="wslot">${esc(w.day)} \u00b7 ${esc(w.time)} \u00b7 ${esc(w.series)}</span>`).join('')}
</div>
<div class="next-actions">
<button class="btn btn-gold btn-sm" id="icsBtn" type="button">${ICON.cal} \u05d4\u05d5\u05e1\u05e3 \u05dc\u05d9\u05d5\u05de\u05df</button>
<a class="btn btn-ghost btn-sm" href="#/series">\u05dc\u05e1\u05d3\u05e8\u05d5\u05ea</a>
</div>
</div>
<div class="countdown" id="countdown" aria-live="off">
<div class="cd-box"><b id="cdD">0</b><span>\u05d9\u05de\u05d9\u05dd</span></div>
<div class="cd-box"><b id="cdH">0</b><span>\u05e9\u05e2\u05d5\u05ea</span></div>
<div class="cd-box"><b id="cdM">0</b><span>\u05d3\u05e7\u05d5\u05ea</span></div>
<div class="cd-box"><b id="cdS">0</b><span>\u05e9\u05e0\u05d9\u05d5\u05ea</span></div>
</div>
</div>
</section>
<section class="sec">
<div class="sec-head">
<span class="ico ico-coral">${ICON.bolt}</span>
<h2>\u05d7\u05d9\u05d6\u05d5\u05e7\u05d9\u05dd \u05e7\u05e6\u05e8\u05d9\u05dd</h2>
<a class="more" href="#/chizuk">\u05e2\u05d5\u05d3 \u05d7\u05d9\u05d6\u05d5\u05e7\u05d9\u05dd</a>
</div>
<div class="shorts-rail">${shorts.map((r, i) => shortCard(r, i)).join('')}</div>
${daily.length ? `<div class="rail" style="margin-top:4px">${daily.map((r, i) => lessonCard(r, i)).join('')}</div>` : ''}
</section>
<section class="sec">
<div class="sec-head">
<span class="ico ico-violet">${ICON.tv}</span>
<h2>\u05e2\u05d3\u05db\u05d5\u05e0\u05d9\u05dd \u05d0\u05d7\u05e8\u05d5\u05e0\u05d9\u05dd</h2>
<a class="more" href="#/lessons">\u05dc\u05db\u05dc \u05d4\u05e1\u05e8\u05d8\u05d5\u05e0\u05d9\u05dd</a>
</div>
<div class="tv" id="tvBox">
<div class="tv-screen" id="tvScreen"></div>
<div>
<div class="tv-head"><span class="badge">\u05d7\u05d3\u05e9</span> \u05de\u05d4\u05e2\u05e8\u05d5\u05e5</div>
<div class="tv-list" id="tvList"></div>
</div>
</div>
</section>
<section class="sec">
<div class="sec-head">
<span class="ico ico-blue">${ICON.grid}</span>
<h2>\u05e1\u05d3\u05e8\u05d5\u05ea \u05de\u05d5\u05d1\u05d9\u05dc\u05d5\u05ea</h2>
<a class="more" href="#/series">\u05db\u05dc ${num(S.series.length)} \u05d4\u05e1\u05d3\u05e8\u05d5\u05ea</a>
</div>
<div class="series-grid">${topSeries.map((si, i) => seriesCard(si, i)).join('')}</div>
</section>
<section class="sec">
<div class="sec-head">
<span class="ico ico-pink">${ICON.heart}</span>
<h2>\u05db\u05dc \u05d4\u05e4\u05dc\u05d8\u05e4\u05d5\u05e8\u05de\u05d5\u05ea</h2>
</div>
<div class="plats">
<a class="plat" href="${YT_CHANNEL}" target="_blank" rel="noopener"><span class="pi" style="background:linear-gradient(135deg,#dc2626,#ff7a59)">${ICON.yt}</span><span><b>\u05d9\u05d5\u05d8\u05d9\u05d5\u05d1</b><small>@kisufim</small></span></a>
<a class="plat" href="${SPOTIFY_SHOW}" target="_blank" rel="noopener"><span class="pi" style="background:linear-gradient(135deg,#1db954,#0a7a52)">${ICON.sp}</span><span><b>\u05e1\u05e4\u05d5\u05d8\u05d9\u05e4\u05d9\u05d9</b><small>\u05e4\u05d5\u05d3\u05e7\u05d0\u05e1\u05d8</small></span></a>
<a class="plat" href="${KH_RAV}" target="_blank" rel="noopener"><span class="pi" style="background:linear-gradient(135deg,#2563eb,#7cc0ff)">${ICON.kh}</span><span><b>\u05e7\u05d5\u05dc \u05d4\u05dc\u05e9\u05d5\u05df</b><small>\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9 \u05d4\u05e8\u05d1</small></span></a>
<a class="plat" href="${WA_GROUP}" target=