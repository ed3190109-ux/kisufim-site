/* כיסופים — טוען את קוד האתר משלושת חלקיו (assets/app.part1-3.js) ומפעיל אותם יחד. */
(async () => {
  try {
    const texts = await Promise.all([1, 2, 3].map((n) => fetch('assets/app.part' + n + '.js?v=2').then((r) => { if (!r.ok) throw new Error('part ' + n + ' ' + r.status); return r.text(); })));
    (new Function(texts.join('')))();
  } catch (e) {
    const app = document.getElementById('app');
    if (app) app.innerHTML = '<div style="padding:70px 20px;text-align:center;font-family:system-ui,sans-serif;color:#3c4e45"><b style="font-size:18px;display:block;margin-bottom:10px">האתר לא נטען כרגע</b>נסו לרענן את הדף.<br><br><button onclick="location.reload()" style="padding:9px 18px;border-radius:99px;border:0;background:#175f43;color:#fff;font:inherit">רענון</button></div>';
  }
})();
