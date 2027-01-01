{
  // Icons: white line art on a 48 x 48 grid. All are original drawings.
  const ICONS = {
    den: '<path d="M8 22 L24 9 L40 22 V40 H8 Z" fill="currentColor" fill-opacity=".18"/><path d="M8 22 L24 9 L40 22 V40 H8 Z"/><path d="M17 26 l3 -6 l3 5 h2 l3 -5 l3 6 l-1 7 l-5 4 l-5 -4 Z" fill="currentColor" stroke="none"/>',
    sword: '<path d="M24 6 V30"/><path d="M20.5 6 L24 2 L27.5 6 V30 H20.5 Z" fill="currentColor" fill-opacity=".22"/><path d="M14 30 H34"/><path d="M24 30 V40"/><circle cx="24" cy="43" r="2.5" fill="currentColor" stroke="none"/>',
    laugh: '<circle cx="24" cy="24" r="17" fill="currentColor" fill-opacity=".18"/><circle cx="24" cy="24" r="17"/><path d="M16 21 q2 -3 4 0 M28 21 q2 -3 4 0"/><path d="M15 27 H33 Q31 36 24 36 Q17 36 15 27 Z" fill="currentColor" stroke="none"/>',
    moon: '<path d="M30 8 A16 16 0 1 0 40 30 A12 12 0 1 1 30 8 Z" fill="currentColor" fill-opacity=".9" stroke="none"/><circle cx="16" cy="28" r="2" fill="none"/><circle cx="22" cy="36" r="1.5"/><path d="M6 42 H42"/>',
    island: '<path d="M6 38 c6 -4 12 4 18 0 s12 4 18 0"/><path d="M12 34 Q24 26 36 34" fill="currentColor" fill-opacity=".9" stroke="none"/><path d="M25 32 Q26 20 23 12"/><path d="M23 13 Q16 8 9 12 M23 13 Q30 7 37 11 M23 13 Q20 19 14 21"/><circle cx="17" cy="29" r="1.6" fill="currentColor" stroke="none"/><circle cx="31" cy="29" r="1.6" fill="currentColor" stroke="none"/>',
    globe: '<circle cx="24" cy="24" r="16"/><path d="M8 24 H40 M24 8 c-7 8 -7 24 0 32 M24 8 c7 8 7 24 0 32 M11 15 H37 M11 33 H37"/>',
    chest: '<path d="M8 22 H40 V40 H8 Z"/><path d="M8 22 Q8 10 24 10 Q40 10 40 22" fill="currentColor" fill-opacity=".18"/><path d="M8 22 Q8 10 24 10 Q40 10 40 22"/><rect x="21" y="20" width="6" height="8" rx="1.5" fill="currentColor" stroke="none"/>',
    pin: '<path d="M24 42 C14 30 11 24 11 19 a13 13 0 0 1 26 0 c0 5 -3 11 -13 23 Z" fill="currentColor" fill-opacity=".18"/><path d="M24 42 C14 30 11 24 11 19 a13 13 0 0 1 26 0 c0 5 -3 11 -13 23 Z"/><circle cx="24" cy="19" r="5" fill="currentColor" stroke="none"/>',
    spiral: '<rect x="7" y="11" width="34" height="26" rx="2"/><path d="M28 37 V11 M28 24 H41 M34 24 V37"/><path d="M28 24 a6 6 0 0 0 6 -6 a4 4 0 0 0 -4 -4"/>',
    palette: '<path d="M24 7 C13 7 6 15 6 24 c0 9 7 17 16 17 c3 0 4 -2 4 -4 c0 -3 -3 -4 -1 -6 c2 -2 7 0 11 -2 c4 -2 6 -5 6 -9 C42 13 34 7 24 7 Z"/><circle cx="15" cy="20" r="2.6" fill="currentColor" stroke="none"/><circle cx="23" cy="14" r="2.6" fill="currentColor" stroke="none"/><circle cx="32" cy="17" r="2.6" fill="currentColor" stroke="none"/><circle cx="15" cy="30" r="2.6" fill="currentColor" stroke="none"/>',
    texture: '<rect x="8" y="8" width="32" height="32" rx="3"/><path d="M8 18 H40 M8 29 H40 M18 8 V18 M30 8 V18 M13 18 V29 M24 18 V29 M35 18 V29 M18 29 V40 M30 29 V40"/>',
    phone: '<rect x="14" y="5" width="20" height="38" rx="4"/><rect x="17" y="10" width="14" height="24" rx="1.5" fill="currentColor" fill-opacity=".9" stroke="none"/><circle cx="24" cy="38.5" r="1.6" fill="currentColor" stroke="none"/>',
    book: '<path d="M8 11 Q16 8 24 12 Q32 8 40 11 V39 Q32 36 24 40 Q16 36 8 39 Z" fill="currentColor" fill-opacity=".18"/><path d="M8 11 Q16 8 24 12 Q32 8 40 11 V39 Q32 36 24 40 Q16 36 8 39 Z M24 12 V40"/><path d="M13 20 l3 -2 l3 2 v4 l-3 2 l-3 -2 Z M29 20 l3 -2 l3 2 v4 l-3 2 l-3 -2 Z"/>',
    map: '<path d="M6 12 L17 8 L31 12 L42 8 V36 L31 40 L17 36 L6 40 Z" fill="currentColor" fill-opacity=".18"/><path d="M6 12 L17 8 L31 12 L42 8 V36 L31 40 L17 36 L6 40 Z M17 8 V36 M31 12 V40"/>',
    barcode: '<path d="M9 10 V38 M13 10 V38 M18 10 V38 M21 10 V38 M26 10 V38 M31 10 V38 M34 10 V38 M39 10 V38" stroke-width="2.2"/><path d="M6 24 H42" stroke-opacity=".6"/>',
    stamp: '<path d="M12 6 H29 L37 14 V42 H12 Z"/><path d="M29 6 V14 H37"/><circle cx="24" cy="28" r="7"/><path d="M20.5 28 l2.5 2.5 l4.5 -5"/>',
    capsule: '<path d="M24 7 L35 31 H13 Z" fill="currentColor" fill-opacity=".18"/><path d="M24 7 L35 31 H13 Z"/><path d="M11 31 H37 V35 H11 Z" fill="currentColor" fill-opacity=".9" stroke="none"/><path d="M20 22 h8"/><circle cx="24" cy="16.5" r="2.4"/><path d="M17 39 l-2 4 M24 39 v5 M31 39 l2 4"/>',
    sparkle: '<path d="M22 7 C23 17 27 21 37 22 C27 23 23 27 22 37 C21 27 17 23 7 22 C17 21 21 17 22 7 Z" fill="currentColor" stroke="none"/><path d="M36 30 C36.5 34 38 35.5 42 36 C38 36.5 36.5 38 36 42 C35.5 38 34 36.5 30 36 C34 35.5 35.5 34 36 30 Z" fill="currentColor" stroke="none"/><circle cx="38" cy="10" r="2" fill="currentColor" stroke="none"/>',
    eye: '<path d="M5 24 C11 13 37 13 43 24 C37 35 11 35 5 24 Z"/><circle cx="24" cy="24" r="8"/><path d="M16 24 h16 M24 16 c-4 5 -4 11 0 16 M24 16 c4 5 4 11 0 16"/>',
    board: '<rect x="9" y="12" width="30" height="24" rx="3"/><rect x="18" y="19" width="12" height="10" rx="1.5" fill="currentColor" fill-opacity=".9" stroke="none"/><path d="M14 8 v4 M20 8 v4 M26 8 v4 M32 8 v4 M14 36 v4 M20 36 v4 M26 36 v4 M32 36 v4"/>',
    page: '<path d="M12 6 H29 L37 14 V42 H12 Z"/><path d="M29 6 V14 H37"/><circle cx="20" cy="18" r="3.5"/><path d="M17 27 H32 M17 32 H32 M17 37 H27"/>',
    leaf: '<path d="M10 34 C10 19 22 9 38 9 C38 25 27 34 10 34 Z" fill="currentColor" fill-opacity=".18"/><path d="M10 34 C10 19 22 9 38 9 C38 25 27 34 10 34 Z"/><path d="M10 34 L32 15"/><path d="M6 41 c4 -3 8 3 12 0 s8 3 12 0 s8 3 12 0"/>',
    receipt: '<path d="M12 6 H36 V42 l-4 -3 l-4 3 l-4 -3 l-4 3 l-4 -3 l-4 3 Z"/><path d="M27 15 c-2 -2 -8 -2 -8 1.5 c0 4 8 2.5 8 6.5 c0 3.5 -6 3.5 -8 1.5 M23 12 v3 M23 26 v3"/><path d="M17 34 H31"/>',
    wrist: '<path d="M6 30 Q24 38 42 30 V38 Q24 46 6 38 Z" fill="currentColor" fill-opacity=".18"/><path d="M6 30 Q24 38 42 30 V38 Q24 46 6 38 Z"/><rect x="14" y="10" width="20" height="18" rx="2"/><rect x="17" y="13" width="14" height="10" rx="1" fill="currentColor" fill-opacity=".9" stroke="none"/><path d="M14 28 L12 33 M34 28 L36 33"/>',
    camera: '<path d="M8 8 V40 M8 8 H22"/><path d="M8 24 H18"/><rect x="18" y="16" width="22" height="16" rx="4" fill="currentColor" fill-opacity=".18"/><rect x="18" y="16" width="22" height="16" rx="4"/><circle cx="29" cy="24" r="4.5" fill="currentColor" fill-opacity=".9" stroke="none"/>',
    harbour: '<path d="M6 38 c6 -4 12 4 18 0 s12 4 18 0"/><path d="M10 31 H38 L34 36 H14 Z" fill="currentColor" fill-opacity=".9" stroke="none"/><path d="M24 31 V8"/><path d="M24 10 L36 27 H24 Z" fill="currentColor" fill-opacity=".18"/><path d="M24 10 L36 27 H24 Z"/><path d="M22 14 L13 27 H22"/>',
    chart: '<path d="M8 8 V40 H40"/><path d="M12 34 L20 26 L27 30 L38 14" stroke-width="3"/><path d="M12 36 L20 33 L27 35 L38 32" stroke-opacity=".6"/><circle cx="38" cy="14" r="2.6" fill="currentColor" stroke="none"/>',
    calc: '<rect x="11" y="6" width="26" height="36" rx="3"/><rect x="15" y="10" width="18" height="8" rx="1.5" fill="currentColor" fill-opacity=".9" stroke="none"/><path d="M17 25 h2 M23 25 h2 M29 25 h2 M17 31 h2 M23 31 h2 M29 31 h2 M17 37 h2 M23 37 h2 M29 37 h2"/>'
  };

  // Values from data files are text, so escape them before they go into HTML.
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // A build card laid out like a post on the Memes page: a header row, a caption,
  // a full-width picture in the subject's bold colour, tag pills, then an action row.
  const POST = {
    open: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    share: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5l6 6-6 6M20 11H10a6 6 0 0 0-6 6v2"/></svg>',
    heart: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z"/></svg>',
    comment: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9.5L5 20v-4H4z"/></svg>',
    save: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v16l-5-4-5 4z"/></svg>'
  };
  // Bold panel colour (c) and the ink that reads on it (g), one for each subject.
  const PANEL = {
    '3d': { c: '#0396a6', g: '#000' }, games: { c: '#e0336a', g: '#000' }, science: { c: '#6cbf3f', g: '#000' },
    maps: { c: '#1f6fc5', g: '#fff' }, design: { c: '#6c3fa3', g: '#fff' }, making: { c: '#f28a1e', g: '#000' },
    tools: { c: '#5f6670', g: '#fff' }, money: { c: '#f5c000', g: '#000' }
  };
  // Saves and hearts stay in this browser only.
  const mine = k => { try { return new Set(JSON.parse(localStorage.getItem(k) || '[]')); } catch (e) { return new Set(); } };
  const keepSet = (k, set) => { try { localStorage.setItem(k, JSON.stringify([...set])); } catch (e) {} };
  const SAVED = mine('wh-saved'), HEARTS = mine('wh-hearts');
  const iconSvg = (b, w) => `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[b.icon] || ''}</svg>`;
  const card = b => {
    const sub = (window.SUBJECTS || []).find(s => s.tags.includes(b.tag));
    const p = PANEL[sub && sub.id] || { c: '#6c3fa3', g: '#fff' };
    const label = sub ? sub.label : b.tag;
    const same = sub && sub.label.toLowerCase() === b.tag.toLowerCase();
    return `
    <li${b.wide ? ' class="wide"' : ''}>
      <article class="card" style="--pc:${p.c};--pg:${p.g}">
        <div class="ph"><span class="tile">${iconSvg(b, 3.6)}</span><span class="sec">${esc(label)}</span>${same ? '' : `<span class="age">· ${esc(b.tag)}</span>`}</div>
        <p class="pt">${esc(b.line)}</p>
        <a class="pimg" href="${esc(b.url)}">
          <h3 class="big">${esc(b.title)}</h3>
          <span class="art">${iconSvg(b, 3)}</span>
        </a>
        <div class="tags">
          ${sub ? `<button type="button" class="tagp" data-pick="${esc(sub.id)}">${esc(label)}</button>` : ''}
          ${same ? '' : `<button type="button" class="tagp" data-find="${esc(b.tag)}">${esc(b.tag)}</button>`}
        </div>
        <div class="bar">
          <button type="button" class="act heart${HEARTS.has(b.id) ? ' on' : ''}" data-heart="${esc(b.id)}" aria-pressed="${HEARTS.has(b.id)}" aria-label="Heart ${esc(b.title)}">${POST.heart}<span>Heart</span></button>
          <button type="button" class="act" data-talk="${esc(b.id)}" aria-label="Comments on ${esc(b.title)}">${POST.comment}<span>Comments</span></button>
          <button type="button" class="act" data-share="${esc(b.url)}" data-title="${esc(b.title)}" aria-label="Share ${esc(b.title)}">${POST.share}<span>Share</span></button>
          <span class="sp"></span>
          <button type="button" class="act${SAVED.has(b.id) ? ' on' : ''}" data-savebuild="${esc(b.id)}" aria-pressed="${SAVED.has(b.id)}" aria-label="Save ${esc(b.title)}">${POST.save}<span>${SAVED.has(b.id) ? 'Saved' : 'Save'}</span></button>
          <a class="act" href="${esc(b.url)}" aria-label="Open ${esc(b.title)}" title="Open">${POST.open}</a>
        </div>
      </article>
    </li>`;
  };

  const $ = id => document.getElementById(id);
  const live = (window.BUILDS || []).filter(b => b.live);
  const subjects = (window.SUBJECTS || []).map(s => ({ ...s, n: live.filter(b => s.tags.includes(b.tag)).length })).filter(s => s.n);
  const subjectOf = b => (subjects.find(s => s.tags.includes(b.tag)) || {}).id;
  const total = live.length === 1 ? '1 build' : `${live.length} builds`;
  $('count').textContent = total;

  // Cards. Each card keeps its place in the list so the entrance can step through them.
  const grid = $('grid');
  grid.innerHTML = live.map((b, i) => card(b).replace('<li', `<li style="--i:${Math.min(i, 12)}" data-id="${esc(b.id)}" data-subject="${esc(subjectOf(b) || '')}" data-find="${esc((b.title + ' ' + b.line + ' ' + b.tag).toLowerCase())}"`)).join('');
  const items = [...grid.children];

  // Subject chips
  let pick = 'all';
  const chips = $('chips');
  const drawChips = () => {
    chips.innerHTML = [{ id: 'all', label: 'All', n: live.length }, ...subjects, { id: 'saved', label: 'Saved', n: SAVED.size }]
      .map(s => `<button type="button" class="chip" data-subject="${esc(s.id)}" aria-pressed="${s.id === pick}">${esc(s.label)} <span>${s.n}</span></button>`).join('');
  };
  drawChips();

  const q = $('q'), status = $('status'), empty = $('empty');
  function apply() {
    const words = q.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
    let shown = 0;
    for (const li of items) {
      const ok = (pick === 'all' || (pick === 'saved' ? SAVED.has(li.dataset.id) : li.dataset.subject === pick)) && words.every(w => li.dataset.find.includes(w));
      li.hidden = !ok; if (ok) shown++;
    }
    for (const c of chips.children) c.setAttribute('aria-pressed', String(c.dataset.subject === pick));
    const filtered = pick !== 'all' || words.length;
    status.textContent = filtered ? `Showing ${shown} of ${total}` : '';
    empty.hidden = shown > 0;
    empty.querySelector('p').textContent = pick === 'saved' && !SAVED.size ? 'No saved builds yet. Tap Save on a build to keep it here.' : 'No builds match your search.';
  }
  function setPick(id) { pick = id; apply(); }
  chips.addEventListener('click', e => { const c = e.target.closest('.chip'); if (c) setPick(c.dataset.subject); });
  q.addEventListener('input', apply);
  $('clear').addEventListener('click', () => { q.value = ''; setPick('all'); q.focus(); });
  apply();

  // Share a build: the phone's share sheet where there is one, otherwise copy the link.
  grid.addEventListener('click', async e => {
    const sv = e.target.closest('[data-savebuild]');
    if (sv) {
      const id = sv.dataset.savebuild, on = !SAVED.has(id);
      on ? SAVED.add(id) : SAVED.delete(id); keepSet('wh-saved', SAVED);
      sv.classList.toggle('on', on); sv.setAttribute('aria-pressed', String(on)); sv.querySelector('span').textContent = on ? 'Saved' : 'Save';
      status.textContent = on ? 'Saved on this device.' : 'Removed from saved.';
      drawChips(); if (pick === 'saved') apply();
      return;
    }
    const hb = e.target.closest('[data-heart]');
    if (hb) {
      const id = hb.dataset.heart, on = !HEARTS.has(id);
      on ? HEARTS.add(id) : HEARTS.delete(id); keepSet('wh-hearts', HEARTS);
      hb.classList.toggle('on', on); hb.setAttribute('aria-pressed', String(on));
      hb.classList.remove('pop'); void hb.offsetWidth; if (on) hb.classList.add('pop');
      return;
    }
    const pickBtn = e.target.closest('[data-pick]');
    if (pickBtn) { q.value = ''; setPick(pickBtn.dataset.pick); (q.closest('section') || grid).scrollIntoView({ block: 'start' }); return; }
    const findBtn = e.target.closest('.tagp[data-find]');
    if (findBtn) { q.value = findBtn.dataset.find; setPick('all'); (q.closest('section') || grid).scrollIntoView({ block: 'start' }); return; }
    const btn = e.target.closest('[data-share]'); if (!btn) return;
    const url = new URL(btn.dataset.share, location.href).href;
    try {
      if (navigator.share) { await navigator.share({ title: btn.dataset.title, url }); return; }
      await navigator.clipboard.writeText(url); status.textContent = 'Link copied.';
    } catch (err) { if (err && err.name !== 'AbortError') status.textContent = 'Could not share. Copy the link from the address bar.'; }
  });

  // Surprise Me: open a random build
  $('surprise').addEventListener('click', () => { const b = live[Math.floor(Math.random() * live.length)]; if (b) location.href = b.url; });

  // At A Glance
  const news = window.NEWS || [];
  $('stat-builds').textContent = live.length;
  $('stat-subjects').textContent = subjects.length;
  const latest = news[0];
  if (latest) { const a = $('stat-latest'); a.textContent = latest.title || latest.text; if (latest.url) a.href = latest.url; }
  else $('stat-latest').parentElement.hidden = true;

  // News list
  const fmt = d => new Date(d + 'T00:00:00').toLocaleDateString('en-AU', { day: 'numeric', month: 'short', year: 'numeric' });
  $('newslist').innerHTML = news.map(n => `<li><time datetime="${esc(n.date)}">${esc(fmt(n.date))}</time><span>${n.url ? `<a href="${esc(n.url)}">${esc(n.text)}</a>` : esc(n.text)}</span></li>`).join('');

  // Subjects in About: each one filters the grid
  $('subjects').innerHTML = subjects.map(s => `<li><a href="#builds" data-subject="${esc(s.id)}">${esc(s.label)} <span>${s.n}</span></a></li>`).join('');
  $('subjects').addEventListener('click', e => { const a = e.target.closest('a[data-subject]'); if (!a) return; q.value = ''; setPick(a.dataset.subject); });

  // Ideas box: opens a new GitHub issue with the idea filled in
  const form = $('ideaform'), it = $('idea-title'), ib = $('idea-body'), err = $('idea-err');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const title = it.value.trim();
    if (!title) { err.textContent = 'Write your idea in a few words first.'; it.setAttribute('aria-invalid', 'true'); it.focus(); return; }
    err.textContent = ''; it.removeAttribute('aria-invalid');
    const body = (ib.value.trim() || 'No more details.') + '\n\n_Sent from the Ideas Box on wolfharrold.com_';
    location.href = 'https://github.com/WolfHarrold/WolfHarrold.github.io/issues/new?title=' + encodeURIComponent('Idea: ' + title) + '&body=' + encodeURIComponent(body);
  });

  // Side menu from the top left. It scrolls on its own while the page behind stays still.
  // Back, Escape, a tap outside or a swipe to the left closes it.
  const drawerEl = $('drawer');
  const navIcon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const LINKS = [
    ['#builds', 'Builds', 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
    ['#news', 'New', 'M12 3l2.5 5.3 5.8.7-4.3 4 1.1 5.8L12 16l-5.1 2.8 1.1-5.8-4.3-4 5.8-.7z'],
    ['#about', 'About', 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7.5h.01'],
    ['#help', 'Help Out', 'M12 20s-7.5-4.6-7.5-10.2A4.2 4.2 0 0 1 12 7.2a4.2 4.2 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z'],
    ['#ideas', 'Ideas', 'M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9V16h7v-2.1A6 6 0 0 0 12 3z'],
    ['memes/', "Wolf's Memes", 'M4 5h16v14H4zM4 15l5-5 4 4 3-3 4 4']
  ];
  function renderDrawer() {
    drawerEl.innerHTML = `<div class="hd-top"><b>Wolf Harrold</b><button class="navbtn" type="button" data-close aria-label="Close Menu">${navIcon('M6 6l12 12M18 6L6 18')}</button></div>
      <nav aria-label="Pages">${LINKS.map(([h, t, d]) => `<a class="hd-row" href="${h}" data-nav>${navIcon(d)}<span>${esc(t)}</span></a>`).join('')}</nav>
      <div class="hd-sep"></div><div class="hd-h">Subjects</div>
      ${[{ id: 'all', label: 'All Builds', n: live.length }, { id: 'saved', label: 'Saved Builds', n: SAVED.size }, ...subjects].map(s => `<button class="hd-row" type="button" data-go="${esc(s.id)}" aria-pressed="${pick === s.id}"><span class="hd-n">${s.n}</span><span>${esc(s.label)}</span></button>`).join('')}
      <div class="hd-sep"></div><div class="hd-h">Theme</div>${Shell.themeRow()}`;
  }
  const menu = Shell.drawer({ el: drawerEl, scrim: $('scrim'), behind: [$('page')], render: renderDrawer });
  $('menuBtn').addEventListener('click', e => menu.open(e.currentTarget));
  drawerEl.addEventListener('click', e => {
    if (e.target.closest('[data-close]')) { menu.close('user'); return; }
    if (e.target.closest('[data-nav]')) { menu.close('nav'); return; }
    const go = e.target.closest('[data-go]');
    if (go) { menu.close('nav'); q.value = ''; setPick(go.dataset.go); $('builds').scrollIntoView({ block: 'start' }); }
  });

  // Bell: what is new on the site since the last visit on this device
  Shell.bell({ button: $('bellBtn'), key: 'wh-news-seen', title: 'New On The Site', items: news, fmt });
  Shell.toTop();

  // Hearts and comments: a sheet slides up with the build's GitHub discussion (giscus),
  // the same way the Memes page works. One discussion for each build id.
  const GISCUS = { repo: 'WolfHarrold/WolfHarrold.github.io', repoId: 'R_kgDOWou-rw', category: 'Announcements', categoryId: 'DIC_kwDOWou-r84DO64m' };
  const sheet = $('talk'), sheetBody = $('talkBody');
  const talk = Shell.drawer({ el: sheet, scrim: $('talkScrim'), behind: [$('page')], swipe: false });
  function openTalk(id, from) {
    const b = live.find(x => x.id === id); if (!b) return;
    $('talkTitle').textContent = b.title;
    $('talkOpen').href = b.url;
    sheetBody.innerHTML = '<div class="giscus"></div>';
    const t = document.documentElement.dataset.theme;
    const s = document.createElement('script');
    const a = {
      src: 'https://giscus.app/client.js', 'data-repo': GISCUS.repo, 'data-repo-id': GISCUS.repoId,
      'data-category': GISCUS.category, 'data-category-id': GISCUS.categoryId,
      'data-mapping': 'specific', 'data-term': 'wolfharrold-build-' + b.id, 'data-strict': '1',
      'data-reactions-enabled': '1', 'data-emit-metadata': '0', 'data-input-position': 'bottom',
      'data-theme': t === 'light' ? 'light' : t === 'dark' ? 'catppuccin_mocha' : 'preferred_color_scheme',
      'data-lang': 'en', 'data-loading': 'lazy', crossorigin: 'anonymous'
    };
    for (const k in a) s.setAttribute(k, a[k]);
    s.async = true;
    sheetBody.appendChild(s);
    talk.open(from);
  }
  grid.addEventListener('click', e => { const t = e.target.closest('[data-talk]'); if (t) openTalk(t.dataset.talk, t); });
  $('talkClose').addEventListener('click', () => talk.close('user'));
  $('talkOpen').addEventListener('click', () => talk.close('nav'));
}
