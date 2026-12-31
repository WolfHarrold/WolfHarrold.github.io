/* Phosphor DF phone demo. A small phone operating system built only from DF components and tokens,
   shown in a Galaxy S10+ style frame (screen 412 x 869 CSS px). Sample content only. */
(function () {
  'use strict';
  var D = window.PhosphorDF, T = window.DF_TOKENS;
  var h = React.createElement, useState = React.useState, useEffect = React.useEffect, useRef = React.useRef;
  var DEV_W = 440, DEV_H = 897;
  var REDUCED = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Data ---------- */
  var APPS = {
    talk: { name: 'Messages', glyph: 'talk', tone: 'lime' },
    globe: { name: 'Web', glyph: 'globe', tone: 'bondi' },
    mail: { name: 'Mail', glyph: 'mail', tone: 'blueberry' },
    music: { name: 'Music', glyph: 'music', tone: 'strawberry' },
    photo: { name: 'Gallery', glyph: 'photo', tone: 'tangerine' },
    clock: { name: 'Clock', glyph: 'clock', tone: 'grape' },
    palette: { name: 'Palette', glyph: 'spark', tone: 'pitaya' },
    settings: { name: 'Settings', glyph: 'gear', tone: 'graphite' },
    guide: { name: 'Guide', glyph: 'arrow', tone: 'blue' }
  };
  var GRID = ['photo', 'clock', 'palette', 'settings', 'guide'];
  var DOCK = ['talk', 'globe', 'mail', 'music'];

  /* The 17 DF components, where each one shows, and the screen a tour link opens. */
  var COMPS = [
    { n: 'Window', app: 'globe', sub: 'windows', glyph: 'globe', tone: 'bondi', where: 'Web app, Windows tab, and the Recents view' },
    { n: 'Panel', app: 'palette', sub: 'shape', glyph: 'spark', tone: 'pitaya', where: 'Palette app, Shape tab, and the home widgets' },
    { n: 'AquaButton', app: 'clock', sub: 'timer', glyph: 'clock', tone: 'grape', where: 'Every app. The timer uses all three kinds' },
    { n: 'SegmentedControl', app: 'clock', sub: 'timer', glyph: 'clock', tone: 'grape', where: 'Clock tabs and Settings, Display' },
    { n: 'SourceList', app: 'settings', sub: null, glyph: 'gear', tone: 'graphite', where: 'Settings menu, Mail boxes and Music library' },
    { n: 'Menu', app: 'globe', sub: 'desktop', glyph: 'globe', tone: 'bondi', where: 'Web app, Desktop tab, and the power menu' },
    { n: 'Disclosure', app: 'settings', sub: 'about', glyph: 'gear', tone: 'graphite', where: 'Settings, About Phone' },
    { n: 'ProgressBar', app: 'clock', sub: 'timer', glyph: 'clock', tone: 'grape', where: 'Timer, Music, start up and software update' },
    { n: 'GlossIcon', app: 'home', sub: null, glyph: 'photo', tone: 'tangerine', where: 'Home screen icons' },
    { n: 'FeatureLink', app: 'guide', sub: 'tour', glyph: 'arrow', tone: 'blue', where: 'This tour list' },
    { n: 'ChapterOpener', app: 'guide', sub: 'manual', glyph: 'arrow', tone: 'blue', where: 'Guide app, Manual tab' },
    { n: 'StepList', app: 'guide', sub: 'manual', glyph: 'arrow', tone: 'blue', where: 'Guide app, Manual tab' },
    { n: 'Callout', app: 'shade', sub: null, glyph: 'talk', tone: 'lime', where: 'Notifications in the quick panel' },
    { n: 'RunningFooter', app: 'guide', sub: 'manual', glyph: 'arrow', tone: 'blue', where: 'End of the Manual tab' },
    { n: 'Poster', app: 'photo', sub: null, glyph: 'photo', tone: 'tangerine', where: 'Gallery app and the wallpaper' },
    { n: 'Logo', app: 'settings', sub: 'about', glyph: 'gear', tone: 'graphite', where: 'Start up screen and About Phone' },
    { n: 'Scene', app: 'lock', sub: null, glyph: 'spark', tone: 'pitaya', where: 'Lock screen and the Web app, Scene tab' }
  ];
  var SEEN_BY = {
    boot: ['Logo', 'ProgressBar'], lock: ['Scene', 'AquaButton', 'Logo'], home: ['GlossIcon', 'Panel', 'ProgressBar', 'AquaButton'],
    shade: ['Callout', 'AquaButton'], power: ['Menu'], recents: ['Window', 'AquaButton'],
    'globe:windows': ['Window', 'SegmentedControl', 'AquaButton'], 'globe:scene': ['Scene', 'GlossIcon', 'SegmentedControl'],
    'globe:desktop': ['Window', 'Menu', 'SourceList', 'SegmentedControl'],
    'mail:boxes': ['SourceList'], 'mail:read': ['AquaButton'], 'mail:more': ['Menu'], 'mail:compose': ['Window'],
    'talk:chat': ['Panel', 'AquaButton'], 'music:main': ['Panel', 'ProgressBar', 'AquaButton', 'SourceList', 'GlossIcon'],
    'photo:grid': ['Poster'], 'photo:view': ['Poster', 'AquaButton'],
    'clock:alarm': ['SegmentedControl', 'AquaButton'], 'clock:timer': ['SegmentedControl', 'ProgressBar', 'AquaButton'], 'clock:stopwatch': ['SegmentedControl', 'AquaButton'],
    'palette:colour': ['SegmentedControl'], 'palette:shape': ['Panel', 'SegmentedControl'], 'palette:type': ['SegmentedControl'], 'palette:space': ['SegmentedControl'],
    'settings:root': ['SourceList'], 'settings:display': ['SegmentedControl'], 'settings:sounds': ['ProgressBar', 'AquaButton'],
    'settings:battery': ['ProgressBar', 'Callout'], 'settings:update': ['ProgressBar', 'AquaButton'], 'settings:about': ['Logo', 'Disclosure'],
    'guide:tour': ['FeatureLink', 'ProgressBar', 'SegmentedControl'], 'guide:manual': ['ChapterOpener', 'StepList', 'Callout', 'RunningFooter', 'Disclosure', 'FeatureLink']
  };

  var MAIL = [
    { id: 1, box: 'inbox', from: 'Palette Club', subj: 'New 2000s Tints Are In', when: '8:12 pm', unread: true, flag: false,
      body: 'Three new tints are now in the library: Ice Blue, Baby Pink and Digital Lime. Use them for glows and quiet panels. Keep text on Ice Blue dark.' },
    { id: 2, box: 'inbox', from: 'Design Team', subj: 'Pinstripe Review on Monday', when: '4:40 pm', unread: true, flag: true,
      body: 'We review the pinstripe windows on Monday at 10 am. Bring one screen that uses the brushed metal window, and one that does not.' },
    { id: 3, box: 'inbox', from: 'Phosphor Updates', subj: 'DragonFruit Version 2 Is Ready', when: 'Yesterday', unread: true, flag: false,
      body: 'Version 2 adds textures, a golden ratio spacing scale and the new Scene component. Open Settings, Software Update, to see the demo update.' },
    { id: 4, box: 'drafts', from: 'Me', subj: 'Gel Button Sizes', when: 'Tuesday', unread: false, flag: false,
      body: 'Draft. The gel button stays at 36 px high. The tap area is 44 px.' },
    { id: 5, box: 'junk', from: 'Prize Desk', subj: 'You Won A Glossy Prize', when: 'Monday', unread: false, flag: false,
      body: 'This is a sample junk message. Real junk mail asks you to click a link. Do not.' }
  ];
  var TRACKS = [
    { t: 'Bondi Blue Morning', a: 'The Candy Shells', len: 214, list: 'mix' },
    { t: 'Gel Button Shuffle', a: 'The Candy Shells', len: 188, list: 'mix' },
    { t: 'Pinstripe Dreams', a: 'Brushed Metal', len: 247, list: 'mix' },
    { t: 'Tangerine Drive', a: 'Brushed Metal', len: 201, list: 'drive' },
    { t: 'Lime Gloss', a: 'Snow Panel', len: 176, list: 'drive' },
    { t: 'Graphite Night', a: 'Snow Panel', len: 233, list: 'night' },
    { t: 'Pitaya Glow', a: 'The Candy Shells', len: 195, list: 'night' }
  ];
  /* Gallery: six original DragonFruit silhouettes drawn for this demo. */
  var DOCTOR_ART = {"rocket":[["path",{"d":"M70 18 C84 34 88 60 86 104 L54 104 C52 60 56 34 70 18 Z","fill":"var(--silhouette)"}],["path",{"d":"M54 84 L36 120 L54 112 Z","fill":"var(--silhouette)"}],["path",{"d":"M86 84 L104 120 L86 112 Z","fill":"var(--silhouette)"}],["path",{"d":"M60 108 L80 108 L76 126 L64 126 Z","fill":"var(--silhouette)"}],["path",{"d":"M64 130 L70 160 L76 130 Z","fill":"var(--silhouette)"}]],"lighthouse":[["path",{"d":"M58 50 L82 50 L90 160 L50 160 Z","fill":"var(--silhouette)"}],["path",{"d":"M54 38 L86 38 L86 50 L54 50 Z","fill":"var(--silhouette)"}],["path",{"d":"M60 26 L80 26 L86 38 L54 38 Z","fill":"var(--silhouette)"}],["circle",{"cx":70,"cy":20,"r":6,"fill":"var(--silhouette)"}],["path",{"d":"M40 160 L100 160 L104 168 L36 168 Z","fill":"var(--silhouette)"}]],"robot":[["path",{"d":"M48 40 L92 40 L92 76 L48 76 Z","fill":"var(--silhouette)"}],["path",{"d":"M68 28 L72 28 L72 40 L68 40 Z","fill":"var(--silhouette)"}],["circle",{"cx":70,"cy":24,"r":5,"fill":"var(--silhouette)"}],["path",{"d":"M44 84 L96 84 L96 132 L44 132 Z","fill":"var(--silhouette)"}],["path",{"d":"M30 88 L42 88 L42 124 L30 124 Z","fill":"var(--silhouette)"}],["path",{"d":"M98 88 L110 88 L110 124 L98 124 Z","fill":"var(--silhouette)"}],["path",{"d":"M52 134 L64 134 L64 166 L52 166 Z","fill":"var(--silhouette)"}],["path",{"d":"M76 134 L88 134 L88 166 L76 166 Z","fill":"var(--silhouette)"}]],"cactus":[["path",{"d":"M62 40 Q70 30 78 40 L78 166 L62 166 Z","fill":"var(--silhouette)"}],["path",{"d":"M62 100 L44 100 Q38 100 38 92 L38 66 Q42 58 48 66 L48 88 L62 88 Z","fill":"var(--silhouette)"}],["path",{"d":"M78 84 L94 84 L94 58 Q98 50 104 58 L104 88 Q104 96 98 96 L78 96 Z","fill":"var(--silhouette)"}],["path",{"d":"M50 160 L90 160 L94 168 L46 168 Z","fill":"var(--silhouette)"}]],"wolf":[["path",{"d":"M40 40 L58 72 L82 72 L100 40 L96 92 L80 120 L70 140 L60 120 L44 92 Z","fill":"var(--silhouette)"}],["path",{"d":"M66 124 L74 124 L70 132 Z","fill":"var(--silhouette)"}]],"palm":[["path",{"d":"M68 70 Q74 120 66 166 L76 166 Q84 120 76 70 Z","fill":"var(--silhouette)"}],["path",{"d":"M72 70 Q50 46 24 56 Q46 52 66 74 Z","fill":"var(--silhouette)"}],["path",{"d":"M72 70 Q96 44 120 56 Q98 52 78 74 Z","fill":"var(--silhouette)"}],["path",{"d":"M72 68 Q60 36 40 30 Q62 40 70 70 Z","fill":"var(--silhouette)"}],["path",{"d":"M72 68 Q88 34 108 30 Q86 40 76 70 Z","fill":"var(--silhouette)"}],["ellipse",{"cx":70,"cy":166,"rx":30,"ry":4,"fill":"var(--silhouette)"}]]};
  var POSTERS = [
    { tone: 'blue', fig: 'rocket', word: 'Rocket', name: 'Rocket', actor: 'DragonFruit' },
    { tone: 'pink', fig: 'lighthouse', word: 'Beacon', name: 'Lighthouse', actor: 'DragonFruit' },
    { tone: 'green', fig: 'robot', word: 'Robot', name: 'Robot', actor: 'DragonFruit' },
    { tone: 'yellow', fig: 'cactus', word: 'Desert', name: 'Cactus', actor: 'DragonFruit' },
    { tone: 'pitaya', fig: 'wolf', word: 'Wolf', name: 'Wolf', actor: 'DragonFruit' },
    { tone: 'tangerine', fig: 'palm', word: 'Island', name: 'Palm Tree', actor: 'DragonFruit' }
  ];
  function figNodes(list, pre) {
    return list.map(function (e, i) {
      var props = Object.assign({ key: pre + i }, e[1]);
      return e[0] === 'g' ? h('g', props, figNodes(e[2], pre + i + '-')) : h(e[0], props);
    });
  }
  function DoctorPoster(p) {
    var ps = p.ps || POSTERS[0];
    return h(D.Poster, { tone: ps.tone, word: p.word ? ps.word : undefined, width: p.width, height: p.height,
      figure: figNodes(DOCTOR_ART[ps.fig] || DOCTOR_ART.rocket, ps.fig) });
  }
  var TONE_HEX = { blue: 'pop-blue', pink: 'pop-pink', green: 'pop-green', yellow: 'pop-yellow', pitaya: 'pitaya', tangerine: 'candy-tangerine',
    bondi: 'candy-bondi', strawberry: 'candy-strawberry', lime: 'candy-lime', grape: 'candy-grape' };

  /* ---------- Helpers ---------- */
  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }
  function fmtTime(d) { var s = d.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' }); return s.replace(/\s?[ap]\.?m\.?$/i, ''); }
  function ampm(d) { return d.getHours() < 12 ? 'AM' : 'PM'; }
  function fmtDate(d) { return d.toLocaleDateString('en-AU', { weekday: 'long', day: 'numeric', month: 'long' }); }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2); }
  function tokenVal(v, theme) { return typeof v === 'object' ? v[theme] : v; }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem('dfphone.' + k)); localStorage.setItem('dfphone.' + k, JSON.stringify(v)); } catch (e) { return null; } }

  function Svg(p) { return h('svg', { width: p.w || 24, height: p.h || 24, viewBox: p.vb || '0 0 24 24', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', strokeWidth: p.sw || 2, strokeLinecap: 'round', strokeLinejoin: 'round' }, p.children); }
  var ICON = {
    back: function () { return h(Svg, null, h('path', { d: 'M15 5L8 12L15 19' })); },
    home: function () { return h(Svg, null, h('rect', { x: 6, y: 6, width: 12, height: 12, rx: 4 })); },
    recents: function () { return h(Svg, null, h('path', { d: 'M7 6V18M12 6V18M17 6V18' })); },
    signal: function () { return h(Svg, { w: 16, h: 14, vb: '0 0 16 14', sw: 0 }, [3, 6, 9, 12].map(function (x, i) { return h('rect', { key: i, x: x - 2.5, y: 12 - (i + 1) * 3, width: 2.5, height: (i + 1) * 3, rx: 0.6, fill: 'currentColor' }); })); },
    wifi: function () { return h(Svg, { w: 16, h: 14, vb: '0 0 16 14', sw: 1.8 }, h('path', { d: 'M1.5 5A9.5 9.5 0 0 1 14.5 5M4 8A6 6 0 0 1 12 8M6.5 11A2.5 2.5 0 0 1 9.5 11' })); },
    plane: function () { return h(Svg, { w: 16, h: 14, vb: '0 0 16 14', sw: 1.6 }, h('path', { d: 'M8 1V13M2 8L8 5L14 8M5 13H11' })); },
    mute: function () { return h(Svg, { w: 16, h: 14, vb: '0 0 16 14', sw: 1.6 }, h('path', { d: 'M2 5H5L9 2V12L5 9H2ZM11.5 5L15 9M15 5L11.5 9' })); },
    torch: function () { return h(Svg, { w: 16, h: 14, vb: '0 0 16 14', sw: 1.6 }, h('path', { d: 'M5 1H11L10 5H6ZM6 5V13H10V5' })); },
    bt: function () { return h(Svg, { w: 16, h: 14, vb: '0 0 16 14', sw: 1.6 }, h('path', { d: 'M4 4L11 10L8 12.5V1.5L11 4L4 10' })); },
    moon: function () { return h(Svg, { w: 16, h: 14, vb: '0 0 16 14', sw: 1.6 }, h('path', { d: 'M11 10.5A5 5 0 0 1 6 2A5.5 5.5 0 1 0 11 10.5Z' })); },
    flat: function () { return h(Svg, { w: 16, h: 14, vb: '0 0 16 14', sw: 1.6 }, h('rect', { x: 2, y: 3, width: 12, height: 8, rx: 1.5 })); },
    power: function () { return h(Svg, { w: 16, h: 14, vb: '0 0 16 14', sw: 1.6 }, h('path', { d: 'M8 1.5V7M4.5 3.5A5 5 0 1 0 11.5 3.5' })); },
    battery: function (pct) { return h(Svg, { w: 26, h: 14, vb: '0 0 26 14', sw: 1.4 }, h('rect', { x: 1, y: 2, width: 21, height: 10, rx: 2.5 }), h('rect', { x: 23, y: 5, width: 2, height: 4, rx: 1, fill: 'currentColor', stroke: 'none' }), h('rect', { x: 3, y: 4, width: Math.max(1, 17 * pct / 100), height: 6, rx: 1.2, fill: 'currentColor', stroke: 'none' })); }
  };

  /* ---------- App frame ---------- */
  function AppFrame(p) {
    var ref = useRef(null);
    useEffect(function () { if (ref.current && p.focus) ref.current.focus({ preventScroll: true }); }, [p.title]);
    return h('section', { className: 'app fade', 'aria-label': p.title },
      h('header', { className: 'app-head' },
        p.onBack ? h('button', { type: 'button', className: 'ph-icobtn back', 'aria-label': 'Back', onClick: p.onBack }, ICON.back()) : null,
        h('h1', { ref: ref, tabIndex: -1 }, p.title),
        p.actions || null),
      p.top || null,
      h('div', { className: cx('app-body', p.flush && 'flush') }, p.children),
      p.bottom || null);
  }

  /* ---------- Apps ---------- */
  function MailApp(p) {
    var st = useState(p.sub || 'boxes'), view = st[0], setView = st[1];
    var bx = useState('inbox'), box = bx[0], setBox = bx[1];
    var cur = useState(null), msg = cur[0], setMsg = cur[1];
    var mo = useState(false), more = mo[0], setMore = mo[1];
    var cm = useState(false), compose = cm[0], setCompose = cm[1];
    var dr = useState({ to: '', subj: '', body: '' }), draft = dr[0], setDraft = dr[1];
    var mails = p.mails;
    useEffect(function () { p.onView('mail:' + (compose ? 'compose' : more ? 'more' : view)); }, [view, more, compose]);
    useEffect(function () {
      p.setBack(compose ? function () { setCompose(false); } : more ? function () { setMore(false); } :
        view === 'read' ? function () { setView('list'); } : view === 'list' ? function () { setView('boxes'); } : null);
    }, [view, more, compose]);
    function count(b) { return mails.filter(function (m) { return (b === 'flagged' ? m.flag : m.box === b) && (m.unread || b === 'drafts'); }).length || undefined; }
    var groups = [
      { heading: 'Mailboxes', items: [
        { label: 'Inbox', key: 'inbox', icon: 'mail', tone: 'blueberry', count: count('inbox') },
        { label: 'Drafts', key: 'drafts', icon: 'talk', tone: 'graphite', count: count('drafts') },
        { label: 'Sent', key: 'sent', icon: 'arrow', tone: 'bondi' },
        { label: 'Junk', key: 'junk', icon: 'spark', tone: 'tangerine' }] },
      { heading: 'Smart Mailboxes', items: [{ label: 'Flagged', key: 'flagged', icon: 'clock', tone: 'strawberry', count: count('flagged') }] }
    ];
    var names = { inbox: 'Inbox', drafts: 'Drafts', sent: 'Sent', junk: 'Junk', flagged: 'Flagged' };
    var list = mails.filter(function (m) { return box === 'flagged' ? m.flag : m.box === box; });
    var title = view === 'boxes' ? 'Mail' : view === 'list' ? names[box] : (msg && msg.subj) || 'Message';
    var body;
    if (view === 'boxes') {
      body = [h(D.SourceList, { key: 's', groups: groups, label: 'Mailboxes', selected: box, onSelect: function (k) { setBox(k); setView('list'); } }),
        h('h2', { key: 'h', className: 'sec' }, 'Latest in Inbox'),
        h('div', { key: 'r' }, mails.filter(function (x) { return x.box === 'inbox'; }).slice(0, 3).map(function (m) {
          return h('button', { key: m.id, type: 'button', className: cx('ph-row', m.unread && 'unread'), onClick: function () { p.update(m.id, { unread: false }); setBox('inbox'); setMsg(m); setView('read'); } },
            h('span', { className: 'grow' }, h('span', { className: 'ttl' }, m.from + (m.unread ? ', unread' : '')), h('span', { className: 'sub' }, m.subj)),
            h('span', { className: 'meta' }, m.when));
        })),
        h('p', { key: 'n', className: 'sample-note' }, 'Sample mail. This phone sends and receives no real mail.')];
    } else if (view === 'list') {
      body = list.length ? list.map(function (m) {
        return h('button', { key: m.id, type: 'button', className: cx('ph-row', m.unread && 'unread'), onClick: function () { p.update(m.id, { unread: false }); setMsg(m); setView('read'); } },
          h('span', { className: 'grow' }, h('span', { className: 'ttl' }, m.from + (m.unread ? ', unread' : '')), h('span', { className: 'sub' }, m.subj)),
          h('span', { className: 'meta' }, m.when));
      }) : h('p', { className: 'muted', style: { padding: 16 } }, 'This mailbox is empty.');
    } else {
      var m = mails.filter(function (x) { return msg && x.id === msg.id; })[0] || msg;
      body = h('div', { style: { padding: 16, display: 'flex', flexDirection: 'column', gap: 16 } },
        h('dl', { className: 'kv' }, h('dt', null, 'From'), h('dd', null, m.from), h('dt', null, 'Received'), h('dd', null, m.when)),
        h('p', { className: 'body', style: { margin: 0 } }, m.body),
        h('div', { className: 'btns' },
          h(D.AquaButton, { icon: 'mail', onClick: function () { setDraft({ to: m.from, subj: 'Re: ' + m.subj, body: '' }); setCompose(true); } }, 'Reply'),
          h(D.AquaButton, { variant: 'plain', onClick: function () { p.update(m.id, { box: 'sent' === m.box ? 'sent' : 'junk' === m.box ? 'inbox' : 'junk' }); p.toast(m.box === 'junk' ? 'Moved to Inbox' : 'Moved to Junk'); setView('list'); } }, m.box === 'junk' ? 'Not Junk' : 'Junk'),
          h(D.AquaButton, { variant: 'plain', pressed: more, onClick: function () { setMore(!more); } }, 'More')),
        more ? h(D.Menu, { title: 'Message', items: [
          { label: 'Mark as Unread', onSelect: function () { p.update(m.id, { unread: true }); setMore(false); p.toast('Marked as unread'); } },
          { label: 'Flag', mark: m.flag ? 'check' : undefined, onSelect: function () { p.update(m.id, { flag: !m.flag }); setMore(false); } },
          { separator: true },
          { label: 'Print', shortcut: 'Ctrl P', disabled: true },
          { label: 'Close Menu', onSelect: function () { setMore(false); } }] }) : null);
    }
    var sheet = compose ? h('div', { className: 'scrim', style: { justifyContent: 'flex-start', paddingTop: 42 } },
      h(D.Window, { title: 'New Message', unsaved: !!(draft.to || draft.subj || draft.body), width: 380, onClose: function () { setCompose(false); }, onMinimise: function () { setCompose(false); p.toast('Draft kept'); },
        toolbar: h('div', { className: 'btns' },
          h(D.AquaButton, { icon: 'arrow', onClick: function () { p.add({ id: Date.now(), box: 'sent', from: 'Me to ' + (draft.to || 'no one'), subj: draft.subj || 'No Subject', when: 'Now', unread: false, flag: false, body: draft.body || 'No text.' }); setCompose(false); setDraft({ to: '', subj: '', body: '' }); p.toast('Put in Sent. No mail left this demo phone.'); } }, 'Send'),
          h(D.AquaButton, { variant: 'plain', onClick: function () { setCompose(false); } }, 'Cancel')) },
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
          h('label', { className: 'field' }, 'To', h('input', { value: draft.to, autoComplete: 'off', onChange: function (e) { setDraft(Object.assign({}, draft, { to: e.target.value })); } })),
          h('label', { className: 'field' }, 'Subject', h('input', { value: draft.subj, onChange: function (e) { setDraft(Object.assign({}, draft, { subj: e.target.value })); } })),
          h('label', { className: 'field' }, 'Message', h('textarea', { rows: 5, value: draft.body, onChange: function (e) { setDraft(Object.assign({}, draft, { body: e.target.value })); } }))))) : null;
    return h(React.Fragment, null,
      h(AppFrame, { title: title, focus: true, flush: view !== 'boxes', onBack: view !== 'boxes' ? function () { setView(view === 'read' ? 'list' : 'boxes'); setMore(false); } : null,
        actions: h(D.AquaButton, { variant: 'plain', icon: 'mail', onClick: function () { setDraft({ to: '', subj: '', body: '' }); setCompose(true); } }, 'New') }, body),
      sheet);
  }

  function TalkApp(p) {
    var st = useState(p.sub || null), open = st[0], setOpen = st[1];
    var tx = useState(''), text = tx[0], setText = tx[1];
    var endRef = useRef(null);
    var chat = p.chats.filter(function (c) { return c.id === open; })[0];
    useEffect(function () { p.onView(open ? 'talk:chat' : 'talk:list'); p.setBack(open ? function () { setOpen(null); } : null); if (open) p.read(open); }, [open]);
    useEffect(function () { if (endRef.current) endRef.current.scrollIntoView({ block: 'end' }); if (open) p.read(open); }, [chat && chat.msgs.length]);
    if (!chat) {
      return h(AppFrame, { title: 'Messages', focus: true, flush: true },
        p.chats.map(function (c) {
          var last = c.msgs[c.msgs.length - 1];
          return h('button', { key: c.id, type: 'button', className: cx('ph-row', c.unread && 'unread'), onClick: function () { setOpen(c.id); } },
            h(D.GlossIcon, { glyph: 'talk', tone: c.tone, size: 42 }),
            h('span', { className: 'grow' }, h('span', { className: 'ttl' }, c.name + (c.unread ? ', ' + c.unread + ' new' : '')), h('span', { className: 'sub' }, last.text)),
            h('span', { className: 'meta' }, last.when));
        }),
        h('p', { className: 'sample-note', style: { padding: 16 } }, 'Sample chats. Replies come from the demo, not from a person.'));
    }
    function send(e) { e.preventDefault(); if (!text.trim()) return; p.send(chat.id, text.trim()); setText(''); }
    return h(AppFrame, { title: chat.name, focus: true, flush: true, onBack: function () { setOpen(null); },
      bottom: h('form', { className: 'compose', onSubmit: send },
        h('label', { className: 'field' }, 'Message', h('input', { value: text, autoComplete: 'off', onChange: function (e) { setText(e.target.value); } })),
        h(D.AquaButton, { type: 'submit', icon: 'arrow', disabled: !text.trim() }, 'Send')) },
      h('div', { className: 'chat', role: 'log', 'aria-label': 'Conversation with ' + chat.name },
        chat.msgs.map(function (m, i) {
          return h('div', { key: i, className: cx('bub', m.me && 'me') },
            h(D.Panel, { variant: m.me ? 'shell' : 'glass', tone: m.me ? 'bondi' : undefined }, h('span', { className: 'df-visually-hidden' }, m.me ? 'You: ' : chat.name + ': '), m.text),
            h('div', { className: 'when' }, m.when));
        }),
        chat.typing ? h('p', { className: 'small muted', style: { margin: 0 } }, chat.name + ' is typing') : null,
        h('div', { ref: endRef })));
  }

  function WebApp(p) {
    var tabs = ['windows', 'scene', 'desktop'];
    var st = useState(Math.max(0, tabs.indexOf(p.sub))), tab = st[0], setTab = st[1];
    var mw = useState(true), unsaved = mw[0], setUnsaved = mw[1];
    var cl = useState(false), closed = cl[0], setClosed = cl[1];
    var mn = useState({ grid: true, ruler: false, sel: 'swatches' }), menu = mn[0], setMenu = mn[1];
    useEffect(function () { p.onView('globe:' + tabs[tab]); p.setBack(null); }, [tab]);
    var url = ['df.example/windows', 'df.example/scene', 'df.example/desktop'][tab];
    var content;
    if (tab === 0) {
      content = [
        closed ? h('div', { key: 'c', className: 'btns' }, h('p', { className: 'small muted', style: { margin: 0 } }, 'You closed the Colour Notes window.'), h(D.AquaButton, { variant: 'plain', onClick: function () { setClosed(false); } }, 'Open It Again')) :
          h(D.Window, { key: 'a', title: 'Colour Notes', unsaved: unsaved, width: '100%', onClose: function () { setClosed(true); p.toast('Window closed'); }, onMinimise: function () { p.toast('Minimise sends the window to the Dock on a desktop'); }, onZoom: function () { p.toast('Zoom makes the window fill the screen on a desktop'); },
            toolbar: h(D.AquaButton, { variant: 'plain', onClick: function () { setUnsaved(false); p.toast('Saved'); } }, 'Save') },
            h('p', { className: 'body', style: { margin: 0 } }, unsaved ? 'This window has changes that you did not save. Look for the dot in the red light.' : 'Saved. The dot in the close light is gone.')),
        h(D.Window, { key: 'm', title: 'Swatch Meter', variant: 'metal', width: '100%' }, h(D.ProgressBar, { value: 62, label: 'Gel blue in this screen: 62%' })),
        h(D.Window, { key: 'i', title: 'Inactive Window', inactive: true, width: '100%' }, h('p', { className: 'small', style: { margin: 0 } }, 'An inactive window has grey lights and a quiet title bar.'))];
    } else if (tab === 1) {
      content = h(D.Scene, { headline: 'Depth With Light', label: 'Scene sample', theme: p.theme,
        object: h(React.Fragment, null, h(D.GlossIcon, { glyph: 'music', tone: 'strawberry', size: 60 }), h(D.GlossIcon, { glyph: 'globe', tone: 'bondi', size: 76 }), h(D.GlossIcon, { glyph: 'spark', tone: 'lime', size: 60 })) },
        h('p', null, 'Key light from the top left, a floor at the golden line, a soft contact shadow and a vignette.'));
    } else {
      content = h(D.Window, { title: 'Swatch Library', width: '100%', plain: true, toolbar: h('div', { className: 'btns' },
        h(D.AquaButton, { variant: 'plain', pressed: menu.open, onClick: function () { setMenu(Object.assign({}, menu, { open: !menu.open })); } }, 'View Menu')) },
        h('div', { className: 'desk' },
          h(D.SourceList, { label: 'Library', selected: menu.sel, onSelect: function (k) { setMenu(Object.assign({}, menu, { sel: k })); }, groups: [{ heading: 'Library', items: [
            { label: 'Swatches', key: 'swatches', icon: 'spark', tone: 'pitaya', count: 50 }, { label: 'Textures', key: 'textures', icon: 'photo', tone: 'tangerine', count: 5 }, { label: 'Icons', key: 'icons', icon: 'gear', tone: 'graphite', count: 9 }] }] }),
          h('div', { className: 'pane' },
            menu.open ? h(D.Menu, { title: 'View', items: [
              { label: 'Show Grid', mark: menu.grid ? 'check' : undefined, shortcut: 'Ctrl G', onSelect: function () { setMenu(Object.assign({}, menu, { grid: !menu.grid })); } },
              { label: 'Show Rulers', mark: menu.ruler ? 'check' : 'dash', onSelect: function () { setMenu(Object.assign({}, menu, { ruler: !menu.ruler })); } },
              { separator: true },
              { label: 'Unsaved Notes', mark: 'dot' }, { label: 'Hidden Palette', mark: 'diamond' },
              { separator: true }, { label: 'Full Screen', disabled: true, shortcut: 'Ctrl F' }] }) :
              h('p', { className: 'small', style: { margin: 0 } }, 'Open the View menu to see check, dash, dot and diamond marks, a separator and a dimmed item.'),
            h('p', { className: 'small muted', style: { margin: 0 } }, 'Showing ' + menu.sel + (menu.grid ? ' with grid' : '') + (menu.ruler ? ' and rulers' : '') + '.'))));
    }
    return h(AppFrame, { title: 'Web', focus: true,
      top: h('div', { className: 'url' }, h('label', { className: 'field' }, h('span', { className: 'df-visually-hidden' }, 'Address'), h('input', { value: url, readOnly: true }))) },
      h(D.SegmentedControl, { items: ['Windows', 'Scene', 'Desktop'], label: 'Sample page', value: tab, onChange: setTab }),
      content,
      h('p', { className: 'sample-note' }, 'Built in pages. This demo browser does not go online.'));
  }

  function MusicApp(p) {
    var m = p.music, tr = TRACKS[m.track];
    var ls = useState('mix'), list = ls[0], setList = ls[1];
    useEffect(function () { p.onView('music:main'); p.setBack(null); }, []);
    var counts = { mix: 0, drive: 0, night: 0 }; TRACKS.forEach(function (t) { counts[t.list]++; });
    return h(AppFrame, { title: 'Music', focus: true },
      h(D.Panel, { variant: 'shell', tone: 'strawberry', title: 'Now Playing', className: 'np' },
        h('div', { className: 'art' }, h(D.GlossIcon, { glyph: 'music', tone: 'snow', size: 110 })),
        h('p', { className: 't' }, tr.t), h('p', { className: 'a' }, tr.a),
        h(D.ProgressBar, { value: Math.round(m.pos), max: tr.len, label: 'Position in song' }),
        h('div', { className: 'times', 'aria-hidden': 'true' }, h('span', null, mmss(m.pos)), h('span', null, mmss(tr.len))),
        h('div', { className: 'btns', style: { justifyContent: 'center' } },
          h(D.AquaButton, { variant: 'plain', onClick: function () { p.ctl('prev'); } }, 'Previous'),
          h(D.AquaButton, { variant: m.playing ? 'pitaya' : 'default', onClick: function () { p.ctl('toggle'); } }, m.playing ? 'Pause' : 'Play'),
          h(D.AquaButton, { variant: 'plain', onClick: function () { p.ctl('next'); } }, 'Next'))),
      h('p', { className: 'sample-note' }, 'Sample songs with no sound. The demo moves the progress bar only.'),
      h('h2', { className: 'sec' }, 'Library'),
      h(D.SourceList, { label: 'Playlists', selected: list, onSelect: setList, groups: [{ heading: 'Playlists', items: [
        { label: 'Candy Mix', key: 'mix', icon: 'music', tone: 'strawberry', count: counts.mix },
        { label: 'Night Drive', key: 'drive', icon: 'globe', tone: 'bondi', count: counts.drive },
        { label: 'After Dark', key: 'night', icon: 'clock', tone: 'grape', count: counts.night }] }] }),
      h('div', null, TRACKS.map(function (t, i) {
        if (t.list !== list) return null;
        return h('button', { key: i, type: 'button', className: 'ph-row', 'aria-current': i === m.track ? 'true' : undefined, onClick: function () { p.ctl('pick', i); } },
          h('span', { className: 'grow' }, h('span', { className: 'ttl', style: { fontWeight: i === m.track ? 600 : 400 } }, t.t + (i === m.track ? ', playing now' : '')), h('span', { className: 'sub' }, t.a)),
          h('span', { className: 'meta' }, mmss(t.len)));
      })));
  }

  function GalleryApp(p) {
    var st = useState(null), view = st[0], setView = st[1];
    useEffect(function () { p.onView(view == null ? 'photo:grid' : 'photo:view'); p.setBack(view == null ? null : function () { setView(null); }); }, [view]);
    if (view != null) {
      var ps = POSTERS[view];
      return h(AppFrame, { title: ps.name, focus: true, onBack: function () { setView(null); } },
        h('div', { className: 'big-poster' }, h(DoctorPoster, { ps: ps, word: true })),
        h('p', { className: 'small muted', style: { margin: 0 } }, ps.name + '. Original DragonFruit art drawn for this demo.'),
        h('div', { className: 'btns' },
          h(D.AquaButton, { variant: 'plain', onClick: function () { setView((view + POSTERS.length - 1) % POSTERS.length); } }, 'Previous'),
          h(D.AquaButton, { variant: 'plain', onClick: function () { setView((view + 1) % POSTERS.length); } }, 'Next'),
          h(D.AquaButton, { icon: 'photo', onClick: function () { p.setWall(ps); p.toast('Wallpaper set to ' + ps.name); } }, 'Set as Wallpaper')));
    }
    return h(AppFrame, { title: 'Gallery', focus: true },
      h('div', { className: 'gal' }, POSTERS.map(function (ps, i) {
        return h('button', { key: i, type: 'button', 'aria-label': 'Open ' + ps.name, onClick: function () { setView(i); } }, h(DoctorPoster, { ps: ps }), h('span', { className: 'gal-cap' }, ps.word));
      })),
      h('div', { className: 'btns' }, h(D.AquaButton, { variant: 'plain', onClick: function () { p.setWall(null); p.toast('Wallpaper set to DragonFruit light'); } }, 'Use Default Wallpaper')));
  }

  function ClockApp(p) {
    var tabs = ['alarm', 'timer', 'stopwatch'];
    var st = useState(Math.max(0, tabs.indexOf(p.sub))), tab = st[0], setTab = st[1];
    var al = useState(store('alarms') || [{ t: '6:30', ap: 'AM', d: 'Weekdays', on: true }, { t: '8:00', ap: 'AM', d: 'Saturday and Sunday', on: false }, { t: '9:45', ap: 'PM', d: 'Every day, wind down', on: true }]);
    var alarms = al[0], setAlarms = al[1];
    var sw = useState({ run: false, base: 0, start: 0, laps: [] }), w = sw[0], setW = sw[1];
    var tk = useState(0), setTick = tk[1];
    useEffect(function () { p.onView('clock:' + tabs[tab]); p.setBack(null); }, [tab]);
    useEffect(function () { if (!w.run) return; var id = setInterval(function () { setTick(Date.now()); }, 100); return function () { clearInterval(id); }; }, [w.run]);
    var el = w.base + (w.run ? Date.now() - w.start : 0);
    function fmtSw(ms) { var t = Math.floor(ms / 100); return Math.floor(t / 600) + ':' + ('0' + Math.floor(t / 10) % 60).slice(-2) + '.' + (t % 10); }
    var tm = p.timer, presets = [10, 60, 300, 600];
    var body;
    if (tab === 0) {
      body = h('div', null, alarms.map(function (a, i) {
        return h('div', { key: i, className: 'alarm' },
          h('span', { className: 't' }, a.t, h('small', null, a.ap), h('span', { className: 'd' }, a.d)),
          h(D.AquaButton, { variant: a.on ? 'default' : 'plain', pressed: a.on, ariaLabel: 'Alarm ' + a.t + ' ' + a.ap + ' ' + a.d, onClick: function () {
            var n = alarms.slice(); n[i] = Object.assign({}, a, { on: !a.on }); setAlarms(n); store('alarms', n); p.toast('Alarm ' + a.t + ' ' + a.ap + (a.on ? ' off' : ' on')); } }, a.on ? 'On' : 'Off'));
      }), h('p', { className: 'sample-note', style: { marginTop: 10 } }, 'Sample alarms. They make no sound.'));
    } else if (tab === 1) {
      body = h(React.Fragment, null,
        h('p', { className: 'bigtime', role: 'timer', 'aria-label': 'Time left' }, mmss(tm.left)),
        h(D.ProgressBar, { value: tm.dur - tm.left, max: tm.dur, label: tm.running ? 'Timer running' : tm.left === 0 ? 'Timer done' : 'Timer ready' }),
        h(D.SegmentedControl, { items: ['10 s', '1 min', '5 min', '10 min'], label: 'Timer length', value: Math.max(0, presets.indexOf(tm.dur)), onChange: function (i) { p.timerCtl('set', presets[i]); } }),
        h('div', { className: 'btns' },
          h(D.AquaButton, { variant: tm.running ? 'pitaya' : 'default', onClick: function () { p.timerCtl(tm.running ? 'pause' : 'start'); } }, tm.running ? 'Pause' : tm.left < tm.dur && tm.left > 0 ? 'Resume' : 'Start'),
          h(D.AquaButton, { variant: 'plain', disabled: tm.left === tm.dur && !tm.running, onClick: function () { p.timerCtl('reset'); } }, 'Reset')),
        h(D.Callout, { kind: 'tip' }, 'The timer keeps running when you leave the app. A notification tells you when it is done.'));
    } else {
      body = h(React.Fragment, null,
        h('p', { className: 'bigtime', role: 'timer', 'aria-label': 'Stopwatch' }, fmtSw(el)),
        h('div', { className: 'btns', style: { justifyContent: 'center' } },
          h(D.AquaButton, { variant: w.run ? 'pitaya' : 'default', onClick: function () { setW(w.run ? Object.assign({}, w, { run: false, base: el }) : Object.assign({}, w, { run: true, start: Date.now() })); } }, w.run ? 'Stop' : 'Start'),
          h(D.AquaButton, { variant: 'plain', disabled: !w.run, onClick: function () { setW(Object.assign({}, w, { laps: [el].concat(w.laps) })); } }, 'Lap'),
          h(D.AquaButton, { variant: 'plain', disabled: w.run || !el, onClick: function () { setW({ run: false, base: 0, start: 0, laps: [] }); } }, 'Reset')),
        w.laps.length ? h('ol', { className: 'laps', reversed: true }, w.laps.map(function (l, i) { return h('li', { key: i }, h('span', null, 'Lap ' + (w.laps.length - i)), h('span', null, fmtSw(l))); })) : null);
    }
    return h(AppFrame, { title: 'Clock', focus: true },
      h(D.SegmentedControl, { items: ['Alarm', 'Timer', 'Stopwatch'], label: 'Clock tool', value: tab, onChange: setTab }), body);
  }

  function PaletteApp(p) {
    var tabs = ['colour', 'type', 'space', 'shape'];
    var st = useState(Math.max(0, tabs.indexOf(p.sub))), tab = st[0], setTab = st[1];
    useEffect(function () { p.onView('palette:' + tabs[tab]); p.setBack(null); }, [tab]);
    var body;
    if (tab === 0) {
      body = h(React.Fragment, null,
        h('p', { className: 'small muted', style: { margin: 0 } }, 'Values for the ' + (p.theme === 'launch' ? 'Launch' : 'Aqua') + ' theme. Switch the theme in the quick panel to see the other set.'),
        h('div', null, T.color.map(function (c) {
          var v = tokenVal(c.v, p.theme);
          return h('div', { key: c.n, className: 'sw' }, h('span', { className: 'chip', style: { background: v }, 'aria-hidden': 'true' }),
            h('span', null, h('span', { className: 'n', style: { display: 'block' } }, c.n), h('span', { className: 'v' }, v)));
        })));
    } else if (tab === 1) {
      body = T.type.map(function (g) {
        return h('div', { key: g.g, style: { display: 'flex', flexDirection: 'column', gap: 10 } },
          h('h2', { className: 'sec' }, g.g + ' Styles'),
          g.s.map(function (s) {
            return h('div', { key: s.n, className: 'tstyle' },
              h('div', { className: 'lab' }, s.n + ', ' + s.fs + ' on ' + s.lh + ', weight ' + s.w),
              h('div', { style: { fontFamily: g.f === 'interface' ? 'var(--font-interface)' : 'var(--font-humanist)', fontSize: Math.min(parseInt(s.fs, 10), 68) + 'px', lineHeight: Math.min(parseInt(s.lh, 10), 72) + 'px', fontWeight: s.w, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' } }, s.x || s.n));
          }));
      });
    } else if (tab === 2) {
      body = h(React.Fragment, null,
        h('p', { className: 'small muted', style: { margin: 0 } }, 'Each step is the one before it times 1.618, the golden ratio.'),
        h('div', { className: 'spc' }, T.spacing.map(function (s) {
          return h(React.Fragment, { key: s.n }, h('span', null, s.n + ', ' + s.v), h('div', { className: 'bar', style: { width: s.v } }));
        })),
        h('h2', { className: 'sec' }, 'Sizes'),
        h('dl', { className: 'kv' }, T.size.map(function (s) { return h(React.Fragment, { key: s.n }, h('dt', null, s.n), h('dd', null, s.v)); })));
    } else {
      body = h(React.Fragment, null,
        h('h2', { className: 'sec' }, 'Panels'),
        h('div', { className: 'tones' },
          h(D.Panel, { variant: 'shell', tone: 'bondi', title: 'Shell' }, 'Candy plastic with grain'),
          h(D.Panel, { variant: 'metal', title: 'Metal' }, 'Brushed aluminium'),
          h(D.Panel, { variant: 'glass', title: 'Glass' }, 'Clear and quiet'),
          h(D.Panel, { variant: 'launch', title: 'Launch' }, 'Piano black')),
        h('h2', { className: 'sec' }, 'Candy Tones'),
        h('div', { className: 'tones' }, ['bondi', 'blueberry', 'strawberry', 'tangerine', 'lime', 'grape', 'graphite', 'snow', 'blue', 'green', 'pink', 'yellow', 'pitaya', 'chrome', 'aqua'].map(function (t) {
          return h(D.Panel, { key: t, variant: 'shell', tone: t }, t.charAt(0).toUpperCase() + t.slice(1));
        })),
        h('h2', { className: 'sec' }, 'Radius'),
        h('div', { className: 'shapes' }, T.radius.map(function (r) { return h('div', { key: r.n, className: 'shape', style: { borderRadius: Math.min(parseInt(r.v, 10), 42) } }, r.n + ', ' + r.v); })),
        h('h2', { className: 'sec' }, 'Shadows'),
        h('div', { className: 'shapes' }, T.shadow.map(function (s) { return h('div', { key: s.n, className: 'shape', style: { boxShadow: tokenVal(s.v, p.theme), borderRadius: 8 } }, s.n); })));
    }
    return h(AppFrame, { title: 'Palette', focus: true },
      h(D.SegmentedControl, { items: ['Colour', 'Type', 'Space', 'Shape'], label: 'Token group', value: tab, onChange: setTab }), body);
  }

  function SettingsApp(p) {
    var st = useState(p.sub || 'root'), view = st[0], setView = st[1];
    var up = useState({ state: 'idle', pct: 0 }), upd = up[0], setUpd = up[1];
    useEffect(function () { p.onView('settings:' + view); p.setBack(view === 'root' ? null : function () { setView('root'); }); }, [view]);
    useEffect(function () {
      if (upd.state !== 'download') return;
      var id = setInterval(function () { setUpd(function (u) { var n = u.pct + (REDUCED ? 25 : 7); return n >= 100 ? { state: 'ready', pct: 100 } : { state: 'download', pct: n }; }); }, 300);
      return function () { clearInterval(id); };
    }, [upd.state]);
    var titles = { root: 'Settings', display: 'Display', sounds: 'Sounds', battery: 'Battery', update: 'Software Update', about: 'About Phone' };
    var body;
    if (view === 'root') {
      body = h(D.SourceList, { label: 'Settings', selected: null, onSelect: setView, groups: [
        { heading: 'Device', items: [
          { label: 'Display', key: 'display', icon: 'spark', tone: 'pitaya' },
          { label: 'Sounds', key: 'sounds', icon: 'music', tone: 'strawberry' },
          { label: 'Battery', key: 'battery', icon: 'clock', tone: 'lime' }] },
        { heading: 'System', items: [
          { label: 'Software Update', key: 'update', icon: 'arrow', tone: 'bondi', count: upd.state === 'done' ? undefined : 1 },
          { label: 'About Phone', key: 'about', icon: 'gear', tone: 'graphite' }] }] });
    } else if (view === 'display') {
      body = h(React.Fragment, null,
        h('h2', { className: 'sec' }, 'Theme'),
        h(D.SegmentedControl, { items: ['Aqua', 'Launch'], label: 'Theme', value: p.theme === 'launch' ? 1 : 0, onChange: function (i) { p.set('theme', i ? 'launch' : 'aqua'); } }),
        h('p', { className: 'small muted', style: { margin: 0 } }, 'Aqua is light pinstripe and gel. Launch is piano black with the same controls.'),
        h('h2', { className: 'sec' }, 'Finish'),
        h(D.SegmentedControl, { items: ['Glossy', 'Flat'], label: 'Finish', value: p.finish === 'flat' ? 1 : 0, onChange: function (i) { p.set('finish', i ? 'flat' : 'gloss'); } }),
        h('p', { className: 'small muted', style: { margin: 0 } }, 'Flat turns off the textures, gloss and vignette. Text and controls stay the same.'),
        h('h2', { className: 'sec' }, 'Brightness'),
        h('label', { className: 'field' }, 'Screen brightness', h('input', { type: 'range', min: 20, max: 100, value: p.bright, onChange: function (e) { p.set('bright', +e.target.value); } })),
        h('h2', { className: 'sec' }, 'Frame Colour'),
        h(D.SegmentedControl, { items: ['Black', 'White', 'Blue'], label: 'Frame colour', value: ['black', 'white', 'blue'].indexOf(p.frame), onChange: function (i) { p.set('frame', ['black', 'white', 'blue'][i]); } }));
    } else if (view === 'sounds') {
      body = h(React.Fragment, null,
        h(D.ProgressBar, { value: p.volume, max: 15, label: 'Volume ' + p.volume + ' of 15' }),
        h('div', { className: 'btns' },
          h(D.AquaButton, { variant: 'plain', disabled: p.volume === 0, onClick: function () { p.vol(-1); } }, 'Volume Down'),
          h(D.AquaButton, { variant: 'plain', disabled: p.volume === 15, onClick: function () { p.vol(1); } }, 'Volume Up')),
        h('h2', { className: 'sec' }, 'Do Not Disturb'),
        h('div', { className: 'btns' }, h(D.AquaButton, { variant: p.dnd ? 'default' : 'plain', pressed: p.dnd, onClick: function () { p.set('dnd', !p.dnd); } }, p.dnd ? 'On' : 'Off'),
          h('span', { className: 'small muted' }, 'Notifications still arrive, with no pop up message.')));
    } else if (view === 'battery') {
      body = h(React.Fragment, null,
        h(D.ProgressBar, { value: 87, label: 'Battery 87%, about 19 hours left' }),
        h('dl', { className: 'kv' }, h('dt', null, 'Screen'), h('dd', null, '38%'), h('dt', null, 'Music'), h('dd', null, '21%'), h('dt', null, 'Web'), h('dd', null, '14%'), h('dt', null, 'Other'), h('dd', null, '27%')),
        h(D.Callout, { kind: 'note' }, 'An OLED screen like this one uses less power for black pixels. The Launch theme is mostly black.'),
        h('p', { className: 'sample-note' }, 'Sample battery figures.'));
    } else if (view === 'update') {
      body = h(React.Fragment, null,
        h('p', { className: 'body', style: { margin: 0 } }, upd.state === 'done' ? 'Your phone is up to date.' : 'Phosphor DragonFruit OS 2.1 is ready. It is a demo update and changes nothing.'),
        upd.state === 'download' || upd.state === 'ready' ? h(D.ProgressBar, { value: upd.pct, label: upd.state === 'ready' ? 'Download complete' : 'Downloading, ' + upd.pct + '%' }) : null,
        upd.state === 'idle' ? h(D.ProgressBar, { label: 'Checking the update' }) : null,
        h('div', { className: 'btns' },
          upd.state === 'idle' ? h(D.AquaButton, { icon: 'arrow', onClick: function () { setUpd({ state: 'download', pct: 0 }); } }, 'Download') : null,
          upd.state === 'download' ? h(D.AquaButton, { variant: 'plain', onClick: function () { setUpd({ state: 'idle', pct: 0 }); } }, 'Cancel') : null,
          upd.state === 'ready' ? h(D.AquaButton, { variant: 'pitaya', onClick: function () { setUpd({ state: 'done', pct: 100 }); p.restart(); } }, 'Restart Now') : null),
        upd.state === 'ready' ? h(D.Callout, { kind: 'important' }, 'The phone restarts. Your settings stay the same.') : null);
    } else {
      body = h(React.Fragment, null,
        h('div', null, h(D.Logo, { size: 40 })),
        h('dl', { className: 'kv' },
          h('dt', null, 'Frame'), h('dd', null, 'Galaxy S10+ style'),
          h('dt', null, 'Screen'), h('dd', null, '6.4 inch, 1440 x 3040, shown at 412 x 869'),
          h('dt', null, 'System'), h('dd', null, 'Phosphor DragonFruit OS 2.0'),
          h('dt', null, 'Design'), h('dd', null, 'Phosphor DragonFruit, version 2'),
          h('dt', null, 'Components'), h('dd', null, '17, all in use on this phone')),
        h(D.Disclosure, { label: 'Fonts and Licences' },
          h('p', { className: 'small', style: { margin: 0 } }, 'Source Sans 3 and Fira Sans, SIL Open Font Licence. Textures from ambientCG, CC0. React, MIT licence. Glyphs and art are DragonFruit originals.')),
        h(D.Disclosure, { label: 'About This Demo' },
          h('p', { className: 'small', style: { margin: 0 } }, 'This is a design demo. It makes no calls, sends no messages and goes online for nothing. The frame shape follows the S10+ and uses no maker logos.')),
        h(D.Disclosure, { label: 'Reset the Demo' },
          h('div', { className: 'btns' }, h(D.AquaButton, { variant: 'plain', onClick: p.reset }, 'Reset Settings and Tour'))));
    }
    return h(AppFrame, { title: titles[view], focus: true, onBack: view === 'root' ? null : function () { setView('root'); } }, body);
  }

  function GuideApp(p) {
    var st = useState(p.sub === 'manual' ? 1 : 0), tab = st[0], setTab = st[1];
    useEffect(function () { p.onView(tab ? 'guide:manual' : 'guide:tour'); p.setBack(null); }, [tab]);
    var n = COMPS.filter(function (c) { return p.seen[c.n]; }).length;
    var body;
    if (tab === 0) {
      body = h(React.Fragment, null,
        h(D.ProgressBar, { value: n, max: COMPS.length, label: 'Components seen: ' + n + ' of ' + COMPS.length }),
        h('ul', { className: 'tour' }, COMPS.map(function (c) {
          return h('li', { key: c.n },
            h('div', { style: { flex: 1 } },
              h(D.FeatureLink, { label: c.n, glyph: c.glyph, tone: c.tone, iconSize: 42, onClick: function (e) { e.preventDefault(); p.go(c.app, c.sub); } }),
              h('span', { className: 'where', style: { margin: '-6px 0 8px 68px' } }, c.where)),
            h('span', { className: 'st' }, p.seen[c.n] ? 'Seen' : ''));
        })));
    } else {
      body = h(React.Fragment, null,
        h(D.ChapterOpener, { number: 1, title: 'Using Your Phone', intro: 'This chapter tells you how to wake, unlock and move around the DragonFruit phone.' }),
        h('h2', { className: 'sec' }, 'Waking and Unlocking'),
        h(D.StepList, { task: 'To unlock the phone:', steps: [
          'Press the power key on the right side of the phone.',
          { text: 'Swipe up on the lock screen, or select Unlock.', callout: { kind: 'note', children: 'This demo has no PIN.' } },
          'Select an app on the home screen.'] }),
        h('h2', { className: 'sec' }, 'Changing the Look'),
        h(D.StepList, { task: 'To change the theme:', steps: [
          'Select the status bar at the top of the screen to open the quick panel.',
          { text: 'Select Launch Theme.', callout: { kind: 'tip', children: 'Select Flat Finish to turn off the textures.' } },
          'Select Home to close the quick panel.'] }),
        h('h2', { className: 'sec' }, 'Turning the Phone Off'),
        h(D.StepList, { task: 'To turn off the phone:', steps: [
          'Press and hold the power key, or select Power in the quick panel.',
          { text: 'Select Power Off.', callout: { kind: 'warning', children: 'The demo keeps your theme and tour, but open apps close.' } }] }),
        h(D.Callout, { kind: 'important' }, 'This phone is a demo. It makes no calls and sends no messages.'),
        h('h2', { className: 'sec' }, 'Questions'),
        h(D.Disclosure, { label: 'Why are the keys on the frame?' }, h('p', { className: 'small', style: { margin: 0 } }, 'The S10+ has a power key on the right, and volume and assist keys on the left. The demo copies that layout. The same keys are next to the phone for keyboard use.')),
        h(D.Disclosure, { label: 'Why are some buttons blue?' }, h('p', { className: 'small', style: { margin: 0 } }, 'Each view has one blue gel button. It is the main action. Clear buttons are the other actions.')),
        h('h2', { className: 'sec' }, 'Go To'),
        h(D.FeatureLink, { label: 'Palette', glyph: 'spark', tone: 'pitaya', iconSize: 42, onClick: function (e) { e.preventDefault(); p.go('palette'); } }),
        h(D.FeatureLink, { label: 'Settings', glyph: 'gear', tone: 'graphite', iconSize: 42, onClick: function (e) { e.preventDefault(); p.go('settings'); } }),
        h(D.RunningFooter, { chapter: 1, title: 'Using Your Phone', page: 3 }));
    }
    return h(AppFrame, { title: 'Guide', focus: true },
      h(D.SegmentedControl, { items: ['Tour', 'Manual'], label: 'Guide section', value: tab, onChange: setTab }), body);
  }

  /* ---------- System screens ---------- */
  function StatusBar(p) {
    return h('div', { className: 'ph-status' },
      h('button', { type: 'button', className: 'ph-status-hit', 'aria-label': p.shade ? 'Close quick panel' : 'Open quick panel', 'aria-expanded': p.shade, onClick: p.onToggle, disabled: p.locked && false }),
      h('span', { 'aria-hidden': 'true' }, p.time),
      p.icons.map(function (g, i) { return h('span', { key: i, 'aria-hidden': 'true', style: { display: 'flex' } }, h(D.Glyph, { name: g, size: 14, strokeWidth: 2.2 })); }),
      h('span', { className: 'gap' }),
      h('span', { className: 'r', 'aria-hidden': 'true' },
        p.dnd ? ICON.mute() : null, p.torch ? ICON.torch() : null,
        p.plane ? ICON.plane() : p.wifi ? ICON.wifi() : null, p.plane ? null : ICON.signal(),
        h('span', null, '87%'), ICON.battery(87)));
  }

  function NavBar(p) {
    return h('nav', { className: cx('ph-nav', p.clear && 'clear'), 'aria-label': 'Phone navigation' },
      h('button', { type: 'button', 'aria-label': 'Recent apps', onClick: p.onRecents }, ICON.recents()),
      h('button', { type: 'button', 'aria-label': 'Home', onClick: p.onHome }, ICON.home()),
      h('button', { type: 'button', 'aria-label': 'Back', onClick: p.onBack }, ICON.back()));
  }

  function Home(p) {
    function tile(id) {
      var a = APPS[id], n = p.badges[id] || 0;
      return h('button', { key: id, type: 'button', className: 'ph-tile', onClick: function () { p.open(id); }, 'aria-label': a.name + (n ? ', ' + n + ' new' : '') },
        h(D.GlossIcon, { glyph: a.glyph, tone: a.tone, size: 60 }),
        h('span', { className: 'lab', 'aria-hidden': 'true' }, a.name),
        n ? h('span', { className: 'badge', 'aria-hidden': 'true' }, n) : null);
    }
    var n = COMPS.filter(function (c) { return p.seen[c.n]; }).length;
    return h('div', { className: 'home fade' },
      h('h1', { className: 'df-visually-hidden' }, 'Home screen'),
      h(D.Panel, { variant: 'glass', className: 'w-clock' },
        h('p', { className: 't' }, p.time, h('small', { style: { fontSize: 20, marginLeft: 6 } }, p.ap)),
        h('p', { className: 'd' }, p.date + (p.alarm ? '. Next alarm ' + p.alarm : ''))),
      h(D.Panel, { variant: 'glass' },
        h('div', { style: { display: 'flex', flexDirection: 'column', gap: 10 } },
          h(D.ProgressBar, { value: n, max: COMPS.length, label: 'Tour: ' + n + ' of ' + COMPS.length + ' components seen' }),
          h('div', { className: 'btns' }, h(D.AquaButton, { icon: 'arrow', onClick: function () { p.open('guide', 'tour'); } }, 'Open Tour'),
            p.music.playing ? h(D.AquaButton, { variant: 'plain', onClick: function () { p.open('music'); } }, 'Now Playing') : null))),
      h('div', { className: 'grid' }, GRID.map(tile)),
      h(D.Panel, { variant: 'glass', className: 'dock' }, DOCK.map(tile)));
  }

  function Lock(p) {
    return h('div', { className: 'lock fade', style: { flex: 1, display: 'flex', flexDirection: 'column' } },
      h(D.Scene, { theme: p.theme, label: 'Lock screen', headingLevel: 1, headline: h(React.Fragment, null, p.time, h('small', null, p.ap)),
        object: h(D.Logo, { size: 34 }) },
        h('p', null, p.date),
        p.notes.length ? h('div', { className: 'lock-notes', style: { marginTop: 16 } },
          h(D.Panel, { variant: 'glass' }, p.notes.slice(0, 3).map(function (nt) {
            return h('div', { key: nt.id, className: 'note-row' }, h(D.GlossIcon, { glyph: APPS[nt.app].glyph, tone: APPS[nt.app].tone, size: 28 }), h('span', null, h('b', null, APPS[nt.app].name), ' ', nt.title));
          }))) : null),
      h('div', { className: 'lock-foot', style: { background: 'var(--surface-page)' } },
        h(D.AquaButton, { onClick: p.unlock }, 'Unlock'),
        h('span', { className: 'hint' }, 'Or swipe up anywhere')));
  }

  function Shade(p) {
    var ref = useRef(null);
    useEffect(function () { var b = ref.current && ref.current.querySelector('button'); if (b) b.focus({ preventScroll: true }); }, []);
    function q(label, on, fn, aria, ic) { return h(D.AquaButton, { key: label, variant: on ? 'default' : 'plain', pressed: aria === false ? undefined : on, onClick: fn }, h('span', { className: 'qi' }, ic), h('span', { className: 'ql' }, label)); }
    return h('section', { className: 'shade drop', ref: ref, role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Quick panel' },
      h('div', { className: 'shade-top' }, h('span', { className: 't' }, p.time), h('span', { className: 'd' }, p.date)),
      h('div', { className: 'qs' },
        q('Wi-Fi', p.s.wifi && !p.s.plane, function () { p.set('wifi', !p.s.wifi); }, undefined, ICON.wifi()),
        q('Bluetooth', p.s.bt, function () { p.set('bt', !p.s.bt); }, undefined, ICON.bt()),
        q('Do Not Disturb', p.s.dnd, function () { p.set('dnd', !p.s.dnd); }, undefined, ICON.mute()),
        q('Torch', p.s.torch, function () { p.set('torch', !p.s.torch); }, undefined, ICON.torch()),
        q('Aeroplane', p.s.plane, function () { p.set('plane', !p.s.plane); }, undefined, ICON.plane()),
        q('Launch Theme', p.s.theme === 'launch', function () { p.set('theme', p.s.theme === 'launch' ? 'aqua' : 'launch'); }, undefined, ICON.moon()),
        q('Flat Finish', p.s.finish === 'flat', function () { p.set('finish', p.s.finish === 'flat' ? 'gloss' : 'flat'); }, undefined, ICON.flat()),
        q('Power', false, p.power, false, ICON.power())),
      h('div', { className: 'bright' }, h('label', { htmlFor: 'ph-bright' }, 'Brightness'),
        h('input', { id: 'ph-bright', type: 'range', min: 20, max: 100, value: p.s.bright, onChange: function (e) { p.set('bright', +e.target.value); } })),
      h('div', { className: 'notes', 'aria-label': 'Notifications', role: 'region' },
        p.music.playing ? h(D.Panel, { variant: 'shell', tone: 'strawberry', title: 'Now Playing' },
          h('div', { className: 'btns', style: { justifyContent: 'space-between' } }, h('span', null, TRACKS[p.music.track].t),
            h(D.AquaButton, { variant: 'plain', onClick: function () { p.ctl('toggle'); } }, 'Pause'))) : null,
        p.notes.length ? p.notes.map(function (nt) {
          return h('div', { key: nt.id, className: 'note-card' },
            h('div', { className: 'note-head' }, h(D.GlossIcon, { glyph: APPS[nt.app].glyph, tone: APPS[nt.app].tone, size: 22 }), h('span', null, APPS[nt.app].name)),
            h(D.Callout, { kind: nt.kind }, nt.title + '. ' + nt.text),
            h('div', { className: 'btns' },
              h(D.AquaButton, { variant: 'plain', onClick: function () { p.openNote(nt); } }, 'Open'),
              h(D.AquaButton, { variant: 'plain', onClick: function () { p.dismiss(nt.id); } }, 'Dismiss')));
        }) : h('p', { className: 'small muted', style: { margin: 0 } }, 'No notifications.')),
      h('div', { className: 'shade-foot' },
        h(D.AquaButton, { variant: 'plain', disabled: !p.notes.length, onClick: p.clear }, 'Clear All'),
        h(D.AquaButton, { onClick: p.close }, 'Close Panel')));
  }

  function PowerMenu(p) {
    var ref = useRef(null);
    useEffect(function () { var b = ref.current && ref.current.querySelector('[role=menuitem]:not([disabled])'); if (b) b.focus(); }, []);
    return h('div', { className: 'scrim fade', ref: ref, role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Power options' },
      h(D.Menu, { title: 'Power', items: [
        { label: 'Power Off', onSelect: p.off },
        { label: 'Restart', onSelect: p.restart },
        { label: 'Lock Phone', shortcut: 'Power', onSelect: p.lock },
        { separator: true },
        { label: 'Emergency Mode', disabled: true }] }),
      h(D.AquaButton, { variant: 'plain', onClick: p.close }, 'Cancel'));
  }

  function Recents(p) {
    var ref = useRef(null);
    useEffect(function () { if (ref.current) ref.current.focus({ preventScroll: true }); }, []);
    return h('section', { className: 'recents fade', 'aria-label': 'Recent apps' },
      h('h1', { className: 'df-visually-hidden', tabIndex: -1, ref: ref }, 'Recent apps'),
      p.list.length ? h('div', { className: 'rec-strip' }, p.list.map(function (id, i) {
        var a = APPS[id];
        return h(D.Window, { key: id, title: a.name, inactive: i !== 0, onClose: function () { p.close(id); }, onZoom: function () { p.open(id); } },
          h('div', { className: 'rec-card' }, h(D.GlossIcon, { glyph: a.glyph, tone: a.tone, size: 76 }),
            h(D.AquaButton, { variant: i === 0 ? 'default' : 'plain', onClick: function () { p.open(id); } }, 'Open ' + a.name)));
      })) : h('div', { style: { flex: 1, display: 'grid', placeItems: 'center' } }, h('p', { className: 'body muted' }, 'No recent apps.')),
      h('div', { className: 'rec-foot' }, h(D.AquaButton, { variant: 'plain', disabled: !p.list.length, onClick: p.closeAll }, 'Close All')));
  }

  /* ---------- Phone OS ---------- */
  var DEFAULTS = { theme: null, finish: 'gloss', bright: 100, frame: 'black', wifi: true, bt: false, dnd: false, torch: false, plane: false, volume: 8 };

  function App() {
    var initTheme = (function () { var dt = document.documentElement.getAttribute('data-theme'); if (dt === 'dark') return 'launch'; if (dt === 'light') return 'aqua'; return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'launch' : 'aqua'; })();
    var saved = store('settings') || {};
    var ss = useState(Object.assign({}, DEFAULTS, { theme: initTheme }, saved)), s = ss[0], setS = ss[1];
    var pw = useState('boot'), power = pw[0], setPower = pw[1];
    var bp = useState(0), bootPct = bp[0], setBootPct = bp[1];
    var lk = useState(true), locked = lk[0], setLocked = lk[1];
    var sc = useState({ id: 'home', sub: null, n: 0 }), screen = sc[0], setScreen = sc[1];
    var rc = useState([]), recent = rc[0], setRecent = rc[1];
    var ov = useState(null), overlay = ov[0], setOverlay = ov[1];
    var sn = useState(store('seen') || {}), seen = sn[0], setSeen = sn[1];
    var nw = useState(new Date()), now = nw[0], setNow = nw[1];
    var ts = useState(null), toastMsg = ts[0], setToast = ts[1];
    var hd = useState(false), hud = hd[0], setHud = hd[1];
    var wl = useState(store('wall') || null), wall = wl[0], setWallS = wl[1];
    var ml = useState(MAIL), mails = ml[0], setMails = ml[1];
    var ch = useState([
      { id: 'team', name: 'Design Team', tone: 'lime', unread: 0, msgs: [{ text: 'The gel buttons look great on the S10+ screen.', when: '7:58 pm' }, { me: true, text: 'Thanks. Try the Launch theme next.', when: '8:01 pm' }] },
      { id: 'robin', name: 'Robin', tone: 'tangerine', unread: 0, msgs: [{ text: 'Can you send me the new Ice Blue hex code?', when: '6:15 pm' }] }]), chats = ch[0], setChats = ch[1];
    var mu = useState({ playing: false, track: 0, pos: 0 }), music = mu[0], setMusic = mu[1];
    var tm = useState({ dur: 60, left: 60, running: false }), timer = tm[0], setTimer = tm[1];
    var nt = useState([
      { id: 1, app: 'mail', kind: 'note', title: '3 new messages', text: 'Palette Club, Design Team and Phosphor Updates' },
      { id: 2, app: 'settings', kind: 'important', title: 'Software update ready', text: 'Phosphor DragonFruit OS 2.1 is ready to download' },
      { id: 3, app: 'guide', kind: 'tip', title: 'Take the tour', text: 'See all 17 DragonFruit components on this phone' }]), notes = nt[0], setNotes = nt[1];
    var fit = useState(1), scale = fit[0], setScale = fit[1];
    var backRef = useRef(null), toastT = useRef(null), hudT = useRef(null), holdT = useRef(null), held = useRef(false), swipe = useRef(null), stageRef = useRef(null), scrRef = useRef(null);

    /* save settings and the tour */
    useEffect(function () { store('settings', s); }, [s]);
    useEffect(function () { store('seen', seen); }, [seen]);
    useEffect(function () { store('wall', wall); }, [wall]);

    /* fit the phone to the window */
    useEffect(function () {
      function fitIt() {
        var el = stageRef.current; if (!el) return;
        var availW = el.clientWidth - 100, availH = window.innerHeight - 40;
        if (window.innerWidth <= 900) availH = Math.max(availH, 640);
        setScale(Math.max(0.42, Math.min(1, availW / DEV_W, availH / DEV_H)));
      }
      fitIt(); var ro = new ResizeObserver(fitIt); ro.observe(document.body); window.addEventListener('resize', fitIt);
      return function () { ro.disconnect(); window.removeEventListener('resize', fitIt); };
    }, []);

    /* one clock for time, music and the timer */
    useEffect(function () {
      var id = setInterval(function () {
        setNow(new Date());
        setMusic(function (m) { if (!m.playing) return m; var len = TRACKS[m.track].len; return m.pos + 1 >= len ? { playing: true, track: (m.track + 1) % TRACKS.length, pos: 0 } : Object.assign({}, m, { pos: m.pos + 1 }); });
        setTimer(function (t) { if (!t.running) return t; var l = t.left - 1; if (l <= 0) { setTimeout(function () { notify({ app: 'clock', kind: 'warning', title: 'Timer done', text: 'Your ' + mmss(t.dur) + ' timer is done' }); }, 0); return Object.assign({}, t, { left: 0, running: false }); } return Object.assign({}, t, { left: l }); });
      }, 1000);
      return function () { clearInterval(id); };
    }, []);

    /* start up */
    useEffect(function () {
      if (power !== 'boot') return;
      setBootPct(0); markSeen('boot');
      var id = setInterval(function () { setBootPct(function (b) { var n = b + (REDUCED ? 50 : 9); if (n >= 100) { clearInterval(id); setTimeout(function () { setPower('on'); setLocked(true); }, REDUCED ? 100 : 400); return 100; } return n; }); }, 160);
      return function () { clearInterval(id); };
    }, [power]);

    useEffect(function () { if (power === 'on' && locked && !overlay) markSeen('lock'); }, [power, locked, overlay]);
    useEffect(function () { if (power === 'on' && !locked && screen.id === 'home' && !overlay) markSeen('home'); }, [power, locked, screen.id, overlay]);
    useEffect(function () { if (overlay) markSeen(overlay); }, [overlay]);

    /* Escape is the Back key */
    useEffect(function () {
      function onKey(e) { if (e.key === 'Escape' && power === 'on') { e.preventDefault(); goBack(); } }
      window.addEventListener('keydown', onKey); return function () { window.removeEventListener('keydown', onKey); };
    });

    function markSeen(key) {
      var list = SEEN_BY[key]; if (!list) return;
      setSeen(function (old) { var changed = false, n = Object.assign({}, old); list.forEach(function (c) { if (!n[c]) { n[c] = true; changed = true; } }); return changed ? n : old; });
    }
    function toast(msg) { setToast(msg); clearTimeout(toastT.current); toastT.current = setTimeout(function () { setToast(null); }, 2600); }
    function set(k, v) {
      setS(function (o) { var n = Object.assign({}, o); n[k] = v; return n; });
      var say = { theme: v === 'launch' ? 'Launch theme on' : 'Aqua theme on', finish: v === 'flat' ? 'Flat finish on' : 'Glossy finish on', dnd: v ? 'Do Not Disturb on' : 'Do Not Disturb off',
        wifi: v ? 'Wi-Fi on' : 'Wi-Fi off', bt: v ? 'Bluetooth on' : 'Bluetooth off', torch: v ? 'Torch on' : 'Torch off', plane: v ? 'Aeroplane mode on' : 'Aeroplane mode off' }[k];
      if (say) toast(say);
    }
    function notify(n) {
      var item = Object.assign({ id: Date.now() + Math.random() }, n);
      setNotes(function (l) { return [item].concat(l); });
      setS(function (o) { if (!o.dnd) toast(APPS[n.app].name + ': ' + n.title); return o; });
    }
    function vol(d) {
      setS(function (o) { return Object.assign({}, o, { volume: Math.max(0, Math.min(15, o.volume + d)) }); });
      setHud(true); clearTimeout(hudT.current); hudT.current = setTimeout(function () { setHud(false); }, 2000);
    }
    function open(id, sub) {
      if (id === 'home') { goHome(); return; }
      if (id === 'shade') { setOverlay('shade'); return; }
      if (id === 'lock') { setLocked(true); setOverlay(null); return; }
      backRef.current = null;
      setOverlay(null);
      setScreen(function (o) { return { id: id, sub: sub || null, n: o.n + 1 }; });
      setRecent(function (r) { return [id].concat(r.filter(function (x) { return x !== id; })); });
      if (id === 'mail' || id === 'settings' || id === 'guide') setNotes(function (l) { return l.filter(function (x) { return x.app !== id || (id === 'settings' && x.kind !== 'important' ? true : false); }); });
    }
    function goHome() { backRef.current = null; setOverlay(null); setScreen(function (o) { return { id: 'home', sub: null, n: o.n + 1 }; }); }
    function goBack() {
      if (overlay) { setOverlay(null); return; }
      if (locked) return;
      if (backRef.current) { var fn = backRef.current; fn(); return; }
      if (screen.id !== 'home') goHome();
    }
    function turnOff() { setOverlay(null); setPower('off'); setLocked(true); }
    function restart() { setOverlay(null); setRecent([]); setScreen({ id: 'home', sub: null, n: 0 }); setPower('restart'); setTimeout(function () { setPower('boot'); }, REDUCED ? 100 : 700); }

    /* hardware keys */
    function powerDown() {
      held.current = false; clearTimeout(holdT.current);
      holdT.current = setTimeout(function () { if (power === 'on') { held.current = true; setOverlay('power'); } }, 650);
    }
    function powerUp() { clearTimeout(holdT.current); }
    function powerClick() {
      if (held.current) { held.current = false; return; }
      if (power === 'off') { setPower('boot'); return; }
      if (power === 'sleep') { setPower('on'); setLocked(true); return; }
      if (power === 'on') { setOverlay(null); setPower('sleep'); setLocked(true); }
    }

    /* swipes on the screen */
    function onDown(e) { if (e.isPrimary) swipe.current = { y: e.clientY, top: (e.clientY - scrRef.current.getBoundingClientRect().top) / scale }; }
    function onUp(e) {
      var sw = swipe.current; swipe.current = null; if (!sw || power !== 'on') return;
      var dy = (e.clientY - sw.y) / scale;
      if (locked && !overlay && dy < -80) { setLocked(false); return; }
      if (!locked && !overlay && dy > 80 && sw.top < 120) { setOverlay('shade'); return; }
      if (overlay === 'shade' && dy < -80) setOverlay(null);
    }

    var musicCtl = function (cmd, arg) {
      setMusic(function (m) {
        if (cmd === 'toggle') return Object.assign({}, m, { playing: !m.playing });
        if (cmd === 'next') return { playing: m.playing, track: (m.track + 1) % TRACKS.length, pos: 0 };
        if (cmd === 'prev') return m.pos > 3 ? Object.assign({}, m, { pos: 0 }) : { playing: m.playing, track: (m.track + TRACKS.length - 1) % TRACKS.length, pos: 0 };
        if (cmd === 'pick') return { playing: true, track: arg, pos: 0 };
        return m;
      });
    };
    var timerCtl = function (cmd, arg) {
      setTimer(function (t) {
        if (cmd === 'set') return { dur: arg, left: arg, running: false };
        if (cmd === 'start') return Object.assign({}, t, { running: true, left: t.left === 0 ? t.dur : t.left });
        if (cmd === 'pause') return Object.assign({}, t, { running: false });
        if (cmd === 'reset') return { dur: t.dur, left: t.dur, running: false };
        return t;
      });
    };
    function sendChat(id, text) {
      var when = now.toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' });
      setChats(function (cs) { return cs.map(function (c) { return c.id === id ? Object.assign({}, c, { typing: true, msgs: c.msgs.concat([{ me: true, text: text, when: when }]) }) : c; }); });
      var replies = ['Looks good to me.', 'Nice. The gloss really pops on this screen.', 'Got it, thanks!', 'Can we try that in the Launch theme?', 'Pitaya pink for the main button? Yes.'];
      setTimeout(function () {
        var reply = replies[Math.floor(Math.random() * replies.length)];
        setChats(function (cs) { return cs.map(function (c) { return c.id === id ? Object.assign({}, c, { typing: false, unread: c.unread + 1, msgs: c.msgs.concat([{ text: reply, when: new Date().toLocaleTimeString('en-AU', { hour: 'numeric', minute: '2-digit' }) }]) }) : c; }); });
        setScreen(function (sc2) { if (sc2.id !== 'talk') notify({ app: 'talk', kind: 'note', title: 'New message', text: reply }); return sc2; });
      }, 1600);
    }

    var time = fmtTime(now), ap = ampm(now), date = fmtDate(now);
    var badges = {
      mail: mails.filter(function (m) { return m.box === 'inbox' && m.unread; }).length,
      talk: chats.reduce(function (a, c) { return a + c.unread; }, 0),
      settings: notes.some(function (x) { return x.app === 'settings'; }) ? 1 : 0
    };
    var statusIcons = []; notes.slice(0, 3).forEach(function (x) { var g = APPS[x.app].glyph; if (statusIcons.indexOf(g) < 0) statusIcons.push(g); });
    var appProps = { key: screen.id + screen.n, sub: screen.sub, theme: s.theme, toast: toast, onView: markSeen, setBack: function (fn) { backRef.current = fn; }, go: open };

    var view = null;
    if (power === 'on') {
      if (locked) view = h(Lock, { theme: s.theme, time: time, ap: ap, date: date, notes: notes, unlock: function () { setLocked(false); } });
      else if (overlay === 'recents') view = h(Recents, { list: recent, open: open, close: function (id) { setRecent(function (r) { return r.filter(function (x) { return x !== id; }); }); }, closeAll: function () { setRecent([]); toast('All apps closed'); } });
      else if (screen.id === 'home') view = h(Home, { time: time, ap: ap, date: date, badges: badges, open: open, seen: seen, music: music, alarm: '6:30 am' });
      else {
        var A = { mail: MailApp, talk: TalkApp, globe: WebApp, music: MusicApp, photo: GalleryApp, clock: ClockApp, palette: PaletteApp, settings: SettingsApp, guide: GuideApp }[screen.id];
        var extra = {
          mail: { mails: mails, update: function (id, ch2) { setMails(function (l) { return l.map(function (m) { return m.id === id ? Object.assign({}, m, ch2) : m; }); }); }, add: function (m) { setMails(function (l) { return [m].concat(l); }); } },
          talk: { chats: chats, send: sendChat, read: function (id) { setChats(function (cs) { return cs.some(function (c) { return c.id === id && c.unread; }) ? cs.map(function (c) { return c.id === id ? Object.assign({}, c, { unread: 0 }) : c; }) : cs; }); } },
          music: { music: music, ctl: musicCtl },
          photo: { setWall: setWallS },
          clock: { timer: timer, timerCtl: timerCtl },
          settings: { finish: s.finish, bright: s.bright, frame: s.frame, volume: s.volume, dnd: s.dnd, set: set, vol: vol, restart: restart,
            reset: function () { setS(Object.assign({}, DEFAULTS, { theme: initTheme })); setSeen({}); setWallS(null); toast('Demo reset'); } },
          guide: { seen: seen }
        }[screen.id] || {};
        view = h(A, Object.assign({}, appProps, extra));
      }
    }

    var home = power === 'on' && !locked && screen.id === 'home' && overlay !== 'recents';
    var wallStyle = home && wall ? { '--wall-tone': 'var(--' + TONE_HEX[wall.tone] + ')' } : undefined;
    var nSeen = COMPS.filter(function (c) { return seen[c.n]; }).length;

    var screenEl = h('div', { className: 'scr', ref: scrRef, onPointerDown: onDown, onPointerUp: onUp, onPointerCancel: function () { swipe.current = null; } },
      power === 'boot' ? h('div', { className: 'boot', 'data-theme': 'launch', role: 'status', 'aria-label': 'Starting up' }, h(D.Logo, { size: 56 }), h(D.ProgressBar, { value: bootPct, label: 'Starting Phosphor DragonFruit OS' })) :
      power !== 'on' ? h('div', { className: 'off' }, h('p', null, power === 'restart' ? 'Restarting' : power === 'sleep' ? 'Screen off. Press the power key to wake.' : 'Phone off. Press the power key to start.')) :
      h('div', { className: cx('ph', (home || locked) && 'wall', home && wall && 'tone has-photo') , style: wallStyle },
        home && wall ? h('div', { className: 'wall-fig', 'aria-hidden': 'true' }, h(DoctorPoster, { ps: POSTERS.filter(function (x) { return x.fig === wall.fig; })[0] || POSTERS[0], width: 300, height: 380 })) : null,
        h(StatusBar, { time: time, icons: statusIcons, wifi: s.wifi, plane: s.plane, dnd: s.dnd, torch: s.torch, shade: overlay === 'shade', locked: locked, onToggle: function () { setOverlay(overlay === 'shade' ? null : 'shade'); } }),
        h('div', { className: 'ph-view' }, view),
        h(NavBar, { clear: home || locked, onHome: function () { if (!locked) goHome(); }, onBack: goBack, onRecents: function () { if (!locked) setOverlay(overlay === 'recents' ? null : 'recents'); } }),
        overlay === 'shade' ? h(Shade, { time: time, date: date, s: s, set: set, notes: notes, music: music, ctl: musicCtl, close: function () { setOverlay(null); },
          power: function () { setOverlay('power'); }, clear: function () { setNotes([]); },
          dismiss: function (id) { setNotes(function (l) { return l.filter(function (x) { return x.id !== id; }); }); },
          openNote: function (n2) { setNotes(function (l) { return l.filter(function (x) { return x.id !== n2.id; }); }); setLocked(false); open(n2.app, n2.app === 'settings' ? 'update' : n2.app === 'guide' ? 'tour' : n2.app === 'clock' ? 'timer' : n2.app === 'talk' ? 'team' : null); } }) : null,
        overlay === 'power' ? h(PowerMenu, { off: turnOff, restart: restart, lock: function () { setOverlay(null); setLocked(true); }, close: function () { setOverlay(null); } }) : null,
        hud ? h('div', { className: 'hud fade' }, h(D.Panel, { variant: 'glass' }, h(D.Glyph, { name: 'music', size: 20 }), h('div', { style: { flex: 1 } }, h(D.ProgressBar, { value: s.volume, max: 15, label: 'Volume ' + s.volume }))) ) : null,
        toastMsg ? h('div', { className: 'toast' }, toastMsg) : null),
      h('div', { className: 'ph-dim', style: { opacity: power === 'on' ? (100 - s.bright) / 100 * 0.7 : 0 } }));

    var dev = h('div', { className: 'dev-fit', style: { width: DEV_W * scale, height: DEV_H * scale } },
      h('div', { className: cx('dev', 'fr-' + s.frame), style: { transform: 'scale(' + scale + ')' } },
        h('button', { type: 'button', className: 'key l', style: { top: 150, height: 54 }, 'aria-label': 'Volume up key', onClick: function () { if (power === 'on') vol(1); } }),
        h('button', { type: 'button', className: 'key l', style: { top: 210, height: 54 }, 'aria-label': 'Volume down key', onClick: function () { if (power === 'on') vol(-1); } }),
        h('button', { type: 'button', className: 'key l', style: { top: 300, height: 48 }, 'aria-label': 'Assist key, opens the Guide', onClick: function () { if (power === 'on') { setLocked(false); open('guide', 'tour'); } } }),
        h('button', { type: 'button', className: 'key r', style: { top: 236, height: 70 }, 'aria-label': 'Power key. Press to sleep or wake. Hold for power options.',
          onPointerDown: powerDown, onPointerUp: powerUp, onPointerLeave: powerUp, onClick: powerClick, onContextMenu: function (e) { e.preventDefault(); } }),
        screenEl,
        h('div', { className: 'cam', 'aria-hidden': 'true' })));

    var info = h('aside', { className: 'pg-info', 'aria-label': 'About this demo' },
      h(D.Logo, { size: 40 }),
      h('h1', null, 'Phosphor DragonFruit Phone'),
      h('p', null, 'A working phone demo of the Phosphor DragonFruit design system, in a Galaxy S10+ style frame. Every DragonFruit component, both themes and the glossy finish run inside it.'),
      h('p', { className: 'muted' }, 'Press the side keys, unlock, open the apps and pull down the quick panel. Escape works as the Back key.'),
      h('h2', null, 'Phone Keys'),
      h('div', { className: 'pg-keys' },
        h(D.AquaButton, { onClick: powerClick }, power === 'on' ? 'Sleep' : power === 'sleep' ? 'Wake' : power === 'off' ? 'Start Phone' : 'Starting'),
        h(D.AquaButton, { variant: 'plain', disabled: power !== 'on', onClick: function () { setOverlay('power'); } }, 'Power Options'),
        h(D.AquaButton, { variant: 'plain', disabled: power !== 'on', onClick: function () { vol(1); } }, 'Volume Up'),
        h(D.AquaButton, { variant: 'plain', disabled: power !== 'on', onClick: function () { vol(-1); } }, 'Volume Down'),
        h(D.AquaButton, { variant: 'plain', disabled: power !== 'on' || locked, onClick: function () { setOverlay(overlay === 'shade' ? null : 'shade'); } }, 'Quick Panel')),
      h('h2', null, 'Tour'),
      h(D.ProgressBar, { value: nSeen, max: COMPS.length, label: 'Components seen: ' + nSeen + ' of ' + COMPS.length }),
      h('ul', { className: 'pg-seen', 'aria-label': 'Components' }, COMPS.map(function (c) { return h('li', { key: c.n, className: seen[c.n] ? 'on' : '' }, c.n, h('span', { className: 'df-visually-hidden' }, seen[c.n] ? ', seen' : ', not seen yet')); })),
      h('p', { className: 'muted', style: { marginTop: 16 } }, 'Sample content throughout. The phone makes no calls, sends no messages and goes online for nothing.'));

    return h('div', { className: 'pg', 'data-theme': s.theme, 'data-finish': s.finish === 'flat' ? 'flat' : undefined },
      h('div', { className: 'df-visually-hidden', role: 'status', 'aria-live': 'polite' }, toastMsg || ''),
      h('div', { className: 'pg-wrap' }, info, h('div', { className: 'pg-stage', ref: stageRef }, dev)));
  }

  ReactDOM.createRoot(document.getElementById('root')).render(h(App));
})();
