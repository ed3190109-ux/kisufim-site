/* כיסופים — טוען את קוד האתר מפרקיו ומפעיל אותם יחד. */
(async () => {
  try {
    const N = 7;
    const texts = await Promise.all(Array.from({ length: N }, (_, i) => fetch('assets/app.v3.p' + (i + 1) + '.js?v=11').then((r) => { if (!r.ok) throw new Error('part ' + (i + 1) + ' ' + r.status); return r.text(); })));
    const PATCH = [
      '',
      ';(() => {',
      '  /* שיעור חדש בלי אורך עדיין — שיופיע ברשימת האחרונים */',
      '  latestLessons = (n = 6) => S.catalog.filter((r) => !isShort(r) && ((r.dur || 0) > 120 || !r.dur)).sort((a, b) => String(b.date || \'\').localeCompare(String(a.date || \'\')) || a.ord - b.ord).slice(0, n);',
      '  /* תאריכים יחסיים לאחרונה */',
      '  const _diff = (iso) => { if (!iso) return null; const d = new Date(iso.length <= 10 ? iso + \'T12:00:00\' : iso); if (isNaN(d)) return null; const a = new Date(); a.setHours(0,0,0,0); const b = new Date(d); b.setHours(0,0,0,0); return Math.round((a - b) / 86400000); };',
      '  const relDate = (iso) => { const n = _diff(iso); if (n === null || n < 0 || n > 14) return null; if (n === 0) return \'לפני פחות מיום\'; if (n === 1) return \'לפני יום אחד\'; if (n === 2) return \'לפני יומיים\'; return \'לפני \' + n + \' ימים\'; };',
      '  const st = document.createElement(\'style\');',
      '  st.textContent = \'.nv-badge{position:absolute;top:8px;inset-inline-start:8px;background:#c9a227;color:#1b1b10;font:600 11px/1 Rubik,sans-serif;padding:4px 8px;border-radius:99px;z-index:3}\';',
      '  document.head.appendChild(st);',
      '  const _lc = lessonCard;',
      '  lessonCard = (r, i) => {',
      '    let h = _lc(r, i);',
      '    const rel = r && r.date ? relDate(r.date) : null;',
      '    if (rel) { const old = heDate(r.date); if (old) h = h.split(esc(old)).join(esc(rel)); }',
      '    const n = r && r.date ? _diff(r.date) : null;',
      '    if (n !== null && n <= 1) h = h.replace(\'<span class="lthumb">\', \'<span class="lthumb"><span class="nv-badge">חדש</span>\');',
      '    return h;',
      '  };',
      '  const mark = () => {',
      '    /* להסיר תיבות שנכפלו לצד הספירה לאחור (רק 4 מותרות) */',
      '    document.querySelectorAll(\'#app .countdown\').forEach((c) => {',
      '      const boxes = c.querySelectorAll(\':scope > .cd-box\');',
      '      for (let i = 4; i < boxes.length; i++) boxes[i].remove();',
      '    });',
      '    const a = document.querySelector(\'#app .feature\');',
      '    if (a) {',
      '      const b = a.querySelector(\'.feature-meta\');',
      '      const id = decodeURIComponent((a.getAttribute(\'href\') || \'\').split(\'/\').pop() || \'\');',
      '      const r = S.byId.get(id) || S.byId.get(\'y\' + id);',
      '      if (b && r && r.date) { const rel = relDate(r.date); const old = heDate(r.date); if (rel && old && b.textContent.includes(old)) b.textContent = b.textContent.replace(old, rel); }',
      '    }',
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
