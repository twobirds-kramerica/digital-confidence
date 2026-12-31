/* ============================================================================
   DCC v2 shared behaviour — Fable pass (2026-07-03)
   Text-size toggle (A− A A+) · dark-mode toggle ·
   no-login Small Wins progress · read-aloud helper.
   Everything stores locally in the browser only. No accounts, no tracking.
   ========================================================================== */
(function () {
  "use strict";

  var doc = document.documentElement;

  /* ---------- Locale — French pages set <html lang="fr-CA"> ---------------- */
  var IS_FR = (doc.getAttribute("lang") || "en").toLowerCase().indexOf("fr") === 0;

  /* Language links select a preference. Route ordinary links to a French
     counterpart when one is known; English-only destinations remain usable. */
  (function () {
    var script = document.querySelector('script[src$="/dcc.js"], script[src="js/dcc.js"]');
    if (!script) return;
    var root = new URL("../", script.src);
    var french = {
      "index.html": "fr/index.html", "about.html": "fr/about.html",
      "privacy.html": "fr/privacy.html", "terms.html": "fr/terms.html",
      "modules/module-1.html": "modules/module-1-fr.html",
      "modules/module-2.html": "modules/module-2-fr.html",
      "modules/module-2-5.html": "modules/module-2-5-fr.html",
      "modules/module-3.html": "modules/module-3-fr.html",
      "modules/module-4.html": "modules/module-4-fr.html",
      "modules/module-5.html": "modules/module-5-fr.html",
      "modules/module-8.html": "modules/module-8-fr.html",
      "modules/module-9.html": "modules/module-9-fr.html",
      "modules/module-12.html": "modules/module-12-fr.html",
      "modules/module-13.html": "modules/module-13-fr.html",
      "modules/module-15.html": "modules/module-15-fr.html",
      "modules/module-29-slow-down-before-you-buy.html": "modules/module-29-slow-down-before-you-buy-fr.html",
      "modules/module-6.html": "modules/module-6-fr.html",
      "modules/module-27-inbox-spam.html": "modules/module-27-inbox-spam-fr.html"
    };
    document.addEventListener("click", function (event) {
      var link = event.target.closest ? event.target.closest("a[href]") : null;
      if (!link) return;
      if (link.classList.contains("lang-link")) {
        var language = (link.getAttribute("lang") || link.getAttribute("hreflang") || "en").toLowerCase().indexOf("fr") === 0 ? "fr" : "en";
        try { localStorage.setItem("dc-lang", language); } catch (e) {}
        return;
      }
      var preferred;
      try { preferred = localStorage.getItem("dc-lang"); } catch (e) {}
      if (preferred !== "fr") return;
      var target = new URL(link.href, location.href);
      if (target.origin !== root.origin || target.pathname.indexOf(root.pathname) !== 0) return;
      var relative = target.pathname.slice(root.pathname.length) || "index.html";
      if (french[relative]) {
        var translated = new URL(french[relative], root);
        translated.search = target.search;
        translated.hash = target.hash;
        link.href = translated.href;
      }
    });
  }());

  /* ---------- Anchor-scroll offset — clear the sticky header exactly -------
     Site-wide fix for S-DCC-ANCHOR-SCROLL-UX-001 (2026-07-26): the header's
     real height varies with viewport width (its toolbar wraps onto 2-3 rows
     on narrow screens, ~74px up to ~180px+), and with the A-/A/A+ text-size
     toggle. A fixed CSS scroll-padding-top (core.css) covers the common
     single-row case as a no-JS fallback; this measures the header for real
     and re-scrolls so every anchor target — any element with an id, any page
     that loads dcc.js — lands cleanly below it, no prior section visible. */
  (function () {
    var header = document.querySelector(".site-header");
    function headerOffset() {
      return (header ? Math.ceil(header.getBoundingClientRect().height) : 74) + 16;
    }
    function scrollToId(id, behavior) {
      var el = document.getElementById(id);
      if (!el) return false;
      var y = el.getBoundingClientRect().top + window.pageYOffset - headerOffset();
      window.scrollTo({ top: Math.max(y, 0), behavior: behavior || ((window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ? "auto" : "smooth") });
      return true;
    }
    function isSamePagePath(pathPart) {
      if (pathPart === "") return true; // bare "#id" link
      var destination = new URL(pathPart, location.href);
      return destination.origin === location.origin && destination.pathname === location.pathname;
    }
    // Clicking a nav/in-page anchor link: intercept and scroll with the real offset.
    document.addEventListener("click", function (e) {
      var a = e.target.closest ? e.target.closest("a[href*='#']") : null;
      if (!a) return;
      var href = a.getAttribute("href") || "";
      var hashIdx = href.indexOf("#");
      if (hashIdx === -1) return;
      var id = href.slice(hashIdx + 1);
      if (!id || !isSamePagePath(href.slice(0, hashIdx))) return;
      if (!document.getElementById(id)) return; // not a target on this page — let it navigate
      e.preventDefault();
      if (scrollToId(id)) {
        var target = document.getElementById(id);
        if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
        target.focus({ preventScroll: true });
        try { history.pushState(null, "", "#" + id); } catch (err) {}
      }
    });
    // Landing directly on a page with a #hash (cross-page link, bookmark, refresh).
    // The browser's own native fragment-scroll can fire after our correction
    // (timing varies by browser/load speed) and would silently undo it, so
    // re-apply a couple of times shortly after in case that happens.
    function fixInitialHash() {
      if (!location.hash) return;
      var id = decodeURIComponent(location.hash.slice(1));
      scrollToId(id, "auto");
      setTimeout(function () { scrollToId(id, "auto"); }, 100);
      setTimeout(function () { scrollToId(id, "auto"); }, 400);
    }
    if (document.readyState === "complete") fixInitialHash();
    else window.addEventListener("load", fixInitialHash);
  })();

  /* ---------- Text size (A− A A+) — class already set inline in <head> ---- */
  var SIZES = ["s", "m", "l", "xl"];
  function currentSize() {
    for (var i = 0; i < SIZES.length; i++) {
      if (doc.classList.contains("text-size-" + SIZES[i])) return SIZES[i];
    }
    return null; // default 19px, between s and m
  }
  function setSize(size) {
    SIZES.forEach(function (s) { doc.classList.remove("text-size-" + s); });
    if (size) doc.classList.add("text-size-" + size);
    try { localStorage.setItem("dccv2-text-size", size || ""); } catch (e) {}
    document.querySelectorAll("[data-text-size]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-text-size") === (size || "default") ? "true" : "false");
    });
  }
  document.querySelectorAll("[data-text-size]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var v = btn.getAttribute("data-text-size");
      setSize(v === "default" ? null : v);
    });
  });
  // Reflect stored state on the buttons at load
  (function () {
    var s = currentSize();
    document.querySelectorAll("[data-text-size]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-text-size") === (s || "default") ? "true" : "false");
    });
  })();

  /* ---------- Dark mode toggle -------------------------------------------- */
  try { var savedSize = localStorage.getItem("dccv2-text-size"); if (savedSize) setSize(savedSize); } catch (e) {}
  var themeBtn = document.querySelector("[data-theme-toggle]");
  function labelTheme() {
    if (!themeBtn) return;
    var dark = doc.getAttribute("data-theme") === "dark";
    themeBtn.textContent = dark
      ? (IS_FR ? "Mode clair" : "Light mode")
      : (IS_FR ? "Mode sombre" : "Dark mode");
    themeBtn.setAttribute("aria-pressed", dark ? "true" : "false");
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = doc.getAttribute("data-theme") === "dark" ? "light" : "dark";
      doc.setAttribute("data-theme", next);
      try { localStorage.setItem("dccv2-theme", next); } catch (e) {}
      labelTheme();
    });
    labelTheme();
  }

  /* ---------- Dyslexia-friendly font toggle --------------------------------
     Restored 2026-07-28: shipped under classic/ (js/accessibility.js,
     css/accessibility.css) but never carried over to this V2 root during
     the cutover. Same font asset (fonts/opendyslexic/, SIL OFL 1.1), same
     html.dyslexic-font class, same pattern as the dark-mode toggle above. */
  var dyslexicBtn = document.querySelector("[data-dyslexic-toggle]");
  var DYSLEXIC_KEY = "dccv2-dyslexic-font";
  function labelDyslexic() {
    if (!dyslexicBtn) return;
    var on = doc.classList.contains("dyslexic-font");
    dyslexicBtn.textContent = IS_FR ? "Police pour la dyslexie" : "Dyslexia-friendly font";
    dyslexicBtn.setAttribute("aria-pressed", on ? "true" : "false");
  }
  if (dyslexicBtn) {
    var dyslexicOn = false;
    try { dyslexicOn = localStorage.getItem(DYSLEXIC_KEY) === "1"; } catch (e) {}
    if (dyslexicOn) { doc.classList.add("dyslexic-font"); }
    dyslexicBtn.addEventListener("click", function () {
      var next = !doc.classList.contains("dyslexic-font");
      doc.classList.toggle("dyslexic-font", next);
      try { localStorage.setItem(DYSLEXIC_KEY, next ? "1" : "0"); } catch (e) {}
      labelDyslexic();
    });
    labelDyslexic();
  }

  /* ---------- Display-settings expander -----------------------------------
     The text-size / dark-mode / read-aloud controls collapse behind a gear
     toggle so they stay one tap away without dominating the sticky header. */
  var settingsToggle = document.querySelector("[data-settings-toggle]");
  var displaySettings = document.getElementById("display-settings");
  if (settingsToggle && displaySettings) {
    settingsToggle.addEventListener("click", function () {
      var open = displaySettings.hidden;
      displaySettings.hidden = !open;
      settingsToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key !== "Escape" || displaySettings.hidden) return;
      var active = document.activeElement;
      var returnFocus = active === settingsToggle || displaySettings.contains(active);
      displaySettings.hidden = true;
      settingsToggle.setAttribute("aria-expanded", "false");
      if (returnFocus) settingsToggle.focus();
    });
  }

  /* ---------- Small Wins — no-login micro-progression ---------------------
     Pages call DCC.smallWins(pageKey, totalSteps). Steps are recorded with
     DCC.winStep(pageKey, stepName). Bar + count update immediately. ------ */
  var SW_PREFIX = "dccv2-wins-";
  function winsFor(key) {
    try {
      var saved = JSON.parse(localStorage.getItem(SW_PREFIX + key));
      return Array.isArray(saved) ? saved.filter(function (step, index) {
        return typeof step === "string" && saved.indexOf(step) === index;
      }) : [];
    }
    catch (e) { return []; }
  }
  function renderWins(key, total) {
    var wins = winsFor(key);
    var fill = document.querySelector('[data-sw-fill="' + key + '"]');
    var count = document.querySelector('[data-sw-count="' + key + '"]');
    var pct = total > 0 ? Math.min(100, Math.round(wins.length / total * 100)) : 0;
    if (fill) fill.style.width = pct + "%";
    if (count) count.textContent = wins.length + (IS_FR ? " sur " : " of ") + total;
    return wins.length;
  }
  window.DCC = window.DCC || {};
  window.DCC.smallWins = renderWins;
  window.DCC.winStep = function (key, step, total) {
    var wins = winsFor(key);
    if (typeof step === "string" && step && wins.indexOf(step) === -1) {
      wins.push(step);
      try { localStorage.setItem(SW_PREFIX + key, JSON.stringify(wins)); } catch (e) {}
    }
    return renderWins(key, total);
  };
  window.DCC.winCount = function (key) { return winsFor(key).length; };

  /* ---------- Read aloud (Web Speech API) ---------------------------------
     Revision pass 2026-07-03 (note #8):
     · Voice tuned for hard-of-hearing listeners — en-CA preferred, slightly
       lower pitch (consonant clarity), slower-than-default base rate.
     · Speed control: Slower / Normal / Faster buttons ([data-read-rate]),
       remembered locally.
     · Read-along indicator: LIGHT BOLDING of the current word only —
       no highlight colour, no auto-scroll, no motion.
     Reads block-by-block through <main>; each block's words are wrapped in
     spans while it is being read, then its original HTML is restored. ---- */
  var readBtn = document.querySelector("[data-read-aloud]");
  if (readBtn) {
    var readLabel = readBtn.textContent;
    var RATES = { slow: 0.6, normal: 0.85, fast: 1.25 };
    var rateKey = "normal";
    try { rateKey = localStorage.getItem("dccv2-read-rate") || "normal"; } catch (e) {}
    if (!RATES[rateKey]) rateKey = "normal";

    function reflectRate() {
      document.querySelectorAll("[data-read-rate]").forEach(function (b) {
        b.setAttribute("aria-pressed", b.getAttribute("data-read-rate") === rateKey ? "true" : "false");
      });
    }
    document.querySelectorAll("[data-read-rate]").forEach(function (b) {
      b.addEventListener("click", function () {
        rateKey = b.getAttribute("data-read-rate");
        try { localStorage.setItem("dccv2-read-rate", rateKey); } catch (e) {}
        reflectRate();
        if (reading) { // apply the new speed right away, from the current block
          var i = queueIndex;
          stopReading();
          startReading(i);
        }
      });
    });
    reflectRate();

    /* Voice choice — honour a same-language system preference first, then
       prefer the project's vetted names and natural/neural voices. */
    var chosenVoice = null;
    // Named-voice preference (2026-07-28, spec beta-welcome-wizard-SPEC section 28.3):
    // Clara is this project's own vetted Canadian voice (en-CA neural), chosen
    // deliberately over Ava here even though Ava was picked for the welcome video --
    // the video is a 39s one-off where naturalness won; read-aloud is the everyday
    // voice of a Canadian product running for many minutes, where the accent match
    // compounds and matters more. Do not "harmonise" this to Ava.
    var NAME_PREFS = IS_FR ? ["sylvie", "amelie", "amélie"] : ["clara"];
    function score(v) {
      var s = 0, lang = (v.lang || "").toLowerCase(), name = (v.name || "");
      var wantExact = IS_FR ? "fr-ca" : "en-ca";
      var wantPrefix = IS_FR ? "fr" : "en";
      var nameLower = name.toLowerCase();
      var isNamed = false;
      var isNatural = /natural|neural|online/i.test(name);

      /* HARD LANGUAGE GATE (2026-08-05) — a voice that does not speak this
         page's language is DISQUALIFIED outright, never merely down-ranked.
         Before this gate, the /natural|neural|online/ bonus below was
         language-independent, so on a French page an English neural voice
         scored 25 (+1 localService) with no French voice present — a passing
         score — and was then handed French text to read. That is the
         "pretty bad sounding French" Aaron reported. A wrong-language voice
         is never an acceptable near-miss on a bilingual Canadian product;
         speaking nothing is better than speaking French in an English voice. */
      if (lang.indexOf(wantPrefix) !== 0) return 0;

      for (var i = 0; i < NAME_PREFS.length; i++) {
        if (nameLower.indexOf(NAME_PREFS[i]) !== -1) { isNamed = true; s += 50; break; }
      }
      var isExactRegion = lang === wantExact;
      /* RI-011 5th variant (2026-08-29): v.default used to add +100, dwarfing
         every other signal, and an exact-region voice that was NOT also the
         OS default scored 0 below and was excluded outright. On Windows the
         systemwide TTS default is almost always an old legacy voice (e.g.
         "Microsoft David"), so it won by default-flag alone regardless of
         region -- while a genuinely correct-region voice (e.g. "Microsoft
         Richard - English (Canada)") never qualified at all. Lowered to a
         tiebreaker, well below the exact-region bonus, and exact-region is
         now its own acceptability path below. */
      if (v.default) s += 15;
      if (isExactRegion) s += 40;
      else s += 20; // right language, different region (e.g. fr-FR on a fr-CA page)
      if (isNatural) s += 25; // raised above the generic-language bonus: quality outranks a near-miss locale
      if (v.localService) s += 1; // network-stutter resilience only; no longer favours the robotic offline legacy voices
      /* A same-language label alone does not make a legacy voice acceptable
         -- but an exact region match (the actual target locale) always does.
         Otherwise an explicitly assigned robotic voice bypasses the guarded
         no-voice path just as effectively as the old OS-default fallback. */
      return (v.default || isNamed || isNatural || isExactRegion) ? s : 0;
    }
    // Quiet "Reading with: X" line -- tells the listener what was picked instead of
    // staying silent about a system whose quality genuinely varies by device. Same
    // tell-the-user-what-is-happening posture as the confidence quiz and the wizard
    // identification step (spec section 28.3).
    var voiceStatus = null;
    /* Single creation path for voiceStatus (2026-08-16, RI-011 4th recurrence) —
       both the success path (reflectVoiceStatus) and the no-voice path
       (noAcceptableVoice) MUST go through this so the element always exists by
       the time either one writes to it. The prior bug was exactly this: the
       success path created it inline and the no-voice path only checked
       `if (voiceStatus)`, so the no-voice message silently never rendered when
       that path ran first. Routing every write through one function forecloses
       that shape of bug here — no call site can "forget" to create it. */
    function ensureVoiceStatus() {
      if (!voiceStatus) {
        voiceStatus = document.createElement("p");
        voiceStatus.className = "dcc-read-voice-status";
        voiceStatus.style.cssText = "font-size:var(--font-size-sm);color:var(--color-text-light);margin:var(--space-2) 0 0;";
        if (readBtn.parentNode) { readBtn.parentNode.insertBefore(voiceStatus, readBtn.nextSibling); }
      }
      return voiceStatus;
    }
    function friendlyVoiceLabel(v) {
      var name = (v.name || "").toLowerCase();
      for (var i = 0; i < NAME_PREFS.length; i++) {
        if (name.indexOf(NAME_PREFS[i]) !== -1) {
          return NAME_PREFS[i].charAt(0).toUpperCase() + NAME_PREFS[i].slice(1) + (IS_FR ? " (Canadienne)" : " (Canadian)");
        }
      }
      var lang = (v.lang || "").toLowerCase();
      if (lang === (IS_FR ? "fr-ca" : "en-ca")) { return v.name + (IS_FR ? " (Canadienne)" : " (Canadian)"); }
      // Neither our named voice nor an exact en-CA/fr-CA match: this is
      // whatever generic voice the device happens to expose (e.g. a raw
      // Windows SAPI name like "Microsoft David - English (United States)").
      // Never surface that raw OS label -- wrong locale framing for a
      // Canadian product, and the bracketed country code reads as a glitch.
      return IS_FR ? "la voix de votre appareil" : "your device's voice";
    }
    function reflectVoiceStatus() {
      if (!chosenVoice) { return; }
      ensureVoiceStatus().textContent = (IS_FR ? "Lecture avec : " : "Reading with: ") + friendlyVoiceLabel(chosenVoice);
    }
    function pickVoice() {
      if (!("speechSynthesis" in window)) return;
      var voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return;
      voices.sort(function (a, b) { return score(b) - score(a); });
      if (score(voices[0]) > 0) { chosenVoice = voices[0]; reflectVoiceStatus(); }
    }
    if ("speechSynthesis" in window) {
      pickVoice();
      window.speechSynthesis.onvoiceschanged = pickVoice;
    }

    /* Icons/symbols (✓, ⏱, etc.) are already marked aria-hidden="true" for
       real screen readers — this read-aloud engine is a distinct, simpler
       "read me the words" feature, not a full accessibility screen reader,
       but it should honour the same hidden marking so it never speaks a
       bare symbol between sentences. */
    function isAriaHidden(node) {
      return node.nodeType === 1 && node.getAttribute && node.getAttribute("aria-hidden") === "true";
    }

    /* Text actually spoken for a block — same aria-hidden skip as wrapWords,
       so utterance text and word-highlight offsets stay in lockstep. */
    function speakableText(el) {
      var parts = [];
      function walk(node) {
        if (node.nodeType === 3) { parts.push(node.nodeValue); }
        else if (node.nodeType === 1) {
          if (isAriaHidden(node)) return;
          Array.prototype.slice.call(node.childNodes).forEach(walk);
        }
      }
      walk(el);
      return parts.join("");
    }

    /* Wrap every word of a block in a span, preserving inner markup.
       Returns the spans in reading order (matches speakableText order). */
    function wrapWords(el) {
      var spans = [], offset = 0;
      function walk(node) {
        if (node.nodeType === 3) {
          var text = node.nodeValue;
          var frag = document.createDocumentFragment();
          var re = /\S+/g, m, last = 0;
          while ((m = re.exec(text)) !== null) {
            if (m.index > last) frag.appendChild(document.createTextNode(text.slice(last, m.index)));
            var sp = document.createElement("span");
            sp.className = "ra-word";
            sp.textContent = m[0];
            sp.dataset.raOffset = offset + m.index;
            spans.push(sp);
            frag.appendChild(sp);
            last = m.index + m[0].length;
          }
          if (last < text.length) frag.appendChild(document.createTextNode(text.slice(last)));
          offset += text.length;
          node.parentNode.replaceChild(frag, node);
        } else if (node.nodeType === 1) {
          if (isAriaHidden(node)) return;
          Array.prototype.slice.call(node.childNodes).forEach(walk);
        }
      }
      Array.prototype.slice.call(el.childNodes).forEach(walk);
      return spans;
    }

    var reading = false, queue = [], queueIndex = 0;
    var activeEl = null, activeHTML = "", activeSpans = [];

    function restoreActive() {
      if (activeEl) { activeEl.innerHTML = activeHTML; activeEl = null; activeSpans = []; }
    }
    function stopReading() {
      reading = false;
      window.speechSynthesis && window.speechSynthesis.cancel();
      restoreActive();
      readBtn.setAttribute("aria-pressed", "false");
      // Label matches the discoverable top-of-page control's static markup
      // (S-DCC-READALOUD-DISCRETE-UX-001, 2026-07-29) so it reads the same
      // whether this is the first render or a reset-after-stop.
      readBtn.textContent = readLabel;
    }
    function buildQueue() {
      var nodes = document.querySelectorAll("main h1, main h2, main h3, main p, main .choices button, main .mailrow");
      return Array.prototype.filter.call(nodes, function (n) {
        return n.textContent.trim() && !n.closest("[hidden]") && n.offsetParent !== null;
      });
    }
    function speakBlock(i) {
      if (!reading || i >= queue.length) { stopReading(); return; }
      queueIndex = i;
      restoreActive();
      activeEl = queue[i];
      activeHTML = activeEl.innerHTML;
      var text = speakableText(activeEl);
      activeSpans = wrapWords(activeEl);

      /* Keep the block being read in view — smooth and block-level (never per
         word), so it works hands-free or on a big screen for a group. Skip the
         very first block so we do not yank the page away from the top. */
      try { if (i > 0) activeEl.scrollIntoView({ behavior: "smooth", block: "center" }); } catch (e) {}

      /* Defence in depth (2026-08-05): beginSpeaking() is the guarded entry
         point, but the block-to-block chain re-enters here directly. If a
         voice ever went missing mid-read, the old code silently dropped
         u.voice and the OS default finished the page. Refuse instead. */
      if (!chosenVoice) { noAcceptableVoice(); return; }

      var u = new SpeechSynthesisUtterance(text);
      u.lang = IS_FR ? "fr-CA" : "en-CA";
      u.voice = chosenVoice;
      u.rate = RATES[rateKey];
      u.pitch = 0.85; // slightly lower pitch — clearer for age-related hearing loss
      u.onboundary = function (ev) {
        if (ev.name && ev.name !== "word") return;
        var current = null;
        for (var k = 0; k < activeSpans.length; k++) {
          if (Number(activeSpans[k].dataset.raOffset) <= ev.charIndex) current = activeSpans[k];
          else break;
        }
        activeSpans.forEach(function (sp) { sp.classList.remove("current"); });
        if (current) current.classList.add("current");
      };
      u.onend = function () {
        if (reading) speakBlock(i + 1);
      };
      window.speechSynthesis.speak(u);
    }
    function startReading(fromIndex) {
      reading = true;
      readBtn.setAttribute("aria-pressed", "true");
      readBtn.textContent = IS_FR ? "Arrêter la lecture" : "Stop reading";
      queue = buildQueue();
      window.speechSynthesis.cancel();
      beginSpeaking(fromIndex, 8);
    }
    /* Some browsers fire onvoiceschanged late, or not at all, before the
       first click — if that races a click, chosenVoice stays null and
       speech silently falls back to the OS's raw default voice (the
       robotic one this heuristic exists to avoid). Retry pickVoice() a
       few times, up to ~400ms, before giving up and speaking with
       whatever's available. */
    /* REFUSE-TO-SPEAK GUARD (2026-08-05) — replaces "give up and speak with
       whatever's available". Previously, once attemptsLeft hit 0 this fell
       straight through to speakBlock() with chosenVoice still null; speakBlock
       only sets u.voice when a voice exists, so the OS default read the page —
       silently, with no message, no log, and nothing for Aaron to notice. That
       is the catastrophic-fallback he asked to be made impossible, and it
       recurred the same day the retry mitigation shipped (95d687b).
       A bounded retry cannot fix the no-suitable-voice-installed case at all:
       waiting longer never conjures a French voice onto a device without one.
       So the fallback is now removed rather than lengthened. */
    function noAcceptableVoice() {
      stopReading();
      var msg = IS_FR
        ? "La lecture à voix haute est en pause : cet appareil n’a pas encore la voix canadienne que nous utilisons. Nous préférons nous taire plutôt que de vous lire avec une voix robotisée."
        : "Read aloud is paused: this device does not have the Canadian voice we use yet. We would rather stay quiet than read to you in a robotic voice.";
      ensureVoiceStatus().textContent = msg;
      readBtn.textContent = IS_FR ? "Lecture à voix haute en pause" : "Read aloud paused";
      console.warn("[DCC] read aloud: no acceptable voice on this device");
    }

    function beginSpeaking(fromIndex, attemptsLeft) {
      if (!reading) return; // stopped while we were waiting for a voice
      if (!chosenVoice) {
        if (attemptsLeft > 0) {
          pickVoice();
          if (!chosenVoice) {
            setTimeout(function () { beginSpeaking(fromIndex, attemptsLeft - 1); }, 50);
            return;
          }
        } else {
          noAcceptableVoice(); // never speak with the OS default
          return;
        }
      }
      speakBlock(Math.min(fromIndex || 0, Math.max(queue.length - 1, 0)));
    }
    readBtn.addEventListener("click", function () {
      if (!("speechSynthesis" in window)) {
        readBtn.textContent = IS_FR
          ? "La lecture à voix haute n’est pas offerte dans ce navigateur"
          : "Read aloud is not available in this browser";
        return;
      }
      if (reading) { stopReading(); return; }
      startReading(0);
    });
  }

  /* ---------- External-link framing ----------------------------------------
     Every off-site link opens in a new tab and says so, in words, so nobody
     is silently taken away from the site mid-lesson. Runs on every page so
     generated module content is covered without hand-editing 29 files. */
  var extLinks = document.querySelectorAll('a[href^="http"]');
  for (var li = 0; li < extLinks.length; li++) {
    var extA = extLinks[li];
    if (extA.hostname === window.location.hostname) continue;
    extA.setAttribute("target", "_blank");
    var relParts = (extA.getAttribute("rel") || "").split(/\s+/).filter(Boolean);
    if (relParts.indexOf("noopener") === -1) relParts.push("noopener");
    if (relParts.indexOf("noreferrer") === -1) relParts.push("noreferrer");
    extA.setAttribute("rel", relParts.join(" "));
    if (!extA.querySelector(".ext-note")) {
      var extNote = document.createElement("span");
      extNote.className = "ext-note";
      extNote.textContent = IS_FR ? " (s’ouvre dans un nouvel onglet)" : " (opens in a new tab)";
      extA.appendChild(extNote);
    }
  }
})();
