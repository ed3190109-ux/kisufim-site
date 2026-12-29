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
      '  /* תאריך יחסי לאחרונה: היום / לפני יום אחד / לפני 3 ימים */',
      '  const _hd = heDate;',
      '  const _day = (iso) => { const d = new Date(iso.length <= 10 ? iso + \'T12:00:00\' : iso); return isNaN(d) ? null : d; };',
      '  const _diff = (iso) => { const d = _day(iso); if (!d) return null; const a = new Date(); a.setHours(0,0,0,0); const b = new Date(d); b.setHours(0,0,0,0); return Math.round((a - b) / 86400000); };',
      '  const _fresh = (iso) => { const n = _diff(iso); return n !== null && n >= 0 && n <= 14; };',
      '  heDate = (iso) => {',
      '    if (!iso || isEn()) return _hd(iso);',
      '    const n = _diff(iso);',
      '    if (n === null || n < 0 || n > 14) return _hd(iso);',
      '    if (n === 0) return \'לפני פחות מיום\';',
      '    if (n === 1) return \'לפני יום אחד\';',
      '    if (n === 2) return \'לפני יומיים\';',
      '    return \'לפני \' + n + \' ימים\';',
      '  };',
      '  /* תווית חדש על מה שעלה ביממה האחרונה */',
      '  const st = document.createElement(\'style\');',
      '  st.textContent = \'.nv-badge{position:absolute;top:8px;inset-inline-start:8px;background:#c9a227;color:#1b1b10;font:600 11px/1 Rubik,sans-serif;padding:4px 8px;border-radius:99px;z-index:3}\';',
      '  document.head.appendChild(st);',
      '  const _lc = lessonCard;',
      '  lessonCard = (r, i) => { const h = _lc(r, i); if (_diff(r.date) !== null && _diff(r.date) <= 1) return h.replace(\'<span class="lthumb">\', \'<span class="lthumb"><span class="nv-badge">חדש</span>\'); return h; };',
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
    if (app) app.innerHTML = '<div style="padding:70px 20px;text-align:center;font-family:system-ui,sans-serif;color:#3c4e45"><b style="font-size:18px;display:block;margin-bottom:10px">האתר לא נטען כרגע</b>נסו לרענן את הדף.<br><br><button onclick="location.reload()" style="padding:9px 18px;border-radius:99px;border:0;background:#16543c;color:#fff;font:inherit">רענון</button></div>';
  }
})();
