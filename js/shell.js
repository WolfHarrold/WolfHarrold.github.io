/* Shared parts for every page of wolfharrold.com:
   the side menu (page behind stays still), the notices bell, back to top and the theme.
   Load it in <head> so the saved theme is set before the page draws. */
(function () {
  'use strict';
  var root = document.documentElement;
  var THEME_KEY = 'wh-theme';
  function savedTheme() { try { return localStorage.getItem(THEME_KEY) || 'auto'; } catch (e) { return 'auto'; } }
  function applyTheme(t) { if (t === 'light' || t === 'dark') root.dataset.theme = t; else delete root.dataset.theme; }
  applyTheme(savedTheme());

  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  };

  /* Scroll lock. The page is pinned in place, so only the open panel scrolls. */
  var locks = 0, lockY = 0;
  function lock() {
    if (locks++) return;
    lockY = window.scrollY;
    var b = document.body.style;
    b.position = 'fixed'; b.top = -lockY + 'px'; b.left = '0'; b.right = '0'; b.width = '100%';
    root.style.overflowY = 'scroll';
  }
  function unlock() {
    if (!locks || --locks) return;
    var b = document.body.style;
    b.position = b.top = b.left = b.right = b.width = '';
    root.style.overflowY = '';
    window.scrollTo(0, lockY);
  }

  /* Side menu. open(opener), close(how): how is 'user' (scrim, Escape, swipe),
     'nav' (a link or filter in the menu) or 'pop' (the Back button). */
  function drawer(opts) {
    var el = opts.el, scrim = opts.scrim, behind = opts.behind || [];
    var isOpen = false, opener = null;
    el.setAttribute('aria-hidden', 'true'); el.inert = true;
    function set(o) {
      isOpen = o;
      el.classList.toggle('open', o); if (scrim) scrim.classList.toggle('open', o);
      el.inert = !o; el.setAttribute('aria-hidden', String(!o));
      behind.forEach(function (b) { if (b) b.inert = o; });
      if (opts.onToggle) opts.onToggle(o);
    }
    function open(from) {
      if (isOpen) return;
      opener = from || document.activeElement;
      if (opts.render) opts.render();
      lock(); set(true);
      try { history.pushState({ whDrawer: 1 }, ''); } catch (e) {}
      var f = el.querySelector('a[href],button:not([disabled])'); if (f) f.focus({ preventScroll: true });
    }
    function close(how) {
      if (!isOpen) return;
      set(false); el.style.transform = ''; unlock();
      if (how !== 'pop' && history.state && history.state.whDrawer) {
        if (how === 'nav') { try { history.replaceState(null, ''); } catch (e) {} }
        else history.back();
      }
      if (how !== 'nav' && opener && opener.focus) opener.focus({ preventScroll: true });
    }
    if (scrim) scrim.addEventListener('click', function () { close('user'); });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && isOpen) close('user'); });
    window.addEventListener('popstate', function () { if (isOpen) close('pop'); });
    /* Swipe the menu to the left to close it. */
    var x0 = null, dx = 0;
    if (opts.swipe !== false) {
    el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; dx = 0; }, { passive: true });
    el.addEventListener('touchmove', function (e) {
      if (x0 === null) return;
      dx = Math.min(0, e.touches[0].clientX - x0);
      if (dx < -8) { el.style.transition = 'none'; el.style.transform = 'translateX(' + dx + 'px)'; }
    }, { passive: true });
    el.addEventListener('touchend', function () {
      el.style.transition = ''; el.style.transform = '';
      if (dx < -70) close('user');
      x0 = null; dx = 0;
    });
    }
    return { open: open, close: close, isOpen: function () { return isOpen; } };
  }

  /* Notices bell: lists new items since the last time the panel was opened on this device. */
  function bell(opts) {
    var btn = opts.button, key = opts.key, items = (opts.items || []).slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
    var seen = store.get(key, '');
    var first = !seen;
    var fresh = function () { return items.filter(function (i) { return !seen || String(i.date) > seen; }); };
    var dot = document.createElement('span'); dot.className = 'sh-dot'; dot.setAttribute('aria-hidden', 'true');
    btn.classList.add('sh-bell'); btn.appendChild(dot);
    var panel = document.createElement('div');
    panel.className = 'sh-pop'; panel.id = key + '-panel'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', opts.title || 'Notices');
    document.body.appendChild(panel);
    btn.setAttribute('aria-controls', panel.id); btn.setAttribute('aria-expanded', 'false');
    var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    function label() {
      var n = fresh().length;
      dot.hidden = !n;
      btn.setAttribute('aria-label', (opts.title || 'Notices') + (n ? ', ' + n + ' new' : ''));
    }
    function render() {
      var nw = fresh();
      var list = (nw.length && !first ? nw : items).slice(0, 8);
      panel.innerHTML = '<div class="sh-pop-h"><b>' + esc(opts.title || 'Notices') + '</b><span>' +
        (first ? 'Latest' : nw.length ? nw.length + ' new since your last visit' : 'Nothing new since your last visit') + '</span></div>' +
        (list.length ? '<ul>' + list.map(function (i) {
          return '<li><time datetime="' + esc(i.date) + '">' + esc(opts.fmt ? opts.fmt(i.date) : i.date) + '</time>' +
            (i.url ? '<a href="' + esc(i.url) + '">' + esc(i.text) + '</a>' : '<span>' + esc(i.text) + '</span>') + '</li>';
        }).join('') + '</ul>' : '<p>Nothing here yet.</p>');
    }
    function show(o) {
      if (o) {
        render(); panel.hidden = false; btn.setAttribute('aria-expanded', 'true');
        if (items.length) { seen = String(items[0].date); first = false; store.set(key, seen); }
        label();
      } else { panel.hidden = true; btn.setAttribute('aria-expanded', 'false'); }
    }
    btn.addEventListener('click', function (e) { e.stopPropagation(); show(panel.hidden); });
    panel.addEventListener('click', function (e) { if (e.target.closest('a')) show(false); });
    document.addEventListener('click', function (e) { if (!panel.hidden && !panel.contains(e.target)) show(false); });
    window.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { show(false); btn.focus(); } });
    label();
    return { close: function () { show(false); } };
  }

  /* Back to top: shows after some scrolling. */
  function toTop() {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'sh-top'; b.hidden = true; b.setAttribute('aria-label', 'Back to top');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 11l6-6 6 6"/></svg>';
    b.addEventListener('click', function () {
      var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    });
    document.body.appendChild(b);
    var tick = false;
    window.addEventListener('scroll', function () {
      if (tick || locks) return; tick = true;
      requestAnimationFrame(function () { b.hidden = window.scrollY < 900; tick = false; });
    }, { passive: true });
  }

  /* Theme switch for a menu: returns markup, and handles clicks on [data-theme-set]. */
  function themeRow() {
    var t = savedTheme();
    return '<div class="sh-theme" role="group" aria-label="Theme">' + [['auto', 'Auto'], ['light', 'Light'], ['dark', 'Dark']].map(function (o) {
      return '<button type="button" data-theme-set="' + o[0] + '" aria-pressed="' + (t === o[0]) + '">' + o[1] + '</button>';
    }).join('') + '</div>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('[data-theme-set]'); if (!b) return;
    var t = b.getAttribute('data-theme-set'); store.set(THEME_KEY, t); applyTheme(t);
    var g = b.parentNode.children; for (var i = 0; i < g.length; i++) g[i].setAttribute('aria-pressed', String(g[i] === b));
  });

  window.Shell = { drawer: drawer, bell: bell, toTop: toTop, themeRow: themeRow, lock: lock, unlock: unlock };
})();
