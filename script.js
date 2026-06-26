(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const encode = (obj) =>
    btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const decode = (str) => {
    try {
      str = str.replace(/-/g, "+").replace(/_/g, "/");
      return JSON.parse(decodeURIComponent(escape(atob(str))));
    } catch (e) { return null; }
  };

  (function glyphs() {
    const wrap = $("hearts");
    const set = ["♡", "❦", "✦"];
    const N = 14;
    for (let i = 0; i < N; i++) {
      const s = document.createElement("span");
      s.textContent = set[Math.floor(Math.random() * set.length)];
      s.style.left = Math.random() * 100 + "vw";
      s.style.fontSize = 12 + Math.random() * 14 + "px";
      s.style.animationDuration = 11 + Math.random() * 10 + "s";
      s.style.animationDelay = -Math.random() * 20 + "s";
      wrap.appendChild(s);
    }
  })();

  function show(id) {
    document.querySelectorAll(".card").forEach((c) => (c.hidden = true));
    const el = $(id);
    el.hidden = false;
    el.style.animation = "none";
    el.offsetHeight;
    el.style.animation = "";
  }

  const params = new URLSearchParams(location.search);
  const data = params.has("d") ? decode(params.get("d")) : null;

  if (data && data.to) {
    runRecipient(data);
  } else {
    runBuilder();
  }

  function runBuilder() {
    show("builder");

    const form = $("builderForm");
    const result = $("result");

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const payload = {
        from: $("fromName").value.trim(),
        to: $("toName").value.trim() || "you",
        q: $("question").value.trim() || "Will you go out with me?",
        m: $("message").value.trim(),
      };
      const link = location.origin + location.pathname + "?d=" + encode(payload);

      $("linkOutput").value = link;
      $("previewBtn").href = link;
      result.hidden = false;
      result.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    $("copyBtn").addEventListener("click", async () => {
      const link = $("linkOutput").value;
      try {
        await navigator.clipboard.writeText(link);
      } catch {
        const inp = $("linkOutput");
        inp.select(); document.execCommand("copy");
      }
      const btn = $("copyBtn");
      btn.textContent = "Copied";
      setTimeout(() => (btn.textContent = "Copy"), 1800);
    });

    $("editBtn").addEventListener("click", () => {
      result.hidden = true;
      $("toName").focus();
    });
  }

  function runRecipient(d) {
    const name = (d.to || "you").slice(0, 40);
    const from = (d.from || "").slice(0, 40);
    const question = (d.q || "Will you go out with me?").slice(0, 140);
    const message =
      (d.m || "From the moment we met, you've stayed on my mind. So I made this small place, just to ask you something.").slice(0, 320);

    $("makeOwn").hidden = false;

    show("screenEnvelope");
    $("greetName").textContent = name;
    $("messageText").textContent = message;
    $("signLine").textContent = from ? "yours, " + from : "";
    $("questionText").textContent = question;
    $("yayName").textContent = name;
    $("yesMessage").textContent = from
      ? "You've just made " + from + " very happy."
      : "You've just made someone very happy.";

    const env = $("envelope");
    env.addEventListener("click", () => {
      env.classList.add("open");
      setTimeout(() => show("screenMessage"), 820);
    });

    $("toQuestionBtn").addEventListener("click", () => show("screenQuestion"));
    setupQuestion();
    setupDate(name, from);

    const replay = () => {
      $("envelope").classList.remove("open");
      resetNoBtn();
      show("screenEnvelope");
    };
    $("replayBtn").addEventListener("click", replay);
    $("replayBtn2").addEventListener("click", replay);
  }

  const noTexts = [
    "No", "Are you certain?", "Truly?", "Reconsider?",
    "Is that final?", "Take a moment…", "You may regret this",
    "A second thought?", "Please?", "One more chance?",
    "My heart, though…", "Surely not.", "Won't you?",
    "Last chance.", "…is that a yes?",
  ];
  let noIndex = 0;
  let yesScale = 1;

  function setupQuestion() {
    const yes = $("yesBtn");
    const no = $("noBtn");
    const eyebrow = $("bigEmoji");

    const dodge = () => {
      noIndex++;
      yesScale = Math.min(yesScale + 0.16, 2.4);
      yes.style.transform = "scale(" + yesScale + ")";
      yes.style.zIndex = 5;

      if (noIndex < noTexts.length) no.textContent = noTexts[noIndex];
      eyebrow.textContent = noIndex < 4 ? "So," : "well,";

      const noScale = Math.max(1 - noIndex * 0.08, 0.32);
      no.style.transform = "scale(" + noScale + ")";

      if (noIndex >= noTexts.length) {
        no.style.transition = "transform .4s, opacity .4s";
        no.style.transform = "scale(0)";
        no.style.opacity = "0";
        no.style.pointerEvents = "none";
        return;
      }

      const stage = $("stage").getBoundingClientRect();
      const maxX = Math.max(stage.width - 130, 40);
      const x = (Math.random() - 0.5) * maxX;
      const y = (Math.random() - 0.5) * 76;
      no.style.position = "relative";
      no.style.left = x + "px";
      no.style.top = y + "px";
    };

    no.addEventListener("mouseenter", dodge);
    no.addEventListener("click", (e) => { e.preventDefault(); dodge(); });
    no.addEventListener("touchstart", (e) => { e.preventDefault(); dodge(); }, { passive: false });

    yes.addEventListener("click", () => {
      celebrate();
      show("screenYes");
    });
  }

  function resetNoBtn() {
    const no = $("noBtn");
    const yes = $("yesBtn");
    noIndex = 0; yesScale = 1;
    no.textContent = "No";
    no.style.cssText = "";
    yes.style.transform = "";
    $("bigEmoji").textContent = "So,";
  }

  function setupDate(name, from) {
    const dateInput = $("dateInput");
    const timeInput = $("timeInput");

    const today = new Date();
    const tomorrow = new Date(today.getTime() + 86400000);
    const iso = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    dateInput.min = iso(today);
    dateInput.value = iso(tomorrow);

    $("toDateBtn").addEventListener("click", () => show("screenDate"));

    $("confirmDateBtn").addEventListener("click", () => {
      if (!dateInput.value) { dateInput.focus(); return; }
      const [y, m, dd] = dateInput.value.split("-").map(Number);
      const [hh, mm] = (timeInput.value || "19:00").split(":").map(Number);
      const start = new Date(y, m - 1, dd, hh, mm);

      $("whenText").textContent = start.toLocaleDateString(undefined, {
        weekday: "long", day: "numeric", month: "long", year: "numeric",
      }) + " · " + start.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });

      const title = from ? "A date with " + from : "Our date";
      const details = (name ? name + " and " + (from || "someone") : "We") + " are going out. ❦";
      $("gcalBtn").href = gcalUrl(title, details, start);

      celebrate();
      show("screenDone");
    });
  }

  function pad(n) { return (n < 10 ? "0" : "") + n; }

  function gcalUrl(title, details, start) {
    const end = new Date(start.getTime() + 2 * 3600 * 1000);
    const fmt = (d) =>
      d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) +
      "T" + pad(d.getHours()) + pad(d.getMinutes()) + "00";
    return "https://calendar.google.com/calendar/render?action=TEMPLATE" +
      "&text=" + encodeURIComponent(title) +
      "&dates=" + fmt(start) + "/" + fmt(end) +
      "&details=" + encodeURIComponent(details);
  }

  function celebrate() {
    const canvas = $("confetti");
    const ctx = canvas.getContext("2d");
    const DPR = window.devicePixelRatio || 1;
    canvas.width = innerWidth * DPR;
    canvas.height = innerHeight * DPR;
    ctx.scale(DPR, DPR);

    const colors = ["#8c2f4a", "#b08642", "#efd0d3", "#6f2239", "#f7efe7"];
    const pieces = [];
    for (let i = 0; i < 130; i++) {
      pieces.push({
        x: Math.random() * innerWidth,
        y: -20 - Math.random() * innerHeight,
        r: 4 + Math.random() * 6,
        c: colors[(Math.random() * colors.length) | 0],
        vx: (Math.random() - 0.5) * 2.4,
        vy: 1.8 + Math.random() * 3.4,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.26,
        heart: Math.random() < 0.4,
      });
    }

    let frames = 0;
    (function frame() {
      frames++;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      pieces.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vy += 0.035;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        if (p.heart) {
          ctx.font = p.r * 2.4 + "px serif";
          ctx.fillText("❦", -p.r, p.r);
        } else {
          ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.55);
        }
        ctx.restore();
      });
      if (frames < 300) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })();
  }
})();
