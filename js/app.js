// js/app.js — shell (header, mini-player, footer), the one shared audio player,
// page-to-page navigation without reloading (so audio never restarts), and page widgets.
(function () {
  "use strict";
  var R = window.RADIO, D = document, root = D.documentElement;

  function el(tag, cls, text) { var n = D.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function qa(sel, ctx) { return Array.prototype.slice.call((ctx || D).querySelectorAll(sel)); }
  function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } }
  function safeUrl(u) { try { var x = new URL(u); return (x.protocol === "https:" || x.protocol === "http:") ? x.href : null; } catch (e) { return null; } }

  var WAVE = '<svg viewBox="0 0 128 40" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">' +
    ['10', '20', '30'].map(function (y) { y = +y; return '<path d="M0 ' + y + ' Q8 ' + (y - 8) + ' 16 ' + y + ' T32 ' + y + ' T48 ' + y + ' T64 ' + y + ' T80 ' + y + ' T96 ' + y + ' T112 ' + y + ' T128 ' + y + '"/>'; }).join('') + '</svg>';
  var BRAND_ICON = '<svg viewBox="0 0 64 40" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" aria-hidden="true"><path d="M2 10 Q10 2 18 10 T34 10 T50 10 T62 10"/><path d="M2 20 Q10 12 18 20 T34 20 T50 20 T62 20"/><path d="M2 30 Q10 22 18 30 T34 30 T50 30 T62 30"/></svg>';
  var PLAY_BTN = '<button type="button" class="play" data-play data-state="paused" aria-label="Play Felix Radio">' +
    '<svg class="i-play" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>' +
    '<svg class="i-pause" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>' +
    '<svg class="i-spin" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 9 9"/></svg></button>';

  /* ---------------- Audio player (one element for the whole visit) ---------------- */
  var audio = new Audio();
  audio.preload = "none";
  var vol = parseFloat(store("fr-volume")); if (isNaN(vol)) vol = 0.8;
  audio.volume = 0.5; if (audio.volume !== 0.5) root.classList.add("no-volume"); // iOS ignores script volume
  audio.volume = vol;

  var S = { status: "idle", wanted: false, retries: 0, title: "", artist: "", metaTimer: null, metaFails: 0, timer: null };
  var MSG = {
    idle: "Press play to listen", connecting: "Connecting…", playing: "Live now", buffering: "Buffering…",
    reconnecting: "Connection lost. Reconnecting…", stopped: "Stopped",
    error: "We couldn’t connect to Felix Radio. The stream may be briefly offline, or your connection may be down. Press play to try again."
  };
  var SHORT = { error: "Couldn’t connect. Press play to retry." };

  function setStatus(s) { S.status = s; render(); var live = D.getElementById("live"); if (live) live.textContent = MSG[s]; }
  function connect() {
    S.failing = false;
    setStatus(S.retries ? "reconnecting" : "connecting");
    audio.src = R.streamUrl; audio.volume = vol;
    var p = audio.play();
    if (p && p.catch) p.catch(function (e) { if (e && e.name === "AbortError") return; onFail(); });
  }
  function start() { S.wanted = true; S.retries = 0; connect(); }
  function halt(status) {
    S.wanted = false; clearTimeout(S.timer); audio.pause(); audio.removeAttribute("src"); audio.load();
    stopMeta(); S.title = ""; S.artist = ""; setStatus(status);
  }
  function onFail() {
    if (!S.wanted || S.failing) return;
    S.failing = true;
    if (S.retries < 3) {
      S.retries++; setStatus("reconnecting"); audio.pause(); clearTimeout(S.timer);
      S.timer = setTimeout(function () { if (S.wanted) connect(); }, 1500 * S.retries);
    } else { halt("error"); }
  }
  function toggle() { if (S.wanted) halt("stopped"); else start(); }

  audio.addEventListener("playing", function () { if (!S.wanted) return; S.retries = 0; setStatus("playing"); startMeta(); });
  audio.addEventListener("waiting", function () { if (S.wanted && S.status === "playing") setStatus("buffering"); });
  audio.addEventListener("error", function () { if (S.wanted && audio.getAttribute("src")) onFail(); });
  audio.addEventListener("ended", onFail);
  audio.addEventListener("pause", function () {
    if (!audio.ended && !audio.error && (S.status === "playing" || S.status === "buffering")) halt("stopped");
  });

  /* ---------------- Now playing metadata ---------------- */
  var M = R.metadata || {};
  function parseMeta(j) {
    var a = "", t = "", d = j && j.data && j.data[0];
    if (d && d.track) { a = d.track.artist || ""; t = d.track.title || ""; }
    if (!t && d && d.song) t = d.song;
    if (!t && j && j.songtitle) t = j.songtitle;
    t = String(t || "").trim(); a = String(a || "").trim();
    var i = t.indexOf(" - ");
    if (!a && i > 0) { a = t.slice(0, i).trim(); t = t.slice(i + 3).trim(); }
    if (!t || t.toLowerCase() === R.name.toLowerCase()) return null;
    return { title: t.slice(0, 140), artist: a.slice(0, 140) };
  }
  function pollMeta() {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 8000);
    fetch(M.url, { cache: "no-store", signal: ctl.signal })
      .then(function (r) { if (!r.ok) throw new Error("bad"); return r.json(); })
      .then(function (j) { var n = parseMeta(j); S.metaFails = 0; S.title = n ? n.title : ""; S.artist = n ? n.artist : ""; render(); })
      .catch(function () { if (++S.metaFails >= 3) { stopMeta(); S.title = ""; S.artist = ""; render(); } })
      .then(function () { clearTimeout(t); });
  }
  function startMeta() {
    if (!M.enabled || !M.url || S.metaTimer) return;
    S.metaFails = 0; pollMeta();
    S.metaTimer = setInterval(function () { if (!D.hidden) pollMeta(); }, (M.intervalSeconds || 30) * 1000);
  }
  function stopMeta() { clearInterval(S.metaTimer); S.metaTimer = null; }
  D.addEventListener("visibilitychange", function () { if (!D.hidden && S.metaTimer) pollMeta(); });

  /* ---------------- Rendering the player UI ---------------- */
  function render() {
    root.dataset.player = S.status;
    var on = S.status === "playing" || S.status === "buffering";
    qa("[data-play]").forEach(function (b) {
      b.setAttribute("aria-label", S.wanted ? "Pause Felix Radio" : "Play Felix Radio");
      b.dataset.state = !S.wanted ? "paused" : (S.status === "playing" ? "playing" : "loading");
    });
    qa("[data-status]").forEach(function (n) { n.textContent = (n.dataset.status === "short" && SHORT[S.status]) || MSG[S.status]; });
    qa("[data-title]").forEach(function (n) { n.textContent = on ? (S.title || "Now playing on Felix Radio") : "Felix Radio"; });
    qa("[data-artist]").forEach(function (n) { n.textContent = on ? S.artist : ""; n.hidden = !(on && S.artist); });
    qa("[data-volume]").forEach(function (i) { i.value = Math.round(vol * 100); });
    if ("mediaSession" in navigator && window.MediaMetadata) {
      navigator.mediaSession.metadata = on ? new MediaMetadata({ title: S.title || "Felix Radio", artist: S.artist || "Live", album: "Felix Radio" }) : null;
    }
  }
  if ("mediaSession" in navigator) {
    try { navigator.mediaSession.setActionHandler("play", function () { if (!S.wanted) start(); }); } catch (e) {}
    try { navigator.mediaSession.setActionHandler("pause", function () { if (S.wanted) halt("stopped"); }); } catch (e) {}
  }

  /* ---------------- Shell: header, mini-player, footer ---------------- */
  var pageId = D.body.getAttribute("data-page") || "";
  function buildNav(cls, label) {
    var nav = el("nav", cls); nav.setAttribute("aria-label", label);
    R.pages.forEach(function (p) { var a = el("a", p.cta ? "cta" : "", p.label); a.href = p.href; nav.appendChild(a); });
    return nav;
  }
  function markNav() {
    qa(".site-header nav a").forEach(function (a) {
      var id = R.pages.filter(function (p) { return p.href === a.getAttribute("href"); })[0];
      if (id && id.id === D.body.getAttribute("data-page")) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }
  function buildShell() {
    var skip = el("a", "skip", "Skip to content"); skip.href = "#main";
    var live = el("div", "sr-only"); live.id = "live"; live.setAttribute("aria-live", "polite");

    var header = el("header", "site-header"), wrap = el("div", "wrap");
    var brand = el("a", "brand"); brand.href = "/"; brand.innerHTML = BRAND_ICON; brand.appendChild(el("span", null, "Felix Radio"));
    var toggle = el("button", "menu-toggle"); toggle.type = "button"; toggle.setAttribute("aria-label", "Open menu"); toggle.setAttribute("aria-expanded", "false"); toggle.appendChild(el("span"));
    var mobile = buildNav("nav-mobile", "Mobile");
    wrap.appendChild(brand); wrap.appendChild(buildNav("nav-desktop", "Primary")); wrap.appendChild(toggle);
    header.appendChild(wrap); header.appendChild(mobile);
    function setMenu(open) {
      header.classList.toggle("menu-open", open); root.classList.toggle("menu-locked", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false"); toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    toggle.addEventListener("click", function () { setMenu(!header.classList.contains("menu-open")); });
    mobile.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    D.addEventListener("keydown", function (e) { if (e.key === "Escape" && header.classList.contains("menu-open")) { setMenu(false); toggle.focus(); } });
    window.matchMedia("(min-width: 761px)").addEventListener("change", function (e) { if (e.matches) setMenu(false); });

    var mini = el("div", "mini"); mini.setAttribute("role", "region"); mini.setAttribute("aria-label", "Felix Radio player");
    mini.innerHTML = '<div class="wrap">' + PLAY_BTN + '<div class="mini-text"><strong data-title>Felix Radio</strong><span data-status="short">Press play to listen</span></div>' +
      '<label class="mini-vol"><span class="sr-only">Volume</span><input type="range" min="0" max="100" data-volume></label><a class="open" href="/listen">Open player</a></div>';

    var footer = el("footer", "site-footer"), fw = el("div", "wrap"), fl = el("nav", "footer-links"); fl.setAttribute("aria-label", "Footer");
    [["Music credits", "/credits"], ["Programming", "/programming"], ["About", "/about"], ["felixfeger.com", R.mainSite]].forEach(function (l) { var a = el("a", null, l[0]); a.href = l[1]; fl.appendChild(a); });
    fw.appendChild(fl); fw.appendChild(el("div", null, R.copyright)); footer.appendChild(fw);

    var main = D.querySelector("main");
    D.body.insertBefore(skip, D.body.firstChild); D.body.insertBefore(live, main); D.body.insertBefore(header, main);
    main.insertAdjacentElement("afterend", footer); D.body.appendChild(mini);
  }

  /* ---------------- Page widgets ---------------- */
  function hourIn(tz) { var p = new Intl.DateTimeFormat("en-US", { timeZone: tz, hour: "numeric", hourCycle: "h23" }).formatToParts(new Date()); return +p.filter(function (x) { return x.type === "hour"; })[0].value; }
  function fmtH(h) { h = h % 24; return (h % 12 || 12) + (h < 12 ? " AM" : " PM"); }
  function markNow() {
    var h = hourIn(R.timezone);
    var now = R.dayparts.filter(function (d) { return d.start < d.end ? (h >= d.start && h < d.end) : (h >= d.start || h < d.end); })[0];
    qa(".daypart").forEach(function (li) {
      var is = !!now && li.dataset.id === now.id; li.classList.toggle("is-now", is);
      var b = li.querySelector(".dp-now"); if (b) b.hidden = !is;
    });
    qa("[data-la-time]").forEach(function (n) { n.textContent = new Intl.DateTimeFormat("en-US", { timeZone: R.timezone, hour: "numeric", minute: "2-digit" }).format(new Date()); });
  }
  function renderDayparts() {
    qa("[data-dayparts]").forEach(function (box) {
      var full = box.dataset.dayparts === "full"; box.textContent = "";
      R.dayparts.forEach(function (d) {
        var li = el("li", "daypart"); li.dataset.id = d.id;
        li.appendChild(el("div", "dp-time", fmtH(d.start) + " – " + fmtH(d.end)));
        var b = el("div"), h = el("h3", null, d.name), tag = el("span", "dp-now", "On now"); tag.hidden = true; h.appendChild(tag);
        b.appendChild(h); b.appendChild(el("p", null, d.summary)); if (full) b.appendChild(el("p", "dp-feel", d.feel));
        li.appendChild(b); box.appendChild(li);
      });
    });
    markNow();
  }
  function renderGenres() {
    qa("[data-genres]").forEach(function (ul) {
      ul.textContent = "";
      R.genres.forEach(function (g) {
        var li = el("li"), row = el("div", "row"), bar = el("div", "bar"), fill = el("i");
        row.appendChild(el("span", null, g.label)); row.appendChild(el("span", null, "about " + g.pct + "%"));
        fill.style.width = g.pct * 3 + "%"; bar.appendChild(fill); li.appendChild(row); li.appendChild(bar); ul.appendChild(li);
      });
    });
  }
  function renderPlayerCards() {
    qa("[data-player-card]").forEach(function (box) {
      if (box.firstChild) return;
      box.innerHTML = '<div class="player"><div class="waves">' + WAVE + '</div><p class="status" data-status>Press play to listen</p>' +
        '<p class="title" data-title>Felix Radio</p><p class="artist" data-artist hidden></p>' +
        '<div class="player-controls">' + PLAY_BTN + '<label class="vol">Volume <input type="range" min="0" max="100" data-volume></label>' +
        '<p class="vol-note">Use your device’s volume buttons to adjust the sound.</p></div></div>';
    });
  }
  function initCredits() {
    var box = D.querySelector("[data-credits]"); if (!box) return;
    var list = box.querySelector(".credit-list"), count = box.querySelector(".credit-count"), more = box.querySelector(".credit-more");
    var q = box.querySelector("#cq"), src = box.querySelector("#cs"), lic = box.querySelector("#cl"), sort = box.querySelector("#co");
    var PAGE = 50, limit = PAGE;
    function msg(t) { list.textContent = ""; list.appendChild(el("p", "empty", t)); more.hidden = true; }
    fetch("/data/credits.json", { cache: "no-cache" }).then(function (r) { if (!r.ok) throw new Error(); return r.json(); }).then(function (data) {
      var rows = Array.isArray(data) ? data : data && data.tracks;
      if (!Array.isArray(rows)) throw new Error();
      rows = rows.filter(function (r) { return r && typeof r === "object"; });
      if (!rows.length) { box.querySelector(".filters").hidden = true; return msg("Track credits are being added as the music library grows. Check back soon."); }
      function licName(r) { return [r.license, r.licenseVersion].filter(Boolean).join(" "); }
      function fill(sel, key) {
        var seen = {}; rows.forEach(function (r) { if (r[key]) seen[r[key]] = 1; });
        Object.keys(seen).sort().forEach(function (v) { var o = el("option", null, v); o.value = v; sel.appendChild(o); });
      }
      fill(src, "source"); fill(lic, "license");
      function card(r) {
        var c = el("article", "credit"), dl = el("dl"), ok = r.verificationStatus === "verified" || r.verified === true;
        c.appendChild(el("h3", null, r.title || "Untitled")); c.appendChild(el("p", "by", r.artist || "Unknown artist"));
        function row(k, v, url) {
          if (!v) return; dl.appendChild(el("dt", null, k)); var dd = el("dd"), u = url && safeUrl(url);
          if (u) { var a = el("a", null, v); a.href = u; a.target = "_blank"; a.rel = "noopener noreferrer"; dd.appendChild(a); } else dd.textContent = v; dl.appendChild(dd);
        }
        row("Source", r.source); row("Original track", r.sourceUrl && "View source page", r.sourceUrl);
        row("Licence", licName(r), r.licenseUrl); row("Attribution", r.attribution); row("Artwork", r.artworkCredit); row("Date added", r.dateAdded);
        c.appendChild(dl); c.appendChild(el("span", "badge" + (ok ? " ok" : ""), ok ? "Licence checked" : "Licence not yet verified"));
        return c;
      }
      function draw() {
        var term = q.value.trim().toLowerCase();
        var found = rows.filter(function (r) {
          return (!src.value || r.source === src.value) && (!lic.value || r.license === lic.value) &&
            (!term || ((r.title || "") + " " + (r.artist || "")).toLowerCase().indexOf(term) >= 0);
        });
        found.sort(function (a, b) {
          var t = String(a.title || "").localeCompare(String(b.title || ""));
          return sort.value === "new" ? String(b.dateAdded || "").localeCompare(String(a.dateAdded || "")) || t : t;
        });
        list.textContent = ""; found.slice(0, limit).forEach(function (r) { list.appendChild(card(r)); });
        more.hidden = found.length <= limit;
        count.textContent = "Showing " + Math.min(limit, found.length) + " of " + found.length + " matching tracks (" + rows.length + " total)";
        if (!found.length) msg("No tracks match your search.");
      }
      function reset() { limit = PAGE; draw(); }
      q.addEventListener("input", reset); [src, lic, sort].forEach(function (s) { s.addEventListener("change", reset); });
      more.addEventListener("click", function () { limit += PAGE; draw(); });
      draw();
    }).catch(function () { msg("The credits list couldn’t be loaded. Please refresh the page."); });
  }
  function initPage() { renderPlayerCards(); renderDayparts(); renderGenres(); initCredits(); markNav(); render(); }
  setInterval(markNow, 60000);

  /* ---------------- Navigation without reloading (keeps one audio stream) ---------------- */
  var navToken = 0, known = R.pages.map(function (p) { return p.href; });
  function navigate(url, push) {
    var token = ++navToken;
    fetch(url, { headers: { Accept: "text/html" } }).then(function (r) { if (!r.ok) throw new Error(); return r.text(); }).then(function (html) {
      if (token !== navToken) return;
      var doc = new DOMParser().parseFromString(html, "text/html"), next = doc.querySelector("main");
      if (!next) throw new Error();
      D.title = doc.title; D.body.setAttribute("data-page", doc.body.getAttribute("data-page") || "");
      var cur = D.querySelector("main"); var imported = D.importNode(next, true); cur.replaceWith(imported);
      if (push) history.pushState({}, "", url);
      window.scrollTo(0, 0); imported.focus({ preventScroll: true }); initPage();
    }).catch(function () { window.location.href = url; });
  }
  D.addEventListener("click", function (e) {
    var b = e.target.closest("[data-play]"); if (b) { toggle(); return; }
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    var a = e.target.closest("a"); if (!a || a.target || a.hasAttribute("download")) return;
    var u; try { u = new URL(a.href); } catch (x) { return; }
    if (u.origin !== location.origin || known.indexOf(u.pathname) < 0) return;
    if (u.pathname === location.pathname && !u.hash) { e.preventDefault(); return; }
    e.preventDefault(); navigate(u.pathname, true);
  });
  window.addEventListener("popstate", function () { navigate(location.pathname, false); });
  D.addEventListener("input", function (e) {
    var i = e.target.closest && e.target.closest("[data-volume]"); if (!i) return;
    vol = Math.min(1, Math.max(0, i.value / 100)); audio.volume = vol; store("fr-volume", String(vol)); render();
  });

  buildShell(); initPage();
})();
