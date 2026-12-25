ave = 0;
au.addEventListener('play', () => disc.classList.add('play'));
au.addEventListener('pause', () => { disc.classList.remove('play'); saveProgress(row.id, au.currentTime, au.duration || row.dur); });
au.addEventListener('timeupdate', () => {
const now = Date.now();
if (now - lastSave > 4000) { lastSave = now; if (au.currentTime > 8) saveProgress(row.id, au.currentTime, au.duration || row.dur); }
});
au.addEventListener('ended', () => { clearProgress(row.id); disc.classList.remove('play'); });
au.addEventListener('error', () => { $('#khErr').hidden = false; $('#khAudio').style.display = 'none'; });
} else {
frame.className = 'player-frame audio';
if (shell) shell.className = 'viewer audio';
frame.innerHTML = `<div class="audio-card">
<div style="font-weight:600;font-size:15px">${esc(row.title || '\u05e9\u05d9\u05e2\u05d5\u05e8')}</div>
<iframe class="spotify-embed" style="border:0;height:352px" src="${SPOTIFY_EMBED}" title="\u05d4\u05e4\u05d5\u05d3\u05e7\u05d0\u05e1\u05d8 \u05e9\u05dc \u05d4\u05e8\u05d1 \u05d3\u05d5\u05d3 \u05d2\u05d1\u05d9\u05e8\u05e6\u05de\u05df \u2014 \u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy"></iframe>
<div class="audio-note">\u05d4\u05e4\u05d5\u05d3\u05e7\u05d0\u05e1\u05d8 \u05e9\u05dc\u05e0\u05d5 \u00b7 <a href="${SPOTIFY_SHOW}" target="_blank" rel="noopener">\u05e4\u05ea\u05d9\u05d7\u05d4 \u05d1\u05e1\u05e4\u05d5\u05d8\u05d9\u05e4\u05d9\u05d9</a></div>
</div>`;
}
}
/* \u05e0\u05d2\u05df \u05e0\u05e7\u05d9: \u05ea\u05de\u05d5\u05e0\u05d4 + \u05db\u05e4\u05ea\u05d5\u05e8 \u05e0\u05d9\u05d2\u05d5\u05df \u05de\u05e9\u05dc\u05e0\u05d5, \u05d5\u05e9\u05dc\u05d9\u05d8\u05d4 \u05e9\u05dc\u05e0\u05d5 \u05d1\u05dc\u05d9 \u05de\u05d9\u05ea\u05d5\u05d2 \u05d9\u05d5\u05d8\u05d9\u05d5\u05d1 \u05e2\u05dc \u05d4\u05e0\u05d2\u05df.
\u05d4\u05d5\u05d5\u05d9\u05d3\u05d0\u05d5 \u05de\u05d5\u05e6\u05d2 \u05d1\u05d9\u05d7\u05e1 \u05d4\u05de\u05e7\u05d5\u05e8\u05d9 \u05e9\u05dc\u05d5 (9:16 \u05dc\u05d7\u05d9\u05d6\u05d5\u05e7\u05d9\u05dd, 16:9 \u05dc\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd). */
function mountYt(row, frame, shell, startAt, wantPlay, forceResume) {
const vid = encodeURIComponent(row.yt);
const portrait = isShort(row);
const poster1 = 'https://i.ytimg.com/vi/' + vid + (portrait ? '/oar2.jpg' : '/hqdefault.jpg');
const poster2 = 'https://i.ytimg.com/vi/' + vid + '/hqdefault.jpg';
frame.innerHTML = `
<button class="yt-facade" type="button" id="ytFacade" aria-label="\u05e0\u05d9\u05d2\u05d5\u05df \u05d4\u05e9\u05d9\u05e2\u05d5\u05e8">
<img src="${poster1}" alt="" onerror="this.onerror=null;this.src='${poster2}'">
<span class="yt-bigplay">${ICON.play}</span>
<span class="yt-facade-note">\u05e0\u05d2\u05df \u05db\u05d0\u05df</span>
</button>
<div class="vstage" id="ytStage"></div>
<button type="button" class="yt-tap" id="ytTap" aria-label="\u05e0\u05d2\u05df \u05d0\u05d5 \u05d4\u05e9\u05d4\u05d4"></button>
<div class="yt-load" id="ytLoad" hidden><i></i></div>
<div class="yt-ui hide" id="ytUi">
<button type="button" id="ytPlay" aria-label="\u05e0\u05d2\u05df">${ICON.play}</button>
<span class="yt-time" id="ytCur">0:00</span>
<span class="yt-seek" id="ytSeek" role="slider" aria-label="\u05d4\u05ea\u05e7\u05d3\u05de\u05d5\u05ea"><i><b id="ytFill"></b></i></span>
<span class="yt-time" id="ytDur">${row.dur ? fmtDur(row.dur) : ''}</span>
<button type="button" id="ytMute" aria-label="\u05d4\u05e9\u05ea\u05e7\u05d4">${ICON.vol}</button>
<button type="button" id="ytFs" aria-label="\u05de\u05e1\u05da \u05de\u05dc\u05d0">${ICON.expand}</button>
</div>`;
const facade = $('#ytFacade'), ui = $('#ytUi'), load = $('#ytLoad'), stage = $('#ytStage'), tap = $('#ytTap');
const playBtn = $('#ytPlay'), curEl = $('#ytCur'), durEl = $('#ytDur'), fill = $('#ytFill'), seek = $('#ytSeek'), muteBtn = $('#ytMute'), fsBtn = $('#ytFs');
const st = S._yt = { started: false, playing: false, dur: row.dur || 0, uiT: null, trackT: null };
const setUi = () => ui.classList.toggle('hide', !st.playing && !st.started);
const setPlayIcon = () => { playBtn.innerHTML = st.ended ? ICON.replay : (st.playing ? ICON.pause : ICON.play); };
const showControls = () => { ui.classList.remove('hide'); clearTimeout(st.uiT); if (st.playing) st.uiT = setTimeout(() => ui.classList.add('hide'), 2600); };
frame.addEventListener('mousemove', () => { if (st.started) showControls(); });
frame.addEventListener('touchstart', () => { if (st.started) showControls(); }, { passive: true });
const yt = () => (S.player && S.player.getPlayerState) ? S.player : null;
function togglePlay() {
const p = yt(); if (!p) return;
try {
if (p.getPlayerState() === 1) { p.pauseVideo(); }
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
if (t > 8 && Date.now() - (st.lastSave || 0) > 4000) { st.lastSave = Date.now(); saveProgress(row.id, t, d); }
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
document.addEventListener('fullscreenchange', () => { const on = !!document.fullscreenElement; fsBtn.setAttribute('aria-label', on ? '\u05d9\u05e6\u05d9\u05d0\u05d4 \u05de\u05de\u05e1\u05da \u05de\u05dc\u05d0' : '\u05de\u05e1\u05da \u05de\u05dc\u05d0'); });
function start() {
if (st.started) { togglePlay(); return; }
st.started = true;
facade.style.display = 'none';
tap.style.display = 'block';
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
if (forceResume && startAt > 0) { try { e.target.seekTo(startAt, true); } catch {} }
try { e.target.playVideo(); } catch {}
clearInterval(st.trackT);
st.trackT = setInterval(tick, 300);
},
onStateChange: (e) => {
const s = window.YT ? e.data : -1;
if (s === 1) { st.playing = true; st.ended = false; load.hidden = true; showControls(); }
else if (s === 2) { st.playing = false; ui.classList.remove('hide'); }
else if (s === 0) { st.playing = false; st.ended = true; ui.classList.remove('hide'); clearProgress(row.id); try { e.target.seekTo(0, true); } catch {} }
setPlayIcon();
},
onError: () => { fail(); }
}
});
} catch { fail(); }
});
}
function fail() {
load.hidden = true;
tap.style.display = 'none';
ui.classList.add('hide');
facade.style.display = '';
const note = $('.yt-facade-note', facade);
if (note) note.textContent = '\u05dc\u05d0 \u05e0\u05d9\u05ea\u05df \u05dc\u05d4\u05e4\u05e2\u05d9\u05dc \u05d0\u05ea \u05d4\u05e0\u05d2\u05df \u05db\u05e8\u05d2\u05e2 \u00b7 \u05e0\u05e1\u05d5 \u05e9\u05d5\u05d1 \u05d0\u05d5 \u05e4\u05ea\u05d7\u05d5 \u05d0\u05ea \u05d4\u05e9\u05d9\u05e2\u05d5\u05e8 \u05d1\u05de\u05e7\u05d5\u05e8';
try { if (S.player && S.player.destroy) S.player.destroy(); } catch {}
S.player = null; st.started = false;
}
facade.addEventListener('click', start);
initYT();
if (wantPlay) start();
}
function destroyPlayer() {
const st = S._yt;
if (st) { clearInterval(st.trackT); clearTimeout(st.uiT); }
S._yt = null;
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
function startYtTrack() { /* \u05d4\u05d5\u05e2\u05d1\u05e8 \u05dc-tick \u05d1\u05ea\u05d5\u05da mountYt */ }
function renderAbout() {
const user = getUser();
const gid = window.KISUFIM_CONFIG && window.KISUFIM_CONFIG.googleClientId;
$('#app').innerHTML = `
<div class="wrap">
<section class="about-hero rise">
<span class="about-avatar"><img src="assets/logo-full-mint.webp" alt="\u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd \u2014 \u05e4\u05e9\u05d5\u05d8, \u05dc\u05d7\u05d9\u05d5\u05ea \u05e2\u05dd \u05d4\u05e9\u05dd"></span>
<div>
<h1>\u05d4\u05e8\u05d1 \u05d3\u05d5\u05d3 \u05d2\u05d1\u05d9\u05e8\u05e6\u05de\u05df</h1>
<div class="role">\u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd \u00b7 \u05e4\u05e9\u05d5\u05d8, \u05dc\u05d7\u05d9\u05d5\u05ea \u05e2\u05dd \u05d4\u05e9\u05dd!</div>
<p>\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9 \u05d4\u05e8\u05d1 \u05d3\u05d5\u05d3 \u05d2\u05d1\u05d9\u05e8\u05e6\u05de\u05df \u2014 \u05d5\u05d9\u05d3\u05d0\u05d5, \u05d0\u05d5\u05d3\u05d9\u05d5, \u05d7\u05d9\u05d6\u05d5\u05e7\u05d9\u05dd \u05e7\u05e6\u05e8\u05d9\u05dd \u05d5\u05e1\u05d3\u05e8\u05d5\u05ea, \u05d1\u05d1\u05d9\u05ea \u05d0\u05d7\u05d3.</p>
</div>
</section>
<div class="about-blocks">
<div class="panel">
<h2>${ICON.book} \u05d4\u05e1\u05e4\u05e8\u05d9\u05dd</h2>
<ul>
<li><b>\u05d0\u05de\u05d7\u05d9\u05d9\u05d4</b> \u2014 \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05e2\u05dc \u05e4\u05e8\u05e9\u05ea \u05d4\u05e9\u05d1\u05d5\u05e2</li>
<li><b>\u05d1\u05e7\u05e8\u05d1 \u05de\u05d5\u05e2\u05d3\u05da</b> \u2014 \u05e2\u05dc \u05d4\u05d2\u05d3\u05d4 \u05e9\u05dc \u05e4\u05e1\u05d7</li>
<li><b>\u05d1\u05e7\u05e8\u05d1 \u05de\u05d5\u05e2\u05d3\u05da</b> \u2014 \u05e2\u05dc \u05d9\u05de\u05d9 \u05d4\u05d7\u05e0\u05d5\u05db\u05d4</li>
<li>\u05e7\u05d5\u05e0\u05d8\u05e8\u05e1 <b>\u05d1\u05d4\u05d9\u05e8\u05d5\u05ea \u05d4\u05d3\u05e8\u05da</b> \u2014 \u05e2\u05dc \u05d4\u05e0\u05e1\u05d9\u05e2\u05d4 \u05dc\u05d0\u05d5\u05de\u05df \u05d1\u05e8\u05d0\u05e9 \u05d4\u05e9\u05e0\u05d4</li>
</ul>
</div>
<div class="panel">
<h2>${ICON.cal} \u05d4\u05e4\u05e2\u05d9\u05dc\u05d5\u05ea</h2>
<ul>
<li>\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05d1\u05e8\u05d7\u05d1\u05d9 \u05d4\u05d0\u05e8\u05e5, \u05e1\u05d3\u05e0\u05d0\u05d5\u05ea \u05d5\u05d9\u05de\u05d9 \u05e2\u05d9\u05d5\u05df</li>
<li>\u05de\u05e1\u05e2\u05d5\u05ea \u05ea\u05e4\u05d9\u05dc\u05d4 \u05d5\u05de\u05e1\u05e2\u05d5\u05ea \u05e8\u05d5\u05d7\u05e0\u05d9\u05d9\u05dd \u05dc\u05e7\u05d1\u05e8\u05d9 \u05e6\u05d3\u05d9\u05e7\u05d9\u05dd</li>
<li>\u05e2\u05dc\u05d5\u05df \u05e9\u05d1\u05d5\u05e2\u05d9 \u201e\u05e7\u05e8\u05d5\u05d1 \u05d4\u05e9\u05dd\u201d</li>
</ul>
<p style="margin-top:10px"><b>\u05e9\u05d9\u05e2\u05d5\u05e8 \u05d7\u05d3\u05e9:</b> \u05d9\u05d5\u05dd \u05e9\u05dc\u05d9\u05e9\u05d9 \u00b7 20:45 \u2014 \u05de\u05e2\u05e9\u05d4 \u05de\u05d1\u05e2\u05e8\u05d2\u05d9\u05e8 \u05d5\u05e2\u05e0\u05d9 \u00b7 \u05de\u05d5\u05e6\u05d0\u05d9 \u05e9\u05d1\u05ea \u00b7 20:45 \u2014 \u05e9\u05d9\u05d7\u05d5\u05ea \u05d4\u05e8\u05f4\u05df</p>
</div>
</div>
<section class="sec">
<div class="sec-head">
<span class="ico ico-green">${ICON.wa}</span>
<h2>\u05d9\u05e6\u05d9\u05e8\u05ea \u05e7\u05e9\u05e8 \u05d5\u05e2\u05d3\u05db\u05d5\u05e0\u05d9\u05dd</h2>
</div>
<div class="contact-grid">
<a class="contact-card" href="${WA_GROUP}" target="_blank" rel="noopener">
<span class="ci wa">${ICON.wa}</span>
<span><b>\u05e7\u05d1\u05d5\u05e6\u05ea \u05d5\u05d5\u05d0\u05d8\u05e1\u05d0\u05e4</b><small>\u05d4\u05e8\u05d1 \u05d3\u05d5\u05d3 \u05d2\u05d1\u05d9\u05e8\u05e6\u05de\u05df - \u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd</small></span>
</a>
<a class="contact-card" href="${NEWS_URL}" target="_blank" rel="noopener">
<span class="ci tg-gold">${ICON.mail}</span>
<span><b>\u05e2\u05dc\u05d5\u05df \u201e\u05e7\u05e8\u05d5\u05d1 \u05d4\u05e9\u05dd\u201d</b><small>\u05d4\u05e8\u05e9\u05de\u05d4 \u05e9\u05d1\u05d5\u05e2\u05d9\u05ea \u05dc\u05de\u05d9\u05d9\u05dc</small></span>
</a>
<a class="contact-card" href="${PHONE_TEL}">
<span class="ci tg-phone">${ICON.phone}</span>
<span><b>\u05e7\u05d5 \u05d4\u05d8\u05dc\u05e4\u05d5\u05df \u05e9\u05dc \u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd</b><small>${PHONE}</small></span>
</a>
<a class="contact-card" href="mailto:${EMAIL}">
<span class="ci tg-mail">${ICON.mail}</span>
<span><b>\u05de\u05d9\u05d9\u05dc \u05dc\u05e4\u05e0\u05d9\u05d5\u05ea \u05d5\u05e9\u05d0\u05dc\u05d5\u05ea</b><small>${EMAIL}</small></span>
</a>
<a class="contact-card" href="${WHATSAPP_OFFICE}" target="_blank" rel="noopener">
<span class="ci wa">${ICON.wa}</span>
<span><b>\u05d5\u05d5\u05d0\u05d8\u05e1\u05d0\u05e4 \u05dc\u05e4\u05e0\u05d9\u05d5\u05ea</b><small>054-856-6566</small></span>
</a>
<a class="contact-card" href="${YT_CHANNEL}" target="_blank" rel="noopener">
<span class="ci tg-red">${ICON.yt}</span>
<span><b>\u05e2\u05e8\u05d5\u05e5 \u05d9\u05d5\u05d8\u05d9\u05d5\u05d1</b><small>@kisufim</small></span>
</a>
<a class="contact-card" href="${SPOTIFY_SHOW}" target="_blank" rel="noopener">
<span class="ci tg-green">${ICON.sp}</span>
<span><b>\u05e1\u05e4\u05d5\u05d8\u05d9\u05e4\u05d9\u05d9</b><small>\u05e4\u05d5\u05d3\u05e7\u05d0\u05e1\u05d8 \u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd</small></span>
</a>
<a class="contact-card" href="${KH_RAV}" target="_blank" rel="noopener">
<span class="ci tg-blue">${ICON.kh}</span>
<span><b>\u05e7\u05d5\u05dc \u05d4\u05dc\u05e9\u05d5\u05df</b><small>\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9 \u05d4\u05e8\u05d1</small></span>
</a>
<a class="contact-card" href="${TIKTOK}" target="_blank" rel="noopener">
<span class="ci tg-dark">${ICON.bolt}</span>
<span><b>\u05d8\u05d9\u05e7\u05d8\u05d5\u05e7</b><small>@rabbidavidgvirtzm</small></span>
</a>
</div>
</section>
<div class="about-blocks">
<div class="panel">
<h2>${ICON.heart} \u05e9\u05d5\u05ea\u05e4\u05d5\u05ea \u05d5\u05ea\u05e8\u05d5\u05de\u05d4</h2>
<p>\u05dc\u05e9\u05d5\u05ea\u05e4\u05d5\u05ea \u05d1\u05d4\u05e4\u05e6\u05ea \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9 \u05d4\u05e8\u05d1, \u05e2\u05e8\u05d9\u05db\u05ea \u05d4\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05d5\u05d4\u05d3\u05e4\u05e1\u05ea \u05d4\u05d2\u05d9\u05dc\u05d9\u05d5\u05df:</p>
<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">
<a class="btn btn-primary btn-sm" href="${DONATE}" target="_blank" rel="noopener">${ICON.heart} \u05dc\u05e0\u05d3\u05e8\u05d9\u05dd</a>
<a class="btn btn-ghost btn-sm" href="${DONATE2}" target="_blank" rel="noopener">${ICON.doc} \u05de\u05d8\u05e8\u05d4 \u05e4\u05dc\u05d5\u05e1</a>
<a class="btn btn-ghost btn-sm" href="${LINKTREE}" target="_blank" rel="noopener">${ICON.link} \u05db\u05dc \u05d4\u05e7\u05d9\u05e9\u05d5\u05e8\u05d9\u05dd</a>
</div>
</div>
<div class="panel">
<h2>${ICON.install} \u05d0\u05e4\u05dc\u05d9\u05e7\u05e6\u05d9\u05d4 \u05d5\u05d4\u05ea\u05e7\u05d3\u05de\u05d5\u05ea \u05d0\u05d9\u05e9\u05d9\u05ea</h2>
<p>\u05d4\u05d0\u05ea\u05e8 \u05d4\u05d5\u05d0 \u05d0\u05e4\u05dc\u05d9\u05e7\u05e6\u05d9\u05d4 (PWA): \u05d0\u05e4\u05e9\u05e8 \u05dc\u05d4\u05ea\u05e7\u05d9\u05df \u05d0\u05d5\u05ea\u05d5 \u05dc\u05de\u05e1\u05da \u05d4\u05d1\u05d9\u05ea \u05de\u05d4\u05ea\u05e4\u05e8\u05d9\u05d8 \u05e9\u05dc \u05d4\u05d3\u05e4\u05d3\u05e4\u05df \u2014 \u201e\u05d4\u05d5\u05e1\u05e3 \u05dc\u05de\u05e1\u05da \u05d4\u05d1\u05d9\u05ea\u201d.</p>
<div class="signin-box">
${user ? `<div><div class="who">\u05de\u05d7\u05d5\u05d1\u05e8: ${esc(user.name || user.email || '')}</div><small>${esc(user.email || '')}</small></div><button class="btn btn-ghost btn-sm" type="button" id="signOut">\u05d4\u05ea\u05e0\u05ea\u05e7\u05d5\u05ea</button>`
: gid ? `<div><div class="who">\u05e9\u05de\u05d9\u05e8\u05ea \u05de\u05e7\u05d5\u05dd \u05d4\u05d4\u05d0\u05d6\u05e0\u05d4</div><small>\u05d4\u05ea\u05d7\u05d1\u05e8\u05d5\u05ea \u05e2\u05dd \u05d2\u05d5\u05d2\u05dc (\u05d0\u05d5\u05e4\u05e6\u05d9\u05d5\u05e0\u05dc\u05d9)</small></div><div id="gBtn"></div>`
: `<div><div class="who">${ICON.clock} \u201e\u05dc\u05d4\u05de\u05e9\u05d9\u05da \u05de\u05d0\u05d9\u05e4\u05d4 \u05e9\u05d0\u05d7\u05d6\u05ea\u201d</div><small>\u05d4\u05de\u05e7\u05d5\u05dd \u05e0\u05e9\u05de\u05e8 \u05d0\u05d5\u05d8\u05d5\u05de\u05d8\u05d9\u05ea \u05d1\u05de\u05db\u05e9\u05d9\u05e8 \u05d4\u05d6\u05d4. \u05d4\u05ea\u05d7\u05d1\u05e8\u05d5\u05ea \u05e2\u05dd \u05d2\u05d5\u05d2\u05dc \u05d5\u05e9\u05de\u05d9\u05e8\u05d4 \u05d1\u05d9\u05df \u05de\u05db\u05e9\u05d9\u05e8\u05d9\u05dd \u2014 \u05d1\u05e9\u05dc\u05d1 \u05d4\u05d1\u05d0.</small></div>`}
</div>
<div class="soon-note">\u05e2\u05d3\u05db\u05d5\u05e0\u05d9\u05dd: \u05e7\u05d1\u05d5\u05e6\u05ea \u05d4\u05d5\u05d5\u05d0\u05d8\u05e1\u05d0\u05e4 \u05d5\u05e2\u05dc\u05d5\u05df \u201e\u05e7\u05e8\u05d5\u05d1 \u05d4\u05e9\u05dd\u201d \u05d1\u05de\u05d9\u05d9\u05dc. \u05d4\u05ea\u05e8\u05d0\u05d5\u05ea Web Push \u05d5\u05d8\u05dc\u05d2\u05e8\u05dd \u2014 \u05d1\u05e9\u05dc\u05d1 2.</div>
</div>
</div>
<footer class="foot"><span><b>\u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd</b> \u00b7 \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9 \u05d4\u05e8\u05d1 \u05d3\u05d5\u05d3 \u05d2\u05d1\u05d9\u05e8\u05e6\u05de\u05df \u00b7 \u05e4\u05e9\u05d5\u05d8, \u05dc\u05d7\u05d9\u05d5\u05ea \u05e2\u05dd \u05d4\u05e9\u05dd</span><span>\u05db\u05dc \u05d4\u05d6\u05db\u05d5\u05d9\u05d5\u05ea \u05e9\u05de\u05d5\u05e8\u05d5\u05ea</span></footer>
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
home: '\u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd \u2014 \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9 \u05d4\u05e8\u05d1 \u05d3\u05d5\u05d3 \u05d2\u05d1\u05d9\u05e8\u05e6\u05de\u05df | \u05e4\u05e9\u05d5\u05d8, \u05dc\u05d7\u05d9\u05d5\u05ea \u05e2\u05dd \u05d4\u05e9\u05dd',
lessons: '\u05db\u05dc \u05d4\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u00b7 \u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd',
lesson: (r && r.title ? r.title + ' \u00b7 ' : '') + '\u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd',
series: '\u05e1\u05d3\u05e8\u05d5\u05ea \u00b7 \u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd',
chizuk: '\u05d7\u05d9\u05d6\u05d5\u05e7\u05d9\u05dd \u05e7\u05e6\u05e8\u05d9\u05dd \u00b7 \u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd',
about: '\u05d0\u05d5\u05d3\u05d5\u05ea \u05d5\u05e6\u05d5\u05e8 \u05e7\u05e9\u05e8 \u00b7 \u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd'
})[view] || '\u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd';
}
function setupPwa() {
if ('serviceWorker' in navigator) {
window.addEventListener('load', () => {
navigator.serviceWorker.register('sw.js').then((reg) => {
reg.addEventListener('updatefound', () => {
const nw = reg.installing;
nw?.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) toast('\u05d2\u05e8\u05e1\u05d4 \u05d7\u05d3\u05e9\u05d4 \u05e9\u05dc \u05d4\u05d0\u05ea\u05e8 \u05d6\u05de\u05d9\u05e0\u05d4'); });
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
window.addEventListener('appinstalled', () => { if (btn) btn.hidden = true; toast('\u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd \u05d4\u05d5\u05ea\u05e7\u05df \u05dc\u05de\u05e1\u05da \u05d4\u05d1\u05d9\u05ea'); });
}
async function boot() {
try { document.documentElement.dataset.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch {}
window.addEventListener('hashchange', route);
setupPwa();
try {
await loadData();
} catch (e) {
$('#app').innerHTML = `<div class="wrap"><div class="empty" style="padding-top:80px"><b>\u05d4\u05e0\u05ea\u05d5\u05e0\u05d9\u05dd \u05dc\u05d0 \u05e0\u05d8\u05e2\u05e0\u05d5</b>\u05e0\u05e1\u05d5 \u05dc\u05e8\u05e2\u05e0\u05df \u05d0\u05ea \u05d4\u05d3\u05e3.<br><br><button class="btn btn-primary btn-sm" onclick="location.reload()">\u05e8\u05e2\u05e0\u05d5\u05df</button></div></div>`;
return;
}
route();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
