// ------------
// VideoLingo theme runtime: dark by default, light on demand, remembered in localStorage.
// Runs inside Streamlit's page (st.html is not iframed). Safe to execute repeatedly.
// ------------
(function () {
  var KEY = "videolingo-theme";
  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function saved() {
    try { return localStorage.getItem(KEY) === "light" ? "light" : "dark"; } catch (e) { return "dark"; }
  }
  function syncButtons() {
    var theme = root.getAttribute("data-vl-theme") || "dark";
    document.querySelectorAll(".vl-theme-toggle").forEach(function (btn) {
      var light = theme === "light";
      btn.setAttribute("aria-checked", light ? "true" : "false");
      btn.title = light ? btn.dataset.todark : btn.dataset.tolight;
      var label = btn.querySelector(".vl-tt-label");
      if (label) label.textContent = light ? btn.dataset.light : btn.dataset.dark;
    });
  }
  function applyTheme(theme) {
    root.setAttribute("data-vl-theme", theme);
    syncButtons();
  }

  if (!root.hasAttribute("data-vl-theme")) applyTheme(saved());
  syncButtons();

  if (window.__vlThemeReady) return;
  window.__vlThemeReady = true;

  // ------------
  // Toggle with a circular reveal from the button
  // ------------
  document.addEventListener("click", function (e) {
    var btn = e.target.closest(".vl-theme-toggle");
    if (!btn) return;
    e.preventDefault();
    var next = root.getAttribute("data-vl-theme") === "light" ? "dark" : "light";
    try { localStorage.setItem(KEY, next); } catch (err) {}
    if (!document.startViewTransition || reduce) { applyTheme(next); return; }
    var r = btn.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var vt = document.startViewTransition(function () { applyTheme(next); });
    vt.ready.then(function () {
      root.animate(
        { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + rad + "px at " + x + "px " + y + "px)"] },
        { duration: 650, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" }
      );
    }).catch(function () {});
  });

  // keep another tab's choice in sync
  window.addEventListener("storage", function (e) { if (e.key === KEY) applyTheme(saved()); });

  // ------------
  // Flow bar: smooth scroll to the stage card
  // ------------
  document.addEventListener("click", function (e) {
    var a = e.target.closest(".vl-flow-item");
    if (!a) return;
    e.preventDefault();
    if (a.classList.contains("locked")) return;
    var target = document.getElementById(a.getAttribute("data-target"));
    if (target) target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });

  // ------------
  // Ripple on buttons
  // ------------
  document.addEventListener("pointerdown", function (e) {
    if (reduce) return;
    var b = e.target.closest(".stApp button, .vl-theme-toggle");
    if (!b || b.disabled) return;
    var r = b.getBoundingClientRect(), s = document.createElement("span");
    s.className = "vl-ripple";
    s.style.left = (e.clientX - r.left) + "px";
    s.style.top = (e.clientY - r.top) + "px";
    if (getComputedStyle(b).position === "static") b.style.position = "relative";
    b.style.overflow = "hidden";
    b.appendChild(s);
    setTimeout(function () { s.remove(); }, 650);
  }, true);

  // ------------
  // Highlight file drop zones while a file is dragged over them
  // ------------
  var dragDepth = new WeakMap();
  function zoneOf(e) { return e.target.closest && e.target.closest("[data-testid='stFileUploaderDropzone']"); }
  document.addEventListener("dragenter", function (e) {
    var z = zoneOf(e); if (!z) return;
    dragDepth.set(z, (dragDepth.get(z) || 0) + 1);
    z.setAttribute("data-vl-drag", "1");
  }, true);
  document.addEventListener("dragleave", function (e) {
    var z = zoneOf(e); if (!z) return;
    var d = (dragDepth.get(z) || 1) - 1;
    dragDepth.set(z, d);
    if (d <= 0) z.removeAttribute("data-vl-drag");
  }, true);
  ["drop", "dragend"].forEach(function (type) {
    document.addEventListener(type, function () {
      document.querySelectorAll("[data-vl-drag]").forEach(function (z) { z.removeAttribute("data-vl-drag"); dragDepth.set(z, 0); });
    }, true);
  });

  // ------------
  // Confetti when a stage finishes (server renders a one-time .vl-burst marker)
  // ------------
  var burstSeen = {};
  try { burstSeen = JSON.parse(sessionStorage.getItem("vl-bursts") || "{}"); } catch (e) {}
  function burst(marker) {
    var id = marker.getAttribute("data-burst");
    if (!id || burstSeen[id]) return;
    burstSeen[id] = 1;
    try { sessionStorage.setItem("vl-bursts", JSON.stringify(burstSeen)); } catch (e) {}
    if (reduce) return;
    var anchor = marker.closest("[data-testid='stElementContainer']") || marker;
    var r = anchor.getBoundingClientRect();
    if (!r.width) return;
    var cs = getComputedStyle(root);
    var colors = ["--vl-primary", "--vl-accent", "--vl-accent-2", "--vl-success", "--vl-warning"].map(function (v) { return cs.getPropertyValue(v).trim(); });
    for (var i = 0; i < 70; i++) {
      var p = document.createElement("i"), ang = Math.random() * Math.PI * 2, dist = 80 + Math.random() * 220;
      p.className = "vl-confetti" + (i % 3 ? "" : " round");
      p.style.left = (r.left + Math.min(r.width, 600) / 2) + "px";
      p.style.top = (r.top + r.height / 2) + "px";
      p.style.background = colors[i % colors.length];
      p.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      p.style.setProperty("--dy", Math.sin(ang) * dist * 0.7 + 60 + "px");
      p.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
      p.style.animationDelay = Math.random() * 0.08 + "s";
      document.body.appendChild(p);
      setTimeout(p.remove.bind(p), 1300);
    }
  }
  function scan() { document.querySelectorAll(".vl-burst[data-burst]").forEach(burst); }
  new MutationObserver(function () { scan(); }).observe(document.body, { childList: true, subtree: true });
  setTimeout(scan, 300);
})();
