      <div class="cd-box"><b id="cdM">0</b><span>דקות</span></div>
      <div class="cd-box"><b id="cdS">0</b><span>שניות</span></div>
    </div>
  </div>
</section>

${safeBlock(fixedBlock)}

<section class="sec">
  <div class="sec-head">
    <div class="sec-title"><h2>חיזוקים קצרים</h2><span class="sec-sub">לחצו לצפייה במסך מלא</span></div>
    <a class="more" href="#/chizuk">עוד חיזוקים</a>
  </div>
  <div class="shorts-rail" id="homeShorts">${shorts.map((r, i) => shortCard(r, i)).join('')}</div>
</section>

${safeBlock(latestBlock)}

${safeBlock(holidayBlock)}

<section class="sec">
  <div class="sec-head">
    <div class="sec-title"><h2>עדכונים אחרונים</h2></div>
    <a class="more" href="#/lessons">לכל הסרטונים</a>
  </div>
  <div class="tv" id="tvBox">
    <div class="tv-screen" id="tvScreen"></div>
    <div class="tv-side"><div class="tv-list" id="tvList"></div></div>
  </div>
</section>

<section class="sec">
  <div class="sec-head">
    <div class="sec-title"><h2>סדרות</h2></div>
    <a class="more" href="#/series">כל ${num(S.series.length)} הסדרות</a>
  </div>
  <div class="ser-grid">${topSeries.map((si, i) => seriesCard(si, i)).join('')}</div>
</section>

<section class="sec">
  <div class="sec-head"><div class="sec-title"><h2>בעוד מקומות</h2></div></div>
  <div class="plats">
    <a class="plat" href="${YT_CHANNEL}" target="_blank" rel="noopener" aria-label="יוטיוב" title="יוטיוב">${ICON.yt}<span>יוטיוב</span></a>
    <a class="plat" href="${SPOTIFY_SHOW}" target="_blank" rel="noopener" aria-label="ספוטיפיי" title="ספוטיפיי">${ICON.sp}<span>ספוטיפיי</span></a>
    <a class="plat" href="${KH_RAV}" target="_blank" rel="noopener" aria-label="קול הלשון" title="קול הלשון">${ICON.kh}<span>קול הלשון</span></a>
    <a class="plat" href="${WA_GROUP}" target="_blank" rel="noopener" aria-label="וואטסאפ" title="וואטסאפ">${ICON.wa}<span>וואטסאפ</span></a>
    <a class="plat" href="${TIKTOK}" target="_blank" rel="noopener" aria-label="טיקטוק" title="טיקטוק">${ICON.bolt}<span>טיקטוק</span></a>
    <a class="plat" href="${PHONE_TEL}" aria-label="קו הטלפון" title="קו הטלפון">${ICON.phone}<span>${PHONE}</span></a>
    <a class="plat" href="${NEWS_URL}" target="_blank" rel="noopener" aria-label="עלון קרוב השם" title="עלון קרוב השם">${ICON.mail}<span>העלון</span></a>
  </div>
</section>

<footer class="foot">
  <span><b>כיסופים</b> · שיעורי הרב דוד גבירצמן</span>
  <span><a href="#/about">אודות וצור קשר</a> · <a href="${NEWS_URL}" target="_blank" rel="noopener">עלון קרוב השם</a></span>
</footer>
</div>`;

  const hs = $('#heroSearch');
  if (hs) hs.addEventListener('submit', (e) => {
    e.preventDefault();
    const q = (new FormData(hs).get('q') || '').toString().trim();
    location.hash = '#/lessons' + (q ? '?q=' + encodeURIComponent(q) : '');
  });
  $('#icsBtn')?.addEventListener('click', () => downloadIcs(nl));
  $('#toFixed')?.addEventListener('click', () => { const el = $('#fixedSec'); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  if (nl) {
    const when = $('#nextWhen');
    if (when) when.textContent = `${nl.date.split('-').reverse().join('.')} · ${nl.time}${nl.sub && nl.sub !== 'שיעור שבועי' ? ' · ' + nl.sub : ''}`;
    const tick = () => {
      const elD = $('#cdD'); if (!elD) return;
      let diff = nl.dt.getTime() - Date.now();
      if (diff < 0) diff = 0;
      const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
      elD.textContent = d; $('#cdH').textContent = h; $('#cdM').textContent = m; $('#cdS').textContent = s;
    };
    tick(); S.timers.push(setInterval(tick, 1000));
  }
  $$('[data-ics-week]').forEach((b) => b.addEventListener('click', () => {
    const f = fixedLessonsData()[parseInt(b.dataset.icsWeek, 10)];
    if (f) weeklyIcs({ wd: f.wd, time: f.ics, title: f.title + (f.place ? ' · ' + f.place : ''), place: f.place });
  }));
  const holSec = $('#holSec');
  if (holSec) {
    $$('.ychip', holSec).forEach((b) => b.addEventListener('click', () => {
      $$('.ychip', holSec).forEach((x) => x.classList.toggle('on', x === b));
      $$('.hol-grid', holSec).forEach((g) => { g.hidden = g.dataset.hg !== b.dataset.hy; });
      revealNow(holSec);
    }));
  }
  bindShorts();
  mountTV();
  countUp();
  revealNow(document);
  /* home shorts open the full-screen viewer at the clicked clip */
  $('#homeShorts')?.addEventListener('click', (e) => {
    const a = e.target.closest('[data-short]');
    if (!a) return;
    e.preventDefault();
    const list = hebrewShorts();
    const idx = Math.max(0, list.findIndex((r) => r.id === a.dataset.short));
    openShorts(list, idx);
  });
}
function safeBlock(fn) { try { return fn(); } catch (e) { try { console.warn('block failed', e); } catch (_) {} return ''; } }
function latestBlock() {
  const L = S.latest && S.latest.items;
  if (!L || !L.length) return '';
  const items = L.filter((it) => it && it.id && !S.byYt.has(it.id)).slice(0, 10);
  if (!items.length) return '';
  const cards = items.map((it) => `<a class="lcard" target="_blank" rel="noopener" href="https://www.youtube.com/watch?v=${encodeURIComponent(it.id)}">
  <span class="lthumb"><img src="https://i.ytimg.com/vi/${encodeURIComponent(it.id)}/hqdefault.jpg" alt="" loading="lazy"></span>
  <span class="lbody"><span class="ltitle">${esc(it.title || '')}</span>
  <span class="lmeta"><span class="lno">חדש</span><i class="dot"></i><span>${it.published ? esc(heDate(it.published)) : ''}</span></span></span></a>`).join('');
  return `<section class="sec">
  <div class="sec-head">
    <div class="sec-title"><h2>חדש בערוץ</h2></div>
    <a class="more" href="${YT_CHANNEL}" target="_blank" rel="noopener">לערוץ היוטיוב</a>
  </div>
  <div class="rail">${cards}</div>
</section>`;
}
function countUp() {
  $$('[data-count]').forEach((el) => {
    const target = parseInt(el.dataset.count, 10) || 0;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || document.hidden) { el.textContent = num(target); return; }
    const t0 = performance.now(), dur = 700;
    const finish = () => { el.textContent = num(target); };
    const step = (t) => {
      const k = Math.min(1, (t - t0) / dur);
      const ease = 1 - Math.pow(1 - k, 3);
      el.textContent = num(Math.round(target * ease));
      if (k < 1) requestAnimationFrame(step); else finish();
    };
    requestAnimationFrame(step);
    setTimeout(finish, dur + 120);
  });
}
function revealNow(root = document) {
  const items = $$('.reveal', root);
  if (items.length) items.forEach((el) => el.classList.add('in'));
}
function mountTV() {
  const items = latestLessons(9);
  const screen = $('#tvScreen'), list = $('#tvList'), box = $('#tvBox');
  if (!screen || !list || !items.length || !box) return;
  let idx = 0;
  const renderScreen = () => {
    const r = items[idx];
    screen.innerHTML = `<a href="#/lesson/${encodeURIComponent(r.id)}">
      ${thumbHtml(r)}<span class="tv-cap">${esc(r.title || 'שיעור')}</span>
      <span class="tv-prog"><i style="animation-duration:${items.length > 1 ? 5.5 : 0}s"></i></span></a>`;
    $$('.tv-item', list).forEach((el, i) => el.classList.toggle('on', i === idx));
  };
  list.innerHTML = items.map((r, i) => `<a class="tv-item" href="#/lesson/${encodeURIComponent(r.id)}" data-tv="${i}">${thumbHtml(r)}<span>${esc(r.title || 'שיעור')}</span></a>`).join('');
  $$('.tv-item', list).forEach((el) => el.addEventListener('mouseenter', () => { idx = +el.dataset.tv; renderScreen(); }));
  renderScreen();
  box.addEventListener('mouseenter', () => { S.tvPaused = true; });
  box.addEventListener('mouseleave', () => { S.tvPaused = false; });
  S.tvTimer = setInterval(() => {
    if (S.tvPaused || !document.body.contains(screen)) return;
    idx = (idx + 1) % items.length; renderScreen();
  }, 5500);
  S.timers.push(S.tvTimer);
}
/* ---------- ספריית שיעורים ---------- */
function libParseHash() {
  const h = location.hash || '';
  const qi = h.indexOf('?');
  const p = new URLSearchParams(qi >= 0 ? h.slice(qi + 1) : '');
  S.lib.q = p.get('q') || '';
  const t = p.get('t') || '';
  S.lib.type = (t === 'video' || t === 'audio') ? t : 'all';
  S.lib.series = p.has('s') ? parseInt(p.get('s'), 10) : -1;
  S.lib.sort = p.get('sort') || 'order';
  S.lib.resume = p.get('resume') === '1';
}
function libFiltered() {
  const q = norm(S.lib.q);
  const words = q.split(' ').filter(Boolean);
  const prog = getProgress();
  const type = S.lib.type;
  const list = S.catalog.filter((r) => {
    if (S.lib.series >= 0 && r.si !== S.lib.series) return false;
    if (type === 'audio' && !r.hasAudio) return false;
    if (S.lib.resume && !(prog[r.id] || r.audios.some((a) => prog[a.id]))) return false;
    if (words.length && !words.every((w) => (r.rawAll || r.raw).includes(w))) return false;
    return true;
  });
  if (S.lib.resume) {
    list.sort((a, b) => {
      const ta = (prog[a.id]?.ts || 0) || Math.max(0, ...a.audios.map((x) => prog[x.id]?.ts || 0));
      const tb = (prog[b.id]?.ts || 0) || Math.max(0, ...b.audios.map((x) => prog[x.id]?.ts || 0));
      return tb - ta;
    });
  } else if (S.lib.sort === 'order' || S.lib.sort === 'series') {
    list.sort((a, b) => a.si - b.si || (a.no || 0) - (b.no || 0) || a.ord - b.ord);
  } else {
    list.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || a.ord - b.ord);
  }
  return list;
}
function renderLibrary() {
  const opts = S.series.map((name, i) => `<option value="${i}" ${i === S.lib.series ? 'selected' : ''}>${esc(name)}</option>`).join('');
  $('#app').innerHTML = `
<div class="wrap page">
  <div class="lib-head">
    <h1 class="page-title">${S.lib.resume ? 'להמשיך מאיפה שעצרת' : 'כל השיעורים'}</h1>
    <div class="search">
      ${ICON.search}
      <input id="libQ" type="search" placeholder="חיפוש שיעור או סדרה" value="${esc(S.lib.q)}" aria-label="חיפוש שיעורים" autocomplete="off">
      <button class="clear ${S.lib.q ? 'show' : ''}" id="libClear" type="button" aria-label="ניקוי">✕</button>
    </div>
    <div class="filters">
      <div class="seg" role="group" aria-label="סוג תוכן">
        <button type="button" data-type="video" class="${S.lib.type === 'video' ? 'on' : ''}" aria-pressed="${S.lib.type === 'video'}">וידאו</button>
        <button type="button" data-type="audio" class="${S.lib.type === 'audio' ? 'on' : ''}" aria-pressed="${S.lib.type === 'audio'}">אודיו</button>
      </div>
      <select class="sel" id="libSeries" aria-label="סדרה">
        <option value="-1">כל הסדרות</option>${opts}
      </select>
      <select class="sel" id="libSort" aria-label="מיון">
        <option value="order" ${S.lib.sort === 'order' ? 'selected' : ''}>לפי הסדר (מס׳ שיעור)</option>
        <option value="new" ${S.lib.sort === 'new' ? 'selected' : ''}>החדשים ביותר</option>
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
      updateLibHash(); paintLibrary();
    }, 170);
  });
  $('#libClear').addEventListener('click', () => { qEl.value = ''; S.lib.q = ''; $('#libClear').classList.remove('show'); updateLibHash(); paintLibrary(); qEl.focus(); });
  $$('.seg button').forEach((b) => b.addEventListener('click', () => {
    S.lib.type = (S.lib.type === b.dataset.type) ? 'all' : b.dataset.type;
    $$('.seg button').forEach((x) => { const on = x.dataset.type === S.lib.type; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    updateLibHash(); paintLibrary();
  }));
  $('#libSeries').addEventListener('change', (e) => { S.lib.series = parseInt(e.target.value, 10); updateLibHash(); paintLibrary(); });
  $('#libSort').addEventListener('change', (e) => { S.lib.sort = e.target.value; updateLibHash(); paintLibrary(); });
  if (S._libObs) S._libObs.disconnect();
  S._libObs = new IntersectionObserver((ents) => { if (ents.some((e) => e.isIntersecting)) loadMoreLib(); }, { rootMargin: '700px' });
  S._libObs.observe($('#libMore'));
  paintLibrary();
}
function updateLibHash() {
  const p = new URLSearchParams();
  if (S.lib.q) p.set('q', S.lib.q);
  if (S.lib.type !== 'all') p.set('t', S.lib.type);
  if (S.lib.series >= 0) p.set('s', S.lib.series);
  if (S.lib.sort !== 'order') p.set('sort', S.lib.sort);
  history.replaceState(null, '', '#/lessons' + (p.toString() ? '?' + p.toString() : ''));
}
function paintLibrary() {
  S.lib.list = libFiltered();
  S.lib.rendered = 0;
  $('#libGrid').innerHTML = '';
  const bits = [`<b>${num(S.lib.list.length)}</b> שיעורים`];
  if (S.lib.q) bits.push('חיפוש: „' + esc(S.lib.q) + '”');
  if (S.lib.series >= 0) bits.push('סדרה: ' + esc(S.series[S.lib.series]));
  if (S.lib.type === 'video') bits.push('וידאו');
  if (S.lib.type === 'audio') bits.push('אודיו');
  $('#libCount').innerHTML = bits.join(' · ');
  loadMoreLib();
}
function loadMoreLib() {
  const grid = $('#libGrid'); if (!grid) return;
  const CH = 24;
  const slice = S.lib.list.slice(S.lib.rendered, S.lib.rendered + CH);
  if (!slice.length) {
    if (!S.lib.list.length) grid.innerHTML = `<div class="empty"><b>לא נמצאו שיעורים</b><span>נסו מילה אחרת או נקו את הסינון</span></div>`;
    const more = $('#libMore'); if (more) more.innerHTML = S.lib.list.length ? `<span class="end">סוף הרשימה · ${num(S.lib.list.length)} שיעורים</span>` : '';
    if (S._libObs) S._libObs.disconnect();
    return;
  }
  grid.insertAdjacentHTML('beforeend', slice.map((r, i) => lessonCard(r, i)).join(''));
  S.lib.rendered += slice.length;
  if (S.lib.rendered >= S.lib.list.length) {
    const more = $('#libMore'); if (more) more.innerHTML = `<span class="end">סוף הרשימה · ${num(S.lib.list.length)} שיעורים</span>`;
    if (S._libObs) S._libObs.disconnect();
  }
}
/* ---------- סדרות ---------- */
const CATS = [['lm', 'ליקוטי מוהר״ן'], ['stories', 'סיפורי מעשיות'], ['sichot', 'שיחות'], ['parasha', 'פרשת השבוע'], ['moed', 'מועדים'], ['chizuk', 'חיזוקים'], ['topics', 'נושאים']];
const MOADIM = ['חנוכה', 'פסח', 'ראש השנה', 'יום כיפור', 'פורים', 'סוכות', 'שבועות', 'בין המצרים ושלושת השבועות', 'ספירת העומר', 'ל״ג בעומר', 'ט״ו בשבט', 'תשעה באב', 'שמחת תורה', 'שיעורי הכנה', 'הילולות', 'התוועדות'];
function catOf(name) {
  if (/^תורה /.test(name) || name === 'ליקוטי מוהר״ן') return 'lm';
  if (/^מעשה /.test(name) || ['שיחות שמאחורי המעשיות', 'מעשיות קצרות', 'סיפורי מעשיות'].includes(name)) return 'stories';
  if (name === 'שיחות הר״ן' || name === 'שיחת חברים') return 'sichot';
