  if (name === 'פרשת השבוע') return 'parasha';
  if (MOADIM.includes(name)) return 'moed';
  if (['מסר יומי', 'מסר קצר', 'קצרצרים'].includes(name)) return 'chizuk';
  if (name === 'שיעורים באנגלית') return 'en';
  return 'topics';
}
function renderSeries() {
  const all = S.series.map((n, i) => ({ i, n, c: S.rowCounts[i] || 0, cat: catOf(n) })).filter((x) => x.c > 0 && x.n !== 'שיעורים באנגלית');
  const groups = CATS.map(([key, label]) => ({ key, label, list: all.filter((x) => x.cat === key).sort((a, b) => b.c - a.c) })).filter((g) => g.list.length);
  $('#app').innerHTML = `
<div class="wrap page">
  <div class="lib-head">
    <h1 class="page-title">סדרות</h1>
    <p class="page-sub">${num(groups.reduce((s, g) => s + g.list.length, 0))} סדרות של שיעורי הרב</p>
    <div class="search">
      ${ICON.search}
      <input id="serQ" type="search" placeholder="סינון סדרות" aria-label="סינון סדרות" autocomplete="off">
    </div>
  </div>
  ${groups.map((g) => `<section class="sec ser-sec" data-cat="${g.key}">
    <div class="sec-head"><div class="sec-title"><h2>${esc(g.label)}</h2><span class="sec-sub">${num(g.list.length)} סדרות</span></div></div>
    <div class="ser-grid">${g.list.map((x, k) => seriesCard(x.i, k)).join('')}</div>
  </section>`).join('')}
  <footer class="foot"><span><b>כיסופים</b> · שיעורי הרב דוד גבירצמן</span><span><a href="#/about">אודות וצור קשר</a></span></footer>
</div>`;
  $('#serQ')?.addEventListener('input', (e) => {
    const q = norm(e.target.value);
    $$('.ser-sec').forEach((sec) => {
      let shown = 0;
      $$('.ser-card', sec).forEach((card) => {
        const ok = !q || norm(card.querySelector('.ser-name')?.textContent || '').includes(q);
        card.hidden = !ok; if (ok) shown++;
      });
      sec.hidden = shown === 0;
    });
  });
}
function renderSeriesOne(si) {
  if (!(si >= 0) || si >= S.series.length) { location.hash = '#/series'; return; }
  const name = S.series[si];
  const all = (S.seriesOrder && S.seriesOrder.get(si)) ? S.seriesOrder.get(si).slice() : S.catalog.filter((r) => r.si === si);
  const qs = location.hash.indexOf('?') >= 0 ? location.hash.slice(location.hash.indexOf('?') + 1) : '';
  const t = new URLSearchParams(qs).get('t');
  S.ser = { si, all, type: (t === 'video' || t === 'audio') ? t : 'all', list: [], rendered: 0 };
  const cnt = (ty) => ty === 'audio' ? all.filter((r) => r.hasAudio).length : all.length;
  $('#app').innerHTML = `
<div class="wrap page">
  <div class="backline"><a class="back-btn" href="#/series">${ICON.back} כל הסדרות</a></div>
  <div class="ser-head">
    <h1 class="page-title">${esc(name)}</h1>
    <p class="page-sub" id="serSub"></p>
    <div class="filters ser-filters">
      <div class="seg" role="group" aria-label="סוג תוכן">
        <button type="button" data-sertype="video" aria-pressed="false">וידאו <i>${num(cnt('video'))}</i></button>
        <button type="button" data-sertype="audio" aria-pressed="false">אודיו <i>${num(cnt('audio'))}</i></button>
      </div>
    </div>
  </div>
  <div class="grid" id="serGrid"></div>
  <div class="load-more" id="serMore"></div>
</div>`;
  const grid = $('#serGrid'), more = $('#serMore'), sub = $('#serSub');
  const more36 = () => {
    const slice = S.ser.list.slice(S.ser.rendered, S.ser.rendered + 36);
    if (!slice.length) {
      more.innerHTML = S.ser.list.length ? `<span class="end">סוף הסדרה · ${num(S.ser.list.length)} שיעורים</span>` : '<span class="end">אין שיעורים בסוג הזה</span>';
      if (S._serObs) S._serObs.disconnect();
      return;
    }
    grid.insertAdjacentHTML('beforeend', slice.map((r, i) => lessonCard(r, i)).join(''));
    S.ser.rendered += slice.length;
    if (S.ser.rendered >= S.ser.list.length) {
      more.innerHTML = `<span class="end">סוף הסדרה · ${num(S.ser.list.length)} שיעורים</span>`;
      if (S._serObs) S._serObs.disconnect();
    }
  };
  const paint = () => {
    const ty = S.ser.type;
    S.ser.list = ty === 'audio' ? S.ser.all.filter((r) => r.hasAudio) : S.ser.all;
    S.ser.rendered = 0;
    grid.innerHTML = ''; more.innerHTML = '';
    $$('[data-sertype]').forEach((b) => { const on = b.dataset.sertype === ty; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    if (sub) sub.textContent = `${num(S.ser.list.length)} שיעורים · לפי סדר השיעורים`;
    more36();
    if (S._serObs) S._serObs.disconnect();
    if (S.ser.rendered < S.ser.list.length) {
      S._serObs = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) more36(); }, { rootMargin: '700px' });
      S._serObs.observe(more);
    }
  };
  $$('[data-sertype]').forEach((b) => b.addEventListener('click', () => {
    S.ser.type = (S.ser.type === b.dataset.sertype) ? 'all' : b.dataset.sertype;
    const h = '#/series/' + si + (S.ser.type === 'all' ? '' : '?t=' + S.ser.type);
    try { history.replaceState(null, '', h); } catch {}
    paint();
  }));
  paint();
}
/* ---------- חיזוקים ---------- */
function renderChizuk() {
  const shorts = hebrewShorts();
  const daily = S.catalog.filter((r) => (r.series === 'מסר יומי' || r.series === 'מסר קצר') && !isShort(r))
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))).slice(0, 8);
  const dailyIdx = S.series.indexOf('מסר יומי');
  $('#app').innerHTML = `
<div class="wrap page">
  <div class="lib-head">
    <h1 class="page-title">חיזוקים קצרים</h1>
    <p class="page-sub">${num(shorts.length)} סרטונים · לחצו לצפייה במסך מלא והחליקו למעלה</p>
  </div>
  <div class="shorts-grid" id="chizukGrid">${shorts.map((r, i) => shortCard(r, i)).join('')}</div>
  ${daily.length ? `<section class="sec">
    <div class="sec-head"><div class="sec-title"><h2>מסר יומי</h2><span class="sec-sub">שמעו בדקות הספורות</span></div>${dailyIdx >= 0 ? `<a class="more" href="#/series/${dailyIdx}">כל המסרים</a>` : ''}</div>
    <div class="grid cols-4">${daily.map((r, i) => lessonCard(r, i)).join('')}</div>
  </section>` : ''}
  <footer class="foot"><span><b>כיסופים</b> · שיעורי הרב דוד גבירצמן</span><span><a href="#/about">אודות וצור קשר</a></span></footer>
</div>`;
  $('#chizukGrid')?.addEventListener('click', (e) => {
    const a = e.target.closest('[data-short]');
    if (!a) return;
    e.preventDefault();
    const idx = Math.max(0, shorts.findIndex((r) => r.id === a.dataset.short));
    openShorts(shorts, idx);
  });
  bindShorts();
}
function bindShorts() { /* click is handled per container */ }
/* ---------- צפייה במסך מלא (סטייל טיקטוק) ---------- */
function openShorts(list, start = 0) {
  if (!list || !list.length) return;
  closeShorts();
  const el = document.createElement('div');
  el.className = 'tk'; el.id = 'tk';
  el.dir = 'ltr';
  el.innerHTML = `<div class="tk-stage" id="tkStage">
    <div class="tk-box"><div class="tk-video" id="tkVideo"></div></div>
    <div class="tk-shade"></div>
    <div class="tk-top">
      <span class="tk-count" id="tkCount"></span>
      <button type="button" class="tk-btn" id="tkClose" aria-label="סגירה">${ICON.close}</button>
    </div>
    <div class="tk-side">
      <button type="button" class="tk-btn tk-nav" id="tkPrev" aria-label="הקודם">${ICON.up}</button>
      <button type="button" class="tk-btn tk-nav" id="tkNext" aria-label="הבא">${ICON.down}</button>
    </div>
    <div class="tk-bottom">
      <div class="tk-title" id="tkTitle"></div>
      <div class="tk-sub" id="tkSub"></div>
      <a class="tk-open" id="tkOpen" href="#">לעמוד השיעור</a>
    </div>
    <div class="tk-prog"><i id="tkProg"></i></div>
  </div>`;
  document.body.appendChild(el);
  document.body.classList.add('tk-open-body');
  S.tk = { list, idx: start, player: null, timer: null, ready: false, lastNav: 0 };
  const stage = $('#tkStage');
  const go = (dir) => {
    const t = S.tk; if (!t) return;
    const next = t.idx + dir;
    if (next < 0 || next >= t.list.length) return;
    t.idx = next; loadTk();
  };
  $('#tkClose').addEventListener('click', closeShorts);
  $('#tkPrev').addEventListener('click', () => go(-1));
  $('#tkNext').addEventListener('click', () => go(1));
  let sy = 0, sx = 0;
  stage.addEventListener('touchstart', (e) => { const t = e.touches[0]; sy = t.clientY; sx = t.clientX; }, { passive: true });
  stage.addEventListener('touchend', (e) => {
    const t = e.changedTouches[0];
    const dy = t.clientY - sy, dx = t.clientX - sx;
    if (Math.abs(dy) > 55 && Math.abs(dy) > Math.abs(dx)) go(dy < 0 ? 1 : -1);
  }, { passive: true });
  stage.addEventListener('wheel', (e) => {
    const t = S.tk; if (!t) return;
    if (Math.abs(e.deltaY) < 24) return;
    e.preventDefault();
    if (Date.now() - t.lastNav < 550) return;
    t.lastNav = Date.now();
    go(e.deltaY > 0 ? 1 : -1);
  }, { passive: false });
  S.tk.keyHandler = (e) => {
    if (e.key === 'Escape') closeShorts();
    else if (e.key === 'ArrowDown' || e.key === 'PageDown') go(1);
    else if (e.key === 'ArrowUp' || e.key === 'PageUp') go(-1);
  };
  document.addEventListener('keydown', S.tk.keyHandler);
  loadTk();
}
function loadTk() {
  const t = S.tk; if (!t) return;
  const r = t.list[t.idx];
  const cnt = $('#tkCount'), title = $('#tkTitle'), sub = $('#tkSub'), open = $('#tkOpen'), prog = $('#tkProg');
  if (!cnt) return;
  cnt.textContent = (t.idx + 1) + ' מתוך ' + t.list.length;
  title.textContent = r.title || 'חיזוק';
  sub.textContent = [r.series, r.date ? heDate(r.date) : '', r.dur ? fmtDur(r.dur) : ''].filter(Boolean).join(' · ');
  open.setAttribute('href', '#/lesson/' + encodeURIComponent(r.id));
  prog.style.width = '0%';
  const host = $('#tkVideo');
  const boot = (YT) => {
    if (!YT || !YT.Player || !S.tk || !document.body.contains(host)) return;
    if (!t.player) {
      t.player = new YT.Player(host, {
        videoId: r.yt,
        host: 'https://www.youtube-nocookie.com',
        playerVars: { autoplay: 1, controls: 0, modestbranding: 1, rel: 0, iv_load_policy: 3, playsinline: 1, disablekb: 1, fs: 0, cc_load_policy: 0 },
        events: {
          onReady: (e) => { t.ready = true; try { e.target.playVideo(); } catch {} startTkTimer(); },
          onStateChange: (e) => { if (e.data === 0 && S.tk) { const nx = S.tk.idx + 1; if (nx < S.tk.list.length) { S.tk.idx = nx; loadTk(); } } },
          onError: () => { toast('לא ניתן להפעיל את הסרטון'); }
        }
      });
    } else {
      try { t.player.loadVideoById(r.yt); t.player.playVideo(); } catch {}
    }
  };
  initYT().then(boot);
  startTkTimer();
}
function startTkTimer() {
  const t = S.tk; if (!t) return;
  clearInterval(t.timer);
  t.timer = setInterval(() => {
    if (!S.tk || !t.player || !t.player.getCurrentTime) return;
    try {
      const cur = t.player.getCurrentTime() || 0, dur = t.player.getDuration() || 0;
      const p = $('#tkProg'); if (p && dur) p.style.width = Math.max(0, Math.min(100, (cur / dur) * 100)) + '%';
    } catch {}
  }, 300);
}
function closeShorts() {
  const t = S.tk;
  if (t) {
    clearInterval(t.timer);
    if (t.keyHandler) document.removeEventListener('keydown', t.keyHandler);
    try { if (t.player && t.player.destroy) t.player.destroy(); } catch {}
  }
  S.tk = null;
  document.body.classList.remove('tk-open-body');
  const el = $('#tk'); if (el) el.remove();
}
/* ---------- שיעור ---------- */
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
    $('#app').innerHTML = `<div class="wrap page"><div class="empty" style="padding-top:70px"><b>השיעור לא נמצא</b><a class="btn btn-gold" href="#/lessons">לכל השיעורים</a></div></div>`;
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
  const related = S.rows.filter((x) => x.si === r.si && x.id !== r.id && x.src === r.src)
    .sort((a, b) => Math.abs((a.num || 0) - (r.num || 0)) - Math.abs((b.num || 0) - (r.num || 0))).slice(0, 8);
  const shareUrl = location.origin + location.pathname + '#/lesson/' + encodeURI(r.id);
  const shareText = (r.title || 'שיעור') + ' · הרב דוד גבירצמן — כיסופים';
  const links = [];
  [r, ...others].forEach((x) => {
    if (x.src === 0 && x.yt && !links.some((l) => l.k === 'yt')) links.push({ k: 'yt', href: 'https://youtu.be/' + x.yt, label: 'יוטיוב', icon: ICON.yt });
    if (x.src === 1 && !links.some((l) => l.k === 'sp')) links.push({ k: 'sp', href: SPOTIFY_SHOW, label: 'ספוטיפיי', icon: ICON.sp });
    if (x.src === 2 && x.kh && !links.some((l) => l.k === 'kh')) links.push({ k: 'kh', href: KH_PLAY + encodeURIComponent(x.kh), label: 'קול הלשון', icon: ICON.kh });
  });
  $('#app').innerHTML = `
<div class="wrap page">
  <div class="backline"><button class="back-btn" type="button" id="backBtn">${ICON.back} חזרה</button></div>
  <div class="lesson-layout">
    <div class="viewer" id="playerShell">
      <div class="player-frame" id="playerFrame"></div>
    </div>
    ${sources.length > 1 ? `<div class="source-tabs" id="sourceTabs">
      ${sources.map(([s]) => `<button type="button" data-src="${s}" class="${s === activeSrc ? 'on' : ''}">${esc(srcLabel(s))}</button>`).join('')}
    </div>` : ''}
    <h1 class="lesson-title">${esc(r.title || 'שיעור')}</h1>
    <div class="lesson-sub">
      <a class="chip" href="#/series/${r.si}">${esc(r.series)}${r.num ? ' · ' + esc(r.num) : ''}</a>
      ${isShort(r) ? `<span class="chip chip-gold">${ICON.bolt} חיזוק קצר</span>` : ''}
      ${r.place ? `<span class="chip chip-ghost">${ICON.pin} ${esc(r.place)}</span>` : ''}
    </div>
    <div class="meta-row">
      ${r.date ? `<span>${ICON.cal} ${heDate(r.date)}</span>` : ''}
      ${r.dur ? `<span>${ICON.clock} ${fmtDurHe(r.dur)}</span>` : ''}
      <span>הרב דוד גבירצמן</span>
    </div>
    <div class="lesson-tools">
      <div class="ext-links">
        ${links.map((l) => `<a class="xlink" href="${l.href}" target="_blank" rel="noopener" aria-label="${esc(l.label)}" title="${esc(l.label)}">${l.icon}</a>`).join('')}
      </div>
      <div class="share-links">
        <a class="xlink" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}" aria-label="שיתוף בוואטסאפ" title="שיתוף בוואטסאפ">${ICON.wa}</a>
        <button class="xlink" type="button" id="copyBtn" aria-label="העתקת קישור" title="העתקת קישור">${ICON.link}</button>
        <button class="xlink" type="button" id="nativeShareBtn" hidden aria-label="שיתוף" title="שיתוף">${ICON.share}</button>
      </div>
    </div>
    ${related.length ? `<section class="sec related">
      <div class="sec-head"><div class="sec-title"><h2>עוד ב${esc(r.series)}</h2></div><a class="more" href="#/series/${r.si}">לכל הסדרה</a></div>
      <div class="grid cols-4">${related.map((x, i) => lessonCard(x, i)).join('')}</div>
    </section>` : ''}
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
  const saved = getProgress()[r.id];
  mountPlayer(activeRow, activeSrc, saved, autoplay);
  revealNow(document);
}
function mountPlayer(row, src, saved, autoplay, forceResume) {
  const frame = $('#playerFrame'); if (!frame) return;
  const shell = $('#playerShell');
  destroyPlayer();
  const startAt = saved && saved.t > 12 ? saved.t : 0;
  const wantPlay = !!(autoplay || forceResume);
  if (src === 0) {
    const portrait = isShort(row);
    frame.className = 'player-frame' + (portrait ? ' portrait' : '');
    if (shell) shell.className = 'viewer' + (portrait ? ' portrait' : '');
    mountYt(row, frame, shell, startAt, wantPlay, forceResume);
  } else {
    frame.className = 'player-frame audio';
    if (shell) shell.className = 'viewer audio';
    mountAudio(row, src, startAt, wantPlay);
  }
}
