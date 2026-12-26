/* נגן פודקאסט/אודיו: עטיפה, פס התקדמות, ניגון/השהיה, ±15/30 שנ׳ ומהירות */
function mountAudio(row, src, startAt, wantPlay) {
  const frame = $('#playerFrame'); if (!frame) return;
  const kicker = src === 2 ? 'קול הלשון · אודיו' : 'הפודקאסט של כיסופים';
  frame.innerHTML = `<div class="pod">
    <div class="pod-art">${brandCover(row, 'square')}</div>
    <div class="pod-main">
      <div class="pod-kicker">${esc(kicker)}</div>
      <div class="pod-title">${esc(row.title || 'שיעור')}</div>
      <div class="pod-sub">${esc(row.series)}${row.date ? ' · ' + esc(heDate(row.date)) : ''}${row.dur ? ' · ' + fmtDurHe(row.dur) : ''}</div>
      <input class="pod-seek" id="podSeek" type="range" min="0" max="1000" value="0" step="1" aria-label="התקדמות">
      <div class="pod-times"><span id="podCur">0:00</span><span id="podDur">${row.dur ? fmtDur(row.dur) : '0:00'}</span></div>
      <div class="pod-ctl">
        <button type="button" class="pod-j" data-j="-30" aria-label="אחורה 30 שניות">−30</button>
        <button type="button" class="pod-j" data-j="-15" aria-label="אחורה 15 שניות">−15</button>
        <button type="button" class="pod-play" id="podPlay" aria-label="נגן">${ICON.play}</button>
        <button type="button" class="pod-j" data-j="15" aria-label="קדימה 15 שניות">+15</button>
        <button type="button" class="pod-j" data-j="30" aria-label="קדימה 30 שניות">+30</button>
        <button type="button" class="pod-rate" id="podRate" aria-label="מהירות ניגון">1×</button>
      </div>
      <div class="pod-note" id="podNote"></div>
    </div>
    <audio id="podAudio" preload="metadata"></audio>
  </div>`;
  const au = $('#podAudio'), seek = $('#podSeek'), curEl = $('#podCur'), durEl = $('#podDur'), playBtn = $('#podPlay'), rateBtn = $('#podRate'), note = $('#podNote');
  let started = false, lastSave = 0;
  const rates = [1, 1.25, 1.5, 1.75, 2, 0.75];
  const setDur = () => {
    const d = isFinite(au.duration) && au.duration > 0 ? au.duration : (row.dur || 0);
    if (d) durEl.textContent = fmtDur(d);
  };
  const begin = (url) => {
    au.src = url;
    au.addEventListener('loadedmetadata', () => { setDur(); if (startAt && startAt < au.duration) { try { au.currentTime = startAt; } catch {} } });
    au.addEventListener('timeupdate', () => {
      const d = isFinite(au.duration) ? au.duration : (row.dur || 0);
      const t = au.currentTime || 0;
      curEl.textContent = fmtDur(t);
      if (d) seek.value = String(Math.round((t / d) * 1000));
      if (t > 8 && Date.now() - lastSave > 4000) { lastSave = Date.now(); saveProgress(row.id, t, d); }
    });
    au.addEventListener('play', () => { playBtn.innerHTML = ICON.pause; playBtn.setAttribute('aria-label', 'השהה'); started = true; if (window.KI_ANALYTICS) window.KI_ANALYTICS.view(row, src); });
    au.addEventListener('pause', () => { playBtn.innerHTML = ICON.play; playBtn.setAttribute('aria-label', 'נגן'); saveProgress(row.id, au.currentTime, au.duration || row.dur); });
    au.addEventListener('ended', () => { playBtn.innerHTML = ICON.replay; playBtn.setAttribute('aria-label', 'נגן מחדש'); clearProgress(row.id); });
    au.addEventListener('error', () => {
      note.innerHTML = src === 1
        ? `ההאזנה כאן לא עבדה. <a href="${SPOTIFY_SHOW}" target="_blank" rel="noopener">לשמיעה בספוטיפיי</a>`
        : `ההאזנה כאן לא עברה. <a href="${KH_PLAY}${encodeURIComponent(row.kh)}" target="_blank" rel="noopener">לשמיעה בקול הלשון</a>`;
    });
    if (wantPlay) { au.load(); au.play().catch(() => {}); }
  };
  playBtn.addEventListener('click', () => { if (!au.src) return; if (au.paused) au.play().catch(() => {}); else au.pause(); });
  seek.addEventListener('input', () => {
    const d = isFinite(au.duration) ? au.duration : (row.dur || 0);
    if (d) { try { au.currentTime = (Number(seek.value) / 1000) * d; } catch {} }
  });
  $$('.pod-j', frame).forEach((b) => b.addEventListener('click', () => {
    if (!au.src) return;
    const delta = parseInt(b.dataset.j, 10);
    try { au.currentTime = Math.max(0, Math.min((au.duration || 1e9) - 1, (au.currentTime || 0) + delta)); } catch {}
  }));
  rateBtn.addEventListener('click', () => {
    const cur = au.playbackRate || 1;
    const next = rates[(rates.indexOf(cur) + 1) % rates.length] ?? 1;
    try { au.playbackRate = next; } catch {}
    rateBtn.textContent = (next === 1 ? '1' : next) + '×';
  });
  if (src === 2) { begin(khMp3(row)); setDur(); }
  else {
    note.textContent = 'טוען את קובץ השמע…';
    ensurePodcast().then(() => {
      const url = podcastUrl(row);
      if (url) { note.textContent = ''; begin(url); }
      else { note.innerHTML = `לא מצאנו את קובץ השמע. <a href="${SPOTIFY_SHOW}" target="_blank" rel="noopener">לשמיעה בספוטיפיי</a>`; }
    });
  }
}
/* ---------- נגן וידאו (בלי מיתוג יוטיוב) ---------- */
function mountYt(row, frame, shell, startAt, wantPlay, forceResume) {
  const portrait = isShort(row);
  const poster = thumbUrl(row) || ytFallback(row);
  const fb = ytFallback(row);
  frame.innerHTML = `
  <button class="yt-facade" type="button" id="ytFacade" aria-label="נגן את השיעור">
    <img src="${poster}" alt=""${fb ? ` onerror="this.onerror=null;this.src='${fb}'"` : ''}>
    <span class="play-fab">${ICON.play}</span>
  </button>
  <div class="vstage" id="ytStage"></div>
  <div class="yt-load" id="ytLoad" hidden><i></i></div>
  <button type="button" class="yt-tap" id="ytTap" aria-label="נגן או השהה" hidden></button>
  <div class="yt-ui hide" id="ytUi">
    <button type="button" id="ytPlay" aria-label="נגן">${ICON.play}</button>
    <span class="yt-time" id="ytCur">0:00</span>
    <span class="yt-seek" id="ytSeek" role="slider" aria-label="התקדמות"><i><b id="ytFill"></b></i></span>
    <span class="yt-time" id="ytDur">${row.dur ? fmtDur(row.dur) : ''}</span>
    <button type="button" id="ytMute" aria-label="השתקה">${ICON.vol}</button>
    <button type="button" id="ytFs" aria-label="מסך מלא">${ICON.full}</button>
  </div>`;
  const facade = $('#ytFacade'), ui = $('#ytUi'), load = $('#ytLoad'), stage = $('#ytStage'), tap = $('#ytTap');
  const playBtn = $('#ytPlay'), curEl = $('#ytCur'), durEl = $('#ytDur'), fill = $('#ytFill'), seek = $('#ytSeek'), muteBtn = $('#ytMute'), fsBtn = $('#ytFs');
  const st = S._yt = { started: false, playing: false, ended: false, dur: row.dur || 0, uiT: null, trackT: null, lastSave: 0 };
  const setPlayIcon = () => { playBtn.innerHTML = st.ended ? ICON.replay : (st.playing ? ICON.pause : ICON.play); };
  const showControls = () => { ui.classList.remove('hide'); clearTimeout(st.uiT); if (st.playing) st.uiT = setTimeout(() => ui.classList.add('hide'), 2800); };
  frame.addEventListener('mousemove', () => { if (st.started) showControls(); });
  frame.addEventListener('touchstart', () => { if (st.started) showControls(); }, { passive: true });
  const yt = () => (S.player && S.player.getPlayerState) ? S.player : null;
  function togglePlay(ev) {
    if (ev) ev.stopPropagation && ev.stopPropagation();
    const p = yt(); if (!p) return;
    try {
      if (p.getPlayerState() === 1) p.pauseVideo();
      else { if (st.ended) { p.seekTo(0, true); st.ended = false; } p.playVideo(); }
    } catch {}
  }
  function tick() {
    const p = yt(); if (!p) return;
    try {
      const t = p.getCurrentTime() || 0;
      const d = p.getDuration() || st.dur || row.dur || 0;
      if (d && Math.abs(d - st.dur) > 1) { st.dur = d; durEl.textContent = fmtDur(d); }
      curEl.textContent = fmtDur(t);
      if (st.dur) fill.style.width = Math.max(0, Math.min(100, (t / st.dur) * 100)) + '%';
      if (t > 8 && Date.now() - st.lastSave > 4000) { st.lastSave = Date.now(); saveProgress(row.id, t, d); }
    } catch {}
  }
  function seekToEvent(ev) {
    const p = yt(); if (!p) return;
    const r = seek.getBoundingClientRect();
    const x = Math.max(0, Math.min(r.width, ev.clientX - r.left));
    const ratio = r.width ? x / r.width : 0;
    try { p.seekTo(ratio * (st.dur || p.getDuration() || 0), true); } catch {}
    fill.style.width = (ratio * 100) + '%';
  }
  let dragging = false;
  seek.addEventListener('pointerdown', (e) => { dragging = true; try { seek.setPointerCapture(e.pointerId); } catch {} seekToEvent(e); });
  seek.addEventListener('pointermove', (e) => { if (dragging) seekToEvent(e); });
  seek.addEventListener('pointerup', () => { dragging = false; });
  seek.addEventListener('pointercancel', () => { dragging = false; });
  playBtn.addEventListener('click', togglePlay);
  tap.addEventListener('click', togglePlay);
  muteBtn.addEventListener('click', () => {
    const p = yt(); if (!p) return;
    try { if (p.isMuted()) { p.unMute(); muteBtn.innerHTML = ICON.vol; } else { p.mute(); muteBtn.innerHTML = ICON.mute; } } catch {}
  });
  fsBtn.addEventListener('click', () => {
    const el = shell || frame;
    try {
      if (document.fullscreenElement) document.exitFullscreen();
      else if (el.requestFullscreen) el.requestFullscreen();
    } catch {}
  });
  function fail() {
    load.hidden = true; tap.hidden = true; ui.classList.add('hide');
    stage.style.pointerEvents = 'none';
    facade.style.display = '';
    try { if (S.player && S.player.destroy) S.player.destroy(); } catch {}
    S.player = null; st.started = false;
  }
  function start() {
    if (st.started) { togglePlay(); return; }
    st.started = true;
    facade.style.display = 'none';
    stage.style.pointerEvents = 'auto';
    tap.hidden = false;
    load.hidden = false;
    showControls();
    initYT().then((YT) => {
      if (!YT || !YT.Player || !document.body.contains(stage)) { fail(); return; }
      try {
        S.player = new YT.Player(stage, {
          videoId: row.yt,
          host: 'https://www.youtube-nocookie.com',
          playerVars: { autoplay: 1, controls: 0, modestbranding: 1, rel: 0, iv_load_policy: 3, playsinline: 1, disablekb: 1, fs: 0, cc_load_policy: 0, color: 'white', start: Math.floor(startAt) || 0 },
          events: {
            onReady: (e) => {
              load.hidden = true;
