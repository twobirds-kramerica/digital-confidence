/* ============================================================================
   DCC Static Self-Help Guide (Zero server, zero cost, collects nothing)
   ----------------------------------------------------------------------------
   Provides immediate, plain-language troubleshooting and lesson routing
   directly inside the page without calling any external API, storing any
   queries, or pointing to any personal email or support inbox.
   No em-dashes. Canadian English.
   ========================================================================== */
(function () {
  "use strict";

  if (window.__dccHelpGuideLoaded) { return; }
  window.__dccHelpGuideLoaded = true;

  var BASE = (function () {
    if (document.currentScript && document.currentScript.src) {
      return document.currentScript.src.replace(/js\/help-guide\.js(?:\?.*)?$/, "");
    }
    return "";
  })();

  var TOPICS = [
    {
      id: "popup",
      label: "Scary pop-up or virus warning",
      keywords: ["popup", "pop-up", "virus", "infected", "alarm", "flashing", "apple support", "microsoft", "warning", "frozen screen"],
      title: "Fake virus pop-up or loud screen alarm",
      summary: "Real security alerts do not fill your whole screen with alarms or tell you to call a phone number. You have not broken your device.",
      steps: [
        "Stop and take your fingers off the screen. Do not tap any button inside the warning.",
        "Press your Home button once (or swipe up from the very bottom edge on newer phones and tablets).",
        "If the warning comes back when you open your browser, close that single tab without tapping anything inside it."
      ],
      links: [
        { text: "Open Module 1: The Escape Hatch", href: "modules/module-1.html" },
        { text: "Try 5-minute scam practice", href: "scam-defence-helper.html" }
      ]
    },
    {
      id: "scam",
      label: "Suspicious text, email, or CRA call",
      keywords: ["scam", "phishing", "text", "sms", "email", "cra", "tax", "bank", "rbc", "td", "bmo", "scotia", "cibc", "canada post", "package", "link", "fraud"],
      title: "Suspicious text, email, or phone call",
      summary: "Scammers create fake urgency about taxes, bank locks, or missed parcels to rush you into tapping a link.",
      steps: [
        "Do not reply, do not tap any links, and do not call any phone number inside the message.",
        "Hang up if it is a threatening phone call. The CRA and real banks do not threaten arrest or ask for gift cards.",
        "Check for yourself by opening a fresh browser window and typing your bank's address, or calling the number on the back of your bank card."
      ],
      links: [
        { text: "Open Module 2: The Security Shield", href: "modules/module-2.html" },
        { text: "Try 5-minute scam practice", href: "scam-defence-helper.html" }
      ]
    },
    {
      id: "password",
      label: "Forgot a password or locked out",
      keywords: ["password", "passcode", "forgot", "locked", "face id", "touch id", "fingerprint", "2fa", "two-factor", "login", "sign in"],
      title: "Forgotten password or account lock-out",
      summary: "Forgetting a password is completely normal. Never pay anyone online to unlock an account.",
      steps: [
        "On your iPhone or iPad, check the Passwords app (or Settings, then Passwords) using your Face ID, fingerprint, or device passcode.",
        "If you still need a reset, look for 'Forgot password?' only on the real website or app you typed yourself.",
        "Never share a 6-digit verification code from a text message with anyone who calls or messages you."
      ],
      links: [
        { text: "Open Module 3: Passwords and Biometrics", href: "modules/module-3.html" },
        { text: "Open Tech Glossary", href: "glossary.html" }
      ]
    },
    {
      id: "frozen",
      label: "Screen froze or internet stopped",
      keywords: ["froze", "frozen", "stuck", "wifi", "wi-fi", "internet", "dinosaur", "offline", "not working", "slow", "restart"],
      title: "Screen frozen or internet connection lost",
      summary: "A frozen app or sudden 'no internet' message almost never means your device is broken.",
      steps: [
        "Press your Home button (or swipe up from the bottom) to leave the frozen app.",
        "If the screen still does not respond, turn the device off and back on again using the power button.",
        "If websites will not load, check that Wi-Fi is switched on in Settings, or wait 15 minutes in case your neighbourhood internet is briefly out."
      ],
      links: [
        { text: "Open Module 1: The Escape Hatch", href: "modules/module-1.html" },
        { text: "Open Troubleshooting lesson", href: "modules/module-25-outage-detection.html" }
      ]
    },
    {
      id: "code",
      label: "Someone asked for gift cards or a code",
      keywords: ["gift card", "itunes", "google play", "bitcoin", "wire", "grandchild", "grandson", "granddaughter", "code", "6-digit", "etransfer", "e-transfer", "money"],
      title: "Requests for gift cards, wire transfers, or codes",
      summary: "No legitimate government office, bank, police service, or relative's lawyer ever accepts gift cards or asks for your secret 6-digit text code.",
      steps: [
        "Stop immediately and hang up or close the chat.",
        "If someone claimed to be a grandchild or relative in trouble, phone them directly at the number you already have saved.",
        "If you already shared a bank password or bought gift cards, call your bank using the number on the back of your card right away, and report to the Canadian Anti-Fraud Centre at 1-888-495-8501."
      ],
      links: [
        { text: "Open Module 2: The Security Shield", href: "modules/module-2.html" },
        { text: "Open Banking safety lesson", href: "modules/module-6.html" }
      ]
    },
    {
      id: "human",
      label: "I want to talk to a real person",
      keywords: ["real person", "human", "call", "phone", "library", "help", "support", "talk", "volunteer", "211", "connected canadians"],
      title: "Free live Canadian help by phone or in person",
      summary: "This website does not offer live one-on-one phone or email support, but free trusted Canadian organisations do.",
      steps: [
        "Connected Canadians offers free one-on-one phone and online tech sessions for Canadian seniors: call 1-877-304-5813.",
        "Dial 2-1-1 anywhere in Canada to ask about free digital literacy help at your local public library or community centre.",
        "If you suspect fraud or lost money, call your bank using the number on your card and report to the Canadian Anti-Fraud Centre at 1-888-495-8501."
      ],
      links: [
        { text: "Open Canadian Support Directory", href: "support-directory.html" },
        { text: "See Frequently Asked Questions", href: "faq.html" }
      ]
    },
    {
      id: "videocall",
      label: "Video calling family or doctor",
      keywords: ["video", "facetime", "zoom", "meet", "doctor", "telehealth", "grandkids", "grandchildren", "camera", "microphone"],
      title: "Video calls with family or telehealth appointments",
      summary: "Seeing family or joining a virtual doctor visit works step by step with no rush.",
      steps: [
        "Check that your device is connected to Wi-Fi and the volume is turned up.",
        "For family calls, choose one app you both have (FaceTime on Apple devices, or WhatsApp / Google Meet across Apple and Android).",
        "For virtual doctor visits, test your camera and audio 10 minutes early using the clinic's official link."
      ],
      links: [
        { text: "Open Module 8: Video calls with family", href: "modules/module-8.html" },
        { text: "Open Module 15: Telehealth appointments", href: "modules/module-15.html" }
      ]
    },
    {
      id: "banking",
      label: "Online banking and e-Transfers",
      keywords: ["banking", "e-transfer", "etransfer", "bill", "balance", "interac", "cheque", "deposit"],
      title: "Online banking and Interac e-Transfer safety",
      summary: "Online banking from your home Wi-Fi is safe when you go straight to your bank's own app or official website.",
      steps: [
        "Only sign in using your bank's official app from the App Store or Google Play, or by typing your bank's real website address yourself.",
        "Once an e-Transfer has been deposited, it cannot be cancelled by the sender. Watch out for fake deposit texts asking you to sign in through a link.",
        "Always sign out when finished if you share the computer or tablet with anyone else."
      ],
      links: [
        { text: "Open Module 6: Online banking, safely", href: "modules/module-6.html" },
        { text: "Open Module 29: Slow down before you buy", href: "modules/module-29-slow-down-before-you-buy.html" }
      ]
    }
  ];

  function resolveHref(rel) {
    return BASE ? BASE + rel : rel;
  }

  function findTopic(query) {
    var q = (query || "").toLowerCase().trim();
    if (!q) { return null; }
    var best = null;
    var bestScore = 0;
    var words = q.split(/\s+/).filter(function (w) { return w.length >= 2; });
    TOPICS.forEach(function (t) {
      var score = 0;
      t.keywords.forEach(function (kw) {
        if (q.indexOf(kw) !== -1) { score += 4; }
        else {
          words.forEach(function (w) {
            if (kw.indexOf(w) !== -1) { score += 1; }
          });
        }
      });
      if (t.title.toLowerCase().indexOf(q) !== -1) { score += 3; }
      if (score > bestScore) {
        bestScore = score;
        best = t;
      }
    });
    return best;
  }

  function renderAnswer(box, topic, fallbackQuery) {
    box.innerHTML = "";
    if (!topic) {
      var h = document.createElement("h3");
      h.textContent = "We did not find an exact offline match" + (fallbackQuery ? " for \"" + fallbackQuery + "\"" : "");
      box.appendChild(h);
      var p = document.createElement("p");
      p.textContent = "Try one of the quick buttons above, browse the Tech Glossary for a word, or check the Canadian Support Directory for free phone help from a real person.";
      box.appendChild(p);
      var links = document.createElement("div");
      links.className = "dcc-help-links";
      [
        { text: "Browse FAQ", href: "faq.html" },
        { text: "Open Tech Glossary", href: "glossary.html" },
        { text: "Get live phone help (2-1-1 / Connected Canadians)", href: "support-directory.html" }
      ].forEach(function (item) {
        var a = document.createElement("a");
        a.className = "btn btn-secondary";
        a.href = resolveHref(item.href);
        a.textContent = item.text;
        links.appendChild(a);
      });
      box.appendChild(links);
      box.hidden = false;
      return;
    }

    var title = document.createElement("h3");
    title.textContent = topic.title;
    box.appendChild(title);

    var sum = document.createElement("p");
    sum.textContent = topic.summary;
    box.appendChild(sum);

    var ol = document.createElement("ol");
    ol.className = "dcc-help-steps";
    topic.steps.forEach(function (step) {
      var li = document.createElement("li");
      li.textContent = step;
      ol.appendChild(li);
    });
    box.appendChild(ol);

    var linkRow = document.createElement("div");
    linkRow.className = "dcc-help-links";
    topic.links.forEach(function (item, idx) {
      var a = document.createElement("a");
      a.className = idx === 0 ? "btn btn-primary" : "btn btn-secondary";
      a.href = resolveHref(item.href);
      a.textContent = item.text;
      linkRow.appendChild(a);
    });
    box.appendChild(linkRow);
    box.hidden = false;
  }

  function mountGuide(container) {
    var answerBox = container.querySelector("[data-help-answer]");
    var promptsBox = container.querySelector("[data-help-prompts]");
    var form = container.querySelector("[data-help-form]");
    var input = container.querySelector("[data-help-input]");
    if (!answerBox || !promptsBox) { return; }

    var buttons = [];
    TOPICS.slice(0, 6).forEach(function (topic) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "dcc-help-prompt-btn";
      btn.textContent = topic.label;
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", function () {
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        btn.setAttribute("aria-pressed", "true");
        renderAnswer(answerBox, topic);
      });
      buttons.push(btn);
      promptsBox.appendChild(btn);
    });

    if (form && input) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        buttons.forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
        var q = input.value.trim();
        if (!q) {
          answerBox.hidden = true;
          return;
        }
        renderAnswer(answerBox, findTopic(q), q);
      });
    }
  }

  function boot() {
    document.querySelectorAll("[data-dcc-help-guide]").forEach(mountGuide);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
