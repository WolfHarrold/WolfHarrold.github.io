/* Wolf Harrold's Room - page, menu and panels.
   Content comes from data.json, which GitHub Pages builds from the folders in the repo.
   The 3D room (assets/3d/main.js) talks to this file through window.ROOM3D. */
(function () {
  "use strict";

  // ---------- objects in the room ----------
  var ICONS = {
    cabinet: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M5 9h14M5 15h14M10 6h4M10 12h4M10 18h4"/>',
    corkboard: '<rect x="3" y="4" width="18" height="14" rx="2"/><circle cx="12" cy="8" r="2" fill="#FF4FC1"/><path d="M12 10v5M7 21l2-3M17 21l-2-3"/>',
    computer: '<rect x="3" y="4" width="18" height="12" rx="3"/><path d="M9 20h6M12 16v4"/>',
    tv: '<rect x="3" y="7" width="18" height="13" rx="3"/><path d="M8 3l4 4 4-4M10 11v5l4-2.5z"/>',
    stereo: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
    workbench: '<path d="M14.5 6.5a4 4 0 0 0-5 5L4 17l3 3 5.5-5.5a4 4 0 0 0 5-5l-2.5 2.5-2.5-.5-.5-2.5z"/>',
    robot: '<rect x="4" y="7" width="16" height="12" rx="3"/><path d="M12 7V4M8 12h.01M16 12l-2 2M14 12l2 2M9 16h6"/>',
    bookshelf: '<path d="M4 20V5M8 20V7M12 20V4M17 20l-3-14 3-1 3 14z"/><path d="M3 20h18"/>',
    frame: '<rect x="5" y="3" width="14" height="18" rx="3"/><circle cx="12" cy="10" r="3"/><path d="M8 17c1-2 2.5-3 4-3s3 1 4 3"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>'
  };
  function icon(name) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="#1A0F3D" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[name] + "</svg>";
  }

  var COLOURS = { gold: "#FFD23F", amber: "#FFB02E", yellow: "#FFE45C", pink: "#FF4FC1", mint: "#2FF0D2", blue: "#3FA9FF", violet: "#B23CFF", orange: "#FF8A2B", green: "#6BE34A", steel: "#9FB3C8",
    holo: "linear-gradient(135deg, #FF4FC1, #FFD23F 35%, #2FF0D2 65%, #3FA9FF)" };

  var OBJECTS = {
    cabinet:   { name: "Filing cabinet", title: "Blog & documents", colour: COLOURS.amber,  route: "blog", render: function (r) { return renderCabinet(r); } },
    corkboard: { name: "Corkboard", title: "Announcements", colour: COLOURS.yellow, route: "announcements", render: function (r) { return renderCorkboard(r); } },
    computer:  { name: "Computer", title: "Web tools & apps", colour: COLOURS.mint, route: "tools", render: function (r) { return renderComputer(r); } },
    tv:        { name: "Television", title: "Videos", colour: COLOURS.blue, route: "videos", render: function (r) { return renderTV(r); } },
    stereo:    { name: "Stereo", title: "Music", colour: COLOURS.violet, route: "music", render: function (r) { return renderStereo(r); } },
    workbench: { name: "Workbench", title: "Projects", colour: COLOURS.orange, route: "projects", render: function (r) { return renderWorkbench(r); } },
    robot:     { name: "The robot", title: "Back burner", colour: COLOURS.steel, route: "backburner", render: function (r) { return renderRobot(r); } },
    bookshelf: { name: "Bookshelf", title: "Favourite links", colour: COLOURS.green, route: "links", render: function (r) { return renderBookshelf(r); } },
    frame:     { name: "Photo frame & ID badge", title: "About me", colour: COLOURS.holo, route: "about", render: function (r) { return renderAbout(r); } },
    phone:     { name: "Phone", title: "Get in touch", colour: COLOURS.pink, route: "contact", render: function (r) { return renderContact(r); } }
  };
  window.ROOM_OBJECTS = OBJECTS;

  // hash -> object
  var ROUTES = {
    blog: "cabinet", documents: "cabinet", announcements: "corkboard", tools: "computer",
    videos: "tv", music: "stereo", projects: "workbench", backburner: "robot",
    links: "bookshelf", about: "frame", contact: "phone"
  };

  // ---------- helpers ----------
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function parseDate(s) {
    if (!s) return null;
    var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  }
  function fmtDate(s) {
    var d = parseDate(s);
    return d ? d.toLocaleDateString("en-AU", { day: "numeric", month: "short", year: "numeric" }) : "";
  }
  function monthsSince(s) {
    var d = parseDate(s);
    if (!d) return 0;
    var now = new Date();
    return (now.getFullYear() - d.getFullYear()) * 12 + (now.getMonth() - d.getMonth()) - (now.getDate() < d.getDate() ? 1 : 0);
  }
  function slugFromPath(p) {
    var base = String(p || "").split("/").pop().replace(/\.[^.]+$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, "");
    return base.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "post";
  }
  function titleFromFile(name) {
    return String(name || "").replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
  }
  function fileUrl(p) { return encodeURI(String(p || "").replace(/^\/+/, "")); }
  function textFrom(html) { var d = document.createElement("div"); d.innerHTML = html || ""; return (d.textContent || "").replace(/\s+/g, " ").trim(); }
  function excerpt(html, n) {
    var t = textFrom(html);
    if (t.length <= n) return t;
    return t.slice(0, n).replace(/\s+\S*$/, "") + "…";
  }
  function host(url) { try { return new URL(url).hostname.replace(/^www\./, ""); } catch (e) { return ""; } }
  function colour(name, fallback) { return COLOURS[String(name || "").toLowerCase()] || fallback || COLOURS.gold; }
  function initials(name) {
    var words = String(name || "").replace(/[^A-Za-z0-9 ]/g, " ").split(/\s+/).filter(Boolean);
    return ((words[0] || "?")[0] + ((words[1] || "")[0] || "")).toUpperCase();
  }
  function ext(a) { return a ? ' target="_blank" rel="noopener"' : ""; }
  function shortUrl(u) { try { var x = new URL(u); return x.hostname.replace(/^www\./, "") + x.pathname.replace(/\/$/, ""); } catch (e) { return String(u || ""); } }

  // ---------- data ----------
  var DATA = null, dataError = null;
  var dataReady = fetch("data.json", { cache: "no-cache" })
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (d) { DATA = normalise(d); return DATA; })
    .catch(function (e) { dataError = e; return null; });
  window.ROOM_DATA = dataReady;

  function normalise(d) {
    d.profile = d.profile || {};
    d.tools = Array.isArray(d.tools) ? d.tools : [];
    d.links = Array.isArray(d.links) ? d.links : [];
    ["blog", "announcements", "music", "videos", "projects", "documents", "tracks"].forEach(function (k) { if (!Array.isArray(d[k])) d[k] = []; });
    var used = {};
    d.blog.forEach(function (p) {
      var s = slugFromPath(p.path), n = 2;
      while (used[s]) s = slugFromPath(p.path) + "-" + n++;
      used[s] = true;
      p.slug = s;
      p.title = p.title || titleFromFile(p.path);
    });
    d.announcements.sort(function (a, b) { return (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0); });
    d.projects.forEach(function (p) {
      p.title = p.title || titleFromFile(p.path);
      p.status = String(p.status || "active").toLowerCase();
      p.finished = p.status === "finished" || p.status === "done";
      p.stale = !p.finished && monthsSince(p.updated) >= 12;
    });
    d.projects.sort(function (a, b) { return String(b.updated || "").localeCompare(String(a.updated || "")); });
    return d;
  }

  // ---------- panel ----------
  var panel = $("#panel"), body = $("#panel-body");
  var current = null, pendingRoute = null, lastTrigger = null;

  function routeFromHash() {
    var h = decodeURIComponent((location.hash || "").replace(/^#/, ""));
    if (!h || h === "room") return null;
    if (h.indexOf("post-") === 0) return { obj: "cabinet", view: "post", slug: h.slice(5) };
    if (ROUTES[h]) return { obj: ROUTES[h], view: h };
    return null;
  }
  function R3() { var r = window.ROOM3D; return r && r.ready ? r : null; }
  function dockWidth() { return innerWidth >= 1000 ? Math.round(Math.min(560, innerWidth * 0.4)) + 32 : 0; }

  function closeToRoom() {
    try { history.replaceState(null, "", location.pathname + location.search); handleRoute(); }
    catch (e) { location.hash = "room"; }
  }

  function fill(r) {
    var o = OBJECTS[r.obj];
    current = r;
    body.scrollTop = 0;
    if (DATA) { body.innerHTML = o.render(r); afterRender(r); }
    else if (dataError) { body.innerHTML = '<p class="empty">This part of the room didn\'t load. Refresh the page to try again.</p>'; }
    else {
      body.innerHTML = '<p class="loading">Opening…</p>';
      dataReady.then(function () { if (current === r) fill(r); });
    }
  }
  function openPanel(r) {
    pendingRoute = null;
    var o = OBJECTS[r.obj];
    panel.style.setProperty("--accent", o.colour);
    $(".panel-badge").innerHTML = icon(r.obj);
    $("#panel-title").textContent = o.title;
    $(".panel-object").textContent = o.name;
    if (!panel.open) {
      panel.classList.toggle("docked", dockWidth() > 0 && !!R3());
      panel.show();
      document.body.classList.add("panel-open");
      try { $(".panel-close").focus({ preventScroll: true }); } catch (e) {}
    }
    fill(r);
  }
  function closePanel() {
    if (panel.open) panel.close();
    document.body.classList.remove("panel-open");
    current = null;
    stopAudio();
    if (lastTrigger && document.contains(lastTrigger)) { try { lastTrigger.focus({ preventScroll: true }); } catch (e) {} }
    lastTrigger = null;
  }

  function handleRoute() {
    var r = routeFromHash();
    setMenuActive(r);
    var r3 = R3();
    if (!r) {
      pendingRoute = null;
      closePanel();
      if (r3) r3.focus(null);
      return;
    }
    if (panel.open && current && current.obj === r.obj) { openPanel(r); return; }
    if (panel.open) { panel.close(); document.body.classList.remove("panel-open"); stopAudio(); current = null; }
    pendingRoute = r;
    if (r3) {
      r3.setDock(dockWidth(), true);
      r3.focus(r.obj, { instant: !!handleRoute.instant }).then(function () { if (pendingRoute === r) openPanel(r); });
    } else openPanel(r);
  }

  $(".panel-close").addEventListener("click", closeToRoom);
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && (panel.open || pendingRoute) && !document.body.classList.contains("menu-open")) { e.preventDefault(); closeToRoom(); }
  });
  window.addEventListener("hashchange", handleRoute);

  // ---------- renderers ----------
  function empty(msg) { return '<p class="empty">' + esc(msg) + "</p>"; }

  function renderCabinet(r) {
    var blog = DATA.blog;
    if (r.view === "post") {
      var p = blog.filter(function (x) { return x.slug === r.slug; })[0];
      if (!p) return '<p class="back-row"><a class="btn btn-small" href="#blog">Back to the cabinet</a></p>' + empty("That post isn't in the cabinet any more.");
      return '<p class="back-row"><a class="btn btn-small" href="#blog">Back to the cabinet</a></p>' +
        '<article class="paper"><h1>' + esc(p.title) + '</h1><time class="meta" datetime="' + esc(p.date) + '">' + esc(fmtDate(p.date)) + "</time>" +
        '<div class="prose">' + (p.html || "") + "</div></article>";
    }
    var docsView = r.view === "documents";
    var tabs = '<div class="tabs" role="tablist">' +
      '<a class="tab" role="tab" href="#blog" aria-selected="' + !docsView + '">Blog posts</a>' +
      '<a class="tab" role="tab" href="#documents" aria-selected="' + docsView + '">Documents</a></div>';
    var inner;
    if (!docsView) {
      inner = blog.length ? blog.map(function (p) {
        return '<a class="folder" href="#post-' + esc(p.slug) + '"><h4>' + esc(p.title) + "</h4>" +
          '<time datetime="' + esc(p.date) + '">' + esc(fmtDate(p.date)) + "</time>" +
          "<p>" + esc(p.summary || excerpt(p.html, 170)) + "</p></a>";
      }).join("") : empty("Nothing filed here yet. Check back soon.");
    } else {
      var extColours = { ".pdf": "#FF8A8A", ".doc": "#8FC6FF", ".docx": "#8FC6FF", ".xls": "#8EF0A0", ".xlsx": "#8EF0A0", ".ppt": "#FFB97A", ".pptx": "#FFB97A" };
      inner = DATA.documents.length ? DATA.documents.map(function (f) {
        var e = String(f.ext || "").replace(".", "").toUpperCase() || "FILE";
        return '<a class="doc-row" href="' + fileUrl(f.path) + '"' + ext(true) + '><span class="doc-ext" style="--c:' + (extColours[f.ext] || "#D7D2FF") + '">' + esc(e) + "</span>" +
          "<span><b>" + esc(titleFromFile(f.name)) + '</b><span class="meta">Opens in a new tab</span></span></a>';
      }).join("") : empty("No documents filed yet.");
    }
    return tabs + '<div class="drawer" role="tabpanel">' + inner + "</div>";
  }

  function renderCorkboard() {
    var notes = DATA.announcements;
    if (!notes.length) return empty("No announcements pinned up yet.");
    var cols = ["#FFE45C", "#FFB3E6", "#B8E4FF", "#FFFFFF", "#C6F7B5"];
    var rots = [-1.8, 1.4, -0.8, 2, -2.2, 0.9];
    return '<div class="cork">' + notes.map(function (n, i) {
      return '<article class="note' + (n.pinned ? " pinned" : "") + '" style="--c:' + cols[i % cols.length] + ";--r:" + rots[i % rots.length] + 'deg">' +
        "<h4>" + esc(n.title) + '</h4><time class="meta" datetime="' + esc(n.date) + '">' + esc(fmtDate(n.date)) + "</time>" +
        '<div class="prose">' + (n.html || "") + "</div></article>";
    }).join("") + "</div>";
  }

  function renderComputer() {
    var tools = DATA.tools;
    var apps = tools.length ? tools.map(function (t) {
      return '<a class="app" href="' + esc(t.url) + '"' + ext(true) + '><span class="app-icon" style="--c:' + colour(t.colour) + '">' + esc(initials(t.name)) + "</span>" +
        "<b>" + esc(t.name) + "</b>" + (t.description ? '<span class="app-desc">' + esc(t.description) + "</span>" : "") + "</a>";
    }).join("") : empty("No tools on the desktop yet.");
    return '<div class="browser"><div class="browser-bar"><span class="browser-dots"><i style="--c:#FF4FC1"></i><i style="--c:#FFD23F"></i><i style="--c:#6BE34A"></i></span>' +
      '<span class="address">wolfharrold.com/tools</span></div><div class="desktop">' + apps + "</div></div>";
  }

  function ytId(url) {
    var m = /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/.exec(url || "");
    return m ? m[1] : null;
  }
  function renderTV() {
    var p = DATA.profile, out = "";
    var ch = [];
    if (p.youtube) ch.push('<a class="btn btn-pink" href="' + esc(p.youtube) + '"' + ext(true) + ">Watch on YouTube</a>");
    if (p.tiktok) ch.push('<a class="btn btn-mint" href="' + esc(p.tiktok) + '"' + ext(true) + ">Watch on TikTok</a>");
    if (ch.length) out += '<div class="channels">' + ch.join("") + "</div>";
    var vids = DATA.videos;
    if (!vids.length) return out + empty(ch.length ? "No videos on the telly yet. Catch the latest on the channels above." : "No videos on the telly yet.");
    return out + '<div class="tv-grid">' + vids.map(function (v) {
      var id = ytId(v.url), screen;
      if (id) {
        screen = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '" title="' + esc(v.title) + '" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen></iframe>';
      } else {
        screen = '<a href="' + esc(v.url) + '"' + ext(true) + ">" + (/tiktok\.com/.test(v.url || "") ? "Watch on TikTok" : "Watch the video") + "</a>";
      }
      return '<div class="tv"><div class="tv-screen">' + screen + "</div><h4>" + esc(v.title) + '</h4><time class="meta" datetime="' + esc(v.date) + '">' + esc(fmtDate(v.date)) + "</time></div>";
    }).join("") + "</div>";
  }

  // stereo: one shared audio player
  var audio = null, playingIndex = -1, playlist = [];
  function buildPlaylist() {
    var list = [], seen = {};
    DATA.music.forEach(function (m) {
      if (m.audio) { var src = fileUrl(m.audio); seen[src] = true; list.push({ title: m.title || titleFromFile(m.audio), src: src, date: m.date }); }
    });
    DATA.tracks.forEach(function (t) {
      var src = fileUrl(t.path);
      if (!seen[src]) list.push({ title: titleFromFile(t.name), src: src, date: null });
    });
    return list;
  }
  var PLAY = '<svg viewBox="0 0 16 16"><path d="M4 2.5v11l9-5.5z"/></svg>';
  var PAUSE = '<svg viewBox="0 0 16 16"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z"/></svg>';
  function renderStereo() {
    playlist = buildPlaylist();
    var notes = DATA.music.filter(function (m) { return (m.html && textFrom(m.html)) || m.link; });
    var deck = '<div class="deck"><div class="lcd"><div class="eq-bars" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>' +
      '<div class="lcd-text"><small>Now playing</small><b class="lcd-title">' + (playlist.length ? "Press play" : "No tracks loaded") + "</b></div>" +
      '<span class="lcd-time">0:00</span></div><div class="progress" aria-hidden="true"><i></i></div>';
    if (playlist.length) {
      deck += '<ul class="tracks">' + playlist.map(function (t, i) {
        return '<li><button class="track" type="button" data-track="' + i + '"><span class="play">' + PLAY + "</span><span><b>" + esc(t.title) + "</b>" +
          (t.date ? "<small>" + esc(fmtDate(t.date)) + "</small>" : "") + "</span></button></li>";
      }).join("") + "</ul>";
    } else {
      deck += empty("No tracks loaded yet.");
    }
    deck += "</div>";
    if (notes.length) {
      deck += "<h3>Liner notes</h3><div class=\"tickets\">" + notes.map(function (m) {
        return '<article class="ticket"><h4>' + esc(m.title) + '</h4><time class="meta" datetime="' + esc(m.date) + '">' + esc(fmtDate(m.date)) + "</time>" +
          '<div class="prose" style="font-size:16px">' + (m.html || "") + "</div>" +
          (m.link ? '<div class="links"><a class="btn btn-small btn-gold" href="' + esc(m.link) + '"' + ext(true) + ">Listen</a></div>" : "") + "</article>";
      }).join("") + "</div>";
    }
    return deck;
  }
  function fmtTime(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ":" + ("0" + (s % 60)).slice(-2); }
  function stopAudio() {
    if (audio) { audio.pause(); }
    playingIndex = -1;
  }
  function updateDeck() {
    var deck = $(".deck", body);
    if (!deck) return;
    var playing = audio && !audio.paused && playingIndex > -1;
    deck.classList.toggle("playing", !!playing);
    $all(".track", deck).forEach(function (b) {
      var i = +b.getAttribute("data-track"), on = i === playingIndex && playing;
      b.classList.toggle("is-playing", i === playingIndex);
      b.querySelector(".play").innerHTML = on ? PAUSE : PLAY;
      b.setAttribute("aria-label", (on ? "Pause " : "Play ") + playlist[i].title);
    });
    if (playingIndex > -1) $(".lcd-title", deck).textContent = playlist[playingIndex].title;
  }
  function onTrackClick(i) {
    if (!audio) {
      audio = new Audio();
      audio.addEventListener("timeupdate", function () {
        var t = $(".lcd-time", body), bar = $(".progress i", body);
        if (t) t.textContent = fmtTime(audio.currentTime);
        if (bar && audio.duration) bar.style.width = (audio.currentTime / audio.duration * 100) + "%";
      });
      audio.addEventListener("play", updateDeck);
      audio.addEventListener("pause", updateDeck);
      audio.addEventListener("ended", function () {
        if (playingIndex + 1 < playlist.length) onTrackClick(playingIndex + 1); else { playingIndex = -1; updateDeck(); }
      });
      audio.addEventListener("error", function () {
        var t = $(".lcd-title", body); if (t) t.textContent = "Can't play this track";
      });
    }
    if (i === playingIndex) { if (audio.paused) audio.play().catch(function () {}); else audio.pause(); return; }
    playingIndex = i;
    audio.src = playlist[i].src;
    audio.play().catch(function () {});
    updateDeck();
  }

  function ticket(p, stale) {
    var chip = p.finished ? '<span class="chip" style="--c:#6BE34A">Finished</span>'
      : stale ? '<span class="chip" style="--c:#C9D2E0">Untouched for ' + monthsSince(p.updated) + " months</span>"
      : p.status === "paused" ? '<span class="chip" style="--c:#C9D2E0">Paused</span>'
      : '<span class="chip">On the bench</span>';
    var meta = [];
    if (p.started) meta.push("Started " + fmtDate(p.started));
    if (p.updated) meta.push("last worked on " + fmtDate(p.updated));
    var links = [];
    if (p.link) links.push('<a class="btn btn-small btn-gold" href="' + esc(p.link) + '"' + ext(true) + ">See it</a>");
    if (p.repo) links.push('<a class="btn btn-small" href="' + esc(p.repo) + '"' + ext(true) + ">Code on GitHub</a>");
    var summary = p.summary || excerpt(p.html, 160);
    return '<article class="ticket' + (stale ? " stale" : "") + '"><h4>' + esc(p.title) + "</h4>" +
      (meta.length ? '<span class="meta">' + esc(meta.join(", ")) + "</span>" : "") +
      (summary ? "<p>" + esc(summary) + "</p>" : "") + chip +
      (links.length ? '<div class="links">' + links.join("") + "</div>" : "") + "</article>";
  }
  function renderWorkbench() {
    var active = DATA.projects.filter(function (p) { return !p.finished && !p.stale; });
    var done = DATA.projects.filter(function (p) { return p.finished; });
    var out = "<h3>On the bench</h3>" + (active.length ? '<div class="tickets">' + active.map(function (p) { return ticket(p, false); }).join("") + "</div>" : empty("The bench is clear right now."));
    if (done.length) out += "<h3>Finished</h3><div class=\"tickets\">" + done.map(function (p) { return ticket(p, false); }).join("") + "</div>";
    return out;
  }
  function renderRobot() {
    var stale = DATA.projects.filter(function (p) { return p.stale; });
    var say = stale.length
      ? "Still switched on. " + (stale.length === 1 ? "This project hasn't" : "These " + stale.length + " projects haven't") + " been touched in over a year."
      : "Still switched on. Nothing's been left behind. Every project is moving or finished.";
    var out = '<div class="robot-say"><span class="robot-face" aria-hidden="true"><i></i></span><p class="bubble">' + esc(say) + "</p></div>";
    if (stale.length) out += '<div class="tickets">' + stale.map(function (p) { return ticket(p, true); }).join("") + "</div>";
    return out;
  }

  function renderBookshelf() {
    var links = DATA.links;
    if (!links.length) return empty("The shelf is empty for now.");
    return '<div class="shelf">' + links.map(function (l) {
      return '<a class="book" href="' + esc(l.url) + '"' + ext(true) + ' style="--c:' + colour(l.colour, COLOURS.green) + '"><div><b>' + esc(l.title) + "</b>" +
        (l.description ? "<span>" + esc(l.description) + "</span>" : "") + "</div><small>" + esc(host(l.url)) + "</small></a>";
    }).join("") + "</div>";
  }

  var WOLF = '<svg viewBox="0 0 100 100" aria-hidden="true"><g stroke="#1A0F3D" stroke-width="4" stroke-linejoin="round">' +
    '<path d="M18 30 L26 4 L40 24Z M82 30 L74 4 L60 24Z" fill="#DCE3FF"/><path d="M14 32 L50 16 L86 32 L92 60 L68 84 L50 96 L32 84 L8 60Z" fill="#DCE3FF"/>' +
    '<path d="M36 66 L50 60 L64 66 L58 84 L50 90 L42 84Z" fill="#fff"/><ellipse cx="50" cy="68" rx="7" ry="5" fill="#1A0F3D"/>' +
    '<path d="M26 44 L42 49 L30 54Z M74 44 L58 49 L70 54Z" fill="#FFD23F" stroke-width="3"/></g></svg>';
  function renderAbout() {
    var p = DATA.profile;
    var stickers = (p.makes || []).map(function (m, i) {
      var c = [COLOURS.mint, COLOURS.gold, COLOURS.pink, COLOURS.blue, COLOURS.green, COLOURS.orange][i % 6];
      return '<span class="sticker" style="--c:' + c + '">' + esc(m) + "</span>";
    }).join("");
    return '<div class="idcard"><div class="idcard-band"></div><span class="holo-seal" aria-hidden="true"></span><div class="idcard-main">' +
      '<div class="avatar">' + WOLF + "</div><div><h3>" + esc(p.name || "Wolf Harrold") + "</h3>" +
      (p.role ? '<p class="role">' + esc(p.role) + "</p>" : "") +
      '<div class="prose">' + (DATA.bio_html || "") + "</div>" +
      (stickers ? '<div class="stickers">' + stickers + "</div>" : "") + "</div></div></div>";
  }

  var KEY_ICONS = {
    email: '<path d="M3 6h18v12H3z"/><path d="M3 7l9 6 9-6"/>',
    youtube: '<rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10 9.5v5l4.5-2.5z" fill="#1A0F3D"/>',
    tiktok: '<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 4c.5 2.5 2.5 4 5 4"/>',
    github: '<path d="M9 19c-4 1.5-4-2-6-2.5M15 21v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.3 4.3 0 0 0-.1-3.2s-1-.3-3.4 1.3a11.6 11.6 0 0 0-6 0C6.8 2.8 5.8 3.1 5.8 3.1a4.3 4.3 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>'
  };
  function keyIcon(k) { return '<svg viewBox="0 0 24 24" fill="none" stroke="#1A0F3D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + KEY_ICONS[k] + "</svg>"; }
  function renderContact() {
    var p = DATA.profile, keys = [];
    if (p.email) keys.push({ k: "email", t: "Email me", s: p.email, href: "mailto:" + p.email, c: COLOURS.gold });
    if (p.youtube) keys.push({ k: "youtube", t: "YouTube", s: shortUrl(p.youtube), href: p.youtube, c: COLOURS.pink });
    if (p.tiktok) keys.push({ k: "tiktok", t: "TikTok", s: shortUrl(p.tiktok), href: p.tiktok, c: COLOURS.mint });
    if (p.github) keys.push({ k: "github", t: "GitHub", s: shortUrl(p.github), href: p.github, c: COLOURS.violet });
    if (!keys.length) return empty("Contact details are on the way.");
    return '<p class="lead">Pick a line. They all reach me.</p><div class="keypad">' + keys.map(function (x) {
      return '<a class="key" href="' + esc(x.href) + '"' + ext(x.k !== "email") + '><span class="key-dot" style="--c:' + x.c + '">' + keyIcon(x.k) + "</span><span><b>" + esc(x.t) + "</b><small>" + esc(x.s) + "</small></span></a>";
    }).join("") + "</div>";
  }

  function afterRender(r) {
    if (r.obj === "stereo") {
      $all(".track", body).forEach(function (b) {
        b.addEventListener("click", function () { onTrackClick(+b.getAttribute("data-track")); });
      });
      updateDeck();
    }
  }

  // ---------- top menu ----------
  var topbar = $(".topbar"), toggle = $(".menu-toggle"), menuList = $("#menu-list");
  function setMenu(open) {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".menu-toggle-text").textContent = open ? "Close" : "Menu";
  }
  toggle.addEventListener("click", function () { setMenu(!document.body.classList.contains("menu-open")); });
  $all("a", topbar).forEach(function (a) {
    a.addEventListener("click", function () {
      setMenu(false);
      lastTrigger = a;
      if (a.getAttribute("href") === location.hash || (a.getAttribute("href") === "#room" && !routeFromHash())) {
        if (a.getAttribute("href") === "#room" && R3()) R3().resetView();
      }
    });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && document.body.classList.contains("menu-open")) { setMenu(false); toggle.focus(); }
  });
  // sub-menus: open on click for touch and keyboard, hover handles mouse
  $all(".has-sub > .sub-toggle").forEach(function (b) {
    b.addEventListener("click", function (e) {
      e.stopPropagation();
      var li = b.parentNode, open = !li.classList.contains("open");
      $all(".has-sub.open").forEach(function (x) { x.classList.remove("open"); x.querySelector(".sub-toggle").setAttribute("aria-expanded", "false"); });
      li.classList.toggle("open", open); b.setAttribute("aria-expanded", String(open));
    });
  });
  document.addEventListener("click", function (e) {
    if (!e.target.closest(".has-sub")) $all(".has-sub.open").forEach(function (x) { x.classList.remove("open"); x.querySelector(".sub-toggle").setAttribute("aria-expanded", "false"); });
  });
  function setMenuActive(r) {
    var key = r ? (r.view === "post" ? "blog" : r.view) : "room";
    var group = r ? OBJECTS[r.obj].route : "room";
    $all(".menu-list a[data-route]").forEach(function (a) {
      var k = a.getAttribute("data-route");
      if (k === key) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      var top = a.closest(".menu-list > li");
      if (top) top.classList.toggle("is-current", k === key || k === group || (top.querySelector('[data-route="' + key + '"]') !== null));
    });
  }

  // ---------- plain list of places (no-3D fallback) ----------
  var places = $("#places");
  if (places) {
    places.innerHTML = Object.keys(OBJECTS).map(function (k) {
      var o = OBJECTS[k];
      return '<a class="place" href="#' + o.route + '"><span class="place-icon" style="--c:' + o.colour + '">' + icon(k) + "</span><span><b>" + esc(o.title) + "</b><small>" + esc(o.name) + "</small></span></a>";
    }).join("");
  }

  // ---------- quality ----------
  $all(".q-btn").forEach(function (b) {
    b.addEventListener("click", function () { if (R3()) R3().setQuality(b.getAttribute("data-q")); });
  });
  window.addEventListener("room3d:quality", function (e) {
    $all(".q-btn").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-q") === e.detail)); });
  });

  // ---------- hint ----------
  var hint = $(".hint");
  if (hint && window.matchMedia && matchMedia("(pointer: coarse)").matches) hint.querySelector(".hint-text").textContent = "Swipe to look around. Tap anything to open it.";
  function hideHint() { if (hint) hint.classList.add("gone"); }
  window.addEventListener("room3d:dragged", hideHint);
  setTimeout(hideHint, 14000);

  // ---------- resize: re-dock the panel ----------
  var lastDock = -1;
  window.addEventListener("resize", function () {
    var d = dockWidth();
    if (d === lastDock) return; lastDock = d;
    panel.classList.toggle("docked", d > 0 && !!R3());
    if (R3()) R3().setDock(d);
  });

  // ---------- 3D bridge ----------
  function hook3D() {
    var r3 = R3(); if (!r3) return;
    r3.onPick = function (id) {
      hideHint();
      var route = OBJECTS[id].route;
      lastTrigger = null;
      if (location.hash === "#" + route) handleRoute(); else location.hash = route;
    };
    r3.onEmpty = function () { if (panel.open || pendingRoute) closeToRoom(); };
    $all(".q-btn").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-q") === r3.quality)); });
    document.body.classList.add("has3d");
    if (panel.open && current) { r3.setDock(dockWidth(), true); r3.focus(current.obj, { instant: true }); return; }
    handleRoute.instant = true; handleRoute(); handleRoute.instant = false;
  }

  // ---------- start ----------
  var started = false;
  function start() {
    if (started) return; started = true;
    setMenuActive(routeFromHash());
    if (R3()) hook3D();
    else {
      window.addEventListener("room3d:ready", hook3D);
      window.addEventListener("room3d:failed", function () { document.body.classList.add("lit"); handleRoute(); });
      var note = $(".places-note");
      // if the 3D room takes too long, open any linked section anyway
      setTimeout(function () {
        if (!R3()) {
          document.body.classList.add("lit", "slow3d");
          if (note && !document.body.classList.contains("no3d")) note.textContent = "The 3D room is taking a while to load. Here is everything in it.";
          if (routeFromHash() && !panel.open) handleRoute();
        }
      }, 9000);
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
