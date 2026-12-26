/* כיסופים — טוען את קוד האתר מפרקיו ומפעיל אותם יחד. */
(async () => {
  try {
    const N = 6;
    const texts = await Promise.all(Array.from({ length: N }, (_, i) => fetch('assets/app.v3.p' + (i + 1) + '.js?v=7').then((r) => { if (!r.ok) throw new Error('part ' + (i + 1) + ' ' + r.status); return r.text(); })));
    (new Function(texts.join('')))();
  } catch (e) {
    const app = document.getElementById('app');
    if (app) app.innerHTML = '<div style="padding:70px 20px;text-align:center;font-family:system-ui,sans-serif;color:#3c4e45"><b style="font-size:18px;display:block;margin-bottom:10px">האתר לא נטען כרגע</b>נסו לרענן את הדף.<br><br><button onclick="location.reload()" style="padding:9px 18px;border-radius:99px;border:0;background:#16543c;color:#fff;font:inherit">רענון</button></div>';
  }
})();
