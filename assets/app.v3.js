/* כיסופים — טוען את קוד האתר מפרקיו ומפעיל אותם יחד. */
(async () => {
  try {
    const N = 7;
    const texts = await Promise.all(Array.from({ length: N }, (_, i) => fetch('assets/app.v3.p' + (i + 1) + '.js?v=10').then((r) => { if (!r.ok) throw new Error('part ' + (i + 1) + ' ' + r.status); return r.text(); })));
    const PATCH = [
      '',
      ';(() => {',
      '  /* שיעור חדש בלי אורך עדיין — שיופיע ברשימת האחרונים */',
      '  latestLessons = (n = 6) => S.catalog.filter((r) => !isShort(r) && ((r.dur || 0) > 120 || !r.dur)).sort((a, b) => String(b.date || \'\').localeCompare(String(a.date || \'\')) || a.ord - b.ord).slice(0, n);',
      '  /* בעברית לא מציגים חיזוקים באנגלית */',
      '  const _hs = hebrewShorts;',
      '  hebrewShorts = () => _hs().filter((r) => isEn() || S.series[r.si] !== \'שיעורים באנגלית\');',
      '  /* תווית "שיעור חדש" על השיעור האחרון */',
      '  const mark = () => {',
      '    const f = document.querySelector(\'#app .feature .feature-media\');',
      '    if (!f || f.querySelector(\'.new-badge\')) return;',
      '    const s = document.createElement(\'span\');',
      '    s.className = \'new-badge\';',
      '    s.textContent = \'שיעור חדש\';',
      '    s.style.cssText = \'position:absolute;top:10px;inset-inline-start:10px;background:#c9a227;color:#1b1b10;font:600 12px/1 Rubik,sans-serif;padding:5px 9px;border-radius:99px;z-index:2\';',
      '    f.appendChild(s);',
      '  };',
      '  const mo = new MutationObserver(mark);',
      '  const boot = () => { mo.observe(document.getElementById(\'app\') || document.body, { childList: true, subtree: true }); mark(); };',
      '  if (document.readyState === \'loading\') document.addEventListener(\'DOMContentLoaded\', boot); else boot();',
      '})();'
    ].join('\n');
    (new Function(texts.join('') + PATCH))();
  } catch (e) {
    const app = document.getElementById('app');
    if (app) app.innerHTML = '<div style="padding:70px 20px;text-align:center;font-family:system-ui,sans-serif;color:#3c4e45"><b style="font-size:18px;display:block;margin-bottom:10px">האתר לא נטען כרגע</b>נסו לרענן את הסק.<br><br><button onclick="location.reload()" style="padding:9px 18px;border-radius:99px;border:0;background:#16543c;color:#fff;font:inherit">רענון</button></div>';
  }
})();
