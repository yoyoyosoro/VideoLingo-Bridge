// ------------
// VideoLingo UI preview: mock data and mock interactions only.
// No real processing is started from this page.
// ------------
(function () {
  "use strict";

  // ------------
  // Icons (inline SVG, Lucide-style)
  // ------------
  var ICONS = {
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
    film: '<rect x="2" y="2" width="20" height="20" rx="2.2"/><line x1="7" y1="2" x2="7" y2="22"/><line x1="17" y1="2" x2="17" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="2" y1="7" x2="7" y2="7"/><line x1="2" y1="17" x2="7" y2="17"/><line x1="17" y1="17" x2="22" y2="17"/><line x1="17" y1="7" x2="22" y2="7"/>',
    music: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
    trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    play: '<polygon points="6 4 20 12 6 20 6 4"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    stop: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
    check: '<polyline points="20 6 9 17 4 12"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    warn: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    alert: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
    info: '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
    ok: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    globe: '<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    "chevron-down": '<polyline points="6 9 12 15 18 9"/>',
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
    captions: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M7 15h4M15 15h2M7 11h2M13 11h4"/>',
    mic: '<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',
    archive: '<rect x="2" y="3" width="20" height="5" rx="1"/><path d="M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8"/><path d="M10 12h4"/>',
    refresh: '<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><polyline points="21 3 21 8 16 8"/>',
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    eye: '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',
    "eye-off": '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
    minus: '<line x1="5" y1="12" x2="19" y2="12"/>',
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    loader: '<path d="M21 12a9 9 0 1 1-6.22-8.56"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    reset: '<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    volume: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>',
    max: '<path d="M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3"/>'
  };
  var FILLED = { play: 1, pause: 1, stop: 1 };

  function icon(name, cls) {
    return '<svg class="i' + (FILLED[name] ? " fill" : "") + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }
  function hydrateIcons(root) {
    (root || document).querySelectorAll("[data-icon]").forEach(function (el) {
      if (!el.firstChild) el.innerHTML = icon(el.getAttribute("data-icon"));
    });
    (root || document).querySelectorAll(".help:empty").forEach(function (el) { el.innerHTML = icon("help"); });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function $(sel, root) { return (root || document).querySelector(sel); }

  // ------------
  // Theme: default dark, remembered only after user picks one
  // ------------
  var THEME_KEY = "videolingo-theme";
  function applyThemeUi() {
    var t = document.documentElement.getAttribute("data-theme");
    var btn = $("#theme-toggle");
    $("#theme-label").textContent = t === "light" ? "浅色" : "深色";
    btn.setAttribute("aria-checked", t === "light" ? "true" : "false");
    btn.title = t === "light" ? "切换到深色主题" : "切换到浅色主题";
  }
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // circular reveal from the clicked control, falls back to instant swap
  function revealSwap(originEl, apply) {
    if (!document.startViewTransition || reduceMotion) { apply(); return; }
    var r = originEl.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var vt = document.startViewTransition(apply);
    vt.ready.then(function () {
      document.documentElement.animate(
        { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + rad + "px at " + x + "px " + y + "px)"] },
        { duration: 650, easing: "cubic-bezier(.22,1,.36,1)", pseudoElement: "::view-transition-new(root)" }
      );
    });
  }

  $("#theme-toggle").addEventListener("click", function () {
    var next = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
    revealSwap(this, function () {
      document.documentElement.setAttribute("data-theme", next);
      applyThemeUi();
    });
    try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
  });

  // ------------
  // Preview-only palette switcher
  // ------------
  var PALETTE_KEY = "videolingo-preview-palette";
  function syncPaletteBar() {
    var p = document.documentElement.getAttribute("data-palette");
    document.querySelectorAll(".pb-btn").forEach(function (b) { b.classList.toggle("on", b.getAttribute("data-palette") === p); });
  }
  function setPalette(p, originEl) {
    if (document.documentElement.getAttribute("data-palette") === p) return;
    revealSwap(originEl, function () { document.documentElement.setAttribute("data-palette", p); syncPaletteBar(); });
    try { localStorage.setItem(PALETTE_KEY, p); } catch (e) {}
  }
  $("#palette-bar").addEventListener("click", function (e) {
    var b = e.target.closest(".pb-btn"); if (b) setPalette(b.getAttribute("data-palette"), b);
  });
  document.addEventListener("keydown", function (e) {
    if (e.target.closest("input, textarea, [contenteditable]") || e.ctrlKey || e.metaKey || e.altKey) return;
    var p = { "1": "indigo", "2": "teal", "3": "dusk", "4": "classic" }[e.key];
    if (p) setPalette(p, document.querySelector('.pb-btn[data-palette="' + p + '"]'));
  });
  var urlPal = new URLSearchParams(location.search).get("palette");
  if (["indigo", "teal", "dusk", "classic"].indexOf(urlPal) > -1) document.documentElement.setAttribute("data-palette", urlPal);
  syncPaletteBar();

  // ------------
  // Ripple on pressable things
  // ------------
  document.addEventListener("pointerdown", function (e) {
    var b = e.target.closest(".btn, .pill, .pb-btn"); if (!b || b.disabled || reduceMotion) return;
    var r = b.getBoundingClientRect(), s = document.createElement("span");
    s.className = "ripple"; s.style.left = (e.clientX - r.left) + "px"; s.style.top = (e.clientY - r.top) + "px";
    if (getComputedStyle(b).position === "static") b.style.position = "relative";
    b.style.overflow = "hidden";
    b.appendChild(s); setTimeout(function () { s.remove(); }, 650);
  });

  // ------------
  // Confetti burst
  // ------------
  function celebrate(anchor) {
    if (reduceMotion || !anchor) return;
    var r = anchor.getBoundingClientRect(), cs = getComputedStyle(document.documentElement);
    var colors = ["--primary", "--accent", "--accent-2", "--success", "--warning"].map(function (v) { return cs.getPropertyValue(v).trim(); });
    for (var i = 0; i < 70; i++) {
      var p = document.createElement("i"), ang = Math.random() * Math.PI * 2, dist = 80 + Math.random() * 220;
      p.className = "confetti" + (i % 3 ? "" : " round");
      p.style.left = (r.left + r.width / 2) + "px"; p.style.top = (r.top + r.height / 2) + "px";
      p.style.background = colors[i % colors.length];
      p.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      p.style.setProperty("--dy", Math.sin(ang) * dist * .7 + 60 + "px");
      p.style.setProperty("--rot", (Math.random() * 720 - 360) + "deg");
      p.style.animationDelay = Math.random() * 0.08 + "s";
      document.body.appendChild(p);
      setTimeout(p.remove.bind(p), 1300);
    }
  }

  // ------------
  // Post-render decoration: entrance, state classes, "just finished" pops.
  // Infinite loops share one clock via --phase so re-renders don't restart them.
  // ------------
  function syncPhase() {
    document.documentElement.style.setProperty("--phase", (-(performance.now() % 2400) / 1000) + "s");
  }
  // re-created bars start from their previous width and count up the number
  function animatePcts(root) {
    var prev = root._pcts || {}, next = {};
    root.querySelectorAll("[data-p]").forEach(function (n) {
      var k = n.getAttribute("data-pk"), to = +n.getAttribute("data-p"), from = prev[k];
      next[k] = to;
      if (from == null || from === to || reduceMotion) return;
      n.style.setProperty("--p", from + "%");
      void n.offsetWidth; if (n.firstChild) getComputedStyle(n.firstChild).width;
      getComputedStyle(n, "::after").width;
      requestAnimationFrame(function () { n.style.setProperty("--p", to + "%"); });
      var pctEl = n.parentNode.querySelector(".pct");
      if (pctEl) {
        var t0 = performance.now();
        (function tick(now) {
          var q = Math.min(1, (now - t0) / 700), e = 1 - Math.pow(1 - q, 3);
          pctEl.textContent = Math.round(from + (to - from) * e) + "%";
          if (q < 1 && pctEl.isConnected) requestAnimationFrame(tick);
        })(t0);
      }
    });
    root._pcts = next;
  }

  function decorate(el, key, runner) {
    var card = el.firstElementChild; if (!card) { el._key = null; el._done = 0; return; }
    var fresh = el._key !== key;
    if (fresh) card.classList.add("enter");
    if (runner) {
      card.classList.toggle("is-running", runner.state === "running");
      card.classList.toggle("is-paused", runner.state === "paused");
      card.classList.toggle("is-error", runner.state === "error");
    }
    var done = el.querySelectorAll(".steps li.done");
    if (!fresh) for (var i = el._done || 0; i < done.length; i++) done[i].classList.add("just");
    var chipEl = card.querySelector(".card-head .chip");
    if (chipEl && el._chip && el._chip !== chipEl.textContent) chipEl.classList.add("just");
    var ok = card.querySelector(".alert.success");
    if (ok && fresh) ok.classList.add("enter-alert");
    el._key = key; el._done = done.length; el._chip = chipEl ? chipEl.textContent : null;
  }

  // ------------
  // Custom select: replaces <select class="vl-select"> with themed dropdown
  // ------------
  var openSel = null;
  function closeSel() {
    if (!openSel) return;
    openSel.classList.remove("open");
    openSel.querySelector(".menu").hidden = true;
    openSel = null;
  }
  function enhanceSelects(root) {
    (root || document).querySelectorAll("select.vl-select:not([data-enhanced])").forEach(function (sel) {
      sel.setAttribute("data-enhanced", "1");
      sel.hidden = true;
      var wrap = document.createElement("div");
      wrap.className = "sel" + (sel.classList.contains("compact") ? " compact" : "");
      wrap.innerHTML = '<button type="button" class="sel-btn"><span class="sel-val"></span><span class="chev">' + icon("chevron-down") + '</span></button><div class="menu" hidden></div>';
      sel.parentNode.insertBefore(wrap, sel);
      wrap.appendChild(sel);
      var btn = wrap.querySelector(".sel-btn"), menu = wrap.querySelector(".menu");
      if (sel.getAttribute("aria-label")) btn.setAttribute("aria-label", sel.getAttribute("aria-label"));
      function sync() {
        var o = sel.options[sel.selectedIndex];
        wrap.querySelector(".sel-val").textContent = o ? o.textContent : "";
        btn.disabled = sel.disabled;
      }
      function build() {
        menu.innerHTML = Array.prototype.map.call(sel.options, function (o, i) {
          return '<div class="menu-item' + (i === sel.selectedIndex ? " selected active" : "") + '" data-i="' + i + '">' + esc(o.textContent) + "</div>";
        }).join("");
      }
      btn.addEventListener("click", function (e) {
        e.stopPropagation();
        if (openSel === wrap) { closeSel(); return; }
        closeSel(); build(); menu.hidden = false; wrap.classList.add("open"); openSel = wrap;
        var a = menu.querySelector(".active"); if (a) a.scrollIntoView({ block: "nearest" });
      });
      btn.addEventListener("keydown", function (e) {
        var items = menu.querySelectorAll(".menu-item");
        if (menu.hidden) { if (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ") { e.preventDefault(); btn.click(); } return; }
        var cur = Array.prototype.indexOf.call(items, menu.querySelector(".active"));
        if (e.key === "ArrowDown" || e.key === "ArrowUp") {
          e.preventDefault();
          cur = Math.max(0, Math.min(items.length - 1, cur + (e.key === "ArrowDown" ? 1 : -1)));
          items.forEach(function (x) { x.classList.remove("active"); });
          items[cur].classList.add("active"); items[cur].scrollIntoView({ block: "nearest" });
        } else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (items[cur]) items[cur].click(); }
        else if (e.key === "Escape") { closeSel(); }
      });
      menu.addEventListener("click", function (e) {
        var it = e.target.closest(".menu-item"); if (!it) return;
        e.stopPropagation();
        sel.selectedIndex = +it.getAttribute("data-i");
        sync(); closeSel(); btn.focus();
        sel.dispatchEvent(new Event("change", { bubbles: true }));
      });
      sel._sync = sync;
      sync();
    });
  }
  document.addEventListener("click", function (e) {
    if (openSel && !openSel.contains(e.target)) closeSel();
    if (!e.target.closest("#model-combo")) $("#model-menu").hidden = true;
  });

  // ------------
  // Toasts
  // ------------
  function toast(msg, kind) {
    var el = document.createElement("div");
    el.className = "toast " + (kind || "ok");
    el.innerHTML = icon(kind === "bad" ? "alert" : "ok") + "<span>" + esc(msg) + "</span>";
    $("#toasts").appendChild(el);
    setTimeout(function () { el.classList.add("leaving"); setTimeout(function () { el.remove(); }, 300); }, 2800);
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-toast]"); if (!b) return;
    var p = b.getAttribute("data-toast").split("|"); toast(p[0], p[1]);
  });

  // ------------
  // Sidebar behaviour (mock)
  // ------------
  var protocol = $("#protocol");
  function syncProtocol() {
    var p = protocol.value;
    $("#direct-fields").hidden = p === "cc_switch";
    $("#cc-fields").hidden = p !== "cc_switch";
    $("#cache-row").hidden = p === "openai";
    var json = $("#json-toggle");
    json.disabled = p !== "openai";
    $("#json-row").classList.toggle("disabled", p !== "openai");
    $("#base-help").setAttribute("data-tip", p === "anthropic" ? "Claude 原生 Messages API，自动追加 /v1/messages" : "OpenAI 格式，将自动添加 /v1/chat/completions");
  }
  protocol.addEventListener("change", syncProtocol);

  $("#toggle-key").addEventListener("click", function () {
    var k = $("#api-key"), show = k.type === "password";
    k.type = show ? "text" : "password";
    this.innerHTML = icon(show ? "eye-off" : "eye");
  });

  $("#check-api").addEventListener("click", function () {
    var b = this, html = b.innerHTML;
    b.disabled = true; b.innerHTML = icon("loader", "spin") + "验证 API...";
    setTimeout(function () {
      b.disabled = false; b.innerHTML = html;
      var ok = $("#api-key").value.trim().length > 6;
      toast(ok ? "API 密钥有效" : "API 密钥无效", ok ? "ok" : "bad");
    }, 900);
  });

  var MODEL_POOL = ["gpt-4.1", "gpt-4.1-mini", "gpt-4o", "gpt-4o-mini", "o3", "o4-mini", "claude-sonnet-4-5", "claude-opus-4-1", "claude-haiku-4-5", "deepseek-chat", "deepseek-reasoner", "gemini-2.5-pro", "gemini-2.5-flash", "qwen3-max", "kimi-k2", "glm-4.6"];
  var models = [];
  $("#fetch-models").addEventListener("click", function () {
    var b = this, html = b.innerHTML;
    b.disabled = true; b.innerHTML = icon("loader", "spin") + "正在获取模型列表...";
    setTimeout(function () {
      b.disabled = false; b.innerHTML = html;
      models = MODEL_POOL.slice();
      toast("已获取 " + models.length + " 个模型", "ok");
      renderModelMenu(); $("#model-menu").hidden = false;
    }, 900);
  });
  function renderModelMenu() {
    var term = $("#model-input").value.trim().toLowerCase();
    var list = models.filter(function (m) { return !term || m.toLowerCase().indexOf(term) > -1; });
    var raw = $("#model-input").value.trim();
    if (raw && list.indexOf(raw) < 0) list.unshift(raw);
    $("#model-menu").innerHTML = list.length
      ? list.map(function (m) { return '<div class="menu-item' + (m === raw ? " selected" : "") + '">' + esc(m) + "</div>"; }).join("")
      : '<div class="menu-empty">先点击「获取模型列表」，或直接输入模型名称</div>';
  }
  $("#model-input").addEventListener("focus", function () { renderModelMenu(); $("#model-menu").hidden = false; });
  $("#model-input").addEventListener("input", renderModelMenu);
  $("#model-menu").addEventListener("click", function (e) {
    var it = e.target.closest(".menu-item"); if (!it) return;
    $("#model-input").value = it.textContent; $("#model-menu").hidden = true;
  });

  $("#runtime").addEventListener("change", function () { $("#eleven-field").hidden = this.value !== "elevenlabs"; });

  var TTS_FIELDS = {
    azure_tts: [["input", "302ai API 密钥", "pw"], ["input", "Azure 语音", "zh-CN-YunfengNeural"]],
    openai_tts: [["input", "302ai API 密钥", "pw"], ["input", "OpenAI 语音", "alloy"]],
    fish_tts: [["input", "302ai API 密钥", "pw"], ["select", "Fish TTS 角色", ["AD学姐", "丁真", "雷军"]]],
    sf_fish_tts: [["input", "SiliconFlow API 密钥", "pw"], ["select", "模式选择", ["预设", "稳定参考", "动态参考"], "sf-mode"], ["input", "声音", "anna", "sf-voice"]],
    edge_tts: [["input", "Edge TTS 语音", "zh-CN-XiaoxiaoNeural"]],
    gpt_sovits: [["note", "请参考 Github 主页了解 GPT_SoVITS 配置"], ["input", "SoVITS 角色", "Huanyuv2"], ["select", "参考模式", ["模式1：仅使用提供的参考音频", "模式2：使用视频中的第一段音频作为参考", "模式3：使用视频中的每段音频作为参考"], null, "配置 GPT-SoVITS 的参考音频模式"]],
    custom_tts: [],
    sf_cosyvoice2: [["input", "SiliconFlow API 密钥", "pw"]],
    f5tts: [["input", "302ai API 密钥", "pw"]]
  };
  function renderTts() {
    var box = $("#tts-fields"), fs = TTS_FIELDS[$("#tts").value] || [];
    box.style.display = fs.length ? "flex" : "none";
    box.style.flexDirection = "column"; box.style.gap = "12px";
    box.innerHTML = fs.map(function (f) {
      if (f[0] === "note") return '<div class="alert info">' + icon("info") + '<div class="alert-body">' + f[1] + "</div></div>";
      var help = f[4] ? ' <span class="help" data-tip="' + esc(f[4]) + '"></span>' : "";
      var id = f[3] ? ' id="' + f[3] + '"' : "";
      if (f[0] === "select") return '<div class="field"' + (f[3] ? ' data-for="' + f[3] + '"' : "") + "><label>" + f[1] + help + '</label><select class="vl-select"' + id + ">" + f[2].map(function (o) { return "<option>" + o + "</option>"; }).join("") + "</select></div>";
      if (f[2] === "pw") return '<div class="field"><label>' + f[1] + '</label><input class="input" type="password" value="demo-key-000"></div>';
      return '<div class="field"' + id + "><label>" + f[1] + '</label><input class="input" value="' + f[2] + '"></div>';
    }).join("");
    hydrateIcons(box); enhanceSelects(box);
    var mode = $("#sf-mode");
    if (mode) mode.addEventListener("change", function () { $("#sf-voice").hidden = mode.selectedIndex !== 0; });
    updateTtsSummary();
  }
  $("#tts").addEventListener("change", renderTts);
  function updateTtsSummary() {
    var el = $("#tts-summary"); if (!el) return;
    var sel = $("#tts"); el.textContent = sel.options[sel.selectedIndex].textContent;
  }

  $("#burn-toggle").addEventListener("change", function () { S.burn = this.checked; render(); });

  // ------------
  // Mock business state
  // ------------
  var DL_KEY = "videolingo-preview-dl";
  var savedDl = null;
  try { savedDl = JSON.parse(localStorage.getItem(DL_KEY)); } catch (e) {}

  var S = {
    media: "none",          // none | downloading | video | audio | error
    mediaName: "Interview_with_Researcher.mp4",
    srt: "none",            // none | ok | invalid
    srtName: "Interview_official_en.srt",
    url: "",
    res: "1080p",
    style: "",
    split: 20, maxLen: 75,
    burn: true,
    text: { state: "idle", step: -1, err: "" },
    textDone: false,
    audio: { state: "idle", step: -1, err: "" },
    audioDone: false,
    dl: Array.isArray(savedDl) ? savedDl : ["src.srt", "trans.srt", "src_trans.srt", "trans_src.srt"]
  };

  var DL_FILES = [["src.srt", "原文"], ["trans.srt", "译文"], ["src_trans.srt", "原文 + 译文"], ["trans_src.srt", "译文 + 原文"]];

  function isOfficial() { return S.srt === "ok"; }
  function isAudioOnly() { return S.media === "audio"; }
  function hasMedia() { return S.media === "video" || S.media === "audio"; }
  function dubAvailable() { return S.media === "video" && !isOfficial(); }

  function textSteps() {
    if (isOfficial()) return ["总结官方字幕并提取术语", "翻译官方字幕并生成 SRT 文件", "完成字幕产出收尾"];
    return ["WhisperX 词级转录", "使用 NLP 和 LLM 进行句子分段", "摘要和多步翻译", "切割和对齐长字幕", isAudioOnly() ? "生成字幕文件" : "将字幕合并到视频中", "完成字幕产出收尾"];
  }
  function audioSteps() {
    return ["生成音频任务和分块", "提取参考音频", "生成和合并音频文件", "合并完整音频", "将最终音频合并到视频中", "完成配音产出收尾"];
  }
  function isActive(r) { return r.state === "running" || r.state === "paused"; }

  // ------------
  // Mock runner (mirrors TaskRunner states)
  // ------------
  var timers = {};
  function startRunner(kind, fromStep) {
    var r = S[kind];
    r.state = "running"; r.step = fromStep || 0; r.err = "";
    clearInterval(timers[kind]);
    timers[kind] = setInterval(function () {
      var cur = S[kind], total = (kind === "text" ? textSteps() : audioSteps()).length;
      if (cur.state !== "running") return;
      if (cur.step < total - 1) { cur.step++; }
      else {
        clearInterval(timers[kind]); timers[kind] = null;
        S[kind] = { state: "idle", step: -1, err: "" };
        S[kind + "Done"] = true;
        toast(kind === "text" ? "字幕处理完成" : "配音处理完成", "ok");
        setTimeout(function () { celebrate($("#stage-" + (kind === "text" ? "b" : "c") + " .alert.success")); }, 120);
      }
      render();
    }, 1600);
    render();
  }
  function stopTimers(kind) { clearInterval(timers[kind]); timers[kind] = null; }

  // ------------
  // Small render helpers
  // ------------
  function chip(cls, text) { return '<span class="chip ' + cls + '">' + text + "</span>"; }
  function runnerChip(r, done) {
    if (done) return chip("green", "已完成");
    if (r.state === "running") return chip("blue pulse", "处理中");
    if (r.state === "paused") return chip("amber", "已暂停");
    if (r.state === "stopped") return chip("amber", "已停止");
    if (r.state === "error") return chip("red", "出错");
    return chip("", "待开始");
  }
  function cardHead(letter, title, desc, chipHtml) {
    return '<div class="card-head"><span class="stage-badge ' + ({ a: "c1", b: "c2", c: "c3" })[letter] + '">' + letter + '</span><div><div class="card-title">' + title + '</div><div class="card-desc">' + desc + "</div></div>" + chipHtml + "</div>";
  }
  function stepsList(labels, r, done) {
    return '<ol class="steps">' + labels.map(function (l, i) {
      var cls = "", st = "", dot = String(i + 1);
      if (done || (r.step > i)) { cls = "done"; st = "完成"; dot = icon("check"); }
      else if (r.step === i && r.state === "running") { cls = "now"; st = "进行中"; dot = icon("loader", "spin"); }
      else if (r.step === i && r.state === "paused") { cls = "paused"; st = "已暂停"; }
      else if (r.step === i && r.state === "error") { cls = "failed"; st = "失败"; dot = icon("x"); }
      else if (r.step === i && r.state === "stopped") { cls = "paused"; st = "已停止"; }
      else if (r.step >= 0) { st = "等待"; }
      return '<li class="' + cls + '"><span class="step-dot">' + dot + "</span><span>" + l + '</span><span class="step-state">' + st + "</span></li>";
    }).join("") + "</ol>";
  }
  function progressBox(kind, labels) {
    var r = S[kind], total = labels.length, n = r.step + 1;
    var pct = Math.round(n / total * 100);
    var stepText = "(" + n + "/" + total + ") " + labels[r.step];
    if (isActive(r)) {
      var paused = r.state === "paused";
      return '<div class="progress-box"><div class="progress-head">' +
        (paused ? '<span style="color:var(--warning)">' + icon("pause") + "</span><b>已暂停</b>" : '<span style="color:var(--link)">' + icon("loader", "spin") + "</span><b>运行中...</b>") +
        "<span>" + esc(stepText) + '</span><span class="pct">' + pct + "%</span></div>" +
        '<div class="bar' + (paused ? " paused" : "") + '" data-pk="' + kind + '" data-p="' + pct + '" style="--p:' + pct + '%"><i></i></div>' +
        '<div class="progress-actions">' +
        (paused ? '<button class="btn btn-secondary" data-act="resume" data-kind="' + kind + '">' + icon("play") + "继续</button>"
                : '<button class="btn btn-secondary" data-act="pause" data-kind="' + kind + '">' + icon("pause") + "暂停</button>") +
        '<button class="btn btn-danger" data-act="stop" data-kind="' + kind + '">' + icon("stop") + "停止</button></div></div>";
    }
    if (r.state === "stopped") {
      return '<div class="alert warning">' + icon("warn") + '<div class="alert-body"><b>任务已停止</b><p>' + esc(stepText) + '</p><div class="alert-actions"><button class="btn btn-secondary" data-act="ack" data-kind="' + kind + '">确定</button></div></div></div>';
    }
    if (r.state === "error") {
      return '<div class="alert error">' + icon("alert") + '<div class="alert-body"><b>任务出错</b>：' + esc(stepText) + '<p class="mono">' + esc(r.err) + '</p><div class="alert-actions"><button class="btn btn-secondary" data-act="ack" data-kind="' + kind + '">确定</button></div></div></div>';
    }
    return "";
  }

  var SCENE = '<svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice"><rect width="320" height="180" fill="#1a202b"/><circle cx="236" cy="58" r="22" fill="#2f394b"/><polygon points="0,140 70,84 128,128 186,74 258,132 320,96 320,180 0,180" fill="#232b38"/><polygon points="0,160 92,118 170,150 250,116 320,148 320,180 0,180" fill="#1d242f"/><rect x="118" y="70" width="84" height="62" rx="4" fill="#2a3342"/><circle cx="160" cy="92" r="11" fill="#3a4557"/><rect x="140" y="106" width="40" height="22" rx="10" fill="#3a4557"/></svg>';

  function player(withSubs) {
    return '<div class="player" data-player><div class="player-scene">' + SCENE + "</div>" +
      (withSubs ? '<div class="player-sub">今天我们来聊聊大模型在科研中的应用<small>Today let\'s talk about how LLMs are used in research</small></div>' : "") +
      '<button class="player-big" data-play>' + icon("play") + "</button>" +
      '<div class="player-bar"><button data-play>' + icon("play") + '</button><span data-time>00:00 / 12:48</span><div class="player-track"><i></i></div><button>' + icon("volume") + "</button><button>" + icon("max") + "</button></div></div>";
  }
  function audioPlayer() {
    var bars = "";
    for (var i = 0; i < 64; i++) { var h = 20 + Math.round(Math.abs(Math.sin(i * 0.7) * 60 + Math.sin(i * 0.23) * 25)); bars += '<i style="height:' + Math.min(100, h) + '%"></i>'; }
    return '<div class="audio-player" data-player><button class="ap-play" data-play>' + icon("play") + '</button><div class="audio-wave">' + bars + '</div><span class="mono" data-time>00:00 / 38:12</span></div>';
  }

  // ------------
  // Stage A: media
  // ------------
  function renderA() {
    var el = $("#stage-a"), h = '<div class="card">';
    if (S.media === "none" || S.media === "downloading") {
      var dl = S.media === "downloading";
      h += cardHead("a", "下载或上传视频", "粘贴视频链接下载，或上传本地音视频文件", dl ? chip("blue pulse", "下载中") : chip("", "待选择"));
      h += '<div class="card-body">' +
        '<div class="link-row">' +
        '<div class="field"><label>YouTube 链接</label><div class="input-wrap"><input class="input" id="url" placeholder="https://www.youtube.com/watch?v=..." value="' + esc(S.url) + '"' + (dl ? " disabled" : "") + "></div></div>" +
        '<div class="field"><label>分辨率</label><select class="vl-select" id="res"' + (dl ? " disabled" : "") + ">" + ["360p", "1080p", "最佳"].map(function (o) { return "<option" + (o === S.res ? " selected" : "") + ">" + o + "</option>"; }).join("") + "</select></div>" +
        '<button class="btn btn-primary" id="dl-btn"' + (dl || !S.url.trim() ? " disabled" : "") + ">" + (dl ? icon("loader", "spin") + "正在下载视频..." : icon("download") + "下载视频") + "</button>" +
        "</div>" +
        '<div class="or">或</div>' +
        '<div class="drop" id="drop">' +
        '<div class="drop-ico">' + icon("upload") + '</div><div class="drop-txt"><b>将文件拖到这里</b><span>单个文件限制 4GB · MP4、MOV、AVI、MKV、FLV、WMV、WEBM、WAV、MP3、FLAC、M4A</span></div>' +
        '<button class="btn btn-secondary" id="browse"' + (dl ? " disabled" : "") + ">浏览文件</button></div>" +
        "</div>";
    } else if (S.media === "error") {
      h += cardHead("a", "下载或上传视频", "输出目录中的媒体文件无法识别", chip("red", "识别失败"));
      h += '<div class="card-body"><div class="alert error">' + icon("alert") + '<div class="alert-body"><b>媒体文件识别失败</b><p class="mono">Found multiple media files in output/: demo.mp4, demo_1.mp4</p></div></div></div>';
      h += '<div class="card-foot"><button class="btn btn-danger" data-act="clear-media">' + icon("trash") + "清空输出并重新选择</button></div>";
    } else {
      var audio = isAudioOnly(), name = audio ? "podcast_episode_42.mp3" : S.mediaName;
      h += cardHead("a", "下载或上传视频", audio ? "已载入音频文件 · 仅生成字幕文件" : "已载入视频文件", chip("green", "已载入"));
      h += '<div class="card-body media-grid' + (audio ? " is-audio" : "") + '"><div class="media-left">' + (audio ? audioPlayer() : player(false)) + "</div>";
      h += '<div class="media-right"><div class="meta-list">' +
        '<div><span>文件</span><b title="' + esc(name) + '">' + icon(audio ? "music" : "film") + esc(name) + "</b></div>" +
        '<div><span>类型</span><b>' + (audio ? "音频 · 38:12" : "视频 · 1080p · 12:48") + "</b></div></div>";

      // original subtitle (optional)
      var locked = isActive(S.text);
      h += '<div><div class="sub-title">原始字幕 <span class="opt">（可选）</span></div>';
      if (S.srt === "ok") {
        h += '<div class="file-pill"><span class="fp-ico">' + icon("file") + '</span><div class="fp-txt"><b>已选择字幕：' + esc(S.srtName) + "</b><span>已上传字幕：使用官方时间轴并跳过 Whisper / ASR。</span></div>" +
          (locked ? "" : '<button class="icon-btn" data-act="srt-remove" title="移除字幕">' + icon("x") + "</button>") + "</div>";
      } else {
        if (S.srt === "invalid") h += '<div class="alert error" style="margin-bottom:10px">' + icon("alert") + '<div class="alert-body"><b>SRT 无效</b><p class="mono">cue 12: invalid timestamp "00:01:23.400 --> 00:01:2"</p></div></div>';
        h += '<div class="drop small"><div class="drop-ico">' + icon("file") + '</div><div class="drop-txt"><b>上传官方 SRT</b><span>拖入或选择 .srt 文件</span></div><button class="btn btn-secondary" data-act="srt-upload"' + (locked ? " disabled" : "") + ">选择</button></div>" +
          '<p class="caption" style="margin-top:8px">未上传字幕：使用现有 Whisper / ASR 流程。</p>';
      }
      h += "</div>";
      h += '<div class="media-actions"><button class="btn btn-danger" data-act="clear-media"' + (isActive(S.text) || isActive(S.audio) ? " disabled" : "") + ">" + icon("trash") + "删除并重新选择</button></div>";
      h += "</div></div>";
    }
    el.innerHTML = h + "</div>";
    decorate(el, "a:" + S.media + ":" + S.srt);
    enhanceSelects(el);
    var url = $("#url", el);
    if (url) url.addEventListener("input", function () { S.url = this.value; $("#dl-btn").disabled = !S.url.trim(); });
    var res = $("#res", el);
    if (res) res.addEventListener("change", function () { S.res = this.value; });
    var drop = $("#drop", el);
    if (drop) {
      ["dragenter", "dragover"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.add("drag"); }); });
      ["dragleave", "drop"].forEach(function (ev) { drop.addEventListener(ev, function (e) { e.preventDefault(); drop.classList.remove("drag"); }); });
      drop.addEventListener("drop", function () { loadMedia("video"); });
    }
  }

  // ------------
  // Stage B: subtitles
  // ------------
  function renderB() {
    var el = $("#stage-b");
    if (!hasMedia()) { el.innerHTML = ""; decorate(el); return; }
    var r = S.text, labels = textSteps(), official = isOfficial();
    var desc = official ? "官方 SRT 模式：保留原始 cue 并跳过 Whisper / ASR" : "语音识别、断句、翻译并生成字幕文件";
    var h = '<div class="card">' + cardHead("b", "翻译并生成字幕", desc, runnerChip(r, S.textDone));

    if (!S.textDone) {
      var idle = r.state === "idle";
      h += '<div class="card-body">';
      h += '<div class="grid-2" style="gap:20px;align-items:start">';
      h += '<div><div class="sub-title">处理流程</div>' + stepsList(labels, r, false) + "</div>";
      h += '<div style="display:flex;flex-direction:column;gap:14px">' +
        '<div class="field"><label>视频背景 / 翻译风格（可选） <span class="help" data-tip="填写视频背景、术语、语气和期望的翻译风格。"></span></label>' +
        '<textarea class="input" id="style" placeholder="例如：科研访谈节目，嘉宾是机器学习研究员；专业术语保留英文原词，语气自然口语化。"' + (idle ? "" : " disabled") + ">" + esc(S.style) + "</textarea></div>";
      if (!official && idle) {
        h += '<details class="expander"><summary>' + icon("sliders") + "字幕长度微调<span class=\"val\">" + S.split + " / " + S.maxLen + '</span><span class="chev">' + icon("chevron-down") + "</span></summary>" +
          '<div class="expander-body"><p class="caption">这两个值控制字幕怎么切。值越小，断句越多、每条越短；值越大，断句越少、每条越长。</p>' +
          '<div class="field"><label>max_split_length <span class="help" data-tip="建议 18-25。小于 18 会切得太碎，影响翻译质量；大于 25 会让后续字幕拆分难对齐。"></span></label><span class="caption" style="margin-top:-4px">粗切，每段词 / Token 数</span>' + numInput("split", S.split, 8, 60) + "</div>" +
          '<div class="field"><label>max_length <span class="help" data-tip="建议 50-90。如果一行字幕看着挤就调小；如果一句话被拆得太碎就调大。"></span></label><span class="caption" style="margin-top:-4px">每行字幕字符数上限</span>' + numInput("maxLen", S.maxLen, 20, 200) + "</div>" +
          '<div><button class="btn btn-ghost" data-act="len-reset">' + icon("reset") + "恢复默认值（20/75）</button></div></div></details>";
      }
      h += "</div></div>";
      if (S.srt === "invalid") h += '<div class="alert error">' + icon("alert") + '<div class="alert-body"><b>SRT 无效</b>，请在上方重新选择字幕文件，或移除后使用 Whisper / ASR 流程。</div></div>';
      h += progressBox("text", labels);
      h += "</div>";
      if (idle) {
        h += '<div class="card-foot"><button class="btn btn-primary btn-lg" data-act="start-text"' + (S.srt === "invalid" ? " disabled" : "") + ">" + icon("play") + "开始处理字幕</button>" +
          '<span class="caption">' + (official ? "共 3 步 · 跳过语音识别" : "共 " + labels.length + " 步 · 时长取决于视频长度和所选模型") + "</span></div>";
      }
    } else {
      h += '<div class="card-body">';
      h += '<div class="alert success">' + icon("ok") + '<div class="alert-body"><b>字幕已生成</b><p>' + (isAudioOnly() ? "纯音频输入只生成字幕文件，不会生成视频。" : (S.burn ? "下方为烧录字幕后的视频预览。" : "未开启烧录字幕，仅生成字幕文件。")) + "</p></div></div>";
      var showVideo = !isAudioOnly() && S.burn, n = S.dl.length;
      h += '<div class="' + (showVideo ? "media-grid" : "") + '">';
      if (showVideo) h += '<div class="media-left">' + player(true) + "</div>";
      h += '<div class="dl-panel"><div><div class="sub-title">选择下载的字幕</div><div class="pills" id="dl-pills">' +
        DL_FILES.map(function (f) { var on = S.dl.indexOf(f[0]) > -1; return '<button class="pill' + (on ? " on" : "") + '" data-file="' + f[0] + '">' + (on ? icon("check") : "") + f[1] + "</button>"; }).join("") + "</div></div>";
      if (!n) h += '<div class="alert warning">' + icon("warn") + '<div class="alert-body">请至少选择一种字幕。</div></div>';
      h += '<div class="dl-row"><button class="btn btn-primary btn-lg" data-act="dl-subs"' + (n ? "" : " disabled") + ">" + icon("download") + (n === 1 ? "下载字幕 SRT" : "下载字幕 ZIP") + "</button>" +
        (n ? '<span class="hint">' + (n === 1 ? "单个 SRT 文件" : "ZIP 包含 " + n + " 个 SRT 文件") + "<br>文件名沿用原始媒体名称，选择会被记住</span>" : "") + "</div>";
      h += "</div></div></div>";
      h += '<div class="card-foot"><button class="btn btn-secondary" data-act="archive">' + icon("archive") + "归档到 history</button><span class=\"caption\">清空当前任务，产出移动到 history 文件夹</span></div>";
    }
    el.innerHTML = h + "</div>";
    decorate(el, "b:" + S.textDone + ":" + isOfficial() + ":" + S.media, r);
    animatePcts(el);
    hydrateIcons(el);
    var st = $("#style", el);
    if (st) st.addEventListener("input", function () { S.style = this.value; });
    var pills = $("#dl-pills", el);
    if (pills) pills.addEventListener("click", function (e) {
      var p = e.target.closest(".pill"); if (!p) return;
      var f = p.getAttribute("data-file"), i = S.dl.indexOf(f);
      if (i > -1) S.dl.splice(i, 1); else S.dl.push(f);
      S.dl.sort(function (a, b) { return DL_FILES.findIndex(function (x) { return x[0] === a; }) - DL_FILES.findIndex(function (x) { return x[0] === b; }); });
      try { localStorage.setItem(DL_KEY, JSON.stringify(S.dl)); } catch (err) {}
      renderB();
    });
  }
  function numInput(key, val, min, max) {
    return '<div class="num" data-num="' + key + '" data-min="' + min + '" data-max="' + max + '"><input value="' + val + '" inputmode="numeric"><button type="button" data-step="-1">' + icon("minus") + '</button><button type="button" data-step="1">' + icon("plus") + "</button></div>";
  }

  // ------------
  // Stage C: dubbing
  // ------------
  function renderC() {
    var el = $("#stage-c");
    if (!S.textDone || !dubAvailable()) { el.innerHTML = ""; decorate(el); return; }
    var r = S.audio, labels = audioSteps();
    var h = '<div class="card">' + cardHead("c", "配音", "生成配音音频并合成到视频", runnerChip(r, S.audioDone));
    if (!S.audioDone) {
      var idle = r.state === "idle";
      h += '<div class="card-body"><div class="grid-2" style="gap:20px;align-items:start">' +
        '<div><div class="sub-title">处理流程</div>' + stepsList(labels, r, false) + "</div>" +
        '<div style="display:flex;flex-direction:column;gap:12px"><div class="sub-title" style="margin:0">当前配音设置</div>' +
        '<div class="steps" style="padding:12px 14px;display:flex;flex-direction:column;gap:8px;font-size:13px">' +
        '<div style="display:flex;justify-content:space-between"><span style="color:var(--text-3)">TTS 方法</span><b id="tts-summary" style="font-weight:500"></b></div>' +
        '<div style="display:flex;justify-content:space-between"><span style="color:var(--text-3)">目标语言</span><b style="font-weight:500">简体中文</b></div>' +
        '</div><p class="caption">配音参数在左侧「配音设置」中修改。</p></div></div>' +
        progressBox("audio", labels) + "</div>";
      if (idle) h += '<div class="card-foot"><button class="btn btn-primary btn-lg" data-act="start-audio">' + icon("play") + "开始音频处理</button><span class=\"caption\">共 " + labels.length + " 步</span></div>";
    } else {
      h += '<div class="card-body"><div class="alert success">' + icon("ok") + '<div class="alert-body"><b>音频处理完成</b><p>您可以在 <span class="mono">output</span> 文件夹中查看音频文件。</p></div></div>' +
        (S.burn ? '<div class="media-grid"><div class="media-left">' + player(true) + '</div><div class="meta-list"><div><span>成片</span><b>' + icon("film") + 'output_dub.mp4</b></div><div><span>音频</span><b>' + icon("music") + "dub.mp3</b></div></div></div>" : "") + "</div>";
      h += '<div class="card-foot"><button class="btn btn-danger" data-act="del-dub">' + icon("trash") + '删除配音文件</button><span class="grow"></span><button class="btn btn-secondary" data-act="archive">' + icon("archive") + "归档到 history</button></div>";
    }
    el.innerHTML = h + "</div>";
    decorate(el, "c:" + S.audioDone, r);
    animatePcts(el);
    hydrateIcons(el);
    updateTtsSummary();
  }

  // ------------
  // Flow overview
  // ------------
  function renderFlow() {
    function item(target, num, title, cls, sub, pct) {
      var dis = cls.indexOf("locked") > -1;
      return '<button class="flow-item ' + cls + (dis ? " disabled" : "") + '" data-target="' + target + '"' + (pct != null ? ' data-pk="' + target + '" data-p="' + pct + '" style="--p:' + pct + '%"' : "") + '><span class="flow-num">' +
        (cls.indexOf("done") > -1 ? icon("check") : dis ? icon("lock") : num) + '</span><span class="flow-txt"><b>' + title + "</b><span>" + sub + "</span></span></button>";
    }
    var a;
    if (S.media === "none") a = item("stage-a", 1, "媒体", "current", "待选择媒体");
    else if (S.media === "downloading") a = item("stage-a", 1, "媒体", "running", "正在下载...", 50);
    else if (S.media === "error") a = item("stage-a", 1, "媒体", "fail", "识别失败");
    else a = item("stage-a", 1, "媒体", "done", isAudioOnly() ? "已载入音频" : "已载入视频");

    function runnerItem(target, num, title, r, done, total) {
      if (done) return item(target, num, title, "done", "已完成");
      var n = r.step + 1, pct = Math.round(n / total * 100);
      if (r.state === "running") return item(target, num, title, "running", "处理中 " + n + "/" + total, pct);
      if (r.state === "paused") return item(target, num, title, "warn", "已暂停 " + n + "/" + total);
      if (r.state === "stopped") return item(target, num, title, "warn", "已停止");
      if (r.state === "error") return item(target, num, title, "fail", "出错，需处理");
      return item(target, num, title, "current", "待开始");
    }
    var b = hasMedia() ? runnerItem("stage-b", 2, "字幕", S.text, S.textDone, textSteps().length) : item("stage-b", 2, "字幕", "locked", "等待媒体");
    var c;
    if (hasMedia() && !dubAvailable()) c = item("stage-c", 3, "配音", "locked", isAudioOnly() ? "纯音频输入不提供配音" : "官方 SRT 模式不提供配音");
    else if (!S.textDone) c = item("stage-c", 3, "配音", "locked", "等待字幕完成");
    else c = runnerItem("stage-c", 3, "配音", S.audio, S.audioDone, audioSteps().length);
    var flow = $("#flow"), prevFlow = flow._st || {};
    flow.innerHTML = a + b + c;
    if (!flow._st) flow.classList.add("enter");
    flow._st = {};
    flow.querySelectorAll(".flow-item").forEach(function (n) {
      var k = n.getAttribute("data-target"), done = n.classList.contains("done");
      if (done && prevFlow[k] === false) n.classList.add("just");
      flow._st[k] = done;
    });
    animatePcts(flow);
  }

  function render() {
    syncPhase();
    renderFlow(); renderA(); renderB(); renderC(); renderDock();
    $("#burn-toggle").disabled = isAudioOnly();
    $("#burn-toggle").checked = isAudioOnly() ? false : S.burn;
    $("#burn-help").setAttribute("data-tip", isAudioOnly() ? "纯音频输入只生成字幕文件，不会生成视频。" : "是否将字幕烧录到视频中，会增加处理时间");
  }

  // ------------
  // Actions
  // ------------
  function resetTask() {
    stopTimers("text"); stopTimers("audio");
    S.text = { state: "idle", step: -1, err: "" }; S.audio = { state: "idle", step: -1, err: "" };
    S.textDone = false; S.audioDone = false; S.srt = "none"; S.style = "";
  }
  function loadMedia(kind) { resetTask(); S.media = kind; render(); }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-act], #dl-btn, #browse, [data-play], .flow-item, [data-step]");
    if (!t) return;
    if (t.id === "dl-btn") {
      S.media = "downloading"; render();
      setTimeout(function () { if (S.media === "downloading") loadMedia("video"); }, 1800);
      return;
    }
    if (t.id === "browse") { loadMedia("video"); return; }
    if (t.classList.contains("flow-item")) {
      if (t.classList.contains("disabled")) return;
      var target = document.getElementById(t.getAttribute("data-target"));
      if (target && target.innerHTML) target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
    if (t.hasAttribute("data-play")) { togglePlay(t.closest("[data-player]")); return; }
    if (t.hasAttribute("data-step")) {
      var box = t.closest("[data-num]"), key = box.getAttribute("data-num");
      var v = Math.max(+box.getAttribute("data-min"), Math.min(+box.getAttribute("data-max"), S[key] + (+t.getAttribute("data-step"))));
      S[key] = v; box.querySelector("input").value = v;
      var val = box.closest(".expander").querySelector(".val"); if (val) val.textContent = S.split + " / " + S.maxLen;
      return;
    }
    var act = t.getAttribute("data-act"), kind = t.getAttribute("data-kind");
    switch (act) {
      case "clear-media": resetTask(); S.media = "none"; S.url = ""; render(); break;
      case "srt-upload": S.srt = "ok"; S.textDone = false; S.audioDone = false; render(); break;
      case "srt-remove": S.srt = "none"; S.textDone = false; S.audioDone = false; render(); break;
      case "start-text": startRunner("text"); break;
      case "start-audio": startRunner("audio"); break;
      case "pause": S[kind].state = "paused"; render(); break;
      case "resume": if (timers[kind]) { S[kind].state = "running"; render(); } else startRunner(kind, S[kind].step); break;
      case "stop": stopTimers(kind); S[kind].state = "stopped"; render(); break;
      case "ack": S[kind] = { state: "idle", step: -1, err: "" }; render(); break;
      case "len-reset": S.split = 20; S.maxLen = 75; renderB(); $("#stage-b details.expander").open = true; break;
      case "dl-subs": toast(S.dl.length === 1 ? "已开始下载 SRT（模拟）" : "已开始下载 ZIP（模拟）", "ok"); break;
      case "archive": resetTask(); S.media = "none"; S.url = ""; render(); toast("已归档到 history（模拟）", "ok"); window.scrollTo({ top: 0, behavior: "smooth" }); break;
      case "del-dub": S.audioDone = false; S.audio = { state: "idle", step: -1, err: "" }; render(); break;
    }
  });
  document.addEventListener("change", function (e) {
    var box = e.target.closest("[data-num]"); if (!box) return;
    var key = box.getAttribute("data-num");
    var v = Math.max(+box.getAttribute("data-min"), Math.min(+box.getAttribute("data-max"), parseInt(e.target.value, 10) || S[key]));
    S[key] = v; e.target.value = v;
    var val = box.closest(".expander").querySelector(".val"); if (val) val.textContent = S.split + " / " + S.maxLen;
  });

  // mock player
  function togglePlay(p) {
    if (!p) return;
    var playing = p.classList.toggle("playing");
    var total = p.querySelector(".audio-wave") ? 2292 : 768;
    p.querySelectorAll("[data-play]").forEach(function (b) { if (!b.classList.contains("player-big")) b.innerHTML = icon(playing ? "pause" : "play"); });
    clearInterval(p._t);
    if (playing) p._t = setInterval(function () {
      p._s = ((p._s || 0) + 1) % total;
      var pct = p._s / total * 100;
      var track = p.querySelector(".player-track"); if (track) track.style.setProperty("--t", pct + "%");
      var bars = p.querySelectorAll(".audio-wave i"); bars.forEach(function (b, i) { b.classList.toggle("on", i / bars.length * 100 < pct); });
      var tt = p.querySelector("[data-time]");
      tt.textContent = fmt(p._s) + " / " + fmt(total);
    }, 250);
  }
  function fmt(s) { return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0"); }

  // ------------
  // Preview dock: jump straight to any state
  // ------------
  var dockGroups = [
    ["媒体", [["未载入", "m-none"], ["下载中", "m-dl"], ["视频已载入", "m-video"], ["纯音频", "m-audio"], ["识别失败", "m-error"]]],
    ["原始字幕", [["未上传", "s-none"], ["官方 SRT", "s-ok"], ["SRT 无效", "s-bad"]]],
    ["字幕阶段", [["待开始", "t-idle"], ["处理中", "t-run"], ["已暂停", "t-pause"], ["已停止", "t-stop"], ["失败", "t-err"], ["已完成", "t-done"]]],
    ["配音阶段", [["待开始", "a-idle"], ["处理中", "a-run"], ["已暂停", "a-pause"], ["失败", "a-err"], ["已完成", "a-done"]]]
  ];
  function dockCurrent(code) {
    var g = code[0], v = code.slice(2);
    if (g === "m") return ({ none: "none", dl: "downloading", video: "video", audio: "audio", error: "error" })[v] === S.media;
    if (g === "s") return ({ none: "none", ok: "ok", bad: "invalid" })[v] === S.srt && hasMedia();
    function rs(r, done) { return done ? "done" : ({ idle: "idle", running: "run", paused: "pause", stopped: "stop", error: "err" })[r.state]; }
    if (g === "t") return hasMedia() && rs(S.text, S.textDone) === v;
    if (g === "a") return S.textDone && dubAvailable() && rs(S.audio, S.audioDone) === v;
  }
  function renderDock() {
    $("#dock-body").innerHTML = dockGroups.map(function (g) {
      return '<div class="dock-group"><b>' + g[0] + '</b><div class="dock-btns">' + g[1].map(function (b) {
        return '<button data-dock="' + b[1] + '" class="' + (dockCurrent(b[1]) ? "on" : "") + '">' + b[0] + "</button>";
      }).join("") + "</div></div>";
    }).join("");
  }
  function setRunner(kind, v) {
    stopTimers(kind);
    var total = (kind === "text" ? textSteps() : audioSteps()).length;
    S[kind + "Done"] = v === "done";
    if (v === "done" || v === "idle") { S[kind] = { state: "idle", step: -1, err: "" }; return; }
    var step = v === "err" ? 2 : Math.min(1, total - 1);
    S[kind] = { state: { run: "running", pause: "paused", stop: "stopped", err: "error" }[v], step: step, err: kind === "text" ? "RuntimeError: LLM request failed after 3 retries (429 Too Many Requests)" : "TTS error: edge_tts returned empty audio for chunk 37" };
    if (v === "run") S[kind].step = 2;
  }
  $("#dock-body").addEventListener("click", function (e) {
    var b = e.target.closest("[data-dock]"); if (!b) return;
    var code = b.getAttribute("data-dock"), g = code[0], v = code.slice(2);
    if (g === "m") {
      resetTask();
      S.media = { none: "none", dl: "downloading", video: "video", audio: "audio", error: "error" }[v];
    } else if (g === "s") {
      if (!hasMedia()) S.media = "video";
      resetTask(); S.srt = { none: "none", ok: "ok", bad: "invalid" }[v];
    } else if (g === "t") {
      if (!hasMedia()) S.media = "video";
      if (S.srt === "invalid") S.srt = "none";
      setRunner("audio", "idle"); S.audioDone = false;
      setRunner("text", v);
    } else if (g === "a") {
      if (S.media !== "video") S.media = "video";
      S.srt = "none";
      setRunner("text", "done");
      setRunner("audio", v);
    }
    render();
  });
  $("#dock-toggle").addEventListener("click", function () { $("#dock").classList.toggle("collapsed"); });

  // ------------
  // Init
  // ------------
  hydrateIcons();
  enhanceSelects();
  applyThemeUi();
  syncProtocol();
  renderTts();
  render();
})();
