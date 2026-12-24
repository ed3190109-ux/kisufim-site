/* כיסופים — אתר סטטי. RTL, בלי תלות חיצונית (חוץ מפונטים, יוטיוב, ספוטיפיי וקול הלשון). */
(() => {
  'use strict';

  // ---------- helpers ----------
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
    if (h) return h + ' ש׳ ' + (m ? m + ' דק׳' : '');
    if (m) return m + ' דק׳';
    return sec + ' שנ׳';
  };
  const heDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso.length <= 10 ? iso + 'T12:00:00' : iso);
    if (isNaN(d)) return '';
    try { return d.toLocaleDateString('he-IL', { day: 'numeric', month: 'short', year: 'numeric' }); }
    catch { return iso; }
  };
  const heDays = ['ראשון', 'שני', 'שלישי', 'רביעי', 'חמישי', 'שישי', 'שבת'];
  const norm = (s) => String(s || '').replace(/[\u0591-\u05C7]/g, '').replace(/["״׳'`’“”]/g, '').replace(/ך/g, 'כ').replace(/ם/g, 'מ').replace(/ן/g, 'נ').replace(/ף/g, 'פ').replace(/ץ/g, 'צ').replace(/\s+/g, ' ').trim().toLowerCase();

  const PALETTE = [
    ['#0a7a52', '#3fd69b'], ['#b07a12', '#ffd66b'], ['#2f6fe0', '#7cc0ff'], ['#e0487a', '#ff9dbb'],
    ['#6b4ce6', '#b39cff'], ['#e2623f', '#ffb07a'], ['#0f9a8c', '#5fe3d4'], ['#a626a8', '#f0a6ff'],
    ['#0e7490', '#67e8f9'], ['#5b8a12', '#bef264']
  ];
  const pal = (i) => PALETTE[((i % PALETTE.length) + PALETTE.length) % PALETTE.length];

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
    install: '<svg viewBox="0 0 24 24"><path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 19.5h16"/></svg>'
  };

  // ---------- constants (official links) ----------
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

  // ---------- state ----------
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

  // ---------- toast ----------
  let toastT = null;
  const toast = (msg) => {
    const el = $('#toast'); if (!el) return;
    el.textContent = msg; el.classList.add('show');
    clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), 2200);
  };

  // ---------- data ----------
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

  // row helpers
  const isShort = (r) => !!(r.flags & 1);
  const thumbUrl = (r) => {
    if (r.src === 0 && r.yt) return 'https://i.ytimg.com/vi/' + r.yt + '/hqdefault.jpg';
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
  const seriesInitial = (name) => String(name || 'כ').replace(/^תורה\s*/, '').trim().slice(0, 1) || 'כ';
  const durText = (r) => (r.dur ? fmtDur(r.dur) : '');
  const srcLabel = (s) => (s === 0 ? 'וידאו' : s === 1 ? 'פודקאסט' : 'אודיו');
  const srcIcon = (s) => (s === 0 ? 'yt' : s === 1 ? 'sp' : 'kh');

  // ---------- card components ----------
  function lessonCard(r, i = 0) {
    const [c1, c2] = pal(r.si);
    const prog = getProgress()[r.id];
    const pct = prog && prog.d ? Math.min(100, Math.round((prog.t / prog.d) * 100)) : 0;
    const img = thumbUrl(r);
    const dateTxt = r.date ? heDate(r.date) : '';
    return `<a class="lcard rise" style="--i:${Math.min(i, 14)}" href="#/lesson/${encodeURIComponent(r.id)}">
      <div class="thumb" style="background:linear-gradient(135deg,${c1},${c2})">
        <span class="ph">${esc(seriesInitial(r.series))}</span>
        ${img ? `<img src="${img}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">` : ''}
        <span class="srcb src-${srcIcon(r.src)}">${ICON[srcIcon(r.src)]}</span>
        ${r.dur ? `<span class="dur">${durText(r)}</span>` : ''}
        ${pct ? `<span class="pbar"><i style="width:${pct}%"></i></span>` : ''}
      </div>
      <div class="lcard-body">
        <h3 class="lcard-title">${esc(r.title || 'שיעור')}</h3>
        <div class="lcard-meta">
          <span class="ser">${esc(r.series)}${r.num ? ' ' + esc(r.num) : ''}</span>
          ${dateTxt ? `<span class="dot"></span><span>${esc(dateTxt)}</span>` : (r.dur ? `<span class="dot"></span><span>${fmtDurHe(r.dur)}</span>` : '')}
        </div>
      </div>
    </a>`;
  }

  function shortCard(r, i = 0) {
    const img = thumbUrl(r);
    const [c1, c2] = pal(r.si);
    const prog = getProgress()[r.id];
    const pct = prog && prog.d ? Math.min(100, Math.round((prog.t / prog.d) * 100)) : 0;
    return `<a class="short-card rise" style="--i:${Math.min(i, 12)};background:linear-gradient(160deg,${c1},${c2})" href="#/lesson/${encodeURIComponent(r.id)}?play=1">
      ${img ? `<img src="${img}" alt="" loading="lazy" decoding="async" onerror="this.style.display='none'">` : ''}
      <span class="sc-bolt">${ICON.bolt}</span>
      ${r.dur ? `<span class="sc-dur">${fmtDur(r.dur)}</span>` : ''}
      <span class="sc-title">${esc(r.title || 'חיזוק')}</span>
      ${pct ? `<span class="pbar"><i style="width:${pct}%"></i></span>` : ''}
    </a>`;
  }

  function seriesCard(si, i = 0) {
    const [c1, c2] = pal(si);
    return `<a class="ser-card rise" style="--i:${Math.min(i, 12)}" href="#/lessons?s=${si}">
      <span class="ser-ico" style="background:linear-gradient(135deg,${c1},${c2})">${esc(seriesInitial(S.series[si]))}</span>
      <span><b>${esc(S.series[si])}</b><small>${num(S.rowCounts[si] || 0)} שיעורים</small></span>
    </a>`;
  }

  // ---------- schedule / countdown ----------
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
          if (dt.getTime() > now.getTime()) return { date: ds, time: w.time || sch.time, series: w.series || '', num: '', sub: 'שיעור שבועי', title: '', videoId: '', place: '', slot: w.key, dt };
        }
      }
    }
    return null;
  }
  function icsForNext(nl) {
    const start = nl.dt, end = new Date(start.getTime() + 75 * 60000);
    const f = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
    const title = 'שיעור ' + (nl.series || 'כיסופים') + (nl.num ? ' ' + nl.num : '') + (nl.sub && nl.sub !== 'שיעור שבועי' ? ' · ' + nl.sub : '');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kisufim//Site//HE', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
      'UID:kisufim-' + nl.date + '@kisufim', 'DTSTAMP:' + f(new Date()), 'DTSTART:' + f(start), 'DTEND:' + f(end),
      'SUMMARY:' + title.replace(/[,;]/g, ' '), 'DESCRIPTION:שיעור של הרב דוד גבירצמן — כיסופים. האזנה וצפייה באתר.',
      'LOCATION:' + (nl.place || 'אונליין'), 'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }
  function downloadIcs() {
    const nl = nextLesson();
    if (!nl) { toast('אין שיעור מתוכנן כרגע'); return; }
    const blob = new Blob([icsForNext(nl)], { type: 'text/calendar;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'kisufim-lesson.ics';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
    toast('השיעור נוסף לקובץ יומן');
  }

  // ---------- HOME ----------
  function renderHome() {
    const latest = S.rows.find((r) => r.src === 0 && r.dur > 150) || S.rows[0];
    const shorts = S.rows.filter((r) => r.src === 0 && isShort(r)).slice(0, 14);
    const daily = S.rows.filter((r) => r.src === 2 && (r.series === 'מסר יומי' || r.series === 'מסר קצר')).slice(0, 6);
    const featuredOrder = ['שיחות הר״ן', 'מעשה מבערגיר ועני', 'מעשה מחכם ותם', 'מעשה מאבידת בת מלך', 'מעשה מבן מלך ובן שפחה', 'פרשת השבוע', 'שיחות שמאחורי המעשיות', 'תורה סה', 'תורה לג', 'אמונה מציאותית', 'הסתגלות לתפיסה רוחנית', 'מסר יומי'];
    const skip = new Set(['שיעורים כלליים', 'שיעורים באנגלית']);
    const seriesIdx = S.series.map((n, i) => i).filter((i) => !skip.has(S.series[i]));
    seriesIdx.sort((a, b) => (S.rowCounts[b] || 0) - (S.rowCounts[a] || 0));
    const ordered = [];
    featuredOrder.forEach((n) => { const i = S.series.indexOf(n); if (i >= 0 && !ordered.includes(i)) ordered.push(i); });
    seriesIdx.forEach((i) => { if (ordered.length < 12 && !ordered.includes(i)) ordered.push(i); });
    const topSeries = ordered.slice(0, 12);

    const prog = getProgress();
    const cont = Object.entries(prog).sort((a, b) => b[1].ts - a[1].ts).map(([id]) => S.byId.get(id)).filter(Boolean).slice(0, 10);

    const [lc1, lc2] = pal(latest.si);
    const nl = nextLesson();

    $('#app').innerHTML = `
      <div class="wrap">
        <section class="hero rise">
          <div class="hero-blobs" aria-hidden="true"><span></span><span></span></div>
          <div class="hero-in">
            <span class="hero-kicker"><i></i>שיעור חדש כל שלישי ומוצ״ש · 20:45</span>
            <h1>פשוט, <em>לחיות עם השם</em></h1>
            <p class="lead">שיעורי הרב דוד גבירצמן — וידאו, אודיו, חיזוקים קצרים וסדרות, בבית אחד.</p>
            <form class="hero-search" id="heroSearch" role="search">
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
              <input type="search" name="q" placeholder="חיפוש שיעור, סדרה או נושא…" aria-label="חיפוש שיעורים" autocomplete="off">
              <button type="submit">חיפוש</button>
            </form>
            <div class="hero-stats">
              <span><b>${num(S.stats.total)}</b> שיעורים</span>
              <span><b>${num(S.series.length)}</b> סדרות</span>
              <span><b>${num(S.stats.shorts)}</b> חיזוקים קצרים</span>
            </div>
          </div>
        </section>

        ${cont.length ? `
        <section class="sec">
          <div class="sec-head">
            <span class="ico ico-gold">${ICON.clock}</span>
            <h2>להמשיך מאיפה שאחזת</h2>
            <a class="more" href="#/lessons?resume=1">הכל</a>
          </div>
          <div class="rail">${cont.map((r, i) => lessonCard(r, i)).join('')}</div>
        </section>` : ''}

        <section class="sec">
          <div class="sec-head">
            <span class="ico ico-green">${ICON.play}</span>
            <h2>השיעור האחרון</h2>
            <a class="more" href="#/lessons">לכל השיעורים</a>
          </div>
          <a class="feature rise" href="#/lesson/${encodeURIComponent(latest.id)}?play=1">
            <div class="feature-media" style="background:linear-gradient(135deg,${lc1},${lc2})">
              ${latest.yt ? `<img src="${thumbUrl(latest)}" alt="" onerror="this.style.display='none'">` : ''}
              <span class="wave"><i></i>עלה עכשיו</span>
              <span class="play-fab">${ICON.play}</span>
            </div>
            <div class="feature-body">
              <div class="feature-meta">
                <span class="chip">${esc(latest.series)}${latest.num ? ' ' + esc(latest.num) : ''}</span>
                ${latest.place ? `<span class="chip chip-ghost">${esc(latest.place)}</span>` : ''}
                ${latest.dur ? `<span class="chip chip-ghost">${fmtDur(latest.dur)}</span>` : ''}
              </div>
              <h3>${esc(latest.title)}</h3>
              <p style="color:var(--muted);font-size:14px">הרב דוד גבירצמן${latest.date ? ' · ' + heDate(latest.date) : ''}</p>
              <div><span class="btn btn-primary">${ICON.play} צפייה עכשיו</span></div>
            </div>
          </a>
        </section>

        <section class="sec">
          <div class="sec-head">
            <span class="ico ico-gold">${ICON.cal}</span>
            <h2>השיעור הבא</h2>
          </div>
          <div class="next-card rise">
            <div>
              <div class="next-kicker"><i></i>השיעור השבועי</div>
              <h3 id="nextTitle">${esc((nl && (nl.series || 'שיעור')) || 'שיעור')}${nl && nl.num ? ' ' + esc(nl.num) : ''}</h3>
              <div class="next-when" id="nextWhen">${nl ? '' : 'אין שיעור מתוכנן כרגע'}</div>
              <div class="weekly-slots">
                ${(S.schedule && S.schedule.weekly || []).map((w) => `<span class="wslot">${esc(w.day)} · ${esc(w.time)} · ${esc(w.series)}</span>`).join('')}
              </div>
              <div class="next-actions">
                <button class="btn btn-gold btn-sm" id="icsBtn" type="button">${ICON.cal} הוסף ליומן</button>
                <a class="btn btn-ghost btn-sm" href="#/series">לסדרות</a>
              </div>
            </div>
            <div class="countdown" id="countdown" aria-live="off">
              <div class="cd-box"><b id="cdD">0</b><span>ימים</span></div>
              <div class="cd-box"><b id="cdH">0</b><span>שעות</span></div>
              <div class="cd-box"><b id="cdM">0</b><span>דקות</span></div>
              <div class="cd-box"><b id="cdS">0</b><span>שניות</span></div>
            </div>
          </div>
        </section>

        <section class="sec">
          <div class="sec-head">
            <span class="ico ico-coral">${ICON.bolt}</span>
            <h2>חיזוקים קצרים</h2>
            <a class="more" href="#/chizuk">עוד חיזוקים</a>
          </div>
          <div class="shorts-rail">${shorts.map((r, i) => shortCard(r, i)).join('')}</div>
          ${daily.length ? `<div class="rail" style="margin-top:4px">${daily.map((r, i) => lessonCard(r, i)).join('')}</div>` : ''}
        </section>

        <section class="sec">
          <div class="sec-head">
            <span class="ico ico-violet">${ICON.tv}</span>
            <h2>עדכונים אחרונים</h2>
            <a class="more" href="#/lessons">לכל הסרטונים</a>
          </div>
          <div class="tv" id="tvBox">
            <div class="tv-screen" id="tvScreen"></div>
            <div>
              <div class="tv-head"><span class="badge">חדש</span> מהערוץ</div>
              <div class="tv-list" id="tvList"></div>
            </div>
          </div>
        </section>

        <section class="sec">
          <div class="sec-head">
            <span class="ico ico-blue">${ICON.grid}</span>
            <h2>סדרות מובילות</h2>
            <a class="more" href="#/series">כל ${num(S.series.length)} הסדרות</a>
          </div>
          <div class="series-grid">${topSeries.map((si, i) => seriesCard(si, i)).join('')}</div>
        </section>

        <section class="sec">
          <div class="sec-head">
            <span class="ico ico-pink">${ICON.heart}</span>
            <h2>כל הפלטפורמות</h2>
          </div>
          <div class="plats">
            <a class="plat" href="${YT_CHANNEL}" target="_blank" rel="noopener"><span class="pi" style="background:linear-gradient(135deg,#dc2626,#ff7a59)">${ICON.yt}</span><span><b>יוטיוב</b><small>@kisufim</small></span></a>
            <a class="plat" href="${SPOTIFY_SHOW}" target="_blank" rel="noopener"><span class="pi" style="background:linear-gradient(135deg,#1db954,#0a7a52)">${ICON.sp}</span><span><b>ספוטיפיי</b><small>פודקאסט</small></span></a>
            <a class="plat" href="${KH_RAV}" target="_blank" rel="noopener"><span class="pi" style="background:linear-gradient(135deg,#2563eb,#7cc0ff)">${ICON.kh}</span><span><b>קול הלשון</b><small>שיעורי הרב</small></span></a>
            <a class="plat" href="${WA_GROUP}" target="_blank" rel="noopener"><span class="pi wa">${ICON.wa}</span><span><b>קבוצת וואטסאפ</b><small>עדכונים ושיעורים</small></span></a>
          </div>
        </section>

        <footer class="foot">
          <span><b>כיסופים</b> · שיעורי הרב דוד גבירצמן · פשוט, לחיות עם השם</span>
          <span><a href="#/about">אודות וצור קשר</a> · <a href="${NEWS_URL}" target="_blank" rel="noopener">עלון קרוב השם</a></span>
        </footer>
      </div>`;

    const hs = $('#heroSearch');
    if (hs) hs.addEventListener('submit', (e) => {
      e.preventDefault();
      const q = (new FormData(hs).get('q') || '').toString().trim();
      location.hash = '#/lessons' + (q ? '?q=' + encodeURIComponent(q) : '');
    });

    $('#icsBtn')?.addEventListener('click', downloadIcs);

    if (nl) {
      const when = $('#nextWhen');
      if (when) when.textContent = `${heDays[nl.dt.getDay()]} · ${nl.date.split('-').reverse().join('.')} · ${nl.time}${nl.sub ? ' · ' + nl.sub : ''}`;
      const tick = () => {
        const elD = $('#cdD'); if (!elD) return;
        let diff = nl.dt.getTime() - Date.now();
        if (diff < 0) diff = 0;
        const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
        elD.textContent = d; $('#cdH').textContent = h; $('#cdM').textContent = m; $('#cdS').textContent = s;
      };
      tick(); S.timers.push(setInterval(tick, 1000));
    }

    mountTV();
  }

  function mountTV() {
    const items = S.rows.filter((r) => r.src === 0 && !isShort(r)).slice(0, 10);
    const screen = $('#tvScreen'), list = $('#tvList');
    if (!screen || !items.length) return;
    let idx = 0;
    const renderScreen = () => {
      const r = items[idx];
      screen.innerHTML = `<a href="#/lesson/${encodeURIComponent(r.id)}?play=1">
        ${r.yt ? `<img src="${thumbUrl(r)}" alt="" onerror="this.style.display='none'">` : ''}
        <span class="tv-grad"></span>
        <span class="tv-title">${esc(r.title)}</span>
        <span class="tv-prog"><i style="animation-duration:${items.length > 1 ? 6 : 0}s"></i></span>
      </a>`;
      $$('.tv-item', list).forEach((el, i) => el.classList.toggle('on', i === idx));
    };
    list.innerHTML = items.map((r, i) => `<a class="tv-item" href="#/lesson/${encodeURIComponent(r.id)}?play=1" data-tv="${i}">
      ${r.yt ? `<img src="${thumbUrl(r)}" alt="" loading="lazy" onerror="this.style.display='none'">` : '<span style="width:64px;height:38px;border-radius:9px;background:#0a5c3f"></span>'}
      <span>${esc(r.title)}</span></a>`).join('');
    renderScreen();
    let paused = false;
    const box = $('#tvBox');
    box.addEventListener('mouseenter', () => { paused = true; });
    box.addEventListener('mouseleave', () => { paused = false; });
    S.tvTimer = setInterval(() => {
      if (paused || !document.body.contains(screen)) return;
      idx = (idx + 1) % items.length; renderScreen();
    }, 6000);
    S.timers.push(S.tvTimer);
  }

  // ---------- LIBRARY ----------
  function libParseHash() {
    const h = location.hash || '';
    const qi = h.indexOf('?');
    const p = new URLSearchParams(qi >= 0 ? h.slice(qi + 1) : '');
    S.lib.q = p.get('q') || '';
    S.lib.src = p.get('src') || 'all';
    S.lib.series = p.has('s') ? parseInt(p.get('s'), 10) : -1;
    S.lib.sort = p.get('sort') || 'new';
    S.lib.resume = p.get('resume') === '1';
  }
  function libFiltered() {
    const q = norm(S.lib.q);
    const words = q.split(' ').filter(Boolean);
    const prog = getProgress();
    let list = S.rows.filter((r) => {
      if (S.lib.src === 'yt' && r.src !== 0) return false;
      if (S.lib.src === 'sp' && r.src !== 1) return false;
      if (S.lib.src === 'kh' && r.src !== 2) return false;
      if (S.lib.series >= 0 && r.si !== S.lib.series) return false;
      if (S.lib.resume && !prog[r.id]) return false;
      if (words.length && !words.every((w) => r.raw.includes(w))) return false;
      return true;
    });
    if (S.lib.resume) {
      list.sort((a, b) => (prog[b.id]?.ts || 0) - (prog[a.id]?.ts || 0));
    } else if (S.lib.sort === 'series') {
      list.sort((a, b) => a.si - b.si || (a.num || 0) - (b.num || 0) || String(b.date).localeCompare(String(a.date)));
    } else {
      list.sort((a, b) => {
        const da = a.date || '', db = b.date || '';
        if (da && db) return db.localeCompare(da) || a.ord - b.ord;
        if (da) return -1;
        if (db) return 1;
        return a.ord - b.ord;
      });
    }
    return list;
  }

  function renderLibrary() {
    const opts = S.series.map((name, i) => `<option value="${i}" ${i === S.lib.series ? 'selected' : ''}>${esc(name)}</option>`).join('');
    $('#app').innerHTML = `
      <div class="wrap">
        <div class="lib-head">
          <div class="searchbox">
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
            <input id="libQ" type="search" placeholder="חיפוש שיעור, סדרה או נושא…" value="${esc(S.lib.q)}" aria-label="חיפוש שיעורים" autocomplete="off">
            <button class="clear ${S.lib.q ? 'show' : ''}" id="libClear" type="button" aria-label="ניקוי">✕</button>
          </div>
          <div class="filters">
            <div class="seg" role="tablist" aria-label="סוג תוכן">
              <button type="button" data-src="all" class="${S.lib.src === 'all' ? 'on' : ''}">הכל</button>
              <button type="button" data-src="yt" class="${S.lib.src === 'yt' ? 'on' : ''}">וידאו</button>
              <button type="button" data-src="sp" class="${S.lib.src === 'sp' ? 'on' : ''}">פודקאסט</button>
              <button type="button" data-src="kh" class="${S.lib.src === 'kh' ? 'on' : ''}">קול הלשון</button>
            </div>
            <select class="sel" id="libSeries" aria-label="סדרה">
              <option value="-1">כל הסדרות</option>${opts}
            </select>
            <select class="sel" id="libSort" aria-label="מיון">
              <option value="new" ${S.lib.sort === 'new' ? 'selected' : ''}>החדשים ביותר</option>
              <option value="series" ${S.lib.sort === 'series' ? 'selected' : ''}>לפי סדרה</option>
            </select>
          </div>
        </div>
        <div class="lib-count" id="libCount"></div>
        <div class="grid" id="libGrid"></div>
        <div class="load-more" id="libMore"></div>
      </div>`;

    const qEl = $('#libQ');
    let qT = null;
    qEl.addEventListener('input', () => {
      clearTimeout(qT);
      qT = setTimeout(() => {
        S.lib.q = qEl.value;
        $('#libClear').classList.toggle('show', !!S.lib.q);
        updateLibHash();
        paintLibrary();
      }, 160);
    });
    $('#libClear').addEventListener('click', () => { qEl.value = ''; S.lib.q = ''; $('#libClear').classList.remove('show'); updateLibHash(); paintLibrary(); qEl.focus(); });
    $$('.seg button').forEach((b) => b.addEventListener('click', () => {
      S.lib.src = b.dataset.src;
      $$('.seg button').forEach((x) => x.classList.toggle('on', x === b));
      updateLibHash(); paintLibrary();
    }));
    $('#libSeries').addEventListener('change', (e) => { S.lib.series = parseInt(e.target.value, 10); updateLibHash(); paintLibrary(); });
    $('#libSort').addEventListener('change', (e) => { S.lib.sort = e.target.value; updateLibHash(); paintLibrary(); });

    if (S._libObs) S._libObs.disconnect();
    S._libObs = new IntersectionObserver((ents) => { if (ents.some((e) => e.isIntersecting)) loadMoreLib(); }, { rootMargin: '600px' });
    S._libObs.observe($('#libMore'));

    paintLibrary();
  }
  function updateLibHash() {
    const p = new URLSearchParams();
    if (S.lib.q) p.set('q', S.lib.q);
    if (S.lib.src !== 'all') p.set('src', S.lib.src);
    if (S.lib.series >= 0) p.set('s', S.lib.series);
    if (S.lib.sort !== 'new') p.set('sort', S.lib.sort);
    if (S.lib.resume) p.set('resume', '1');
    history.replaceState(null, '', '#/lessons' + (p.toString() ? '?' + p.toString() : ''));
  }
  function paintLibrary() {
    S.lib.list = libFiltered();
    S.lib.rendered = 0;
    $('#libGrid').innerHTML = '';
    $('#libCount').innerHTML = `<b>${num(S.lib.list.length)}</b> שיעורים${S.lib.q ? ' · חיפוש: „' + esc(S.lib.q) + '”' : ''}${S.lib.series >= 0 ? ' · סדרה: ' + esc(S.series[S.lib.series]) : ''}${S.lib.resume ? ' · ממשיכים מאיפה שאחזת' : ''}`;
    loadMoreLib();
  }
  function loadMoreLib() {
    const grid = $('#libGrid'); if (!grid) return;
    const CH = 24;
    const slice = S.lib.list.slice(S.lib.rendered, S.lib.rendered + CH);
    if (!slice.length) {
      if (!S.lib.list.length) grid.innerHTML = `<div class="empty" style="grid-column:1/-1"><b>לא נמצאו שיעורים</b>נסו מילה אחרת, או נקו את הסינון</div>`;
      const more = $('#libMore'); if (more) more.innerHTML = S.lib.list.length ? `<span style="color:var(--muted);font-size:13px">סוף הרשימה · ${num(S.lib.list.length)} שיעורים</span>` : '';
      if (S._libObs) S._libObs.disconnect();
      return;
    }
    grid.insertAdjacentHTML('beforeend', slice.map((r, i) => lessonCard(r, i)).join(''));
    S.lib.rendered += slice.length;
    if (S.lib.rendered >= S.lib.list.length) {
      const more = $('#libMore'); if (more) more.innerHTML = `<span style="color:var(--muted);font-size:13px">סוף הרשימה · ${num(S.lib.list.length)} שיעורים</span>`;
      if (S._libObs) S._libObs.disconnect();
    }
  }

  // ---------- SERIES ----------
  function renderSeries() {
    const counts = S.series.map((n, i) => ({ i, n, c: S.rowCounts[i] || 0 }));
    counts.sort((a, b) => b.c - a.c);
    $('#app').innerHTML = `
      <div class="wrap">
        <div class="sec" style="margin-top:16px">
          <div class="sec-head">
            <span class="ico ico-blue">${ICON.grid}</span>
            <h2>כל הסדרות</h2>
            <span class="chip">${num(S.series.length)} סדרות</span>
          </div>
          <div class="searchbox" style="max-width:440px;margin-bottom:14px">
            <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
            <input id="serQ" type="search" placeholder="סינון סדרות…" aria-label="סינון סדרות" autocomplete="off">
          </div>
          <div class="series-grid" id="serGrid">${counts.map((x, k) => seriesCard(x.i, k)).join('')}</div>
        </div>
      </div>`;
    const el = $('#serQ');
    el?.addEventListener('input', () => {
      const q = norm(el.value);
      $$('#serGrid .ser-card').forEach((card, k) => {
        card.style.display = !q || norm(counts[k].n).includes(q) ? '' : 'none';
      });
    });
  }

  // ---------- CHIZUK ----------
  function renderChizuk() {
    const shorts = S.rows.filter((r) => r.src === 0 && isShort(r));
    const daily = S.rows.filter((r) => r.src === 2 && (r.series === 'מסר יומי' || r.series === 'מסר קצר'));
    const heShort = shorts.filter((r) => /[\u0590-\u05FF]/.test(r.title));
    const enShort = shorts.filter((r) => !/[\u0590-\u05FF]/.test(r.title));
    $('#app').innerHTML = `
      <div class="wrap">
        <div class="sec" style="margin-top:18px">
          <div class="sec-head">
            <span class="ico ico-coral">${ICON.bolt}</span>
            <h2>חיזוקים קצרים</h2>
            <span class="chip">${num(shorts.length)} סרטונים</span>
          </div>
          <p style="color:var(--muted);font-size:14px;margin-bottom:14px">משהו קצר לחיזוק ליום — לוחצים וצופים.</p>
          <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(148px,1fr))">
            ${heShort.map((r, i) => shortCard(r, i)).join('')}
          </div>
        </div>
        ${enShort.length ? `
        <div class="sec">
          <div class="sec-head">
            <span class="ico ico-violet">${ICON.bolt}</span>
            <h2>Short clips · English</h2>
          </div>
          <div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(148px,1fr))">
            ${enShort.map((r, i) => shortCard(r, i)).join('')}
          </div>
        </div>` : ''}
        ${daily.length ? `
        <div class="sec">
          <div class="sec-head">
            <span class="ico ico-gold">${ICON.kh}</span>
            <h2>מסר יומי · אודיו</h2>
            <span class="chip">${num(daily.length)} מסרים</span>
          </div>
          <div class="grid">${daily.slice(0, 24).map((r, i) => lessonCard(r, i)).join('')}</div>
          <div class="load-more"><a class="btn btn-ghost btn-sm" href="#/lessons?s=${S.series.indexOf('מסר יומי')}">לכל המסרים</a></div>
        </div>` : ''}
        <footer class="foot"><span><b>כיסופים</b> · פשוט, לחיות עם השם</span></footer>
      </div>`;
  }

  // ---------- LESSON ----------
  function bookFor(r) {
    if (/^תורה /.test(r.series)) return { book: 'ליקוטי מוהר״ן', ref: r.series };
    if (/^מעשה /.test(r.series)) return { book: 'סיפורי מעשיות', ref: r.series };
    if (r.series === 'שיחות הר״ן') return { book: 'שיחות הר״ן', ref: '' };
    if (r.series === 'ספר המידות') return { book: 'ספר המידות', ref: '' };
    if (r.series === 'חיי מוהר״ן') return { book: 'חיי מוהר״ן', ref: '' };
    if (r.series === 'סיפורי מעשיות' || r.series === 'מעשיות קצרות' || r.series === 'שיחות שמאחורי המעשיות') return { book: 'סיפורי מעשיות', ref: '' };
    if (r.series === 'ליקוטי הלכות') return { book: 'ליקוטי הלכות', ref: '' };
    return { book: 'ספרי רבינו', ref: r.series === 'שיעורים כלליים' ? '' : r.series };
  }

  function renderLesson(id) {
    const r = S.byId.get(id);
    if (!r) {
      $('#app').innerHTML = `<div class="wrap"><div class="empty" style="padding-top:80px"><b>השיעור לא נמצא</b><a class="btn btn-primary" href="#/lessons">לספריית השיעורים</a></div></div>`;
      return;
    }
    const others = (r.also || []).map((x) => S.byId.get(x)).filter(Boolean);
    const bySrc = new Map();
    bySrc.set(r.src, r);
    others.forEach((o) => { if (!bySrc.has(o.src)) bySrc.set(o.src, o); });
    const sources = [...bySrc.entries()].sort((a, b) => (a[0] === 0 ? -1 : b[0] === 0 ? 1 : a[0] - b[0]));
    if (!S.playerRow || S.playerRow.id !== r.id) { S.playerRow = r; S.playerSrc = r.src; }
    const activeSrc = bySrc.has(S.playerSrc) ? S.playerSrc : r.src;
    const activeRow = bySrc.get(activeSrc);
    const saved = getProgress()[r.id];
    const book = bookFor(r);
    const related = S.rows.filter((x) => x.si === r.si && x.id !== r.id && x.src === r.src)
      .sort((a, b) => Math.abs((a.num || 0) - (r.num || 0)) - Math.abs((b.num || 0) - (r.num || 0))).slice(0, 8);
    const shareUrl = location.origin + location.pathname + '#/lesson/' + encodeURI(r.id);
    const shareText = (r.title || 'שיעור') + ' · הרב דוד גבירצמן — כיסופים';

    $('#app').innerHTML = `
      <div class="wrap">
        <div class="backline">
          <button class="back-btn" type="button" id="backBtn">${ICON.back} חזרה</button>
        </div>
        <div class="lesson-layout">
          <div>
            <div class="player-shell" id="playerShell">
              <div class="ps-head">
                <span class="brand-mini"><svg viewBox="0 0 48 48"><rect width="48" height="48" rx="14" fill="#0a5c3f"/><path d="M24 9c3 4 5 6 5 9.5 0 2-1.3 3.4-3 4 .4-2.2-.6-4-2-5.2-.3 2.6-2.4 4-3.6 6.2-1 2-.8 4.2 1 5.8-3.4-.4-5.9-3-6.6-6.6C0-4.6 5.3-7.5 24 9z" fill="#ffc43d"/><path d="M17 33.5h13.5a4.5 4.5 0 0 1 0 9H17z" fill="none" stroke="#fff" stroke-width="3.4"/></svg> כיסופים</span>
                <span>${esc(srcLabel(activeSrc))}</span>
                <span class="live-dot"><i></i>מתנגן כאן באתר</span>
              </div>
              <div class="player-frame" id="playerFrame"></div>
              ${sources.length > 1 ? `<div class="source-tabs" id="sourceTabs">
                ${sources.map(([s]) => `<button type="button" data-src="${s}" class="${s === activeSrc ? 'on' : ''}">${ICON[srcIcon(s)]} ${esc(srcLabel(s))}${s === 0 ? ' (יוטיוב)' : s === 2 ? ' (קול הלשון)' : ' (ספוטיפיי)'}</button>`).join('')}
              </div>` : `<div class="source-tabs" id="sourceTabs">
                ${activeSrc === 0 ? `<a href="${YT_CHANNEL}" target="_blank" rel="noopener">${ICON.yt} לערוץ היוטיוב</a>` : ''}
                ${activeSrc === 2 ? `<a href="${KH_PLAY + encodeURIComponent(activeRow.kh)}" target="_blank" rel="noopener">${ICON.kh} לעמוד בקול הלשון</a>` : ''}
                ${activeSrc === 1 ? `<a href="${SPOTIFY_SHOW}" target="_blank" rel="noopener">${ICON.sp} לספוטיפיי</a>` : ''}
              </div>`}
            </div>

            <h1 class="lesson-title">${esc(r.title || 'שיעור')}</h1>
            <div class="lesson-sub">
              <a class="chip" href="#/lessons?s=${r.si}">${esc(r.series)}${r.num ? ' · ' + esc(r.num) : ''}</a>
              ${r.place ? `<span class="chip chip-ghost">${ICON.pin} ${esc(r.place)}</span>` : ''}
              ${isShort(r) ? `<span class="chip chip-gold">${ICON.bolt} חיזוק קצר</span>` : ''}
            </div>
            <div class="meta-row">
              ${r.date ? `<span>${ICON.cal} ${heDate(r.date)}</span>` : ''}
              ${r.dur ? `<span>${ICON.clock} ${fmtDurHe(r.dur)}</span>` : ''}
              <span>הרב דוד גבירצמן</span>
            </div>
            ${saved && saved.d ? `<div class="meta-row" style="margin-top:-6px"><span class="chip chip-gold">${ICON.clock} אחזת ב־${fmtDur(saved.t)} · <button type="button" id="resumeBtn" style="text-decoration:underline;font-weight:800">המשך מכאן</button></span></div>` : ''}

            <div class="share-row">
              <a class="btn btn-primary btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}">${ICON.wa} שיתוף בוואטסאפ</a>
              <button class="btn btn-ghost btn-sm" type="button" id="copyBtn">${ICON.link} העתקת קישור</button>
              <button class="btn btn-ghost btn-sm" type="button" id="nativeShareBtn" hidden>${ICON.share} שיתוף</button>
            </div>

            ${related.length ? `
            <section class="sec related">
              <div class="sec-head">
                <span class="ico ico-green">${ICON.play}</span>
                <h2>עוד ב${esc(r.series)}</h2>
                <a class="more" href="#/lessons?s=${r.si}">לכל הסדרה</a>
              </div>
              <div class="grid">${related.map((x, i) => lessonCard(x, i)).join('')}</div>
            </section>` : ''}
          </div>

          <aside>
            <div class="book-panel">
              <div class="bp-top">
                <span class="bp-ico">${ICON.book}</span>
                <div>
                  <h3>הספר לצד השיעור</h3>
                  <div class="bp-book">${esc(book.book)}${book.ref ? ' · ' + esc(book.ref) : ''}</div>
                </div>
              </div>
              <span class="badge-soon">בשלב הבא</span>
              <p>כאן ייפתח הטקסט של הספר במקום המתאים — לצד הנגן, בלי לצאת מהשיעור.</p>
              <div class="bp-lines" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
            </div>
          </aside>
        </div>
      </div>`;

    $('#backBtn')?.addEventListener('click', () => { if (history.length > 1) history.back(); else location.hash = '#/lessons'; });

    $$('#sourceTabs button[data-src]').forEach((b) => b.addEventListener('click', () => {
      S.playerSrc = parseInt(b.dataset.src, 10);
      renderLesson(r.id);
    }));

    $('#copyBtn')?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(shareUrl); toast('הקישור הועתק'); }
      catch { prompt('העתיקו את הקישור:', shareUrl); }
    });
    const ns = $('#nativeShareBtn');
    if (ns && navigator.share) {
      ns.hidden = false;
      ns.addEventListener('click', () => navigator.share({ title: shareText, url: shareUrl }).catch(() => {}));
    }

    const autoplay = /[?&]play=1/.test(location.hash);
    mountPlayer(activeRow, activeSrc, saved, autoplay);
    $('#resumeBtn')?.addEventListener('click', () => {
      const s2 = getProgress()[r.id]; if (!s2) return;
      mountPlayer(activeRow, activeSrc, s2, true, true);
      toast('ממשיך מ־' + fmtDur(s2.t));
    });
  }

  function mountPlayer(row, src, saved, autoplay, forceResume) {
    const frame = $('#playerFrame'); if (!frame) return;
    destroyPlayer();
    const startAt = saved && saved.t > 12 ? saved.t : 0;
    if (src === 0) {
      frame.className = 'player-frame';
      const holder = document.createElement('div');
      holder.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
      frame.appendChild(holder);
      const fallbackIframe = document.createElement('iframe');
      fallbackIframe.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(row.yt)}?rel=0&modestbranding=1&playsinline=1&iv_load_policy=3&color=white${autoplay || forceResume ? '&autoplay=1' : ''}${startAt && (autoplay || forceResume) ? '&start=' + Math.floor(startAt) : ''}`;
      fallbackIframe.title = row.title || 'שיעור';
      fallbackIframe.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
      fallbackIframe.allowFullscreen = true;
      fallbackIframe.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0';
      const usedFallback = () => { if (holder && !holder.querySelector('iframe') && document.body.contains(holder)) holder.appendChild(fallbackIframe); };

      initYT().then((YT) => {
        if (!YT || !YT.Player || !document.body.contains(holder)) { usedFallback(); return; }
        try {
          S.player = new YT.Player(holder, {
            videoId: row.yt,
            host: 'https://www.youtube-nocookie.com',
            playerVars: { rel: 0, modestbranding: 1, playsinline: 1, iv_load_policy: 3, color: 'white', autoplay: autoplay || forceResume ? 1 : 0, start: Math.floor(startAt) || 0 },
            events: {
              onReady: (e) => { if (forceResume && startAt > 0) { try { e.target.seekTo(startAt, true); } catch {} } },
              onStateChange: (e) => {
                if (window.YT && e.data === window.YT.PlayerState.PLAYING) startYtTrack(e.target);
                else clearInterval(S._ytInt);
              }
            }
          });
        } catch { usedFallback(); }
      });
    } else if (src === 2) {
      frame.className = 'player-frame audio-mode';
      const url = khMp3(row);
      const page = KH_PLAY + encodeURIComponent(row.kh);
      frame.innerHTML = `<div class="audio-card">
        <div class="disc-wrap"><div class="disc" id="khDisc"></div></div>
        <div style="font-weight:800;font-size:16px">${esc(row.title || 'שיעור')}</div>
        <audio controls preload="none" id="khAudio" src="${url}"></audio>
        <div class="audio-note">אודיו · קול הלשון · <a href="${page}" target="_blank" rel="noopener" style="text-decoration:underline;color:#9be7c4">פתיחה בקול הלשון</a></div>
        <div class="audio-note" id="khErr" hidden>לא הצלחנו להפעיל את הנגן כאן. <a href="${page}" target="_blank" rel="noopener" style="text-decoration:underline;color:#9be7c4">להאזנה בקול הלשון</a></div>
      </div>`;
      const au = $('#khAudio'), disc = $('#khDisc');
      au.addEventListener('loadedmetadata', () => { if (startAt && startAt < au.duration) { try { au.currentTime = startAt; } catch {} } });
      if (autoplay || forceResume) { au.autoplay = true; au.preload = 'auto'; au.load(); au.play().catch(() => {}); }
      let lastSave = 0;
      au.addEventListener('play', () => disc.classList.add('play'));
      au.addEventListener('pause', () => { disc.classList.remove('play'); saveProgress(row.id, au.currentTime, au.duration || row.dur); });
      au.addEventListener('timeupdate', () => {
        const now = Date.now();
        if (now - lastSave > 4000) { lastSave = now; if (au.currentTime > 8) saveProgress(row.id, au.currentTime, au.duration || row.dur); }
      });
      au.addEventListener('ended', () => { clearProgress(row.id); disc.classList.remove('play'); });
      au.addEventListener('error', () => { $('#khErr').hidden = false; $('#khAudio').style.display = 'none'; });
    } else {
      frame.className = 'player-frame audio-mode';
      frame.innerHTML = `<div class="audio-card">
        <div style="font-weight:800;font-size:15px">${esc(row.title || 'שיעור')}</div>
        <iframe class="spotify-embed" style="border:0;height:352px" src="${SPOTIFY_EMBED}" title="ספוטיפיי — הרב דוד גבירצמן כיסופים" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>
        <div class="audio-note">הפודקאסט שלנו בספוטיפיי · <a href="${SPOTIFY_SHOW}" target="_blank" rel="noopener" style="text-decoration:underline;color:#9be7c4">לפתיחת השיעור בספוטיפיי</a></div>
      </div>`;
    }
  }

  function destroyPlayer() {
    clearInterval(S._ytInt);
    try { if (S.player && S.player.destroy) S.player.destroy(); } catch {}
    S.player = null;
  }

  function initYT() {
    if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
    if (S.ytApiReady) return S.ytApiReady;
    S.ytApiReady = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) try { prev(); } catch {} resolve(window.YT); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api';
      s.onerror = () => resolve(null);
      document.head.appendChild(s);
      setTimeout(() => resolve((window.YT && window.YT.Player) ? window.YT : null), 6000);
    });
    return S.ytApiReady;
  }

  function startYtTrack(player) {
    clearInterval(S._ytInt);
    const row = S.playerRow; if (!row) return;
    let last = 0;
    S._ytInt = setInterval(() => {
      try {
        const t = player.getCurrentTime ? player.getCurrentTime() : 0;
        const d = player.getDuration ? player.getDuration() : 0;
        if (t > 8 && Date.now() - last > 4000) { last = Date.now(); saveProgress(row.id, t, d); }
      } catch {}
    }, 2500);
  }

  // ---------- ABOUT / CONTACT (official facts & links only — no biography) ----------
  function renderAbout() {
    const user = getUser();
    const gid = window.KISUFIM_CONFIG && window.KISUFIM_CONFIG.googleClientId;
    $('#app').innerHTML = `
      <div class="wrap">
        <section class="about-hero rise">
          <span class="about-avatar"><img src="icons/icon-512.png" alt="כיסופים"></span>
          <div>
            <h1>הרב דוד גבירצמן</h1>
            <div class="role">כיסופים · פשוט, לחיות עם השם!</div>
            <p>שיעורי הרב דוד גבירצמן — וידאו, אודיו, חיזוקים קצרים וסדרות, בבית אחד.</p>
          </div>
        </section>

        <div class="about-blocks">
          <div class="panel">
            <h2>${ICON.book} הספרים</h2>
            <ul>
              <li><b>אמחייה</b> — שיעורים על פרשת השבוע</li>
              <li><b>בקרב מועדך</b> — על הגדה של פסח</li>
              <li><b>בקרב מועדך</b> — על ימי החנוכה</li>
              <li>קונטרס <b>בהירות הדרך</b> — על הנסיעה לאומן בראש השנה</li>
            </ul>
          </div>
          <div class="panel">
            <h2>${ICON.cal} הפעילות</h2>
            <ul>
              <li>שיעורים ברחבי הארץ, סדנאות וימי עיון</li>
              <li>מסעות תפילה ומסעות רוחניים לקברי צדיקים</li>
              <li>עלון שבועי „קרוב השם”</li>
            </ul>
            <p style="margin-top:10px"><b>שיעור חדש:</b> יום שלישי · 20:45 — מעשה מבערגיר ועני · מוצאי שבת · 20:45 — שיחות הר״ן</p>
          </div>
        </div>

        <section class="sec">
          <div class="sec-head">
            <span class="ico ico-green">${ICON.wa}</span>
            <h2>יצירת קשר ועדכונים</h2>
          </div>
          <div class="contact-grid">
            <a class="contact-card" href="${WA_GROUP}" target="_blank" rel="noopener">
              <span class="ci wa">${ICON.wa}</span>
              <span><b>קבוצת וואטסאפ</b><small>הרב דוד גבירצמן - כיסופים</small></span>
            </a>
            <a class="contact-card" href="${NEWS_URL}" target="_blank" rel="noopener">
              <span class="ci tg-gold">${ICON.mail}</span>
              <span><b>עלון „קרוב השם”</b><small>הרשמה שבועית למייל</small></span>
            </a>
            <a class="contact-card" href="${PHONE_TEL}">
              <span class="ci tg-phone">${ICON.phone}</span>
              <span><b>קו הטלפון של כיסופים</b><small>${PHONE}</small></span>
            </a>
            <a class="contact-card" href="mailto:${EMAIL}">
              <span class="ci tg-mail">${ICON.mail}</span>
              <span><b>מייל לפניות ושאלות</b><small>${EMAIL}</small></span>
            </a>
            <a class="contact-card" href="${WHATSAPP_OFFICE}" target="_blank" rel="noopener">
              <span class="ci wa">${ICON.wa}</span>
              <span><b>וואטסאפ למשרד</b><small>054-856-6566</small></span>
            </a>
            <a class="contact-card" href="${YT_CHANNEL}" target="_blank" rel="noopener">
              <span class="ci tg-red">${ICON.yt}</span>
              <span><b>ערוץ יוטיוב</b><small>@kisufim</small></span>
            </a>
            <a class="contact-card" href="${SPOTIFY_SHOW}" target="_blank" rel="noopener">
              <span class="ci tg-green">${ICON.sp}</span>
              <span><b>ספוטיפיי</b><small>פודקאסט כיסופים</small></span>
            </a>
            <a class="contact-card" href="${KH_RAV}" target="_blank" rel="noopener">
              <span class="ci tg-blue">${ICON.kh}</span>
              <span><b>קול הלשון</b><small>שיעורי הרב</small></span>
            </a>
            <a class="contact-card" href="${TIKTOK}" target="_blank" rel="noopener">
              <span class="ci tg-dark">${ICON.bolt}</span>
              <span><b>טיקטוק</b><small>@rabbidavidgvirtzm</small></span>
            </a>
          </div>
        </section>

        <div class="about-blocks">
          <div class="panel">
            <h2>${ICON.heart} שותפות ותרומה</h2>
            <p>לשותפות בהפצת שיעורי הרב, עריכת השיעורים והדפסת הגיליון:</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
              <a class="btn btn-primary btn-sm" href="${DONATE}" target="_blank" rel="noopener">${ICON.heart} לנדרים</a>
              <a class="btn btn-ghost btn-sm" href="${DONATE2}" target="_blank" rel="noopener">${ICON.doc} מטרה פלוס</a>
              <a class="btn btn-ghost btn-sm" href="${LINKTREE}" target="_blank" rel="noopener">${ICON.link} כל הקישורים</a>
            </div>
          </div>
          <div class="panel">
            <h2>${ICON.install} אפליקציה והתקדמות אישית</h2>
            <p>האתר הוא אפליקציה (PWA): אפשר להתקין אותו למסך הבית מהתפריט של הדפדפן — „הוסף למסך הבית”.</p>
            <div class="signin-box">
              ${user ? `<div><div class="who">מחובר: ${esc(user.name || user.email || '')}</div><small>${esc(user.email || '')}</small></div><button class="btn btn-ghost btn-sm" type="button" id="signOut">התנתקות</button>`
                : gid ? `<div><div class="who">שמירת מקום ההאזנה</div><small>התחברות עם גוגל (אופציונלי)</small></div><div id="gBtn"></div>`
                : `<div><div class="who">${ICON.clock} „להמשיך מאיפה שאחזת”</div><small>המקום נשמר אוטומטית במכשיר הזה. התחברות עם גוגל ושמירה בין מכשירים — בשלב הבא.</small></div>`}
            </div>
            <div class="soon-note">עדכונים: קבוצת הוואטסאפ ועלון „קרוב השם” במייל. התראות Web Push וטלגרם — בשלב 2.</div>
          </div>
        </div>

        <footer class="foot"><span><b>כיסופים</b> · שיעורי הרב דוד גבירצמן · פשוט, לחיות עם השם</span><span>כל הזכויות שמורות</span></footer>
      </div>`;

    $('#signOut')?.addEventListener('click', () => { try { localStorage.removeItem(USER_KEY); } catch {} renderAbout(); });

    if (gid && !user) {
      loadGsi().then((ok) => {
        if (!ok) return;
        try {
          google.accounts.id.initialize({ client_id: gid, callback: (res) => {
            try {
              const p = JSON.parse(decodeURIComponent(escape(atob(res.credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))));
              localStorage.setItem(USER_KEY, JSON.stringify({ name: p.name, email: p.email }));
              renderAbout();
            } catch {}
          }});
          google.accounts.id.renderButton($('#gBtn'), { theme: 'outline', size: 'large', text: 'signin_with', locale: 'he' });
        } catch {}
      });
    }
  }
  function getUser() { try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch { return null; } }
  function loadGsi() {
    return new Promise((resolve) => {
      if (window.google && google.accounts) return resolve(true);
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true;
      s.onload = () => resolve(true); s.onerror = () => resolve(false);
      document.head.appendChild(s);
      setTimeout(() => resolve(!!(window.google && google.accounts)), 5000);
    });
  }

  // ---------- ROUTER ----------
  function parseHash() {
    let h = location.hash.replace(/^#\/?/, '');
    const qi = h.indexOf('?');
    const path = (qi >= 0 ? h.slice(0, qi) : h).replace(/\/+$/, '');
    const parts = path.split('/').filter(Boolean);
    return { view: parts[0] || 'home', param: parts[1] ? decodeURIComponent(parts[1]) : '', qs: qi >= 0 ? h.slice(qi + 1) : '' };
  }
  function setActiveNav(view) {
    const map = { home: 'home', lessons: 'lessons', lesson: 'lessons', series: 'series', chizuk: 'chizuk', about: 'about' };
    const nav = map[view] || 'home';
    $$('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === nav));
  }
  function clearTimers() {
    S.timers.forEach((t) => clearInterval(t)); S.timers = [];
    clearInterval(S.tvTimer); S.tvTimer = null;
    clearInterval(S._ytInt);
    destroyPlayer();
  }
  function route() {
    if (!S.dataLoaded) return;
    const { view, param } = parseHash();
    clearTimers();
    setActiveNav(view);
    if (view === 'lesson') renderLesson(param);
    else if (view === 'lessons') { libParseHash(); renderLibrary(); }
    else if (view === 'series') renderSeries();
    else if (view === 'chizuk') renderChizuk();
    else if (view === 'about') renderAbout();
    else renderHome();
    window.scrollTo(0, 0);
    const r = S.byId.get(param);
    document.title = ({
      home: 'כיסופים — שיעורי הרב דוד גבירצמן | פשוט, לחיות עם השם',
      lessons: 'כל השיעורים · כיסופים',
      lesson: (r && r.title ? r.title + ' · ' : '') + 'כיסופים',
      series: 'סדרות · כיסופים',
      chizuk: 'חיזוקים קצרים · כיסופים',
      about: 'אודות וצור קשר · כיסופים'
    })[view] || 'כיסופים';
  }

  // ---------- PWA / install / SW ----------
  function setupPwa() {
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js').then((reg) => {
          reg.addEventListener('updatefound', () => {
            const nw = reg.installing;
            nw?.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) toast('גרסה חדשה של האתר זמינה'); });
          });
        }).catch(() => {});
      });
    }
    const btn = $('#installBtn');
    window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); S.installEvt = e; if (btn) btn.hidden = false; });
    btn?.addEventListener('click', async () => {
      if (!S.installEvt) return;
      S.installEvt.prompt();
      try { await S.installEvt.userChoice; } catch {}
      S.installEvt = null; btn.hidden = true;
    });
    window.addEventListener('appinstalled', () => { if (btn) btn.hidden = true; toast('כיסופים הותקן למסך הבית'); });
  }

  // ---------- boot ----------
  async function boot() {
    try { document.documentElement.dataset.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch {}
    window.addEventListener('hashchange', route);
    setupPwa();
    try {
      await loadData();
    } catch (e) {
      $('#app').innerHTML = `<div class="wrap"><div class="empty" style="padding-top:80px"><b>הנתונים לא נטענו</b>נסו לרענן את הדף.<br><br><button class="btn btn-primary btn-sm" onclick="location.reload()">רענון</button></div></div>`;
      return;
    }
    route();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
