/* כיסופים — ממשק עברית/אנגלית, חלונית התחברות ואיסוף צפיות */
(() => {
'use strict';
const HEB = /[\u0590-\u05FF]/;
const LANG_KEY = 'kisufim:lang:v1';
const USER_KEY = 'kisufim:user:v1';
const DISMISS_KEY = 'kisufim:auth-dismissed:v1';
const DICT = {
  'דלג לתוכן': 'Skip to content', 'כיסופים — לדף הבית': 'Kisufim — home', 'ניווט ראשי': 'Main navigation', 'ניווט תחתון': 'Bottom navigation',
  'חיפוש שיעורים': 'Search lessons', 'חיפוש': 'Search', 'התקנה': 'Install', 'טוען את כל השיעורים…': 'Loading lessons…',
  'בית': 'Home', 'שיעורים': 'Lessons', 'סדרות': 'Series', 'חיזוקים': 'Short clips', 'אודות': 'About', 'אודות וצור קשר': 'About & contact',
  'שיעורי הרב דוד גבירצמן': 'Rabbi David Gvirtzman', 'הרב דוד גבירצמן': 'Rabbi David Gvirtzman', 'הרב דוד גבירצמן · כיסופים': 'Rabbi David Gvirtzman · Kisufim',
  'שיעורי הרב': 'Rabbi’s lessons', 'דוד גבירצמן': 'David Gvirtzman', 'פשוט, לחיות עם השם.': 'Simply, living with Hashem.',
  'חיפוש שיעור או סדרה': 'Search lesson or series', 'חיזוקים קצרים': 'Short clips', 'שיעורי הרב האחרונים': 'Latest lessons', 'לכל השיעורים': 'All lessons',
  'השיעור הבא': 'Next lesson', 'שיעור שבועי': 'Weekly lesson', 'מוצאי שבת': 'Saturday night', 'יום שלישי': 'Tuesday', 'יום רביעי': 'Wednesday',
  'אין שיעור מתוכנן כרגע': 'No lesson scheduled right now', 'הוסף ליומן': 'Add to calendar', 'שיעורים קבועים': 'Fixed lessons',
  'ימים': 'Days', 'שעות': 'Hours', 'דקות': 'Min', 'שניות': 'Sec', 'לחצו לצפייה במסך מלא': 'Tap for full screen', 'עוד חיזוקים': 'More clips',
  'החג היום': 'Holiday today', 'החג מחר': 'Holiday tomorrow', 'עדכונים אחרונים': 'Latest uploads', 'לכל הסרטונים': 'All videos', 'בעוד מקומות': 'Also on',
  'יוטיוב': 'YouTube', 'ספוטיפיי': 'Spotify', 'קול הלשון': 'Kol Halashon', 'וואטסאפ': 'WhatsApp', 'טיקטוק': 'TikTok', 'העלון': 'Newsletter',
  'עלון קרוב השם': 'Kroiv HaShem newsletter', 'עלון „קרוב השם”': '“Kroiv HaShem” newsletter', 'כל הסדרות': 'All series', 'כל השיעורים': 'All lessons',
  'וידאו': 'Video', 'אודיו': 'Audio', 'לפי הסדר (מס׳ שיעור)': 'By lesson number', 'החדשים ביותר': 'Newest first', 'לא נמצאו שיעורים': 'No lessons found',
  'נסו מילה אחרת או נקו את הסינון': 'Try another word or clear the filter', 'סוג תוכן': 'Content type', 'סדרה': 'Series', 'מיון': 'Sort', 'ניקוי': 'Clear', 'שנים': 'Years',
  'סינון סדרות': 'Filter series', 'ליקוטי מוהר״ן': 'Likutey Moharan', 'סיפורי מעשיות': 'Stories', 'שיחות': 'Sichot', 'פרשת השבוע': 'Parasha', 'מועדים': 'Holidays', 'נושאים': 'Topics',
  'מסר יומי': 'Daily message', 'מסר קצר': 'Short message', 'שמעו בדקות הספורות': 'A message in a few minutes', 'כל המסרים': 'All messages',
  'השיעור לא נמצא': 'Lesson not found', 'חזרה': 'Back', 'העתקת קישור': 'Copy link', 'שיתוף': 'Share', 'שיתוף בוואטסאפ': 'Share on WhatsApp',
  'הקישור הועתק': 'Link copied', 'העתיקו את הקישור:': 'Copy the link:', 'לכל הסדרה': 'All in series', 'נגן': 'Play', 'השהה': 'Pause', 'נגן מחדש': 'Replay',
  'אחורה 30 שניות': 'Back 30 seconds', 'אחורה 15 שניות': 'Back 15 seconds', 'קדימה 15 שניות': 'Forward 15 seconds', 'קדימה 30 שניות': 'Forward 30 seconds',
  'מהירות ניגון': 'Playback speed', 'התקדמות': 'Seek', 'נגן את השיעור': 'Play lesson', 'נגן או השהה': 'Play or pause', 'השתקה': 'Mute', 'מסך מלא': 'Full screen',
  'סגירה': 'Close', 'הקודם': 'Previous', 'הבא': 'Next', 'הפודקאסט של כיסופים': 'Kisufim podcast', 'קול הלשון · אודיו': 'Kol Halashon · audio', 'טוען את קובץ השמע…': 'Loading audio…',
  'ההאזנה כאן לא עבדה.': 'Playback failed here.', 'ההאזנה כאן לא עברה.': 'Playback failed here.', 'לשמיעה בספוטיפיי': 'Listen on Spotify', 'לשמיעה בקול הלשון': 'Listen on Kol Halashon',
  'לא מצאנו את קובץ השמע.': 'Audio file not found.', 'לא ניתן להפעיל את הסרטון': 'Could not play the video', 'לא הצלחנו להפעיל את הנגן כאן · נסו שוב': 'Could not start the player · try again',
  'לא הצלחנו לקבוע תזכורת': 'Could not set the reminder', 'קובץ היומן הורד': 'Calendar file downloaded', 'כיסופים הותקן למסך הבית': 'Kisufim was added to your home screen',
  'מעדכן גרסה חדשה…': 'Updating to a new version…', 'הנתונים לא נטענו': 'Could not load the data', 'נסו לרענן את הדף.': 'Try refreshing the page.', 'רענון': 'Refresh',
  'לעמוד השיעור': 'Lesson page', 'הספרים': 'Books', 'הפעילות': 'Activities', 'יצירת קשר': 'Contact', 'מייל לפניות': 'Email', 'קו הטלפון של כיסופים': 'Kisufim phone line',
  'וואטסאפ לפניות': 'WhatsApp office', 'קבוצת וואטסאפ': 'WhatsApp group', 'ערוץ יוטיוב': 'YouTube channel', 'פודקאסט כיסופים': 'Kisufim podcast',
  'שותפות ותרומה': 'Partnership & donations', 'לשותפות בהפצת שיעורי הרב, עריכת השיעורים והדפסת הגיליון:': 'To partner in spreading the lessons:',
  'לנדרים': 'Donate', 'מטרה פלוס': 'Matara Plus', 'כל הקישורים': 'All links', 'אפליקציה והתקדמות': 'App & updates',
  'האתר עובד כאפליקציה: אפשר להוסיף אותו למסך הבית מהתפריט של הדפדפן. איפה שעצרת נשמר לבד במכשיר הזה.': 'The site works as an app: add it to your home screen from the browser menu.',
  'התנתקות': 'Sign out', 'התחברות עם גוגל (אופציונלי)': 'Sign in with Google (optional)', 'החשבון שלי': 'My account', 'כל הזכויות שמורות': 'All rights reserved',
  'שיעור חדש:': 'New lesson:', 'כיסופים · פשוט, לחיות עם השם!': 'Kisufim · simply, living with Hashem!',
  'שיעורי הרב — וידאו, אודיו, חיזוקים קצרים וסדרות, בבית אחד.': 'The Rabbi’s lessons — video, audio, short clips and series, in one place.',
  'שיעור': 'Lesson', 'חיזוק': 'Short clip', 'שיעור קבוע בבני ברק': 'Fixed lesson in Bnei Brak', 'בני ברק': 'Bnei Brak', 'שיעורים כלליים': 'General lessons',
  'אין שיעורים בסוג הזה': 'No lessons of this type', 'הרב דוד גבירצמן - כיסופים': 'Rabbi David Gvirtzman - Kisufim', 'הרשמה שבועית למייל': 'Weekly email signup',
  'התחברות': 'Sign in', 'התחברות / הרשמה': 'Sign in / Sign up', 'שם, אימייל ותאריך הרשמה': 'Name, email and signup date', 'המשך עם אימייל': 'Continue with email',
  'האימייל שלך': 'Your email', 'השם שלך': 'Your name', 'או': 'or', 'לא עכשיו': 'Not now', 'התחברת בהצלחה': 'Signed in', 'נשמרת': 'Saved',
  'כתובת אימייל לא תקינה': 'Invalid email address', 'כניסה עם גוגל לא זמינה כרגע': 'Google sign-in is not available right now',
  'חדש בערוץ': 'New on the channel', 'לערוץ היוטיוב': 'YouTube channel', 'חדש': 'New'
};
const PATTERNS = [
  [/^מס׳ (\d+)$/, 'No. $1'], [/^מס׳ (\d+) · (.+)$/, 'No. $1 · $2'], [/^([\d,]+) שיעורים$/, '$1 lessons'], [/^([\d,]+) חיזוקים$/, '$1 short clips'],
  [/^([\d,]+) סדרות$/, '$1 series'], [/^([\d,]+) סדרות של שיעורי הרב$/, '$1 series'], [/^([\d,]+) סרטונים( · .+)?$/, '$1 clips'],
  [/^([\d,]+) שיעורים · לפי סדר השיעורים$/, '$1 lessons · in lesson order'], [/^([\d,]+) שיעורים · (.+)$/, '$1 lessons · $2'],
  [/^כל ([\d,]+) הסדרות$/, 'All $1 series'], [/^סוף הרשימה · (.+)$/, 'End of list · $1'], [/^סוף הסדרה · (.+)$/, 'End of series · $1'],
  [/^עוד (\d+) ימים$/, 'in $1 days'], [/^לפני (.+) · עוד (\d+) ימים$/, '$2 days to $1'], [/^שיעורי (.+)$/, 'Lessons: $1'], [/^לכל (.+)$/, 'All $1'], [/^עוד ב(.+)$/, 'More from $1'],
  [/^חיפוש: „(.+)”$/, 'Search: “$1”'], [/^סדרה: (.+)$/, 'Series: $1'], [/^מחובר: (.+)$/, 'Signed in: $1'], [/^(.*) · שיעור שבועי$/, '$1 · Weekly lesson'],
  [/^כל השיעורים · כיסופים$/, 'All lessons · Kisufim'], [/^סדרות · כיסופים$/, 'Series · Kisufim'], [/^חיזוקים קצרים · כיסופים$/, 'Short clips · Kisufim'],
  [/^אודות וצור קשר · כיסופים$/, 'About & contact · Kisufim'], [/^כיסופים — שיעורי הרב דוד גבירצמן \| פשוט, לחיות עם השם$/, 'Kisufim — Rabbi David Gvirtzman | Simply, living with Hashem'],
  [/^כיסופים$/, 'Kisufim'], [/^(.+) · כיסופים$/, '$1 · Kisufim']
];
const SKIP = '.ltitle,.sctitle,.tk-title,.pod-title,.feature-title,.ser-name,.lesson-title,.ser-head .page-title,.lser,.feature-series,.tv-cap,.tv-list span,.feature-meta,.about-head h1,.about-role,.about-lead,.panel ul,.panel-note,.panel p,.tk-sub,.pod-sub,.chip,.lesson-sub,.about-head .about-logo';
let lang = 'he';
try { lang = localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'he'; } catch (e) {}
function tr(s) {
  if (!s || !HEB.test(s)) return s;
  if (Object.prototype.hasOwnProperty.call(DICT, s)) return DICT[s];
  for (let i = 0; i < PATTERNS.length; i++) {
    const m = s.match(PATTERNS[i][0]);
    if (m) return PATTERNS[i][1].replace(/\$(\d)/g, (_, k) => (m[+k] == null ? '' : m[+k]));
  }
  return s;
}
function transAttrs(el) {
  ['placeholder', 'aria-label', 'title'].forEach((a) => {
    const v = el.getAttribute && el.getAttribute(a);
    if (v && HEB.test(v)) { const s = v.trim(); const r = tr(s); if (r !== s) el.setAttribute(a, r); }
  });
}
function translateTree(root) {
  if (lang !== 'en' || !root) return;
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
  let n;
  while ((n = walker.nextNode())) {
    const raw = n.nodeValue;
    if (!raw || !HEB.test(raw)) continue;
    const s = raw.trim();
    if (!s) continue;
    const p = n.parentElement;
    if (p) { if (p.closest('script,style,.auth-g')) continue; if (p.closest(SKIP) && !p.closest('.lno')) continue; }
    const r = tr(s);
    if (r !== s) n.nodeValue = raw.replace(s, r);
  }
  const els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[aria-label],[title]') : [];
  for (let i = 0; i < els.length; i++) transAttrs(els[i]);
}
let obs = null, pending = false;
function apply() {
  if (lang !== 'en') return;
  try { document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; } catch (e) {}
  if (obs) obs.disconnect();
  translateTree(document.body);
  if (document.title && HEB.test(document.title)) document.title = tr(document.title.trim());
  const lb = document.getElementById('langBtn');
  if (lb) { lb.textContent = 'עב'; lb.setAttribute('aria-label', 'Switch to Hebrew'); lb.setAttribute('title', 'עברית'); }
  if (obs) obs.observe(document.body, { childList: true, subtree: true, characterData: true });
}
function startObs() {
  if (!('MutationObserver' in window) || obs) return;
  obs = new MutationObserver(() => {
    if (pending || lang !== 'en') return;
    pending = true;
    setTimeout(() => { pending = false; apply(); }, 40);
  });
  obs.observe(document.body, { childList: true, subtree: true, characterData: true });
}
function setLang(l) { lang = (l === 'en') ? 'en' : 'he'; try { localStorage.setItem(LANG_KEY, lang); } catch (e) {} try { location.reload(); } catch (e) {} }
function getUser() { try { return JSON.parse(localStorage.getItem(USER_KEY) || 'null'); } catch (e) { return null; } }
function setUser(u) { try { localStorage.setItem(USER_KEY, JSON.stringify(u)); } catch (e) {} }
function loadGsi() {
  return new Promise((resolve) => {
    if (window.google && window.google.accounts) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client'; s.async = true; s.defer = true;
    s.onload = () => resolve(true); s.onerror = () => resolve(false);
    document.head.appendChild(s);
    setTimeout(() => resolve(!!(window.google && window.google.accounts)), 5000);
  });
}
function decodeJwt(tok) { try { const p = tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'); return JSON.parse(decodeURIComponent(escape(atob(p)))); } catch (e) { return {}; } }
function toast2(msg) { const el = document.getElementById('toast'); if (!el) return; el.textContent = msg; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2400); }
function post(kind, payload) {
  const url = window.KISUFIM_CONFIG && window.KISUFIM_CONFIG.analyticsUrl;
  if (!url) return;
  try {
    const body = JSON.stringify(Object.assign({ kind }, payload));
    if (navigator.sendBeacon && navigator.sendBeacon(url, new Blob([body], { type: 'text/plain;charset=utf-8' }))) return;
    fetch(url, { method: 'POST', mode: 'no-cors', body, keepalive: true }).catch(() => {});
  } catch (e) {}
}
function saveUser(u) {
  setUser(u);
  post('signup', { name: u.name || '', email: u.email || '', at: u.registeredAt });
  document.dispatchEvent(new CustomEvent('kisufim:auth', { detail: u }));
}
function buildAuth() {
  if (document.getElementById('authMask')) return;
  const mask = document.createElement('div');
  mask.className = 'auth-mask'; mask.id = 'authMask'; mask.hidden = true;
  mask.innerHTML = '<div class="auth-box" role="dialog" aria-modal="true" aria-labelledby="authTitle">' +
    '<button type="button" class="auth-x" id="authX" aria-label="סגירה">✕</button>' +
    '<div class="auth-logo"><img src="assets/logo-word-green.webp" alt="כיסופים"></div>' +
    '<h2 class="auth-title" id="authTitle">התחברות / הרשמה</h2>' +
    '<p class="auth-sub">שם, אימייל ותאריך הרשמה</p>' +
    '<div class="auth-g" id="authG"></div>' +
    '<div class="auth-or"><span>או</span></div>' +
    '<form class="auth-form" id="authForm">' +
    '<input class="auth-input" id="authName" type="text" autocomplete="name" placeholder="השם שלך" aria-label="השם שלך">' +
    '<input class="auth-input" id="authEmail" type="email" inputmode="email" autocomplete="email" placeholder="האימייל שלך" aria-label="האימייל שלך" required>' +
    '<button class="btn btn-gold auth-submit" type="submit">המשך עם אימייל</button>' +
    '</form>' +
    '<div class="auth-note" id="authNote"></div>' +
    '<button type="button" class="auth-skip" id="authSkip">לא עכשיו</button>' +
    '</div>';
  document.body.appendChild(mask);
  const close = () => { mask.hidden = true; try { localStorage.setItem(DISMISS_KEY, '1'); } catch (e) {} };
  mask.addEventListener('click', (e) => { if (e.target === mask) close(); });
  document.getElementById('authX').addEventListener('click', close);
  document.getElementById('authSkip').addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !mask.hidden) close(); });
  document.getElementById('authForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = (document.getElementById('authName').value || '').trim();
    const v = (document.getElementById('authEmail').value || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) { document.getElementById('authNote').textContent = 'כתובת אימייל לא תקינה'; return; }
    saveUser({ name: name || v.split('@')[0], email: v, registeredAt: new Date().toISOString(), via: 'email' });
    toast2('נשמרת');
    close();
  });
  const gid = window.KISUFIM_CONFIG && window.KISUFIM_CONFIG.googleClientId;
  if (gid) {
    loadGsi().then((ok) => {
      if (!ok || !window.google || !google.accounts) return;
      try {
        google.accounts.id.initialize({ client_id: gid, callback: (res) => {
          const p = decodeJwt(res && res.credential);
          saveUser({ name: p.name || p.email || '', email: p.email || '', picture: p.picture || '', sub: p.sub || '', registeredAt: new Date().toISOString(), via: 'google' });
          toast2('התחברת בהצלחה'); close();
        } });
        google.accounts.id.renderButton(document.getElementById('authG'), { theme: 'outline', size: 'large', text: 'continue_with', shape: 'pill', width: 280 });
      } catch (e) {}
    });
  } else {
    document.getElementById('authNote').textContent = 'כניסה עם גוגל לא זמינה כרגע';
  }
}
function openAuth() { buildAuth(); const m = document.getElementById('authMask'); if (m) { m.hidden = false; const n = document.getElementById('authNote'); if (n) n.textContent = ''; } }
function initAuth() {
  const btn = document.getElementById('authBtn');
  if (btn) btn.addEventListener('click', openAuth);
  if (getUser()) return;
  let dismissed = false;
  try { dismissed = !!localStorage.getItem(DISMISS_KEY); } catch (e) {}
  if (dismissed) return;
  const arm = () => { if (getUser()) return; setTimeout(() => { if (!getUser() && !document.getElementById('tk')) openAuth(); }, 2600); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arm);
  else arm();
}
window.KI_ANALYTICS = {
  view(row, src) {
    try {
      if (!row || !row.id) return;
      if (sessionStorage.getItem('ki_v:' + row.id)) return;
      sessionStorage.setItem('ki_v:' + row.id, '1');
      const u = getUser();
      post('view', { id: row.id, si: row.series || '', title: row.title || '', src: src == null ? 0 : src, lang, user: u && u.email ? u.email : '', at: new Date().toISOString() });
    } catch (e) {}
  }
};
function initLang() {
  const lb = document.getElementById('langBtn');
  if (lb) lb.addEventListener('click', () => setLang(lang === 'en' ? 'he' : 'en'));
  if (lang === 'en') { try { document.documentElement.lang = 'en'; document.documentElement.dir = 'ltr'; } catch (e) {} }
  startObs(); apply();
}
window.KI18N = { get lang() { return lang; }, tr, apply, openAuth };
const start = () => { initLang(); initAuth(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
})();
