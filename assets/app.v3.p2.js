  <span class="ser-name">${esc(S.series[si])}</span>
  <span class="ser-count">${num(S.rowCounts[si] || 0)} שיעורים</span>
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
    const ds = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit' }).format(base);
    const wd = new Date(ds + 'T12:00:00').getDay();
    for (const w of (sch.weekly || [])) {
      if (wd === w.weekday) {
        const dt = israelDate(ds, w.time || sch.time);
        if (dt.getTime() > now.getTime()) return { date: ds, time: w.time || sch.time, series: w.series || '', num: '', sub: 'שיעור שבועי', title: '', videoId: '', place: '', slot: w.key, dt };
      }
    }
  }
  return null;
}
const icsFmt = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
function downloadIcs(nl) {
  if (!nl) { toast('אין שיעור מתוכנן כרגע'); return; }
  const start = nl.dt, end = new Date(start.getTime() + 75 * 60000);
  const title = 'שיעור ' + (nl.series || 'כיסופים') + (nl.num ? ' ' + nl.num : '') + (nl.sub && nl.sub !== 'שיעור שבועי' ? ' · ' + nl.sub : '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kisufim//Site//HE', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    'UID:kisufim-' + nl.date + '@kisufim', 'DTSTAMP:' + icsFmt(new Date()), 'DTSTART:' + icsFmt(start), 'DTEND:' + icsFmt(end),
    'SUMMARY:' + title.replace(/[,;]/g, ' '), 'DESCRIPTION:שיעור של הרב דוד גבירצמן — כיסופים.',
    'LOCATION:' + (nl.place || 'אונליין'), 'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  saveIcs(ics, 'kisufim-lesson.ics');
}
function saveIcs(text, name) {
  const blob = new Blob([text], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  toast('קובץ היומן הורד');
}
function weeklyIcs(opt) {
  const now = new Date();
  let ds = null;
  for (let k = 0; k < 8; k++) {
    const base = new Date(now.getTime() + k * 86400000);
    const iso = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit' }).format(base);
    if (new Date(iso + 'T12:00:00').getDay() === opt.wd) {
      const dt = israelDate(iso, opt.time || '20:45');
      if (dt.getTime() > now.getTime()) { ds = { iso, dt }; break; }
    }
  }
  if (!ds) { toast('לא הצלחנו לקבוע תזכורת'); return; }
  const byday = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][opt.wd];
  const end = new Date(ds.dt.getTime() + 75 * 60000);
  const title = opt.title || 'שיעור';
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kisufim//Site//HE', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    'UID:kisufim-weekly-' + byday + '@kisufim', 'DTSTAMP:' + icsFmt(new Date()), 'DTSTART:' + icsFmt(ds.dt), 'DTEND:' + icsFmt(end),
    'RRULE:FREQ=WEEKLY;BYDAY=' + byday, 'SUMMARY:' + title.replace(/[,;]/g, ' '),
    'DESCRIPTION:שיעור של הרב דוד גבירצמן — כיסופים.', 'LOCATION:' + (opt.place || 'אונליין'),
    'BEGIN:VALARM', 'TRIGGER:-PT30M', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  saveIcs(ics, 'kisufim-weekly.ics');
}
/* ---------- תאריכים עבריים וחגים ---------- */
function hebParts(d) {
  try {
    const f = new Intl.DateTimeFormat('he-IL-u-ca-hebrew', { day: 'numeric', month: 'long', year: 'numeric' });
    const p = {};
    f.formatToParts(d).forEach((x) => { if (x.type !== 'literal') p[x.type] = x.value; });
    return { day: parseInt(p.day, 10) || 0, month: p.month || '', year: parseInt(p.year, 10) || 0 };
  } catch { return { day: 0, month: '', year: 0 }; }
}
function hebYearOf(iso) {
  if (!iso) return 0;
  const d = new Date(iso.length <= 10 ? iso + 'T12:00:00' : iso);
  if (isNaN(d)) return 0;
  return hebParts(d).year;
}
const hebDigits = ['', 'א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט'];
function hebYearName(y) {
  const n = Number(y) - 5000;
  if (!(n > 0)) return String(y || '');
  let s = '';
  let rem = n;
  while (rem >= 400) { s += 'ת'; rem -= 400; }
  const hundreds = [[300, 'ש'], [200, 'ר'], [100, 'ק']];
  for (const [v, ch] of hundreds) { if (rem >= v) { s += ch; rem -= v; } }
  if (rem === 15) { s += 'טו'; rem = 0; }
  else if (rem === 16) { s += 'טז'; rem = 0; }
  else {
    const tens = [[90, 'צ'], [80, 'פ'], [70, 'ע'], [60, 'ס'], [50, 'נ'], [40, 'מ'], [30, 'ל'], [20, 'כ'], [10, 'י']];
    for (const [v, ch] of tens) { if (rem >= v) { s += ch; rem -= v; break; } }
    if (rem > 0) s += hebDigits[rem];
  }
  if (s.length === 1) return s + '׳';
  return s.slice(0, -1) + '״' + s.slice(-1);
}
const HOLIDAYS = [
  { series: 'חנוכה', month: 'כסלו', day: 25 },
  { series: 'ט״ו בשבט', month: 'שבט', day: 15 },
  { series: 'פורים', month: 'אדר', day: 14 },
  { series: 'פסח', month: 'ניסן', day: 15 },
  { series: 'ל״ג בעומר', month: 'אייר', day: 18 },
  { series: 'שבועות', month: 'סיוון', day: 6 },
  { series: 'בין המצרים ושלושת השבועות', month: 'תמוז', day: 17 },
  { series: 'תשעה באב', month: 'אב', day: 9 },
  { series: 'ראש השנה', month: 'תשרי', day: 1 },
  { series: 'יום כיפור', month: 'תשרי', day: 10 },
  { series: 'סוכות', month: 'תשרי', day: 15 },
  { series: 'שמחת תורה', month: 'תשרי', day: 22 }
];
function nextHoliday(now = new Date()) {
  for (let k = 0; k <= 50; k++) {
    const d = new Date(now.getTime() + k * 86400000);
    const hp = hebParts(d);
    for (const h of HOLIDAYS) {
      if (hp.day !== h.day) continue;
      if (!hp.month || !hp.month.includes(h.month)) continue;
      if (h.series === 'פורים' && hp.month.includes('א')) continue;
      if (S.series.indexOf(h.series) < 0) continue;
      return { series: h.series, days: k, date: d };
    }
  }
  return null;
}
/* ---------- בית ---------- */
function latestLessons(n = 6) {
  return S.rows.filter((r) => r.src === 0 && !isShort(r) && !isEnglish(r) && (r.dur || 0) > 120)
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || a.ord - b.ord).slice(0, n);
}
function hebrewShorts() {
  return S.rows.filter((r) => r.src === 0 && isShort(r) && !isEnglish(r))
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || a.ord - b.ord);
}
function englishShorts() {
  return S.rows.filter((r) => r.src === 0 && isShort(r) && isEnglish(r))
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || a.ord - b.ord);
}
function englishLessons() {
  return S.rows.filter((r) => r.src === 0 && !isShort(r) && isEnglish(r))
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || a.ord - b.ord);
}
function holidayBlock() {
  const h = nextHoliday();
  if (!h || h.days > 45) return '';
  const si = S.series.indexOf(h.series);
  if (si < 0) return '';
  const list = S.rows.filter((r) => r.si === si && r.date);
  if (!list.length) return '';
  const groups = new Map();
  list.forEach((r) => { const y = hebYearOf(r.date); if (!y) return; if (!groups.has(y)) groups.set(y, []); groups.get(y).push(r); });
  const nowYear = hebParts(new Date()).year;
  const years = [...groups.keys()].filter((y) => y <= nowYear).sort((a, b) => b - a);
  if (!years.length) return '';
  const active = years[0];
  const when = h.days === 0 ? 'החג היום' : h.days === 1 ? 'החג מחר' : 'לפני ' + h.series + ' · עוד ' + h.days + ' ימים';
  const cards = (y) => groups.get(y).sort((a, b) => String(b.date).localeCompare(String(a.date))).slice(0, 8).map((r, i) => lessonCard(r, i)).join('');
  return `<section class="sec hol" id="holSec">
  <div class="sec-head">
    <div class="sec-title"><h2>שיעורי ${esc(h.series)}</h2><span class="sec-sub">${esc(when)}</span></div>
    <a class="more" href="#/series/${si}">לכל ${esc(h.series)}</a>
  </div>
  <div class="hol-years" role="tablist" aria-label="שנים">
    ${years.map((y, i) => `<button type="button" class="ychip${i === 0 ? ' on' : ''}" data-hy="${y}" role="tab">${hebYearName(y)}</button>`).join('')}
  </div>
  ${years.map((y, i) => `<div class="grid hol-grid" data-hg="${y}"${i ? ' hidden' : ''}>${cards(y)}</div>`).join('')}
</section>`;
}
function fixedLessonsData() {
  return [
    { wd: 3, day: 'יום רביעי', time: '', title: 'שיעור קבוע בבני ברק', sub: 'בני ברק', place: 'בני ברק', ics: '20:45' },
    { wd: 2, day: 'יום שלישי', time: '20:45', title: 'מעשה מבערגיר ועני', sub: 'שיעור שבועי', place: '', ics: '20:45' },
    { wd: 6, day: 'מוצאי שבת', time: '20:45', title: 'שיחות הר״ן', sub: 'שיעור שבועי', place: '', ics: '20:45' }
  ];
}
function fixedBlock() {
  const items = fixedLessonsData();
  return `<section class="sec" id="fixedSec">
  <div class="sec-head">
    <div class="sec-title"><h2>שיעורים קבועים</h2></div>
  </div>
  <div class="fixed-grid">
    ${items.map((f, i) => `<div class="fix-card" style="--i:${i}">
      <div class="fix-day">${esc(f.day)}${f.time ? `<span>${esc(f.time)}</span>` : ''}</div>
      <div class="fix-title">${esc(f.title)}</div>
      <div class="fix-sub">${esc(f.sub)}</div>
      <div class="fix-actions">
        ${f.place ? `<a class="mini-btn" href="${wazeUrl(f.place)}" target="_blank" rel="noopener">${ICON.pin}<span>ניווט ב-Waze</span></a>` : ''}
        <button type="button" class="mini-btn" data-ics-week="${i}">${ICON.cal}<span>תזכורת שבועית</span></button>
      </div>
    </div>`).join('')}
  </div>
</section>`;
}
function renderHome() {
  const recent = latestLessons(6);
  const lead = recent[0] || S.rows[0];
  const more = recent.slice(1, 5);
  const shorts = hebrewShorts().slice(0, 12);
  const prog = getProgress();
  const cont = Object.entries(prog).sort((a, b) => b[1].ts - a[1].ts).map(([id]) => S.byId.get(id)).filter((r) => r && !isShort(r)).slice(0, 8);
  const nl = nextLesson();
  const topSeries = S.series.map((n, i) => i).filter((i) => S.series[i] !== 'שיעורים כלליים' && S.series[i] !== 'שיעורים באנגלית')
    .sort((a, b) => (S.rowCounts[b] || 0) - (S.rowCounts[a] || 0)).slice(0, 8);
  const enCount = S.rowCounts[S.series.indexOf('שיעורים באנגלית')] || 0;
  $('#app').innerHTML = `
<div class="wrap page">
<section class="hero">
  <div class="hero-top">
    <span class="kicker"><i></i>הרב דוד גבירצמן · כיסופים</span>
    <h1>שיעורי הרב<br>דוד גבירצמן</h1>
    <p class="tagline">פשוט, לחיות עם השם.</p>
  </div>
  <form class="search" id="heroSearch" role="search">
    ${ICON.search}
    <input type="search" name="q" placeholder="חיפוש שיעור או סדרה" aria-label="חיפוש שיעורים" autocomplete="off">
    <button type="submit">חיפוש</button>
  </form>
  <div class="hero-stats">
    <span><b data-count="${S.stats.total || 0}">0</b> שיעורים</span>
    <span><b data-count="${S.series.length || 0}">0</b> סדרות</span>
    <span><b data-count="${hebrewShorts().length}">0</b> חיזוקים</span>
  </div>
</section>

<section class="sec">
  <div class="sec-head">
    <div class="sec-title"><h2>שיעורי הרב האחרונים</h2></div>
    <a class="more" href="#/lessons">לכל השיעורים</a>
  </div>
  ${lead ? `<a class="feature" href="#/lesson/${encodeURIComponent(lead.id)}">
    <span class="feature-media">${thumbHtml(lead)}<span class="play-fab">${ICON.play}</span></span>
    <span class="feature-body">
      <span class="feature-series">${lead.no ? 'מס׳ ' + numPad(lead.no) + ' · ' : ''}${esc(lead.series)}</span>
      <span class="feature-title">${esc(lead.title || 'שיעור')}</span>
      <span class="feature-meta">${lead.date ? esc(heDate(lead.date)) : ''}${lead.dur ? ' · ' + fmtDurHe(lead.dur) : ''}</span>
    </span>
  </a>` : ''}
  ${more.length ? `<div class="grid cols-4">${more.map((r, i) => lessonCard(r, i)).join('')}</div>` : ''}
</section>

<section class="sec next-wrap">
  <div class="sec-head">
    <div class="sec-title"><h2>השיעור הבא</h2></div>
  </div>
  <div class="next-card">
    <div class="next-info">
      <div class="next-kicker"><i></i>${nl ? (nl.slot === 'sat' ? 'מוצאי שבת' : nl.slot === 'tue' ? 'יום שלישי' : 'שיעור שבועי') : 'שיעור שבועי'}</div>
      <div class="next-title">${esc((nl && (nl.series || 'שיעור')) || 'אין שיעור מתוכנן כרגע')}${nl && nl.num ? ' ' + esc(nl.num) : ''}</div>
      <div class="next-when" id="nextWhen">${nl ? '' : ''}</div>
      <div class="next-actions">
        <button class="btn btn-gold" id="icsBtn" type="button">${ICON.cal} הוסף ליומן</button>
        <button class="btn btn-line" type="button" id="toFixed">שיעורים קבועים</button>
      </div>
    </div>
    <div class="countdown" id="countdown" aria-live="off">
      <div class="cd-box"><b id="cdD">0</b><span>ימים</span></div>
      <div class="cd-box"><b id="cdH">0</b><span>שעות</span></div>
