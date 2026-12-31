/* @ds-bundle: {"format":4,"namespace":"PhosphorDF","components":[{"name":"Window"},{"name":"Panel"},{"name":"AquaButton"},{"name":"SegmentedControl"},{"name":"SourceList"},{"name":"Menu"},{"name":"Disclosure"},{"name":"ProgressBar"},{"name":"GlossIcon"},{"name":"FeatureLink"},{"name":"ChapterOpener"},{"name":"StepList"},{"name":"Callout"},{"name":"RunningFooter"},{"name":"Poster"},{"name":"Logo"},{"name":"Scene"}]} */
(function () {
  'use strict';
  var React = window.React;
  var h = React.createElement;
  var useState = React.useState, useRef = React.useRef;

  function cx() { return Array.prototype.filter.call(arguments, Boolean).join(' '); }
  function assign() { return Object.assign.apply(Object, [{}].concat(Array.prototype.slice.call(arguments))); }

  /* Colour names a component accepts for its tone. Each maps to a token. */
  var TONES = {
    bondi: 'candy-bondi', blueberry: 'candy-blueberry', strawberry: 'candy-strawberry',
    tangerine: 'candy-tangerine', lime: 'candy-lime', grape: 'candy-grape',
    graphite: 'candy-graphite', snow: 'candy-snow',
    blue: 'pop-blue', green: 'pop-green', pink: 'pop-pink', yellow: 'pop-yellow',
    pitaya: 'pitaya', chrome: 'chrome-dark', aqua: 'gel-body'
  };
  /* Text colour that passes 4.5:1 on each tone (measured, see tokens.json). */
  var ON_TONE = {
    bondi: '#000000', blueberry: '#ffffff', strawberry: '#000000', tangerine: '#000000',
    lime: '#000000', grape: '#ffffff', graphite: '#ffffff', snow: '#1a1a1a',
    blue: '#000000', green: '#000000', pink: '#000000', yellow: '#000000',
    pitaya: '#000000', chrome: '#ffffff', aqua: '#ffffff'
  };
  function toneVar(tone) { return 'var(--' + (TONES[tone] || TONES.aqua) + ')'; }

  /* ---------- Glyphs: DF's own 24px set, drawn for the glossy icons ---------- */
  var GLYPHS = {
    music: { fill: 'M9 4.5L19 3V15.2A3 3 0 1 1 17 12.4V7.4L11 8.3V17.2A3 3 0 1 1 9 14.4Z' },
    talk: { fill: 'M4.5 4H19.5A1.5 1.5 0 0 1 21 5.5V14.5A1.5 1.5 0 0 1 19.5 16H11L6.5 20V16H4.5A1.5 1.5 0 0 1 3 14.5V5.5A1.5 1.5 0 0 1 4.5 4Z' },
    globe: { stroke: 'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12ZM3 12H21M12 3C9.2 6 9.2 18 12 21M12 3C14.8 6 14.8 18 12 21M4.5 7.5H19.5M4.5 16.5H19.5' },
    spark: { stroke: 'M12 2.5V7M12 17V21.5M2.5 12H7M17 12H21.5M5.3 5.3L8.5 8.5M15.5 15.5L18.7 18.7M18.7 5.3L15.5 8.5M8.5 15.5L5.3 18.7', fill: 'M14.5 12A2.5 2.5 0 1 1 9.5 12A2.5 2.5 0 1 1 14.5 12Z' },
    mail: { stroke: 'M3.5 5.5H20.5V18.5H3.5ZM3.5 6L12 13L20.5 6' },
    gear: { stroke: 'M15.5 12A3.5 3.5 0 1 1 8.5 12A3.5 3.5 0 1 1 15.5 12ZM12 2.5V5.5M12 18.5V21.5M2.5 12H5.5M18.5 12H21.5M5.3 5.3L7.4 7.4M16.6 16.6L18.7 18.7M18.7 5.3L16.6 7.4M7.4 16.6L5.3 18.7' },
    photo: { stroke: 'M3 5H21V19H3Z', fill: 'M4 18L9.5 11L13 15L15.5 12.5L20 18ZM18 8.5A1.5 1.5 0 1 1 15 8.5A1.5 1.5 0 1 1 18 8.5Z' },
    clock: { stroke: 'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12ZM12 6.5V12L15.5 14' },
    arrow: { stroke: 'M20 12A8 8 0 1 1 4 12A8 8 0 1 1 20 12ZM9 12H15M12.5 9.5L15 12L12.5 14.5' }
  };
  function Glyph(props) {
    var g = GLYPHS[props.name];
    if (!g) return null;
    var s = props.size || 24;
    return h('svg', { className: cx('df-glyph', props.className), viewBox: '0 0 24 24', width: s, height: s, 'aria-hidden': 'true', focusable: 'false' },
      g.stroke ? h('path', { d: g.stroke, fill: 'none', stroke: 'currentColor', strokeWidth: props.strokeWidth || 1.9, strokeLinecap: 'round', strokeLinejoin: 'round' }) : null,
      g.fill ? h('path', { d: g.fill, fill: 'currentColor' }) : null);
  }

  /* ---------- Window ---------- */
  function Window(props) {
    var live = !!(props.onClose || props.onMinimise || props.onZoom);
    var variant = props.variant || 'aqua';
    function light(kind, label, fn) {
      var dot = kind === 'close' && props.unsaved;
      if (!live) return h('span', { className: cx('df-light df-light--' + kind, dot && 'has-dot'), 'aria-hidden': 'true' });
      return h('button', { type: 'button', className: cx('df-light-hit', dot && 'has-dot'), 'aria-label': label + ' ' + (props.title || 'untitled') + (dot ? ', unsaved changes' : ''), onClick: fn, disabled: !fn },
        h('span', { className: 'df-light df-light--' + kind }, h('span', { className: 'df-light-glyph', 'aria-hidden': 'true' }, kind === 'close' ? '×' : kind === 'min' ? '−' : '+')));
    }
    return h('section', {
      className: cx('df-window', 'df-window--' + variant, live && 'df-window--live', props.inactive && 'is-inactive', props.className),
      'aria-label': props.title, style: assign({ width: props.width }, props.style)
    },
      h('header', { className: 'df-titlebar' },
        h('div', { className: 'df-lights' },
          light('close', 'Close', props.onClose), light('min', 'Minimise', props.onMinimise), light('zoom', 'Zoom', props.onZoom)),
        h('h2', { className: 'df-window-title window-title' }, props.title || 'untitled', props.unsaved ? h('span', { className: 'df-visually-hidden' }, ' (unsaved changes)') : null),
        h('div', { className: 'df-lights-spacer', 'aria-hidden': 'true' })),
      props.toolbar ? h('div', { className: 'df-toolbar' }, props.toolbar) : null,
      h('div', { className: cx('df-window-body', props.plain && 'is-plain'), style: { minHeight: props.height } }, props.children));
  }

  /* ---------- Panel ---------- */
  function Panel(props) {
    var variant = props.variant || 'shell';
    var tone = props.tone || 'bondi';
    var style = assign({ '--df-tone': toneVar(tone), '--df-on-tone': ON_TONE[tone] || '#000000' }, props.style);
    return h(props.as || 'div', { className: cx('df-panel', 'df-panel--' + variant, props.className), style: style },
      variant === 'shell' ? h('span', { className: 'df-panel-rib', 'aria-hidden': 'true' }) : null,
      props.title ? h('h3', { className: 'df-panel-title' }, props.title) : null,
      h('div', { className: 'df-panel-body' }, props.children));
  }

  /* ---------- AquaButton ---------- */
  function AquaButton(props) {
    var variant = props.variant || 'default';
    return h('button', {
      type: props.type || 'button', className: cx('df-btn', 'df-btn--' + variant, props.className),
      onClick: props.onClick, disabled: props.disabled, 'aria-label': props.ariaLabel, 'aria-pressed': props.pressed
    }, h('span', { className: 'df-btn-gel control' }, props.icon ? h(Glyph, { name: props.icon, size: 18 }) : null, h('span', null, props.children)));
  }

  /* ---------- SegmentedControl ---------- */
  function SegmentedControl(props) {
    var items = props.items || [];
    var ctrl = props.value != null;
    var st = useState(props.defaultValue || 0); var cur = ctrl ? props.value : st[0];
    var refs = useRef([]);
    function pick(i) { if (!ctrl) st[1](i); if (props.onChange) props.onChange(i); }
    function onKey(e) {
      var d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
      if (!d) return; e.preventDefault();
      var n = (cur + d + items.length) % items.length; pick(n);
      if (refs.current[n]) refs.current[n].focus();
    }
    return h('div', { className: 'df-seg', role: 'radiogroup', 'aria-label': props.label, onKeyDown: onKey },
      items.map(function (it, i) {
        var on = i === cur;
        return h('button', {
          key: i, type: 'button', role: 'radio', 'aria-checked': on, tabIndex: on ? 0 : -1,
          ref: function (el) { refs.current[i] = el; }, className: cx('df-seg-item control', on && 'is-on'), onClick: function () { pick(i); }
        }, it);
      }));
  }

  /* ---------- SourceList ---------- */
  function SourceList(props) {
    var groups = props.groups || [];
    var ctrl = props.selected != null;
    var st = useState(props.defaultSelected || null); var sel = ctrl ? props.selected : st[0];
    function pick(key) { if (!ctrl) st[1](key); if (props.onSelect) props.onSelect(key); }
    return h('nav', { className: cx('df-source', props.inactive && 'is-inactive'), 'aria-label': props.label || 'Sources', style: { width: props.width } },
      groups.map(function (g, gi) {
        return h('div', { key: gi, className: 'df-source-group' },
          g.heading ? h('h3', { className: 'df-source-heading list-heading' }, g.heading) : null,
          h('ul', { className: 'df-source-items' },
            g.items.map(function (it, ii) {
              var key = it.key != null ? it.key : gi + '.' + ii; var on = key === sel;
              return h('li', { key: key },
                h('button', { type: 'button', className: cx('df-source-row list', on && 'is-on'), 'aria-current': on ? 'page' : undefined, onClick: function () { pick(key); } },
                  it.icon ? h('span', { className: 'df-source-icon', style: { '--df-tone': toneVar(it.tone || 'aqua') } }, h(Glyph, { name: it.icon, size: 14, strokeWidth: 2.4 })) : null,
                  h('span', { className: 'df-source-label' }, it.label),
                  it.count != null ? h('span', { className: 'df-source-count' }, h('span', { className: 'df-visually-hidden' }, ', '), it.count) : null));
            })));
      }));
  }

  /* ---------- Menu ---------- */
  /* One open menu, drawn as a list. Items: { label, shortcut, mark: 'check'|'dash'|'dot'|'diamond', disabled, onSelect } or { separator: true }. */
  var MARKS = { check: '\u2713', dash: '\u2013', dot: '\u2022', diamond: '\u25c6' };
  var MARK_NAMES = { check: 'on', dash: 'on for part of the selection', dot: 'has unsaved changes', diamond: 'minimised' };
  function Menu(props) {
    var items = props.items || [];
    var refs = useRef([]);
    function live(i) { var it = items[i]; return it && !it.separator && !it.disabled; }
    function move(from, d) {
      for (var n = 1; n <= items.length; n++) { var j = (from + d * n + items.length * 4) % items.length; if (live(j)) { if (refs.current[j]) refs.current[j].focus(); return; } }
    }
    function onKey(e, i) {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(i, 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(i, -1); }
      else if (e.key === 'Home') { e.preventDefault(); move(-1, 1); }
      else if (e.key === 'End') { e.preventDefault(); move(items.length, -1); }
    }
    return h('div', { className: 'df-menu-wrap' },
      props.title ? h('div', { className: 'df-menu-title control', 'aria-hidden': 'true' }, props.title) : null,
      h('ul', { className: 'df-menu', role: 'menu', 'aria-label': props.title || props.label },
        items.map(function (it, i) {
          if (it.separator) return h('li', { key: i, role: 'separator', className: 'df-menu-sep' });
          var mark = it.mark ? MARKS[it.mark] : '';
          return h('li', { key: i, role: 'none' },
            h('button', {
              type: 'button', role: 'menuitem', className: 'df-menu-item control', disabled: it.disabled, 'aria-disabled': it.disabled || undefined,
              ref: function (el) { refs.current[i] = el; }, tabIndex: i === items.findIndex(function (x, k) { return live(k); }) ? 0 : -1,
              onKeyDown: function (e) { onKey(e, i); }, onClick: it.onSelect
            },
              h('span', { className: 'df-menu-mark', 'aria-hidden': 'true' }, mark),
              h('span', { className: 'df-menu-label' }, it.label, it.mark ? h('span', { className: 'df-visually-hidden' }, ', ' + MARK_NAMES[it.mark]) : null),
              it.shortcut ? h('kbd', { className: 'df-menu-key' }, it.shortcut) : null));
        })));
  }

  /* ---------- Disclosure ---------- */
  function Disclosure(props) {
    var ctrl = props.open != null;
    var st = useState(!!props.defaultOpen); var open = ctrl ? props.open : st[0];
    var id = useRef('dfd-' + Math.random().toString(36).slice(2, 8)).current;
    function toggle() { if (!ctrl) st[1](!open); if (props.onToggle) props.onToggle(!open); }
    return h('div', { className: cx('df-disclosure', open && 'is-open') },
      h('button', { type: 'button', className: 'df-disclosure-head control', 'aria-expanded': open, 'aria-controls': id, onClick: toggle },
        h('svg', { className: 'df-disclosure-tri', viewBox: '0 0 12 12', width: 12, height: 12, 'aria-hidden': 'true' }, h('path', { d: 'M3.5 2L9 6L3.5 10Z', fill: 'currentColor' })),
        h('span', null, props.label)),
      h('div', { id: id, className: 'df-disclosure-body', hidden: !open }, props.children));
  }

  /* ---------- ProgressBar ---------- */
  function ProgressBar(props) {
    var ind = props.value == null;
    var max = props.max || 100;
    var pct = ind ? 100 : Math.max(0, Math.min(100, (props.value / max) * 100));
    return h('div', { className: 'df-progress-wrap', style: { width: props.width } },
      props.label ? h('div', { className: 'df-progress-label' }, props.label) : null,
      h('div', {
        className: cx('df-progress', ind && 'is-indeterminate'), role: 'progressbar', 'aria-label': props.label || 'Progress',
        'aria-valuemin': ind ? undefined : 0, 'aria-valuemax': ind ? undefined : max, 'aria-valuenow': ind ? undefined : props.value
      }, h('div', { className: 'df-progress-fill', style: { width: pct + '%' } })));
  }

  /* ---------- GlossIcon ---------- */
  function GlossIcon(props) {
    var tone = props.tone || 'aqua';
    var size = props.size || 60;
    var icon = h('span', {
      className: cx('df-gloss', 'df-gloss--' + tone, props.className), role: props.label && !props.showLabel ? 'img' : undefined,
      'aria-label': props.label && !props.showLabel ? props.label : undefined, 'aria-hidden': props.label ? undefined : 'true',
      style: { '--df-tone': toneVar(tone), width: size, height: size, borderRadius: Math.round(size * 0.216) }
    }, h(Glyph, { name: props.glyph || 'spark', size: Math.round(size * 0.56), strokeWidth: 2 }));
    if (!props.showLabel) return icon;
    return h('figure', { className: 'df-gloss-cell' }, icon, h('figcaption', { className: 'df-gloss-label icon-label' }, props.label));
  }

  /* ---------- FeatureLink ---------- */
  function FeatureLink(props) {
    return h('a', { className: 'df-feature', href: props.href || '#', onClick: props.onClick },
      h(GlossIcon, { tone: props.tone, glyph: props.glyph, size: props.iconSize || 48 }),
      h('span', { className: 'df-feature-label feature' }, props.label),
      h(Glyph, { name: 'arrow', size: 20, className: 'df-feature-arrow' }));
  }

  /* ---------- ChapterOpener ---------- */
  function ChapterOpener(props) {
    return h('header', { className: 'df-chapter' },
      h('div', { className: 'df-chapter-head' },
        h('h1', { className: 'df-chapter-title chapter-title' }, h('span', { className: 'df-visually-hidden' }, 'Chapter ' + props.number + ': '), props.title),
        h('span', { className: 'df-chapter-number chapter-number', 'aria-hidden': 'true' }, props.number)),
      props.intro ? h('p', { className: 'df-chapter-intro intro' }, props.intro) : null);
  }

  /* ---------- StepList ---------- */
  function StepList(props) {
    var steps = props.steps || [];
    return h('div', { className: 'df-steps' },
      props.task ? h('h3', { className: 'df-steps-task task' }, props.task) : null,
      h('ol', { className: 'df-steps-list', start: props.start || 1 },
        steps.map(function (s, i) {
          var o = typeof s === 'string' ? { text: s } : s;
          return h('li', { key: i, className: 'df-step body' },
            h('span', { className: 'df-step-num step-number', 'aria-hidden': 'true' }, (props.start || 1) + i),
            h('div', { className: 'df-step-text' }, o.text, o.callout ? h(Callout, o.callout) : null));
        })));
  }

  /* ---------- Callout ---------- */
  var CALLOUT_LABEL = { warning: 'WARNING:', important: 'Important:', note: 'Note:', tip: 'Tip:' };
  function Callout(props) {
    var kind = props.kind || 'note';
    return h('aside', { className: cx('df-callout', 'df-callout--' + kind, 'body'), role: 'note', 'aria-label': kind === 'warning' ? 'Warning' : kind === 'important' ? 'Important' : kind === 'tip' ? 'Tip' : 'Note' },
      kind === 'warning' ? h('svg', { className: 'df-callout-sign', viewBox: '0 0 24 24', width: 24, height: 24, 'aria-hidden': 'true' },
        h('path', { d: 'M12 2.8L22.4 20.8H1.6Z', fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinejoin: 'round' }),
        h('path', { d: 'M12 9V14.5M12 17V17.4', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' })) : null,
      h('p', null, h('strong', { className: 'df-callout-label' }, CALLOUT_LABEL[kind]), ' ', props.children));
  }

  /* ---------- Scene: a ground with depth, golden split, key light and vignette ---------- */
  function Scene(props) {
    var launch = props.theme === 'launch';
    var Tag = props.headingLevel ? 'h' + props.headingLevel : 'h2';
    return h('section', { className: cx('df-scene', launch && 'is-launch', props.className), 'aria-label': props.label || undefined, style: props.style },
      h('div', { className: 'df-scene-text' },
        props.headline ? h(Tag, { className: 'df-scene-headline hero' }, props.headline) : null,
        props.children),
      props.object ? h('div', { className: 'df-scene-object' }, props.object) : null);
  }

  /* ---------- RunningFooter ---------- */
  function RunningFooter(props) {
    var right = props.side !== 'left';
    var page = h('span', { className: 'df-folio' }, props.page);
    var run = h('span', { className: 'df-run' }, h('b', null, 'Chapter ' + props.chapter), ' ', h('span', { className: 'df-run-title' }, props.title));
    return h('footer', { className: cx('df-footer running-footer', right ? 'is-right' : 'is-left') }, right ? [h(React.Fragment, { key: 'r' }, run, page)] : [h(React.Fragment, { key: 'l' }, page, run)]);
  }

  /* ---------- Poster ---------- */
  function Poster(props) {
    var tone = props.tone || 'blue';
    var pose = props.pose || 0;
    var poses = [
      'M58 30A12 12 0 1 1 82 30A12 12 0 1 1 58 30ZM62 46H80L96 70L118 58L122 66L96 86L86 74V120L98 168H84L70 128L58 168H44L56 120V76L34 96L26 88Z',
      'M90 26A12 12 0 1 1 114 26A12 12 0 1 1 90 26ZM92 42H110L104 84L124 120L114 126L94 96L76 128L64 120L84 84L70 70L40 62L44 52L76 58Z',
      'M48 34A12 12 0 1 1 72 34A12 12 0 1 1 48 34ZM50 50H70L74 82L104 64L110 72L76 98L80 168H66L60 120L50 168H36L42 100L20 66L28 60L46 84Z'
    ];
    return h('figure', { className: cx('df-poster', props.className), style: { '--df-tone': toneVar(tone), width: props.width, height: props.height } },
      h('svg', { className: 'df-poster-figure', viewBox: '0 0 140 180', 'aria-hidden': 'true' }, props.figure ? props.figure : [
        h('path', { key: 's', d: poses[pose % poses.length], fill: 'var(--silhouette)' }),
        h('path', { key: 'c', d: pose % 3 === 1 ? 'M100 36C96 70 116 90 112 120' : 'M68 42C64 80 86 92 84 120', fill: 'none', stroke: '#ffffff', strokeWidth: 1.6 }),
        h('rect', { key: 'p', x: pose % 3 === 1 ? 104 : 76, y: 118, width: 14, height: 20, rx: 3, fill: '#ffffff' })]),
      props.word ? h('figcaption', { className: 'df-poster-word poster' }, props.word) : null);
  }

  /* ---------- Logo ---------- */
  function Logo(props) {
    var size = props.size || 48;
    return h('span', { className: cx('df-logo', props.className), role: 'img', 'aria-label': 'Phosphor ' + (props.label || 'DragonFruit'), style: { '--df-logo': size + 'px' } },
      h('span', { className: 'df-logo-mark', 'aria-hidden': 'true' }, h('span', { className: 'df-logo-block' }), h('span', { className: 'df-logo-cursor' })),
      h('span', { className: 'df-logo-words', 'aria-hidden': 'true' },
        h('span', { className: 'df-logo-word' }, 'PHOSPHOR'),
        h('span', { className: 'df-logo-tag' }, props.tag || 'DRAGONFRUIT')));
  }

  window.PhosphorDF = {
    Window: Window, Panel: Panel, Scene: Scene, AquaButton: AquaButton, SegmentedControl: SegmentedControl,
    SourceList: SourceList, Menu: Menu, Disclosure: Disclosure, ProgressBar: ProgressBar, GlossIcon: GlossIcon, FeatureLink: FeatureLink,
    ChapterOpener: ChapterOpener, StepList: StepList, Callout: Callout, RunningFooter: RunningFooter,
    Poster: Poster, Logo: Logo, Glyph: Glyph, GLYPHS: GLYPHS
  };
})();
