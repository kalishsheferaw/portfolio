(function () {
  "use strict";

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var SITE = window.SITE || {};
  var root = document.documentElement;
  var rootPath = root.getAttribute("data-root") || "";
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var isCasePage = !!$(".case-head");
  var toastEl = null;
  var toastTimer = null;

  function on(el, ev, fn, opts) { if (el) el.addEventListener(ev, fn, opts); }
  function resolvePath(path) {
    if (!path) return "";
    if (/^(https?:|mailto:|tel:|\/)/i.test(path)) return path;
    return rootPath + path;
  }
  function siteLink(key, fallback) { return SITE[key] || fallback || ""; }
  function pageLink(hash) {
    return isCasePage ? rootPath + "index.html" + hash : hash;
  }
  function isMac() {
    return /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);
  }

  function toast(message) {
    if (!message) return;
    if (!toastEl) {
      toastEl = document.createElement("div");
      toastEl.className = "toast";
      toastEl.setAttribute("role", "status");
      toastEl.setAttribute("aria-live", "polite");
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = message;
    toastEl.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-visible"); }, 2600);
  }

  function copyText(text) {
    if (!text) return Promise.reject(new Error("Nothing to copy"));
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      try {
        var area = document.createElement("textarea");
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.left = "-9999px";
        document.body.appendChild(area);
        area.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(area);
        ok ? resolve() : reject(new Error("Copy failed"));
      } catch (err) { reject(err); }
    });
  }

  /* ---- optional links switched on from config.js ---- */
  function showCfg(k, v) {
    $$('[data-cfg="' + k + '"]').forEach(function (el) {
      el.href = k === "email" ? "mailto:" + v : resolvePath(v);
      el.hidden = false;
    });
  }
  $$("[data-cfg]").forEach(function (el) {
    var k = el.getAttribute("data-cfg");
    var v = SITE[k];
    if (!v || k === "cv" || k === "email") return;
    el.href = k === "email" ? "mailto:" + v : resolvePath(v);
    el.hidden = false;
  });
  if (SITE.email) {
    showCfg("email", SITE.email);
    $$('[data-cfg-text="email"]').forEach(function (el) { el.hidden = false; });
    $$("[data-cfg-out]").forEach(function (el) { el.textContent = SITE.email; });
    $$("[data-copy-email]").forEach(function (b) {
      b.hidden = false;
      b.addEventListener("click", function () {
        copyText(SITE.email).then(function () {
          toast("Email address copied.");
          $$("[data-copy-out]").forEach(function (out) { out.textContent = "Email address copied."; });
        }).catch(function () {
          toast("Copy failed. Select the address and copy it.");
          $$("[data-copy-out]").forEach(function (out) { out.textContent = "Copy failed. Select the address and copy it."; });
        });
      });
    });
  }
  /* CV button only appears if the PDF is really on the server (avoids a dead download link) */
  if (SITE.cv) {
    var cvOn = function () { showCfg("cv", SITE.cv); };
    if (location.protocol === "file:") cvOn();
    else if (window.fetch) {
      fetch(resolvePath(SITE.cv), { method: "HEAD" }).then(function (r) { if (r.ok) cvOn(); }).catch(function () {});
    }
  }

  /* ---- theme toggle ---- */
  var themeBtn = $(".theme-btn");
  var darkQuery = window.matchMedia("(prefers-color-scheme: dark)");
  function currentTheme() {
    return root.getAttribute("data-theme") || (darkQuery.matches ? "dark" : "light");
  }
  function applyTheme(theme, persist) {
    if (theme === "dark") root.setAttribute("data-theme", "dark");
    else root.setAttribute("data-theme", "light");
    if (themeBtn) {
      themeBtn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
      themeBtn.setAttribute("aria-label", theme === "dark" ? "Switch to light theme" : "Switch to dark theme");
    }
    if (persist) {
      try { localStorage.setItem("theme", theme); } catch (e) {}
    }
  }
  function toggleTheme() {
    var next = currentTheme() === "dark" ? "light" : "dark";
    applyTheme(next, true);
    toast(next === "dark" ? "Dark theme on." : "Light theme on.");
  }
  if (themeBtn) {
    applyTheme(currentTheme(), false);
    themeBtn.addEventListener("click", toggleTheme);
  }
  if (darkQuery.addEventListener) {
    darkQuery.addEventListener("change", function () {
      var saved = null;
      try { saved = localStorage.getItem("theme"); } catch (e) {}
      if (!saved) applyTheme(darkQuery.matches ? "dark" : "light", false);
    });
  }

  /* ---- header, mobile nav, scroll progress, back to top ---- */
  var header = $("[data-header]");
  var navToggle = $("[data-nav-toggle]");
  function closeNav() {
    if (!header) return;
    header.setAttribute("data-nav-open", "false");
    if (navToggle) {
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
    }
  }
  if (navToggle && header) {
    navToggle.addEventListener("click", function () {
      var open = header.getAttribute("data-nav-open") === "true";
      header.setAttribute("data-nav-open", open ? "false" : "true");
      navToggle.setAttribute("aria-expanded", open ? "false" : "true");
      navToggle.setAttribute("aria-label", open ? "Open menu" : "Close menu");
    });
    $$(".nav a", header).forEach(function (a) { a.addEventListener("click", closeNav); });
    document.addEventListener("click", function (e) {
      if (header.getAttribute("data-nav-open") !== "true") return;
      if (!header.contains(e.target)) closeNav();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeNav();
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 900) closeNav();
    });
  }

  var progress = document.createElement("div");
  progress.className = "scroll-progress";
  progress.setAttribute("aria-hidden", "true");
  progress.innerHTML = "<span></span>";
  document.body.appendChild(progress);
  var progressBar = $("span", progress);

  var backTop = document.createElement("button");
  backTop.className = "back-to-top";
  backTop.type = "button";
  backTop.setAttribute("aria-label", "Back to top");
  backTop.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>';
  document.body.appendChild(backTop);
  backTop.addEventListener("click", function () {
    window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
  });

  var scrollTick = false;
  function onScroll() {
    if (scrollTick) return;
    scrollTick = true;
    window.requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      var doc = document.documentElement;
      var max = Math.max(1, doc.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, y / max));
      if (progressBar) progressBar.style.transform = "scaleX(" + p + ")";
      if (header) header.classList.toggle("is-scrolled", y > 8);
      backTop.classList.toggle("is-visible", y > 620);
      scrollTick = false;
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---- local time + year ---- */
  var clock = $("[data-clock]");
  if (clock) {
    var tickClock = function () {
      try {
        clock.textContent = new Intl.DateTimeFormat("en-US", {
          timeZone: "America/Chicago", hour: "numeric", minute: "2-digit"
        }).format(new Date());
        clock.setAttribute("title", "Local time in Dallas, Texas");
      } catch (e) { clock.textContent = "Dallas, TX"; }
    };
    tickClock();
    setInterval(tickClock, 30000);
  }
  $$("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---- reveal on scroll ---- */
  var revealItems = $$("[data-reveal]");
  if (revealItems.length) {
    if (reduced || !("IntersectionObserver" in window)) {
      revealItems.forEach(function (el) { el.classList.add("is-visible"); });
    } else {
      var revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          revealIO.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      revealItems.forEach(function (el) { revealIO.observe(el); });
    }
  }

  /* ---- report-page tabs (Power BI style) ---- */
  $$("[data-tabs]").forEach(function (group) {
    var tabs = $$('[role="tab"]', group);
    var panels = tabs.map(function (t) { return document.getElementById(t.getAttribute("aria-controls")); });
    function select(i, focus) {
      tabs.forEach(function (t, j) {
        t.setAttribute("aria-selected", j === i ? "true" : "false");
        t.tabIndex = j === i ? 0 : -1;
        if (panels[j]) panels[j].hidden = j !== i;
        if (j !== i && panels[j]) $$("video", panels[j]).forEach(function (v) { v.pause(); });
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener("click", function () { select(i); });
      t.addEventListener("keydown", function (e) {
        var n = tabs.length;
        if (e.key === "ArrowRight") { e.preventDefault(); select((i + 1) % n, true); }
        if (e.key === "ArrowLeft") { e.preventDefault(); select((i - 1 + n) % n, true); }
        if (e.key === "Home") { e.preventDefault(); select(0, true); }
        if (e.key === "End") { e.preventDefault(); select(n - 1, true); }
      });
    });
  });

  /* ---- ambient dashboard video: plays only while visible, always pausable ---- */
  $$("[data-ambient]").forEach(function (wrap) {
    var v = $("video", wrap), btn = $("[data-toggle]", wrap), bar = $(".report-bar", wrap);
    if (!v || !btn) return;
    var saveData = !!(navigator.connection && navigator.connection.saveData);
    var smallScreen = window.matchMedia("(max-width: 720px)").matches;
    var userPaused = reduced || saveData || smallScreen;
    var started = false;
    function label() {
      var paused = v.paused;
      btn.textContent = paused ? "Play" : "Pause";
      btn.setAttribute("aria-label", paused ? "Play dashboard demo" : "Pause dashboard demo");
      if (bar) bar.setAttribute("data-paused", paused ? "true" : "false");
    }
    function play() {
      if (!started) { started = true; try { v.load(); } catch (e) {} }
      v.play().catch(function () {});
    }
    btn.addEventListener("click", function () {
      if (v.paused) { userPaused = false; play(); }
      else { userPaused = true; v.pause(); }
      label();
    });
    v.addEventListener("play", label);
    v.addEventListener("pause", label);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !userPaused && !document.hidden) play();
          else if (!entry.isIntersecting) v.pause();
        });
      }, { threshold: 0.3 }).observe(v);
    }
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) v.pause();
    });
    label();
  });

  /* ---- lightbox for screenshots and certificates ---- */
  var box = $("#lightbox");
  if (box) {
    var boxImg = $("img", box);
    var boxCap = $("figcaption", box);
    var lbPrev = $("[data-lb-prev]", box);
    var lbNext = $("[data-lb-next]", box);
    var lastFocus = null;
    var current = 0;
    var items = [];

    function collectItems() {
      items = $$("[data-zoom]").map(function (el) {
        var img = el.tagName === "IMG" ? el : $("img", el);
        var src = el.getAttribute("data-zoom");
        if (!src || src === "true") src = img ? (img.currentSrc || img.src) : "";
        return {
          el: el,
          src: src,
          alt: (img && img.alt) || "",
          caption: el.getAttribute("data-caption") || (img && img.alt) || ""
        };
      }).filter(function (item) { return item.src; });
    }

    function closeBox() {
      if (box.close) box.close();
      else box.removeAttribute("open");
    }

    function showAt(index) {
      if (!items.length) return;
      current = (index + items.length) % items.length;
      boxImg.src = items[current].src;
      boxImg.alt = items[current].alt;
      boxCap.textContent = items[current].caption;
      var single = items.length <= 1;
      if (lbPrev) lbPrev.disabled = single;
      if (lbNext) lbNext.disabled = single;
      if (!box.open) {
        lastFocus = document.activeElement;
        if (box.showModal) box.showModal();
        else box.setAttribute("open", "");
      }
    }

    function openFrom(el) {
      collectItems();
      var target = el;
      if (el.hasAttribute("data-zoom-trigger")) {
        var card = el.closest(".cert-card, .project, .case-media") || document;
        target = $("[data-zoom]", card) || target;
      }
      var index = items.findIndex(function (item) { return item.el === target; });
      if (index < 0) {
        var targetSrc = target.getAttribute("data-zoom") ||
          (target.tagName === "IMG" ? (target.currentSrc || target.src) : "");
        index = items.findIndex(function (item) { return item.src === targetSrc; });
      }
      showAt(index < 0 ? 0 : index);
    }

    document.addEventListener("click", function (e) {
      var trigger = e.target.closest("[data-zoom-trigger]");
      if (trigger) { e.preventDefault(); openFrom(trigger); return; }
      var el = e.target.closest("[data-zoom]");
      if (!el) return;
      e.preventDefault();
      openFrom(el);
    });

    box.addEventListener("click", function (e) { if (e.target === box) closeBox(); });
    on($("[data-lb-close]", box), "click", closeBox);
    on(lbPrev, "click", function () { showAt(current - 1); });
    on(lbNext, "click", function () { showAt(current + 1); });
    box.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") { e.preventDefault(); showAt(current - 1); }
      if (e.key === "ArrowRight") { e.preventDefault(); showAt(current + 1); }
    });
    box.addEventListener("close", function () {
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    });
  }

  /* ---- count up the dashboard's headline numbers once ---- */
  $$("[data-count]").forEach(function (el) {
    var final = el.textContent.trim();
    var attr = el.getAttribute("data-count");
    var m = final.match(/^([\d.]+)(.*)$/);
    if (!m) return;
    var target = parseFloat(attr || m[1]);
    var suffix = m[2] || "";
    var dec = ((attr || m[1]).split(".")[1] || "").length;
    if (isNaN(target) || reduced || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      io.disconnect();
      var t0 = null, dur = 950;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = (target * eased).toFixed(dec) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = final;
      }
      requestAnimationFrame(step);
    }, { threshold: 0.55 });
    io.observe(el);
  });

  /* ---- scroll spy for the nav and the case-study contents list ---- */
  function spy(links) {
    var map = {};
    links.forEach(function (a) {
      var href = a.getAttribute("href") || "";
      if (href.charAt(0) !== "#") return;
      var id = href.slice(1);
      var section = id && document.getElementById(id);
      if (section) map[id] = a;
    });
    var ids = Object.keys(map);
    if (!ids.length || !("IntersectionObserver" in window)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.removeAttribute("aria-current"); });
        if (map[entry.target.id]) map[entry.target.id].setAttribute("aria-current", "true");
      });
    }, { rootMargin: "-30% 0px -60% 0px", threshold: 0 });
    ids.forEach(function (id) { io.observe(document.getElementById(id)); });
  }
  spy($$('.nav a[href^="#"]'));
  spy($$('.toc a[href^="#"]'));

  /* ---- copy buttons, share buttons ---- */
  $$("[data-copy]").forEach(function (b) {
    b.addEventListener("click", function () {
      var value = b.getAttribute("data-copy") || location.href;
      copyText(value).then(function () {
        toast("Link copied.");
        $$("[data-copy-out]").forEach(function (out) { out.textContent = "Link copied."; });
      }).catch(function () { toast("Copy failed. Select the link and copy it."); });
    });
  });
  $$("[data-share]").forEach(function (b) {
    b.addEventListener("click", function () {
      var url = b.getAttribute("data-share-url") || location.href;
      var title = b.getAttribute("data-share-title") || document.title;
      var text = b.getAttribute("data-share-text") || "Portfolio case study by Kalish Shiferaw";
      if (navigator.share) {
        navigator.share({ title: title, text: text, url: url }).catch(function (err) {
          if (err && err.name !== "AbortError") {
            copyText(url).then(function () { toast("Link copied."); }).catch(function () {});
          }
        });
      } else {
        copyText(url).then(function () { toast("Link copied."); }).catch(function () { toast("Copy failed. Select the address bar and copy the link."); });
      }
    });
  });

  /* ---- contact form: Formspree if configured, mailto fallback otherwise ---- */
  var form = $("form[data-form]");
  if (form) {
    var status = $(".form-status", form);
    var note = $("[data-form-note]", form);
    var submit = $('button[type="submit"]', form);
    var useEndpoint = !!SITE.formEndpoint;
    if (note) note.textContent = useEndpoint ? "Sends securely" : "Opens your email app";
    function setStatus(message, kind) {
      if (!status) return;
      status.textContent = message || "";
      status.className = "form-status" + (kind ? " is-" + kind : "");
    }
    function invalid(field, message) {
      field.setAttribute("aria-invalid", "true");
      setStatus(message, "error");
      field.focus();
      return false;
    }
    form.addEventListener("input", function (e) {
      if (e.target && e.target.removeAttribute) e.target.removeAttribute("aria-invalid");
      if (status && status.classList.contains("is-error")) setStatus("", "");
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if ($(".hp input", form) && $(".hp input", form).value) return;
      var name = form.name.value.trim();
      var email = form.email.value.trim();
      var message = form.message.value.trim();
      if (name.length < 2) return invalid(form.name, "Please add your name.");
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return invalid(form.email, "Please add a valid email address.");
      if (message.length < 10) return invalid(form.message, "Please add a little more detail (at least 10 characters).");
      if (useEndpoint) {
        setStatus("Sending…", "");
        if (submit) { submit.disabled = true; submit.textContent = "Sending…"; }
        fetch(SITE.formEndpoint, {
          method: "POST",
          headers: { "Accept": "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({ name: name, email: email, message: message })
        }).then(function (r) {
          if (!r.ok) throw new Error("Request failed");
          form.reset();
          setStatus("Message sent. Thank you.", "ok");
          toast("Message sent.");
        }).catch(function () {
          setStatus("The message did not send. Please email me directly.", "error");
        }).finally(function () {
          if (submit) { submit.disabled = false; submit.textContent = "Send message"; }
        });
      } else if (SITE.email) {
        var subject = "Portfolio enquiry from " + name;
        var body = "Name: " + name + "\nEmail: " + email + "\n\nMessage:\n" + message;
        window.location.href = "mailto:" + SITE.email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
        setStatus("Opening your email app…", "");
      } else {
        setStatus("Email is not configured yet. Please use LinkedIn instead.", "error");
      }
    });
  }

  /* ---- project filter ---- */
  var filterButtons = $$("[data-filter]");
  var projectCards = $$("[data-category]");
  var emptyState = $("[data-empty]");
  if (filterButtons.length && projectCards.length) {
    var applyFilter = function (value) {
      var visible = 0;
      filterButtons.forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-filter") === value ? "true" : "false");
      });
      projectCards.forEach(function (card) {
        var categories = (card.getAttribute("data-category") || "").split(/\s+/);
        var show = value === "all" || categories.indexOf(value) !== -1;
        card.classList.toggle("is-hidden", !show);
        if (show) {
          visible++;
          card.classList.add("is-visible");
        } else {
          $$("video", card).forEach(function (v) { v.pause(); });
        }
      });
      if (emptyState) emptyState.hidden = visible !== 0;
    };
    filterButtons.forEach(function (b) {
      b.addEventListener("click", function () { applyFilter(b.getAttribute("data-filter")); });
    });
  }

  /* ---- command palette (Ctrl/Cmd + K) ---- */
  var palette = null;
  var paletteInput = null;
  var paletteList = null;
  var currentActions = [];
  var activeIndex = 0;
  var paletteReturnFocus = null;

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function icon(name) {
    var paths = {
      grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
      award: '<circle cx="12" cy="8" r="5"/><path d="m8.5 12-2 9 5.5-3 5.5 3-2-9"/>',
      mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
      download: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
      up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
      link: '<path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1"/><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
      linkedin: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7"/>',
      github: '<path d="M9 19c-4 1.5-4-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12 12 0 0 0-6.2 0C6.9 2.3 5.8 2.6 5.8 2.6a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4.4 9c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/>',
      check: '<path d="m20 6-11 11-5-5"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'
    };
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || paths.arrow) + '</svg>';
  }
  function go(href) {
    if (!href) return;
    if (href.charAt(0) === "#") {
      var el = document.querySelector(href);
      if (el) {
        el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        if (history.replaceState) history.replaceState(null, "", href);
      }
    } else {
      window.location.href = href;
    }
  }
  function external(url) {
    if (!url) { toast("Link not configured yet."); return; }
    window.open(url, "_blank", "noopener");
  }
  function buildActions() {
    var list = [
      { group: "Navigate", label: "Work / case studies", hint: "Projects", icon: "grid", keywords: "projects portfolio work", run: function () { go(pageLink("#projects")); } },
      { group: "Navigate", label: "Skills & toolkit", hint: "Stack", icon: "chart", keywords: "tools sql power bi ssis ssrs dax", run: function () { go(pageLink("#skills")); } },
      { group: "Navigate", label: "Credentials", hint: "Badges", icon: "award", keywords: "certificates badges credly coursera", run: function () { go(pageLink("#certificates")); } },
      { group: "Navigate", label: "Contact", hint: "Get in touch", icon: "mail", keywords: "email hire available", run: function () { go(pageLink("#contact")); } },
      { group: "Navigate", label: "Back to top", hint: "↑", icon: "up", keywords: "top start", run: function () { window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" }); } }
    ];
    var olist = isCasePage ? rootPath + "projects/olist-retention-analysis.html" : "projects/olist-retention-analysis.html";
    var mortgage = isCasePage ? rootPath + "projects/mortgage-loan-analytics.html" : "projects/mortgage-loan-analytics.html";
    list.push(
      { group: "Projects", label: "Olist retention analysis", hint: "Power BI", icon: "chart", keywords: "olist ecommerce retention dax", run: function () { window.location.href = olist; } },
      { group: "Projects", label: "Mortgage loan analytics", hint: "SQL Server", icon: "chart", keywords: "mortgage ssis ssrs warehouse etl", run: function () { window.location.href = mortgage; } }
    );
    if (SITE.credlyData || SITE.credlyPowerBI || SITE.courseraAI) {
      list.push(
        { group: "Credentials", label: "Verify Data Analytics badge", hint: "Credly", icon: "check", keywords: "colaberry data analytics", run: function () { external(SITE.credlyData); } },
        { group: "Credentials", label: "Verify Power BI badge", hint: "Credly", icon: "check", keywords: "colaberry power bi", run: function () { external(SITE.credlyPowerBI); } },
        { group: "Credentials", label: "Verify AI Fundamentals certificate", hint: "Coursera", icon: "check", keywords: "google ai coursera", run: function () { external(SITE.courseraAI); } },
        { group: "Credentials", label: "Introduction to Data Analytics certificate", hint: "Colaberry", icon: "award", keywords: "colaberry introduction data analytics certificate texas workforce completion", run: function () { go(pageLink("#cert-intro-data-analytics")); } }
      );
    }
    if (SITE.cv) list.push({ group: "Actions", label: "Download CV", hint: "PDF", icon: "download", keywords: "resume pdf", run: function () { window.location.href = resolvePath(SITE.cv); } });
    if (SITE.email) {
      list.push(
        { group: "Actions", label: "Email Kalish", hint: "Opens mail app", icon: "mail", keywords: "contact hire", run: function () { window.location.href = "mailto:" + SITE.email; } },
        { group: "Actions", label: "Copy email address", hint: SITE.email, icon: "link", keywords: "clipboard", run: function () { copyText(SITE.email).then(function () { toast("Email address copied."); }).catch(function () { toast("Copy failed."); }); } }
      );
    }
    list.push(
      { group: "Actions", label: "Copy page link", hint: "Share", icon: "link", keywords: "share url", run: function () { copyText(location.href).then(function () { toast("Link copied."); }).catch(function () { toast("Copy failed."); }); } },
      { group: "Actions", label: "Toggle light / dark theme", hint: "Appearance", icon: "sun", keywords: "theme dark light mode", run: toggleTheme }
    );
    if (SITE.linkedin) list.push({ group: "Actions", label: "Open LinkedIn", hint: "Profile", icon: "linkedin", keywords: "linkedin message connect", run: function () { external(SITE.linkedin); } });
    if (SITE.github) list.push({ group: "Actions", label: "Open GitHub", hint: "Code", icon: "github", keywords: "github repo source", run: function () { external(SITE.github); } });
    return list;
  }

  function buildPalette() {
    if (palette) return;
    palette = document.createElement("dialog");
    palette.className = "cmd";
    palette.setAttribute("aria-label", "Quick navigation");
    palette.innerHTML =
      '<div class="cmd-panel">' +
        '<div class="cmd-input-wrap">' + icon("search") +
          '<input class="cmd-input" type="search" placeholder="Jump to a section, project, or action…" aria-label="Search actions" autocomplete="off" spellcheck="false">' +
          '<button class="cmd-close" type="button" data-cmd-close>Esc</button>' +
        '</div>' +
        '<div class="cmd-list" data-cmd-list role="listbox" aria-label="Actions"></div>' +
        '<div class="cmd-footer"><span><kbd>↑</kbd><kbd>↓</kbd> navigate</span><span><kbd>Enter</kbd> select</span><span><kbd>Esc</kbd> close</span></div>' +
      '</div>';
    document.body.appendChild(palette);
    paletteInput = $(".cmd-input", palette);
    paletteList = $(".cmd-list", palette);
    var allActions = buildActions();

    function updateActive() {
      var items = $$(".cmd-item", paletteList);
      items.forEach(function (item, i) {
        var active = i === activeIndex;
        item.classList.toggle("is-active", active);
        item.setAttribute("aria-selected", active ? "true" : "false");
        if (active && item.scrollIntoView) item.scrollIntoView({ block: "nearest" });
      });
    }

    function render(query) {
      var q = (query || "").trim().toLowerCase();
      currentActions = allActions.filter(function (a) {
        var hay = (a.label + " " + (a.hint || "") + " " + (a.keywords || "") + " " + a.group).toLowerCase();
        return !q || hay.indexOf(q) !== -1;
      });
      paletteList.innerHTML = "";
      if (!currentActions.length) {
        paletteList.innerHTML = '<p class="cmd-empty">No match. Try “Power BI”, “CV”, or “contact”.</p>';
        return;
      }
      var lastGroup = "";
      currentActions.forEach(function (a, i) {
        if (a.group !== lastGroup) {
          var heading = document.createElement("div");
          heading.className = "cmd-group";
          heading.textContent = a.group;
          paletteList.appendChild(heading);
          lastGroup = a.group;
        }
        var item = document.createElement("button");
        item.type = "button";
        item.className = "cmd-item";
        item.setAttribute("role", "option");
        item.setAttribute("data-index", String(i));
        item.innerHTML = '<span class="cmd-ico">' + icon(a.icon) + '</span><span class="cmd-label">' + esc(a.label) + '</span>' + (a.hint ? '<span class="cmd-hint">' + esc(a.hint) + '</span>' : "");
        paletteList.appendChild(item);
      });
      activeIndex = 0;
      updateActive();
    }

    function run(index) {
      var action = currentActions[index];
      if (!action) return;
      closePalette();
      action.run();
    }

    function openPalette() {
      paletteReturnFocus = document.activeElement;
      if (!palette.open) {
        if (palette.showModal) palette.showModal();
        else palette.setAttribute("open", "");
      }
      paletteInput.value = "";
      render("");
      setTimeout(function () { paletteInput.focus(); }, 0);
    }

    function closePalette() {
      if (!palette.open) return;
      palette.close ? palette.close() : palette.removeAttribute("open");
    }

    window.openCommandPalette = openPalette;
    window.closeCommandPalette = closePalette;

    paletteInput.addEventListener("input", function () { render(paletteInput.value); });
    paletteInput.addEventListener("keydown", function (e) {
      var items = currentActions.length;
      if (!items) return;
      if (e.key === "ArrowDown") { e.preventDefault(); activeIndex = (activeIndex + 1) % items; updateActive(); }
      if (e.key === "ArrowUp") { e.preventDefault(); activeIndex = (activeIndex - 1 + items) % items; updateActive(); }
      if (e.key === "Home") { e.preventDefault(); activeIndex = 0; updateActive(); }
      if (e.key === "End") { e.preventDefault(); activeIndex = items - 1; updateActive(); }
      if (e.key === "Enter") { e.preventDefault(); run(activeIndex); }
    });
    paletteList.addEventListener("click", function (e) {
      var item = e.target.closest(".cmd-item");
      if (item) run(parseInt(item.getAttribute("data-index"), 10));
    });
    palette.addEventListener("click", function (e) { if (e.target === palette) closePalette(); });
    on($("[data-cmd-close]", palette), "click", closePalette);
    palette.addEventListener("close", function () {
      if (paletteReturnFocus && paletteReturnFocus.focus) paletteReturnFocus.focus();
    });
  }

  $$("[data-cmd-open]").forEach(function (b) {
    b.addEventListener("click", function () {
      buildPalette();
      if (window.openCommandPalette) window.openCommandPalette();
    });
  });
  document.addEventListener("keydown", function (e) {
    var key = (e.key || "").toLowerCase();
    if ((e.metaKey || e.ctrlKey) && key === "k") {
      e.preventDefault();
      buildPalette();
      if (window.openCommandPalette) window.openCommandPalette();
    }
  });
  $$("[data-cmd-kbd]").forEach(function (el) {
    var label = isMac() ? "⌘K" : "Ctrl K";
    el.textContent = label;
    var btn = el.closest("[data-cmd-open]");
    if (btn) btn.setAttribute("aria-label", "Quick nav " + label);
  });

  /* ---- SSIS pipeline explainer ---- */
  var info = $("#pipe-info");
  if (info) {
    var nodes = $$(".pipe .node");
    var showNode = function (n) {
      nodes.forEach(function (x) { x.classList.remove("on"); });
      n.classList.add("on");
      info.innerHTML = "<b></b> <span></span>";
      $("b", info).textContent = (n.getAttribute("data-title") || "") + ".";
      $("span", info).textContent = n.getAttribute("data-info") || "";
    };
    nodes.forEach(function (n) {
      n.addEventListener("click", function () { showNode(n); });
      n.addEventListener("focus", function () { showNode(n); });
      n.addEventListener("mouseenter", function () { showNode(n); });
      n.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); showNode(n); }
      });
    });
  }

  /* ---- service worker: offline-friendly repeat visits (https/localhost only) ---- */
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register(rootPath + "sw.js").catch(function () {});
    });
  }
})();
