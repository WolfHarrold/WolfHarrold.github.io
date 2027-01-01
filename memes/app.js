/* Wolf's Memes. Memes come from memes.js. Comments and hearts on each meme
   use GitHub Discussions through giscus, one discussion for each meme id.
   Saved posts, pins and recent tags stay in this browser only. */
{
const GISCUS = {
  repo: "WolfHarrold/WolfHarrold.github.io",
  repoId: "R_kgDOWou-rw",
  category: "Announcements",
  categoryId: "DIC_kwDOWou-r84DO64m",
  theme: "catppuccin_mocha"
};
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const P = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const p = d => `<path d="${d}"/>`;
const ic = {
  menu: P(p('M4 7h16M4 12h16M4 17h16')),
  bell: P(p('M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15zM10 20.5a2.2 2.2 0 0 0 4 0')),
  up: P(p('M12 19V6M6 11l6-6 6 6')),
  search: P('<circle cx="11" cy="11" r="6"/>' + p('M16 16l4 4')),
  heart: P(p('M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z')),
  comment: P(p('M4 5h16v11H9.5L5 20v-4H4z')),
  share: P(p('M14 5l6 6-6 6M20 11H10a6 6 0 0 0-6 6v2')),
  save: P(p('M7 4h10v16l-5-4-5 4z')),
  more: `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" style="stroke-width:3.2">${p('M12 5.5h.01M12 12h.01M12 18.5h.01')}</svg>`,
  back: P(p('M20 12H5M11 6l-6 6 6 6')),
  close: P(p('M6 6l12 12M18 6L6 18')),
  pin: P(p('M9 4h6l-1 6 3 3H7l3-3zM12 13v7')),
  home: P(p('M4 11l8-7 8 7v9h-5v-6H9v6H4z')),
  grid: P('<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'),
  tag: P(p('M4 4h7l9 9-7 7-9-9z') + '<circle cx="8.5" cy="8.5" r="1.2"/>')
};
const glyph = {
  cube: p('M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9'),
  code: p('M9 7l-5 5 5 5M15 7l5 5-5 5'),
  paw: p('M8 16c0-2.3 1.8-4.3 4-4.3s4 2 4 4.3c0 1.6-1.6 2.7-4 2.7s-4-1.1-4-2.7z') + '<circle cx="6" cy="10" r="1.6"/><circle cx="9.6" cy="6.3" r="1.6"/><circle cx="14.4" cy="6.3" r="1.6"/><circle cx="18" cy="10" r="1.6"/>',
  cloud: p('M7 18h10a[REDACTED-PAN]A3.3 3.3 0 0 0 7 18z'),
  pad: p('M6.5 8h11a3.5 3.5 0 0 1 3.4 2.8l1 5a2.2 2.2 0 0 1-3.8 1.9L15.5 15h-7l-2.6 2.7a2.2 2.2 0 0 1-3.8-1.9l1-5A3.5 3.5 0 0 1 6.5 8zM8 10v4M6 12h4'),
  plug: p('M9 3v5M15 3v5M7 8h10v3a5 5 0 0 1-10 0zM12 16v5'),
  star: p('M12 3.5l2.5 5.3 5.8.7-4.3 4 1.1 5.8L12 16.5l-5.1 2.8 1.1-5.8-4.3-4 5.8-.7z'),
  dice: '<rect x="4" y="4" width="16" height="16" rx="3.5"/>' + p('M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01')
};
const SECS = [
  { n: '3D Printing', c: '#f28a1e', g: '#000', i: 'cube' }, { n: 'Coding', c: '#6cbf3f', g: '#000', i: 'code' },
  { n: 'Dogs', c: '#0396a6', g: '#000', i: 'paw' }, { n: 'Weather', c: '#1f6fc5', g: '#fff', i: 'cloud' },
  { n: 'Gaming', c: '#e0336a', g: '#000', i: 'pad' }, { n: 'Home Lab', c: '#5f6670', g: '#fff', i: 'plug' },
  { n: 'Wholesome', c: '#f5c000', g: '#000', i: 'star' }, { n: 'Random', c: '#6c3fa3', g: '#fff', i: 'dice' }];
const secOf = n => SECS.find(s => s.n === n) || SECS[7];
const tile = n => { const s = secOf(n); return `<span class="tile" style="background:${s.c};color:${s.g}" aria-hidden="true"><svg class="i" viewBox="0 0 24 24">${glyph[s.i]}</svg></span>`; };

const posts = (window.MEMES || []).map(m => ({ ...m, tags: m.tags || [], section: m.section || 'Random' }));
let S = { saved: {}, hearts: {}, pins: [], rec: [], hidden: [] };
try { Object.assign(S, JSON.parse(localStorage.getItem('wolfmemes1') || '{}')); } catch (e) {}
const keep = () => { try { localStorage.setItem('wolfmemes1', JSON.stringify(S)); } catch (e) {} };
const F = { tab: 'home', tag: null, sec: null, q: '' };
const TABS = [['home', 'Home'], ['top', 'Top'], ['fresh', 'Fresh'], ['saved', 'Saved']];

function age(d) {
  const t = new Date(d + 'T00:00:00'), now = new Date();
  const days = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - t) / 864e5);
  if (isNaN(days)) return '';
  return days <= 0 ? 'Today' : days < 7 ? days + 'd' : days < 365 ? Math.floor(days / 7) + 'w' : Math.floor(days / 365) + 'y';
}
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.k); toast.k = setTimeout(() => t.classList.remove('show'), 2200); }
const pic = x => `<img src="${esc(x.file)}" alt="${esc(x.alt || x.title)}" loading="lazy">`;
const tagBtn = t => `<button class="tagp" data-tag="${esc(t)}" aria-pressed="${F.tag === t}">${esc(t)}</button>`;
function bar(x, inPost) {
  const sv = !!S.saved[x.id], ht = !!S.hearts[x.id], h = `#post-${esc(x.id)}`;
  return `<div class="bar">
  <button class="act heart${ht ? ' on' : ''}" data-heart="${esc(x.id)}" aria-pressed="${ht}" aria-label="Heart ${esc(x.title)}">${ic.heart}<span>Heart</span></button>
  ${inPost ? `<a class="act" href="#comments">${ic.comment}<span>Comments</span></a>`
    : `<a class="act" href="${h}" aria-label="Comments on ${esc(x.title)}">${ic.comment}<span>Comments</span></a>`}
  <button class="act" data-share="${esc(x.id)}">${ic.share}<span>Share</span></button>
  <span class="sp"></span>
  <button class="act${sv ? ' on' : ''}" data-save="${esc(x.id)}" aria-pressed="${sv}" aria-label="Save ${esc(x.title)}">${ic.save}<span>${sv ? 'Saved' : 'Save'}</span></button></div>`;
}
const head = x => `<div class="ph">${tile(x.section)}<button class="sec" data-sec="${esc(x.section)}">${esc(x.section)}</button><span class="age">· ${esc(age(x.date))}</span><span class="sp"></span><button class="ib" data-more="${esc(x.id)}" aria-label="More">${ic.more}</button></div>`;
const card = x => `<article class="post">${head(x)}
 <a class="pt" href="#post-${esc(x.id)}">${esc(x.title)}</a>
 <a class="pimg img-link" href="#post-${esc(x.id)}" tabindex="-1">${pic(x)}</a>
 ${x.tags.length ? `<div class="tags">${x.tags.map(tagBtn).join('')}</div>` : ''}${bar(x)}</article>`;

function list() {
  let l = posts.filter(x => !S.hidden.includes(x.id));
  if (F.tab === 'saved') l = l.filter(x => S.saved[x.id]);
  if (F.tab === 'top') l = l.filter(x => x.top);
  if (F.tag) l = l.filter(x => x.tags.includes(F.tag));
  if (F.sec) l = l.filter(x => x.section === F.sec);
  if (F.q) { const q = F.q.toLowerCase(); l = l.filter(x => (x.title + ' ' + x.section + ' ' + x.tags.join(' ')).toLowerCase().includes(q)); }
  if (F.tab === 'fresh') l = l.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)));
  return l;
}
function renderFeed() {
  $('tabs').innerHTML = TABS.map(([k, n]) => `<button class="tab" role="tab" data-tab="${k}" aria-selected="${F.tab === k}">${n}</button>`).join('');
  const tags = [...new Set(posts.flatMap(x => x.tags))];
  $('chips').innerHTML = tags.map(t => `<button class="chip" data-tag="${esc(t)}" aria-pressed="${F.tag === t}">${esc(t)}</button>`).join('');
  $('chips').hidden = !tags.length;
  const f = F.sec || F.tag;
  $('filterbar').innerHTML = f ? `<div class="filter">${F.sec ? tile(F.sec) : ic.tag}<span>${esc(f)}</span><span class="sp"></span><button class="ib" data-clear aria-label="Clear Filter">${ic.close}</button></div>` : '';
  const l = list();
  $('feed').innerHTML = l.length ? l.map(card).join('')
    : `<div class="empty">${!posts.length ? 'No memes yet. Check back soon.' : F.tab === 'saved' ? 'No saved memes yet. Tap the bookmark on a meme to save it.' : F.tab === 'top' ? 'No top picks yet.' : 'No memes match.'}</div>`;
}
function renderPost(id) {
  const x = posts.find(y => y.id === id);
  if (!x) { location.hash = '#feed'; return; }
  document.title = x.title + " · Wolf's Memes";
  $('vPost').innerHTML = `<div class="sub"><a class="ib" href="#feed" aria-label="Back">${ic.back}</a><h1>Post</h1></div>
  <article class="post" style="border:0">${head(x)}<h2 class="pt" style="margin:0">${esc(x.title)}</h2><div class="pimg">${pic(x)}</div>${bar(x, true)}</article>
  ${x.tags.length ? `<div class="lab"><span>Tags</span>${x.tags.map(tagBtn).join('')}</div>` : ''}
  <div class="ch" id="comments" tabindex="-1"><h2>Comments</h2></div>
  <p class="gnote">Sign in with GitHub to leave a heart or a comment.</p>
  <div class="gbox"><div class="giscus"></div></div>`;
  const s = document.createElement('script');
  const a = {
    src: 'https://giscus.app/client.js', 'data-repo': GISCUS.repo, 'data-repo-id': GISCUS.repoId,
    'data-category': GISCUS.category, 'data-category-id': GISCUS.categoryId,
    'data-mapping': 'specific', 'data-term': 'wolfs-memes-' + x.id, 'data-strict': '1',
    'data-reactions-enabled': '1', 'data-emit-metadata': '0', 'data-input-position': 'bottom',
    'data-theme': GISCUS.theme, 'data-lang': 'en', 'data-loading': 'lazy', crossorigin: 'anonymous'
  };
  for (const k in a) s.setAttribute(k, a[k]);
  s.async = true;
  $('vPost').querySelector('.gbox').appendChild(s);
}
let ptab = 'posts';
function renderProfile() {
  document.title = "Wolf Harrold · Wolf's Memes";
  const l = ptab === 'saved' ? posts.filter(x => S.saved[x.id]) : posts;
  $('vProfile').innerHTML = `<div class="sub"><a class="ib" href="#feed" aria-label="Back">${ic.back}</a><h1>Wolf Harrold</h1></div>
  <div class="prof"><span class="ava" aria-hidden="true">WH</span><div><h2>Wolf Harrold</h2><p>${posts.length} ${posts.length === 1 ? 'meme' : 'memes'}</p></div></div>
  <p class="bio">I make things, then I make memes about them.</p>
  <nav class="ptabs" role="tablist">${[['posts', 'Posts'], ['saved', 'Saved']].map(([k, n]) => `<button class="tab" role="tab" data-ptab="${k}" aria-selected="${ptab === k}">${n}</button>`).join('')}</nav>
  <div>${l.length ? l.map(card).join('') : `<div class="empty">${ptab === 'saved' ? 'No saved memes yet.' : 'No memes yet.'}</div>`}</div>`;
}
function renderDrawer() {
  const row = s => { const on = S.pins.includes(s.n); return `<div class="dr"><button class="go" data-sec="${esc(s.n)}">${tile(s.n)}<span>${esc(s.n)}</span></button><button class="ib${on ? ' on' : ''}" data-pin="${esc(s.n)}" aria-pressed="${on}" aria-label="Pin ${esc(s.n)}">${ic.pin}</button></div>`; };
  const used = SECS.filter(s => posts.some(x => x.section === s.n));
  $('drawer').innerHTML = `<div class="dr" style="margin-top:10px"><a href="#feed" data-home><span class="tg">${ic.home}</span><b style="font-weight:600">Home</b></a></div>
  <div class="dr"><a href="../"><span class="tg">${ic.grid}</span><span>All Builds</span></a></div>
  <div class="dr"><a href="#profile" data-nav><span class="tg">${ic.save}</span><span>Profile And Saved</span></a></div>
  <div class="dsep"></div>
  <div class="dh"><span>Recents</span>${S.rec.length ? '<button class="edit" data-recclear>Clear</button>' : ''}</div>
  ${S.rec.length ? S.rec.map(t => `<div class="dr"><button class="go" data-tag="${esc(t)}"><span class="tg">${ic.tag}</span><span>${esc(t)}</span></button></div>`).join('') : '<div class="dr" style="color:var(--muted)">Tags you open show here.</div>'}
  <div class="dsep"></div>
  <div class="dh"><span>Following</span></div>
  ${S.pins.length ? SECS.filter(s => S.pins.includes(s.n)).map(row).join('') : '<div class="dr" style="color:var(--muted)">Pin a section to follow it.</div>'}
  <div class="dsep"></div>
  <div class="dh"><span>Sections</span></div>${used.map(row).join('')}
  ${S.hidden.length ? `<div class="dsep"></div><div class="dr"><button class="go" data-unhide><span class="tg">${ic.back}</span><span>Show ${S.hidden.length} Hidden ${S.hidden.length === 1 ? 'Post' : 'Posts'}</span></button></div>` : ''}
  <div class="dsep"></div>
  <div class="dh"><span>Theme</span></div>${Shell.themeRow()}`;
}

const drawer = $('drawer'), scrim = $('scrim');
// The side menu scrolls on its own while the page behind stays still. Back, Escape, a tap outside or a swipe to the left closes it.
const menu = Shell.drawer({ el: drawer, scrim, behind: [document.querySelector('.app')], render: renderDrawer });
function openDrawer(o) { if (o) menu.open($('menuBtn')); else menu.close('nav'); }
function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h === 'comments') return;
  const post = h.startsWith('post-') ? h.slice(5) : null;
  $('vFeed').hidden = !!post || h === 'profile'; $('vPost').hidden = !post; $('vProfile').hidden = h !== 'profile';
  if (post) renderPost(post); else if (h === 'profile') renderProfile(); else { document.title = "Wolf's Memes: Wolf Harrold"; renderFeed(); }
  scrollTo(0, 0);
}
function showFeed() { if (location.hash && location.hash !== '#feed') location.hash = '#feed'; else renderFeed(); }
function setTag(t) {
  F.tag = F.tag === t ? null : t; F.sec = null;
  if (F.tag) { S.rec = [t, ...S.rec.filter(r => r !== t)].slice(0, 3); keep(); }
  openDrawer(false); showFeed();
}
function linkFor(id) { return location.href.split('#')[0] + '#post-' + encodeURIComponent(id); }
function copy(id) { const u = linkFor(id); if (!navigator.clipboard) { toast('Could not copy the link'); return; } navigator.clipboard.writeText(u).then(() => toast('Link copied'), () => toast('Could not copy the link')); }
function setSaveButtons(id) { document.querySelectorAll('[data-save]').forEach(b => { if (b.dataset.save === id) { const on = !!S.saved[id]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); const t = b.querySelector('span'); if (t) t.textContent = on ? 'Saved' : 'Save'; } }); }
function setHeartButtons(id, pop) { document.querySelectorAll('[data-heart]').forEach(b => { if (b.dataset.heart === id) { const on = !!S.hearts[id]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.classList.remove('pop'); if (on && pop) { void b.offsetWidth; b.classList.add('pop'); } } }); }

let menuFor = null;
document.addEventListener('click', e => {
  const g = a => e.target.closest('[' + a + ']'); let el;
  if (e.target.closest('a[href="#comments"]')) { e.preventDefault(); const c = $('comments'); c?.scrollIntoView({ behavior: 'smooth' }); c?.focus({ preventScroll: true }); return; }
  if (el = g('data-save')) { const id = el.dataset.save; S.saved[id] = !S.saved[id]; if (!S.saved[id]) delete S.saved[id]; keep(); setSaveButtons(id); toast(S.saved[id] ? 'Saved on this device' : 'Removed from saved'); if (!$('vFeed').hidden && F.tab === 'saved') renderFeed(); return; }
  if (el = g('data-heart')) { const id = el.dataset.heart; S.hearts[id] = !S.hearts[id]; if (!S.hearts[id]) delete S.hearts[id]; keep(); setHeartButtons(id, true); return; }
  if (el = g('data-share')) { copy(el.dataset.share); return; }
  if (el = g('data-unhide')) { S.hidden = []; keep(); openDrawer(false); showFeed(); toast('Hidden posts are back'); return; }
  if (el = g('data-more')) { menuFor = el.dataset.more; $('postMenu').showModal(); return; }
  if (el = g('data-tag')) { setTag(el.dataset.tag); return; }
  if (el = g('data-sec')) { F.sec = el.dataset.sec; F.tag = null; openDrawer(false); showFeed(); return; }
  if (el = g('data-clear')) { F.tag = F.sec = null; renderFeed(); return; }
  if (el = g('data-tab')) { F.tab = el.dataset.tab; renderFeed(); return; }
  if (el = g('data-ptab')) { ptab = el.dataset.ptab; renderProfile(); return; }
  if (el = g('data-pin')) { const n = el.dataset.pin; S.pins = S.pins.includes(n) ? S.pins.filter(x => x !== n) : [...S.pins, n]; keep(); renderDrawer(); drawer.querySelector(`[data-pin="${CSS.escape(n)}"]`)?.focus(); return; }
  if (el = g('data-recclear')) { S.rec = []; keep(); renderDrawer(); return; }
  if (el = g('data-nav')) { openDrawer(false); return; }
  if (el = g('data-home')) { F.tag = F.sec = null; F.tab = 'home'; openDrawer(false); if (!location.hash || location.hash === '#feed') { e.preventDefault(); renderFeed(); } return; }
});
$('menuBtn').innerHTML = ic.menu; $('searchBtn').innerHTML = ic.search; $('searchClose').innerHTML = ic.close;
$('menuBtn').onclick = () => openDrawer(true);
$('bellBtn').innerHTML = ic.bell;
Shell.bell({ button: $('bellBtn'), key: 'wolfmemes-seen', title: 'New Memes', items: posts.map(x => ({ date: x.date, text: x.title, url: '#post-' + x.id })), fmt: d => age(d) });
Shell.toTop();
// The top bar slides away when you scroll down and comes back when you scroll up.
{ let last = scrollY, ticking = false; const hd = document.querySelector('#vFeed .head');
  addEventListener('scroll', () => { if (ticking || drawer.classList.contains('open')) return; ticking = true;
    requestAnimationFrame(() => { const y = scrollY; if (y > last + 6 && y > 160) hd.classList.add('hide'); else if (y < last - 6 || y < 160) hd.classList.remove('hide'); last = y; ticking = false; }); }, { passive: true });
  hd.addEventListener('focusin', () => hd.classList.remove('hide')); }
$('searchBtn').onclick = () => { $('topbar').hidden = true; $('searchbar').hidden = false; $('q').focus(); };
$('searchClose').onclick = () => { $('topbar').hidden = false; $('searchbar').hidden = true; $('q').value = ''; F.q = ''; renderFeed(); };
$('q').oninput = e => { F.q = e.target.value.trim(); renderFeed(); };
$('searchbar').onsubmit = e => e.preventDefault();
$('pmCopy').onclick = () => { $('postMenu').close(); copy(menuFor); };
$('pmHide').onclick = () => { S.hidden.push(menuFor); keep(); $('postMenu').close(); if (location.hash.startsWith('#post-')) location.hash = '#feed'; else renderFeed(); toast('Hidden on this device'); };
$('pmCancel').onclick = () => $('postMenu').close();
addEventListener('hashchange', route);
route();
}
