/* ============================================================================
   DCC v2 lesson-page behaviour (Sprint V2-2 shell).
   Quiz feedback, no-login checklist progress (reuses the Small Wins store in
   dcc.js), and the "Send this lesson" copy-link. No accounts, no tracking:
   everything stays in this browser. Load AFTER dcc.js.
   ========================================================================== */
(function () {
  "use strict";

  var IS_FR = (document.documentElement.getAttribute("lang") || "en").toLowerCase().indexOf("fr") === 0;

  /* ---------- Quiz: reveal feedback on the chosen answer ------------------- */
  document.querySelectorAll(".quiz-q").forEach(function (q) {
    var correct = q.getAttribute("data-correct");
    var fb = q.querySelector(".quiz-fb");
    var opts = q.querySelectorAll(".quiz-opt");
    opts.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var right = btn.getAttribute("data-answer") === correct;
        if (btn.getAttribute("aria-disabled") === "true") return;
        opts.forEach(function (b) { b.setAttribute("aria-disabled", "true"); });
        btn.classList.add(right ? "chosen-right" : "chosen-wrong");
        if (fb) {
          fb.textContent = right
            ? (fb.getAttribute("data-right") || (IS_FR ? "C’est exact." : "That is right."))
            : (fb.getAttribute("data-wrong") || (IS_FR ? "Pas tout à fait. Relisez la section ci-dessus." : "Not quite. Have another read above."));
          fb.classList.add("show", right ? "good" : "try");
        }
      });
    });
  });

  /* ---------- Checklist: persist each tick to the Small Wins store --------- */
  var list = document.querySelector("[data-checklist]");
  if (list && window.DCC) {
    var key = list.getAttribute("data-checklist");
    var boxes = list.querySelectorAll('input[type="checkbox"]');
    var total = boxes.length;
    var saved = [];
    try { saved = JSON.parse(localStorage.getItem("dccv2-wins-" + key) || "[]"); } catch (e) { saved = []; }
    if (!Array.isArray(saved)) saved = [];
    boxes.forEach(function (box) {
      if (box.id && saved.indexOf(box.id) !== -1) {
        box.checked = true;
      }
      box.addEventListener("change", function () {
        if (!box.id) return;
        if (box.checked && window.DCC.winStep) {
          window.DCC.winStep(key, box.id, total);
        } else if (!box.checked) {
          try {
            var cur = JSON.parse(localStorage.getItem("dccv2-wins-" + key) || "[]");
            if (!Array.isArray(cur)) cur = [];
            cur = cur.filter(function (item, idx) {
              return typeof item === "string" && cur.indexOf(item) === idx && item !== box.id;
            });
            localStorage.setItem("dccv2-wins-" + key, JSON.stringify(cur));
            if (window.DCC.smallWins) { window.DCC.smallWins(key, total); }
          } catch (e) {}
        }
      });
    });
    if (window.DCC.smallWins) window.DCC.smallWins(key, total);
  }

  /* ---------- Send this lesson: copy the page link (no share API) ---------- */
  var copyBtn = document.querySelector("[data-copy-link]");
  if (copyBtn) {
    var doneMsg = document.querySelector("[data-copy-done]");
    if (doneMsg) doneMsg.setAttribute("role", "status");
    copyBtn.addEventListener("click", function () {
      var url = window.location.href;
      function shown() {
        var f = document.querySelector("[data-copy-field]");
        if (f) f.hidden = true;
        if (doneMsg) {
          doneMsg.textContent = IS_FR
            ? "Lien copié. Collez-le dans un texto ou un courriel."
            : "Copied. Paste it into a text or email.";
          doneMsg.hidden = false;
        }
        copyBtn.textContent = IS_FR ? "Lien copié" : "Link copied";
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(shown, fallback);
      } else {
        fallback();
      }
      function fallback() {
        // Clipboard access was unavailable: offer a visible field for manual copying.
        var f = document.querySelector("[data-copy-field]");
        if (f) {
          f.classList.remove("visually-hidden");
          f.classList.add("btn", "btn-secondary");
          f.hidden = false;
          f.value = url;
          f.focus();
          f.select();
        }
        if (doneMsg) {
          doneMsg.textContent = IS_FR
            ? "Copiez le lien sélectionné, puis collez-le dans un texto ou un courriel."
            : "Copy the selected link, then paste it into a text or email.";
          doneMsg.hidden = false;
        }
        copyBtn.textContent = IS_FR ? "Réessayer de copier le lien" : "Try copying the link again";
      }
    });
  }
})();
