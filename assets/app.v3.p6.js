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
  facade.addEventListener('click', start);
  initYT();
  if (wantPlay) start();
}
function destroyPlayer() {
  const st = S._yt;
  if (st) { clearInterval(st.trackT); clearTimeout(st.uiT); }
  S._yt = null;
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
    setTimeout(() => resolve((window.YT && window.YT.Player) ? window.YT : null), 7000);
  });
  return S.ytApiReady;
}
/* ---------- אודות ---------- */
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
function renderAbout() {
  const user = getUser();
  const gid = window.KISUFIM_CONFIG && window.KISUFIM_CONFIG.googleClientId;
  $('#app').innerHTML = `
<div class="wrap page">
  <section class="about-head">
    <img class="about-logo logo-light" src="assets/logo-word-green.webp" alt="כיסופים" width="150" height="56"><img class="about-logo logo-dark" src="assets/logo-word-mint.webp" alt="כיסופים" width="150" height="56">
    <h1>הרב דוד גבירצמן</h1>
    <p class="about-role">כיסופים · פשוט, לחיות עם השם!</p>
    <p class="about-lead">שיעורי הרב — וידאו, אודיו, חיזוקים קצרים וסדרות, בבית אחד.</p>
  </section>
  <div class="about-cols">
    <div class="panel">
      <h2>הספרים</h2>
      <ul>
        <li><b>אמחייה</b> — שיעורים על פרשת השבוע</li>
        <li><b>בקרב מועדך</b> — על הגדה של פסח</li>
        <li><b>בקרב מועדך</b> — על ימי החנוכה</li>
        <li>קונטרס <b>בהירות הדרך</b> — על הנסיעה לאומן בראש השנה</li>
      </ul>
    </div>
    <div class="panel">
      <h2>הפעילות</h2>
      <ul>
        <li>שיעורים ברחבי הארץ, סדנאות וימי עיון</li>
        <li>מסעות תפילה ומסעות רוחניים לקברי צדיקים</li>
        <li>עלון שבועי „קרוב השם”</li>
      </ul>
      <p class="panel-note"><b>שיעור חדש:</b> שלישי · 20:45 — מעשה מבערגיר ועני · מוצאי שבת · 20:45 — שיחות הר״ן</p>
    </div>
  </div>
  <section class="sec">
    <div class="sec-head"><div class="sec-title"><h2>יצירת קשר</h2></div></div>
    <div class="contact-grid">
      <a class="contact-card" href="${WA_GROUP}" target="_blank" rel="noopener"><span class="ci wa">${ICON.wa}</span><span><b>קבוצת וואטסאפ</b><small>הרב דוד גבירצמן - כיסופים</small></span></a>
      <a class="contact-card" href="${NEWS_URL}" target="_blank" rel="noopener"><span class="ci gold">${ICON.mail}</span><span><b>עלון „קרוב השם”</b><small>הרשמה שבועית למייל</small></span></a>
      <a class="contact-card" href="${PHONE_TEL}"><span class="ci green">${ICON.phone}</span><span><b>קו הטלפון של כיסופים</b><small>${PHONE}</small></span></a>
      <a class="contact-card" href="mailto:${EMAIL}"><span class="ci green">${ICON.mail}</span><span><b>מייל לפניות</b><small>${EMAIL}</small></span></a>
      <a class="contact-card" href="${WHATSAPP_OFFICE}" target="_blank" rel="noopener"><span class="ci wa">${ICON.wa}</span><span><b>וואטסאפ לפניות</b><small>054-856-6566</small></span></a>
      <a class="contact-card" href="${YT_CHANNEL}" target="_blank" rel="noopener"><span class="ci red">${ICON.yt}</span><span><b>ערוץ יוטיוב</b><small>@kisufim</small></span></a>
      <a class="contact-card" href="${SPOTIFY_SHOW}" target="_blank" rel="noopener"><span class="ci spot">${ICON.sp}</span><span><b>ספוטיפיי</b><small>פודקאסט כיסופים</small></span></a>
      <a class="contact-card" href="${KH_RAV}" target="_blank" rel="noopener"><span class="ci blue">${ICON.kh}</span><span><b>קול הלשון</b><small>שיעורי הרב</small></span></a>
      <a class="contact-card" href="${TIKTOK}" target="_blank" rel="noopener"><span class="ci dark">${ICON.bolt}</span><span><b>טיקטוק</b><small>@rabbidavidgvirtzm</small></span></a>
    </div>
  </section>
  <div class="about-cols">
    <div class="panel">
      <h2>שותפות ותרומה</h2>
      <p>לשותפות בהפצת שיעורי הרב, עריכת השיעורים והדפסת הגיליון:</p>
      <div class="panel-links">
        <a class="btn btn-gold btn-sm" href="${DONATE}" target="_blank" rel="noopener">${ICON.heart} לנדרים</a>
        <a class="btn btn-line btn-sm" href="${DONATE2}" target="_blank" rel="noopener">מטרה פלוס</a>
        <a class="btn btn-line btn-sm" href="${LINKTREE}" target="_blank" rel="noopener">כל הקישורים</a>
      </div>
    </div>
    <div class="panel">
      <h2>אפליקציה והתקדמות</h2>
      <p>האתר עובד כאפליקציה: אפשר להוסיף אותו למסך הבית מהתפריט של הדפדפן. איפה שעצרת נשמר לבד במכשיר הזה.</p>
      <div class="signin-box">
        ${user ? `<div><div class="who">מחובר: ${esc(user.name || user.email || '')}</div><small>${esc(user.email || '')}</small></div><button class="btn btn-line btn-sm" type="button" id="signOut">התנתקות</button>`
        : gid ? `<div><div class="who">שמירת מקום ההאזנה</div><small>התחברות עם גוגל (אופציונלי)</small></div><div id="gBtn"></div>`
        : `<div><div class="who">${ICON.clock} להמשיך מאיפה שעצרת</div><small>המקום נשמר לבד במכשיר הזה.</small></div>`}
      </div>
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
        } });
        google.accounts.id.renderButton($('#gBtn'), { theme: 'outline', size: 'large', text: 'signin_with', locale: 'he' });
      } catch {}
    });
  }
}
/* ---------- ניווט ---------- */
function parseHash() {
  let h = location.hash.replace(/^#\/?/, '');
  const qi = h.indexOf('?');
  const path = (qi >= 0 ? h.slice(0, qi) : h).replace(/\/+$/, '');
  const parts = path.split('/').filter(Boolean).map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
  return { view: parts[0] || 'home', param: parts[1] || '', qs: qi >= 0 ? h.slice(qi + 1) : '' };
}
function setActiveNav(view) {
  const map = { home: 'home', lessons: 'lessons', lesson: 'lessons', series: 'series', chizuk: 'chizuk', english: 'english', about: 'about' };
  const nav = map[view] || 'home';
  $$('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === nav));
}
function clearTimers() {
  S.timers.forEach((t) => clearInterval(t)); S.timers = [];
  clearInterval(S.tvTimer); S.tvTimer = null;
  destroyPlayer();
  const pa = $('#podAudio'); if (pa) { try { pa.pause(); pa.removeAttribute('src'); pa.load(); } catch {} }
  S.obs.forEach((o) => { try { o.disconnect(); } catch {} }); S.obs = [];
  if (S._libObs) { S._libObs.disconnect(); S._libObs = null; }
  if (S._serObs) { S._serObs.disconnect(); S._serObs = null; }
  closeShorts();
}
function route() {
  if (!S.dataLoaded) return;
  const { view, param } = parseHash();
  clearTimers();
  setActiveNav(view);
  if (view === 'lesson') renderLesson(param);
  else if (view === 'lessons') { libParseHash(); renderLibrary(); }
  else if (view === 'series') { if (param) renderSeriesOne(parseInt(param, 10)); else renderSeries(); }
  else if (view === 'chizuk') renderChizuk();
  else if (view === 'english') renderEnglish();
  else if (view === 'about') renderAbout();
  else renderHome();
  window.scrollTo(0, 0);
  setupReveal();
  const r = S.byId.get(param);
  document.title = ({
    home: 'כיסופים — שיעורי הרב דוד גבירצמן | פשוט, לחיות עם השם',
    lessons: 'כל השיעורים · כיסופים',
    lesson: (r && r.title ? r.title + ' · ' : '') + 'כיסופים',
    series: 'סדרות · כיסופים',
    chizuk: 'חיזוקים קצרים · כיסופים',
    english: 'English · Kisufim',
    about: 'אודות וצור קשר · כיסופים'
  })[view] || 'כיסופים';
}
function setupReveal() {
  if (!('IntersectionObserver' in window)) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const els = $$('.sec, .feature, .next-card, .fix-card, .ser-card, .panel, .about-head, .contact-card, .tv');
  if (!els.length) return;
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px' });
  els.forEach((el) => {
    if (el.getBoundingClientRect().top > window.innerHeight * 0.9) { el.classList.add('rv'); io.observe(el); }
  });
  S.obs.push(io);
}
function setupPwa() {
  if ('serviceWorker' in navigator) {
    const hadController = !!(navigator.serviceWorker && navigator.serviceWorker.controller);
    let swReloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || swReloaded) return;
      swReloaded = true;
      try { if (sessionStorage.getItem('kisufim:sw-reloaded')) return; sessionStorage.setItem('kisufim:sw-reloaded', '1'); } catch {}
      location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.next.js', { updateViaCache: 'none' }).then((reg) => {
        reg.update().catch(() => {});
        reg.addEventListener('updatefound', () => {
          const nw = reg.installing;
          nw?.addEventListener('statechange', () => { if (nw.state === 'installed' && navigator.serviceWorker.controller) { toast('מעדכן גרסה חדשה…'); nw.postMessage({ type: 'SKIP_WAITING' }); } });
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
async function boot() {
  try { document.documentElement.dataset.theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; } catch {}
  window.addEventListener('hashchange', route);
  setupPwa();
  try {
    await loadData();
  } catch (e) {
    $('#app').innerHTML = `<div class="wrap"><div class="empty" style="padding-top:80px"><b>הנתונים לא נטענו</b><span>נסו לרענן את הדף.</span><button class="btn btn-gold btn-sm" onclick="location.reload()">רענון</button></div></div>`;
    return;
  }
  route();
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
else boot();
})();
