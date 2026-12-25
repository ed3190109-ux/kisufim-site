"_blank" rel="noopener"><span class="pi wa">${ICON.wa}</span><span><b>\u05e7\u05d1\u05d5\u05e6\u05ea \u05d5\u05d5\u05d0\u05d8\u05e1\u05d0\u05e4</b><small>\u05e2\u05d3\u05db\u05d5\u05e0\u05d9\u05dd \u05d5\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd</small></span></a>
</div>
</section>
<footer class="foot">
<span><b>\u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd</b> \u00b7 \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9 \u05d4\u05e8\u05d1 \u05d3\u05d5\u05d3 \u05d2\u05d1\u05d9\u05e8\u05e6\u05de\u05df \u00b7 \u05e4\u05e9\u05d5\u05d8, \u05dc\u05d7\u05d9\u05d5\u05ea \u05e2\u05dd \u05d4\u05e9\u05dd</span>
<span><a href="#/about">\u05d0\u05d5\u05d3\u05d5\u05ea \u05d5\u05e6\u05d5\u05e8 \u05e7\u05e9\u05e8</a> \u00b7 <a href="${NEWS_URL}" target="_blank" rel="noopener">\u05e2\u05dc\u05d5\u05df \u05e7\u05e8\u05d5\u05d1 \u05d4\u05e9\u05dd</a></span>
</footer>
</div>`;
const hs = $('#heroSearch');
if (hs) hs.addEventListener('submit', (e) => {
e.preventDefault();
const q = (new FormData(hs).get('q') || '').toString().trim();
location.hash = '#/lessons' + (q ? '?q=' + encodeURIComponent(q) : '');
});
$('#icsBtn')?.addEventListener('click', downloadIcs);
if (nl) {
const when = $('#nextWhen');
if (when) when.textContent = `${nl.slot === 'sat' ? '\u05de\u05d5\u05e6\u05d0\u05d9 \u05e9\u05d1\u05ea' : nl.slot === 'tue' ? '\u05d9\u05d5\u05dd \u05e9\u05dc\u05d9\u05e9\u05d9' : heDays[nl.dt.getDay()]} \u00b7 ${nl.date.split('-').reverse().join('.')} \u00b7 ${nl.time}${nl.sub ? ' \u00b7 ' + nl.sub : ''}`;
const tick = () => {
const elD = $('#cdD'); if (!elD) return;
let diff = nl.dt.getTime() - Date.now();
if (diff < 0) diff = 0;
const d = Math.floor(diff / 86400000), h = Math.floor((diff % 86400000) / 3600000), m = Math.floor((diff % 3600000) / 60000), s = Math.floor((diff % 60000) / 1000);
elD.textContent = d; $('#cdH').textContent = h; $('#cdM').textContent = m; $('#cdS').textContent = s;
};
tick(); S.timers.push(setInterval(tick, 1000));
}
mountTV();
}
function mountTV() {
const items = S.rows.filter((r) => r.src === 0 && !isShort(r)).slice(0, 10);
const screen = $('#tvScreen'), list = $('#tvList');
if (!screen || !items.length) return;
let idx = 0;
const renderScreen = () => {
const r = items[idx];
screen.innerHTML = `<a href="#/lesson/${encodeURIComponent(r.id)}?play=1">
${r.yt ? `<img src="${thumbUrl(r)}" alt="" onerror="this.style.display='none'">` : ''}
<span class="tv-grad"></span>
<span class="tv-title">${esc(r.title)}</span>
<span class="tv-prog"><i style="animation-duration:${items.length > 1 ? 6 : 0}s"></i></span>
</a>`;
$$('.tv-item', list).forEach((el, i) => el.classList.toggle('on', i === idx));
};
list.innerHTML = items.map((r, i) => `<a class="tv-item" href="#/lesson/${encodeURIComponent(r.id)}?play=1" data-tv="${i}">
${r.yt ? `<img src="${thumbUrl(r)}" alt="" loading="lazy" onerror="this.style.display='none'">` : '<span style="width:64px;height:38px;border-radius:9px;background:#0a5c3f"></span>'}
<span>${esc(r.title)}</span></a>`).join('');
renderScreen();
let paused = false;
const box = $('#tvBox');
box.addEventListener('mouseenter', () => { paused = true; });
box.addEventListener('mouseleave', () => { paused = false; });
S.tvTimer = setInterval(() => {
if (paused || !document.body.contains(screen)) return;
idx = (idx + 1) % items.length; renderScreen();
}, 6000);
S.timers.push(S.tvTimer);
}
function libParseHash() {
const h = location.hash || '';
const qi = h.indexOf('?');
const p = new URLSearchParams(qi >= 0 ? h.slice(qi + 1) : '');
S.lib.q = p.get('q') || '';
S.lib.src = p.get('src') || 'all';
S.lib.series = p.has('s') ? parseInt(p.get('s'), 10) : -1;
S.lib.sort = p.get('sort') || 'new';
S.lib.resume = p.get('resume') === '1';
}
function libFiltered() {
const q = norm(S.lib.q);
const words = q.split(' ').filter(Boolean);
const prog = getProgress();
let list = S.rows.filter((r) => {
if (S.lib.src === 'yt' && r.src !== 0) return false;
if (S.lib.src === 'sp' && r.src !== 1) return false;
if (S.lib.src === 'kh' && r.src !== 2) return false;
if (S.lib.series >= 0 && r.si !== S.lib.series) return false;
if (S.lib.resume && !prog[r.id]) return false;
if (words.length && !words.every((w) => r.raw.includes(w))) return false;
return true;
});
if (S.lib.resume) {
list.sort((a, b) => (prog[b.id]?.ts || 0) - (prog[a.id]?.ts || 0));
} else if (S.lib.sort === 'series') {
list.sort((a, b) => a.si - b.si || (a.num || 0) - (b.num || 0) || String(b.date).localeCompare(String(a.date)));
} else {
list.sort((a, b) => {
const da = a.date || '', db = b.date || '';
if (da && db) return db.localeCompare(da) || a.ord - b.ord;
if (da) return -1;
if (db) return 1;
return a.ord - b.ord;
});
}
return list;
}
function renderLibrary() {
const opts = S.series.map((name, i) => `<option value="${i}" ${i === S.lib.series ? 'selected' : ''}>${esc(name)}</option>`).join('');
$('#app').innerHTML = `
<div class="wrap">
<div class="lib-head">
<div class="searchbox">
<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
<input id="libQ" type="search" placeholder="\u05d7\u05d9\u05e4\u05d5\u05e9 \u05e9\u05d9\u05e2\u05d5\u05e8, \u05e1\u05d3\u05e8\u05d4 \u05d0\u05d5 \u05e0\u05d5\u05e9\u05d0\u2026" value="${esc(S.lib.q)}" aria-label="\u05d7\u05d9\u05e4\u05d5\u05e9 \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd" autocomplete="off">
<button class="clear ${S.lib.q ? 'show' : ''}" id="libClear" type="button" aria-label="\u05e0\u05d9\u05e7\u05d5\u05d9">\u2715</button>
</div>
<div class="filters">
<div class="seg" role="tablist" aria-label="\u05e1\u05d5\u05d2 \u05ea\u05d5\u05db\u05df">
<button type="button" data-src="all" class="${S.lib.src === 'all' ? 'on' : ''}">\u05d4\u05db\u05dc</button>
<button type="button" data-src="yt" class="${S.lib.src === 'yt' ? 'on' : ''}">\u05d5\u05d9\u05d3\u05d0\u05d5</button>
<button type="button" data-src="sp" class="${S.lib.src === 'sp' ? 'on' : ''}">\u05e4\u05d5\u05d3\u05e7\u05d0\u05e1\u05d8</button>
<button type="button" data-src="kh" class="${S.lib.src === 'kh' ? 'on' : ''}">\u05e7\u05d5\u05dc \u05d4\u05dc\u05e9\u05d5\u05df</button>
</div>
<select class="sel" id="libSeries" aria-label="\u05e1\u05d3\u05e8\u05d4">
<option value="-1">\u05db\u05dc \u05d4\u05e1\u05d3\u05e8\u05d5\u05ea</option>${opts}
</select>
<select class="sel" id="libSort" aria-label="\u05de\u05d9\u05d5\u05df">
<option value="new" ${S.lib.sort === 'new' ? 'selected' : ''}>\u05d4\u05d7\u05d3\u05e9\u05d9\u05dd \u05d1\u05d9\u05d5\u05ea\u05e8</option>
<option value="series" ${S.lib.sort === 'series' ? 'selected' : ''}>\u05dc\u05e4\u05d9 \u05e1\u05d3\u05e8\u05d4</option>
</select>
</div>
</div>
<div class="lib-count" id="libCount"></div>
<div class="grid" id="libGrid"></div>
<div class="load-more" id="libMore"></div>
</div>`;
const qEl = $('#libQ');
let qT = null;
qEl.addEventListener('input', () => {
clearTimeout(qT);
qT = setTimeout(() => {
S.lib.q = qEl.value;
$('#libClear').classList.toggle('show', !!S.lib.q);
updateLibHash();
paintLibrary();
}, 160);
});
$('#libClear').addEventListener('click', () => { qEl.value = ''; S.lib.q = ''; $('#libClear').classList.remove('show'); updateLibHash(); paintLibrary(); qEl.focus(); });
$$('.seg button').forEach((b) => b.addEventListener('click', () => {
S.lib.src = b.dataset.src;
$$('.seg button').forEach((x) => x.classList.toggle('on', x === b));
updateLibHash(); paintLibrary();
}));
$('#libSeries').addEventListener('change', (e) => { S.lib.series = parseInt(e.target.value, 10); updateLibHash(); paintLibrary(); });
$('#libSort').addEventListener('change', (e) => { S.lib.sort = e.target.value; updateLibHash(); paintLibrary(); });
if (S._libObs) S._libObs.disconnect();
S._libObs = new IntersectionObserver((ents) => { if (ents.some((e) => e.isIntersecting)) loadMoreLib(); }, { rootMargin: '600px' });
S._libObs.observe($('#libMore'));
paintLibrary();
}
function updateLibHash() {
const p = new URLSearchParams();
if (S.lib.q) p.set('q', S.lib.q);
if (S.lib.src !== 'all') p.set('src', S.lib.src);
if (S.lib.series >= 0) p.set('s', S.lib.series);
if (S.lib.sort !== 'new') p.set('sort', S.lib.sort);
if (S.lib.resume) p.set('resume', '1');
history.replaceState(null, '', '#/lessons' + (p.toString() ? '?' + p.toString() : ''));
}
function paintLibrary() {
S.lib.list = libFiltered();
S.lib.rendered = 0;
$('#libGrid').innerHTML = '';
$('#libCount').innerHTML = `<b>${num(S.lib.list.length)}</b> \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd${S.lib.q ? ' \u00b7 \u05d7\u05d9\u05e4\u05d5\u05e9: \u201e' + esc(S.lib.q) + '\u201d' : ''}${S.lib.series >= 0 ? ' \u00b7 \u05e1\u05d3\u05e8\u05d4: ' + esc(S.series[S.lib.series]) : ''}${S.lib.resume ? ' \u00b7 \u05de\u05de\u05e9\u05d9\u05db\u05d9\u05dd \u05de\u05d0\u05d9\u05e4\u05d4 \u05e9\u05d0\u05d7\u05d6\u05ea' : ''}`;
loadMoreLib();
}
function loadMoreLib() {
const grid = $('#libGrid'); if (!grid) return;
const CH = 24;
const slice = S.lib.list.slice(S.lib.rendered, S.lib.rendered + CH);
if (!slice.length) {
if (!S.lib.list.length) grid.innerHTML = `<div class="empty" style="grid-column:1/-1"><b>\u05dc\u05d0 \u05e0\u05de\u05e6\u05d0\u05d5 \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd</b>\u05e0\u05e1\u05d5 \u05de\u05d9\u05dc\u05d4 \u05d0\u05d7\u05e8\u05ea, \u05d0\u05d5 \u05e0\u05e7\u05d5 \u05d0\u05ea \u05d4\u05e1\u05d9\u05e0\u05d5\u05df</div>`;
const more = $('#libMore'); if (more) more.innerHTML = S.lib.list.length ? `<span style="color:var(--muted);font-size:13px">\u05e1\u05d5\u05e3 \u05d4\u05e8\u05e9\u05d9\u05de\u05d4 \u00b7 ${num(S.lib.list.length)} \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd</span>` : '';
if (S._libObs) S._libObs.disconnect();
return;
}
grid.insertAdjacentHTML('beforeend', slice.map((r, i) => lessonCard(r, i)).join(''));
S.lib.rendered += slice.length;
if (S.lib.rendered >= S.lib.list.length) {
const more = $('#libMore'); if (more) more.innerHTML = `<span style="color:var(--muted);font-size:13px">\u05e1\u05d5\u05e3 \u05d4\u05e8\u05e9\u05d9\u05de\u05d4 \u00b7 ${num(S.lib.list.length)} \u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd</span>`;
if (S._libObs) S._libObs.disconnect();
}
}
const CATS = [
['all', '\u05d4\u05db\u05dc'], ['lm', '\u05dc\u05d9\u05e7\u05d5\u05d8\u05d9 \u05de\u05d5\u05d4\u05e8\u05f4\u05df'], ['stories', '\u05e1\u05d9\u05e4\u05d5\u05e8\u05d9 \u05de\u05e2\u05e9\u05d9\u05d5\u05ea'], ['sichot', '\u05e9\u05d9\u05d7\u05d5\u05ea \u05d4\u05e8\u05f4\u05df'],
['parasha', '\u05e4\u05e8\u05e9\u05ea \u05d4\u05e9\u05d1\u05d5\u05e2'], ['moed', '\u05de\u05d5\u05e2\u05d3\u05d9\u05dd'], ['chizuk', '\u05d7\u05d9\u05d6\u05d5\u05e7\u05d9\u05dd'], ['topics', '\u05e0\u05d5\u05e9\u05d0\u05d9\u05dd'], ['en', '\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05d1\u05d0\u05e0\u05d2\u05dc\u05d9\u05ea']
];
const MOADIM = ['\u05d7\u05e0\u05d5\u05db\u05d4', '\u05e4\u05e1\u05d7', '\u05e8\u05d0\u05e9 \u05d4\u05e9\u05e0\u05d4', '\u05d9\u05d5\u05dd \u05db\u05d9\u05e4\u05d5\u05e8', '\u05e4\u05d5\u05e8\u05d9\u05dd', '\u05e1\u05d5\u05db\u05d5\u05ea', '\u05e9\u05d1\u05d5\u05e2\u05d5\u05ea', '\u05d1\u05d9\u05df \u05d4\u05de\u05e6\u05e8\u05d9\u05dd \u05d5\u05e9\u05dc\u05d5\u05e9\u05ea \u05d4\u05e9\u05d1\u05d5\u05e2\u05d5\u05ea', '\u05e1\u05e4\u05d9\u05e8\u05ea \u05d4\u05e2\u05d5\u05de\u05e8', '\u05dc\u05f4\u05d2 \u05d1\u05e2\u05d5\u05de\u05e8', '\u05d8\u05f4\u05d5 \u05d1\u05e9\u05d1\u05d8', '\u05ea\u05e9\u05e2\u05d4 \u05d1\u05d0\u05d1', '\u05e9\u05de\u05d7\u05ea \u05ea\u05d5\u05e8\u05d4', '\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9 \u05d4\u05db\u05e0\u05d4', '\u05d4\u05d9\u05dc\u05d5\u05dc\u05d5\u05ea', '\u05d4\u05ea\u05d5\u05d5\u05e2\u05d3\u05d5\u05ea'];
function catOf(name) {
if (/^\u05ea\u05d5\u05e8\u05d4 /.test(name) || name === '\u05dc\u05d9\u05e7\u05d5\u05d8\u05d9 \u05de\u05d5\u05d4\u05e8\u05f4\u05df') return 'lm';
if (/^\u05de\u05e2\u05e9\u05d4 /.test(name) || ['\u05e9\u05d9\u05d7\u05d5\u05ea \u05e9\u05de\u05d0\u05d7\u05d5\u05e8\u05d9 \u05d4\u05de\u05e2\u05e9\u05d9\u05d5\u05ea', '\u05de\u05e2\u05e9\u05d9\u05d5\u05ea \u05e7\u05e6\u05e8\u05d5\u05ea', '\u05e1\u05d9\u05e4\u05d5\u05e8\u05d9 \u05de\u05e2\u05e9\u05d9\u05d5\u05ea'].includes(name)) return 'stories';
if (name === '\u05e9\u05d9\u05d7\u05d5\u05ea \u05d4\u05e8\u05f4\u05df') return 'sichot';
if (name === '\u05e4\u05e8\u05e9\u05ea \u05d4\u05e9\u05d1\u05d5\u05e2') return 'parasha';
if (MOADIM.includes(name)) return 'moed';
if (['\u05de\u05e1\u05e8 \u05d9\u05d5\u05de\u05d9', '\u05de\u05e1\u05e8 \u05e7\u05e6\u05e8', '\u05e7\u05e6\u05e8\u05e6\u05e8\u05d9\u05dd'].includes(name)) return 'chizuk';
if (name === '\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05d1\u05d0\u05e0\u05d2\u05dc\u05d9\u05ea') return 'en';
return 'topics';
}
function renderSeries() {
const counts = S.series.map((n, i) => ({ i, n, c: S.rowCounts[i] || 0, cat: catOf(n) }));
counts.sort((a, b) => b.c - a.c);
$('#app').innerHTML = `
<div class="wrap">
<div class="sec" style="margin-top:16px">
<div class="sec-head">
<span class="ico ico-blue">${ICON.grid}</span>
<h2>\u05db\u05dc \u05d4\u05e1\u05d3\u05e8\u05d5\u05ea</h2>
<span class="chip">${num(S.series.length)} \u05e1\u05d3\u05e8\u05d5\u05ea</span>
</div>
<div class="searchbox" style="max-width:440px;margin-bottom:12px">
<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
<input id="serQ" type="search" placeholder="\u05e1\u05d9\u05e0\u05d5\u05df \u05e1\u05d3\u05e8\u05d5\u05ea\u2026" aria-label="\u05e1\u05d9\u05e0\u05d5\u05df \u05e1\u05d3\u05e8\u05d5\u05ea" autocomplete="off">
</div>
<div class="filters" id="serCats" role="tablist" aria-label="\u05e7\u05d8\u05d2\u05d5\u05e8\u05d9\u05d5\u05ea \u05e0\u05d5\u05e9\u05d0">
${CATS.map(([k, label], i) => `<button type="button" class="chip ${i === 0 ? '' : 'chip-ghost'}" data-cat="${k}">${esc(label)}</button>`).join('')}
</div>
<div class="series-grid" id="serGrid" style="margin-top:14px">${counts.map((x, k) => seriesCard(x.i, k)).join('')}</div>
</div>
</div>`;
let curCat = 'all';
const applyFilter = () => {
const q = norm($('#serQ')?.value || '');
$$('#serGrid .ser-card').forEach((card, k) => {
const x = counts[k];
const okCat = curCat === 'all' || x.cat === curCat;
const okQ = !q || norm(x.n).includes(q);
card.style.display = okCat && okQ ? '' : 'none';
});
};
$('#serQ')?.addEventListener('input', applyFilter);
$$('#serCats button').forEach((b) => b.addEventListener('click', () => {
curCat = b.dataset.cat;
$$('#serCats button').forEach((x) => { x.classList.toggle('chip-ghost', x !== b); });
applyFilter();
}));
}
function renderChizuk() {
const shorts = S.rows.filter((r) => r.src === 0 && isShort(r));
const daily = S.rows.filter((r) => r.src === 2 && (r.series === '\u05de\u05e1\u05e8 \u05d9\u05d5\u05de\u05d9' || r.series === '\u05de\u05e1\u05e8 \u05e7\u05e6\u05e8'));
const heShort = shorts.filter((r) => /[\u0590-\u05FF]/.test(r.title));
const enShort = shorts.filter((r) => !/[\u0590-\u05FF]/.test(r.title));
$('#app').innerHTML = `
<div class="wrap">
<div class="sec" style="margin-top:18px">
<div class="sec-head">
<span class="ico ico-coral">${ICON.bolt}</span>
<h2>\u05d7\u05d9\u05d6\u05d5\u05e7\u05d9\u05dd \u05e7\u05e6\u05e8\u05d9\u05dd</h2>
<span class="chip">${num(shorts.length)} \u05e1\u05e8\u05d8\u05d5\u05e0\u05d9\u05dd</span>
</div>
<p style="color:var(--muted);font-size:14px;margin-bottom:14px">\u05de\u05e9\u05d4\u05d5 \u05e7\u05e6\u05e8 \u05dc\u05d7\u05d9\u05d6\u05d5\u05e7 \u05dc\u05d9\u05d5\u05dd \u2014 \u05dc\u05d5\u05d7\u05e6\u05d9\u05dd \u05d5\u05e6\u05d5\u05e4\u05d9\u05dd.</p>
<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(148px,1fr))">
${heShort.map((r, i) => shortCard(r, i)).join('')}
</div>
</div>
${enShort.length ? `
<div class="sec">
<div class="sec-head">
<span class="ico ico-violet">${ICON.bolt}</span>
<h2>Short clips \u00b7 English</h2>
</div>
<div class="grid" style="grid-template-columns:repeat(auto-fill,minmax(148px,1fr))">
${enShort.map((r, i) => shortCard(r, i)).join('')}
</div>
</div>` : ''}
${daily.length ? `
<div class="sec">
<div class="sec-head">
<span class="ico ico-gold">${ICON.kh}</span>
<h2>\u05de\u05e1\u05e8 \u05d9\u05d5\u05de\u05d9 \u00b7 \u05d0\u05d5\u05d3\u05d9\u05d5</h2>
<span class="chip">${num(daily.length)} \u05de\u05e1\u05e8\u05d9\u05dd</span>
</div>
<div class="grid">${daily.slice(0, 24).map((r, i) => lessonCard(r, i)).join('')}</div>
<div class="load-more"><a class="btn btn-ghost btn-sm" href="#/lessons?s=${S.series.indexOf('\u05de\u05e1\u05e8 \u05d9\u05d5\u05de\u05d9')}">\u05dc\u05db\u05dc \u05d4\u05de\u05e1\u05e8\u05d9\u05dd</a></div>
</div>` : ''}
<footer class="foot"><span><b>\u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd</b> \u00b7 \u05e4\u05e9\u05d5\u05d8, \u05dc\u05d7\u05d9\u05d5\u05ea \u05e2\u05dd \u05d4\u05e9\u05dd</span></footer>
</div>`;
}
function bookFor(r) {
if (/^\u05ea\u05d5\u05e8\u05d4 /.test(r.series)) return { book: '\u05dc\u05d9\u05e7\u05d5\u05d8\u05d9 \u05de\u05d5\u05d4\u05e8\u05f4\u05df', ref: r.series };
if (/^\u05de\u05e2\u05e9\u05d4 /.test(r.series)) return { book: '\u05e1\u05d9\u05e4\u05d5\u05e8\u05d9 \u05de\u05e2\u05e9\u05d9\u05d5\u05ea', ref: r.series };
if (r.series === '\u05e9\u05d9\u05d7\u05d5\u05ea \u05d4\u05e8\u05f4\u05df') return { book: '\u05e9\u05d9\u05d7\u05d5\u05ea \u05d4\u05e8\u05f4\u05df', ref: '' };
if (r.series === '\u05e1\u05e4\u05e8 \u05d4\u05de\u05d9\u05d3\u05d5\u05ea') return { book: '\u05e1\u05e4\u05e8 \u05d4\u05de\u05d9\u05d3\u05d5\u05ea', ref: '' };
if (r.series === '\u05d7\u05d9\u05d9 \u05de\u05d5\u05d4\u05e8\u05f4\u05df') return { book: '\u05d7\u05d9\u05d9 \u05de\u05d5\u05d4\u05e8\u05f4\u05df', ref: '' };
if (r.series === '\u05e1\u05d9\u05e4\u05d5\u05e8\u05d9 \u05de\u05e2\u05e9\u05d9\u05d5\u05ea' || r.series === '\u05de\u05e2\u05e9\u05d9\u05d5\u05ea \u05e7\u05e6\u05e8\u05d5\u05ea' || r.series === '\u05e9\u05d9\u05d7\u05d5\u05ea \u05e9\u05de\u05d0\u05d7\u05d5\u05e8\u05d9 \u05d4\u05de\u05e2\u05e9\u05d9\u05d5\u05ea') return { book: '\u05e1\u05d9\u05e4\u05d5\u05e8\u05d9 \u05de\u05e2\u05e9\u05d9\u05d5\u05ea', ref: '' };
if (r.series === '\u05dc\u05d9\u05e7\u05d5\u05d8\u05d9 \u05d4\u05dc\u05db\u05d5\u05ea') return { book: '\u05dc\u05d9\u05e7\u05d5\u05d8\u05d9 \u05d4\u05dc\u05db\u05d5\u05ea', ref: '' };
return { book: '\u05e1\u05e4\u05e8\u05d9 \u05e8\u05d1\u05d9\u05e0\u05d5', ref: r.series === '\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd \u05db\u05dc\u05dc\u05d9\u05d9\u05dd' ? '' : r.series };
}
function renderLesson(id) {
const r = S.byId.get(id);
if (!r) {
$('#app').innerHTML = `<div class="wrap"><div class="empty" style="padding-top:80px"><b>\u05d4\u05e9\u05d9\u05e2\u05d5\u05e8 \u05dc\u05d0 \u05e0\u05de\u05e6\u05d0</b><a class="btn btn-primary" href="#/lessons">\u05dc\u05e1\u05e4\u05e8\u05d9\u05d9\u05ea \u05d4\u05e9\u05d9\u05e2\u05d5\u05e8\u05d9\u05dd</a></div></div>`;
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
const saved = getProgress()[r.id];
const book = bookFor(r);
const related = S.rows.filter((x) => x.si === r.si && x.id !== r.id && x.src === r.src)
.sort((a, b) => Math.abs((a.num || 0) - (r.num || 0)) - Math.abs((b.num || 0) - (r.num || 0))).slice(0, 8);
const shareUrl = location.origin + location.pathname + '#/lesson/' + encodeURI(r.id);
const shareText = (r.title || '\u05e9\u05d9\u05e2\u05d5\u05e8') + ' \u00b7 \u05d4\u05e8\u05d1 \u05d3\u05d5\u05d3 \u05d2\u05d1\u05d9\u05e8\u05e6\u05de\u05df \u2014 \u05db\u05d9\u05e1\u05d5\u05e4\u05d9\u05dd';
$('#app').innerHTML = `
<div class="wrap">
<div class="backline">
<button class="back-btn" type="button" id="backBtn">${ICON.back} \u05d7\u05d6\u05e8\u05d4</button>
</div>
<div class="lesson-layout">
<div>
<div class="viewer" id="playerShell">
<div class="player-frame" id="playerFrame"></div>
</div>
${sources.length > 1 ? `<div class="source-tabs" id="sourceTabs">
${sources.map(([s]) => `<button type="button" data-src="${s}" class="${s === activeSrc ? 'on' : ''}">${esc(srcLabel(s))}${s === 2 ? ' \u00b7 \u05d0\u05d5\u05d3\u05d9\u05d5' : s === 1 ? ' \u00b7 \u05e4\u05d5\u05d3\u05e7\u05d0\u05e1\u05d8' : ''}</button>`).join('')}
</div>` : ''}
<h1 class="lesson-title">${esc(r.title || '\u05e9\u05d9\u05e2\u05d5\u05e8')}</h1>
<div class="lesson-sub">
<a class="chip" href="#/lessons?s=${r.si}">${esc(r.series)}${r.num ? ' \u00b7 ' + esc(r.num) : ''}</a>
${isShort(r) ? `<span class="chip chip-gold">${ICON.bolt} \u05d7\u05d9\u05d6\u05d5\u05e7 \u05e7\u05e6\u05e8</span>` : ''}
${r.place ? `<span class="chip chip-ghost">${ICON.pin} ${esc(r.place)}</span>` : ''}
</div>
<div class="meta-row">
${r.date ? `<span>${ICON.cal} ${heDate(r.date)}</span>` : ''}
${r.dur ? `<span>${ICON.clock} ${fmtDurHe(r.dur)}</span>` : ''}
<span>\u05d4\u05e8\u05d1 \u05d3\u05d5\u05d3 \u05d2\u05d1\u05d9\u05e8\u05e6\u05de\u05df</span>
</div>
${saved && saved.d ? `<div class="meta-row" style="margin-top:-6px"><span class="chip chip-gold">${ICON.clock} \u05d0\u05d7\u05d6\u05ea \u05d1\u05be${fmtDur(saved.t)} \u00b7 <button type="button" id="resumeBtn" style="text-decoration:underline;font-weight:600">\u05d4\u05de\u05e9\u05da \u05de\u05db\u05d0\u05df</button></span></div>` : ''}
<div class="share-row">
<a class="btn btn-primary btn-sm" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(shareText + ' ' + shareUrl)}">${ICON.wa} \u05e9\u05d9\u05ea\u05d5\u05e3 \u05d1\u05d5\u05d5\u05d0\u05d8\u05e1\u05d0\u05e4</a>
<button class="btn btn-ghost btn-sm" type="button" id="copyBtn">${ICON.link} \u05d4\u05e2\u05ea\u05e7\u05ea \u05e7\u05d9\u05e9\u05d5\u05e8</button>
<button class="btn btn-ghost btn-sm" type="button" id="nativeShareBtn" hidden>${ICON.share} \u05e9\u05d9\u05ea\u05d5\u05e3</button>
</div>
${related.length ? `
<section class="sec related">
<div class="sec-head">
<span class="ico ico-green">${ICON.play}</span>
<h2>\u05e2\u05d5\u05d3 \u05d1${esc(r.series)}</h2>
<a class="more" href="#/lessons?s=${r.si}">\u05dc\u05db\u05dc \u05d4\u05e1\u05d3\u05e8\u05d4</a>
</div>
<div class="grid">${related.map((x, i) => lessonCard(x, i)).join('')}</div>
</section>` : ''}
</div>
<aside>
<div class="book-panel">
<div class="bp-top">
<span class="bp-ico">${ICON.book}</span>
<div>
<h3>\u05d4\u05e1\u05e4\u05e8 \u05dc\u05e6\u05d3 \u05d4\u05e9\u05d9\u05e2\u05d5\u05e8</h3>
<div class="bp-book">${esc(book.book)}${book.ref ? ' \u00b7 ' + esc(book.ref) : ''}</div>
</div>
</div>
<span class="badge-soon">\u05d1\u05e9\u05dc\u05d1 \u05d4\u05d1\u05d0</span>
<p>\u05db\u05d0\u05df \u05d9\u05d9\u05e4\u05ea\u05d7 \u05d4\u05d8\u05e7\u05e1\u05d8 \u05e9\u05dc \u05d4\u05e1\u05e4\u05e8 \u05d1\u05de\u05e7\u05d5\u05dd \u05d4\u05de\u05ea\u05d0\u05d9\u05dd \u2014 \u05dc\u05e6\u05d3 \u05d4\u05e9\u05d9\u05e2\u05d5\u05e8, \u05d1\u05dc\u05d9 \u05dc\u05e6\u05d0\u05ea \u05de\u05d4\u05d3\u05e3.</p>
<div class="bp-lines" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
</div>
</aside>
</div>
</div>`;
$('#backBtn')?.addEventListener('click', () => { if (history.length > 1) history.back(); else location.hash = '#/lessons'; });
$$('#sourceTabs button[data-src]').forEach((b) => b.addEventListener('click', () => {
S.playerSrc = parseInt(b.dataset.src, 10);
renderLesson(r.id);
}));
$('#copyBtn')?.addEventListener('click', async () => {
try { await navigator.clipboard.writeText(shareUrl); toast('\u05d4\u05e7\u05d9\u05e9\u05d5\u05e8 \u05d4\u05d5\u05e2\u05ea\u05e7'); }
catch { prompt('\u05d4\u05e2\u05ea\u05d9\u05e7\u05d5 \u05d0\u05ea \u05d4\u05e7\u05d9\u05e9\u05d5\u05e8:', shareUrl); }
});
const ns = $('#nativeShareBtn');
if (ns && navigator.share) {
ns.hidden = false;
ns.addEventListener('click', () => navigator.share({ title: shareText, url: shareUrl }).catch(() => {}));
}
const autoplay = /[?&]play=1/.test(location.hash);
mountPlayer(activeRow, activeSrc, saved, autoplay);
$('#resumeBtn')?.addEventListener('click', () => {
const s2 = getProgress()[r.id]; if (!s2) return;
mountPlayer(activeRow, activeSrc, s2, true, true);
toast('\u05de\u05de\u05e9\u05d9\u05da \u05de\u05be' + fmtDur(s2.t));
});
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
} else if (src === 2) {
frame.className = 'player-frame audio';
if (shell) shell.className = 'viewer audio';
const url = khMp3(row);
const page = KH_PLAY + encodeURIComponent(row.kh);
frame.innerHTML = `<div class="audio-card">
<div class="disc-wrap"><div class="disc" id="khDisc"></div></div>
<div style="font-weight:600;font-size:15px">${esc(row.title || '\u05e9\u05d9\u05e2\u05d5\u05e8')}</div>
<audio controls preload="none" id="khAudio" src="${url}"></audio>
<div class="audio-note">\u05d4\u05d0\u05d6\u05e0\u05d4 \u05db\u05d0\u05df \u05d1\u05d0\u05ea\u05e8 \u00b7 <a href="${page}" target="_blank" rel="noopener">\u05e4\u05ea\u05d9\u05d7\u05d4 \u05d1\u05e7\u05d5\u05dc \u05d4\u05dc\u05e9\u05d5\u05df</a></div>
<div class="audio-note" id="khErr" hidden>\u05dc\u05d0 \u05d4\u05e6\u05dc\u05d7\u05e0\u05d5 \u05dc\u05d4\u05e4\u05e2\u05d9\u05dc \u05d0\u05ea \u05d4\u05e0\u05d2\u05df \u05db\u05d0\u05df. <a href="${page}" target="_blank" rel="noopener">\u05dc\u05d4\u05d0\u05d6\u05e0\u05d4 \u05d1\u05e7\u05d5\u05dc \u05d4\u05dc\u05e9\u05d5\u05df</a></div>
</div>`;
const au = $('#khAudio'), disc = $('#khDisc');
au.addEventListener('loadedmetadata', () => { if (startAt && startAt < au.duration) { try { au.currentTime = startAt; } catch {} } });
if (wantPlay) { au.autoplay = true; au.preload = 'auto'; au.load(); au.play().catch(() => {}); }
let lastS