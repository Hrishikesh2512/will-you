/* =========================================================
   Will You? — a little site she can't say no to 💕
   One page, two modes:
     • no data in URL  -> Builder (you make the link)
     • ?d=<payload>    -> Recipient (she opens the experience)
   ========================================================= */

(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);

  /* ---------- Unicode-safe base64 (so names/emoji survive) ---------- */
  const encode = (obj) =>
    btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const decode = (str) => {
    try {
      str = str.replace(/-/g, "+").replace(/_/g, "/");
      return JSON.parse(decodeURIComponent(escape(atob(str))));
    } catch (e) { return null; }
  };

  /* ---------- floating hearts background ---------- */
  (function hearts() {
    const wrap = $("hearts");
    const glyphs = ["💖", "💕", "💗", "💞", "💓", "🌸", "✨", "💘"];
    const N = 18;
    for (let i = 0; i < N; i++) {
      const s = document.createElement("span");
      s.textContent = glyphs[Math.floor(Math.random() * glyphs.length)];
      s.style.left = Math.random() * 100 + "vw";
      s.style.fontSize = 14 + Math.random() * 26 + "px";
      s.style.animationDuration = 7 + Math.random() * 9 + "s";
      s.style.animationDelay = -Math.random() * 16 + "s";
      wrap.appendChild(s);
    }
  })();

  /* ---------- tiny screen router ---------- */
  function show(id) {
    document.querySelectorAll(".card").forEach((c) => (c.hidden = true));
    const el = $(id);
    el.hidden = false;
    // retrigger entrance animation
    el.style.animation = "none";
    el.offsetHeight; // reflow
    el.style.animation = "";
  }

  /* ===================================================================
     MODE DETECTION
     =================================================================== */
  const params = new URLSearchParams(location.search);
  const data = params.has("d") ? decode(params.get("d")) : null;

  if (data && data.to) {
    runRecipient(data);
  } else {
    runBuilder();
  }

  /* ===================================================================
     BUILDER MODE
     =================================================================== */
  function runBuilder() {
    show("builder");
    $("footText").textContent = "made with 💕 — your message stays in the link, nothing is stored";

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
      btn.textContent = "Copied! ✓";
      setTimeout(() => (btn.textContent = "Copy"), 1800);
    });

    $("editBtn").addEventListener("click", () => {
      result.hidden = true;
      $("toName").focus();
    });
  }

  /* ===================================================================
     RECIPIENT MODE
     =================================================================== */
  function runRecipient(d) {
    const name = (d.to || "you").slice(0, 40);
    const from = (d.from || "").slice(0, 40);
    const question = (d.q || "Will you go out with me?").slice(0, 140);
    const message =
      (d.m || "From the moment I met you, you've been on my mind. So I built a whole little world just to ask you something…").slice(0, 320);

    // let recipients spin up their own
    $("makeOwn").hidden = false;

    // --- Step 1: envelope ---
    show("screenEnvelope");
    $("greetName").textContent = name;
    $("messageText").textContent = message;
    $("signLine").textContent = from ? "— " + from + " 💌" : "";
    $("questionText").textContent = question;
    $("yayName").textContent = name;
    $("yesMessage").textContent = from
      ? `You just made ${from} the happiest person alive 💞`
      : "You just made someone the happiest person alive 💞";

    const env = $("envelope");
    env.addEventListener("click", () => {
      env.classList.add("open");
      setTimeout(() => show("screenMessage"), 850);
    });

    // --- Step 2: message -> question ---
    $("toQuestionBtn").addEventListener("click", () => show("screenQuestion"));

    // --- Step 3: the question (the fun part) ---
    setupQuestion();

    // --- Step 4 reached on Yes ---
    $("replayBtn").addEventListener("click", () => {
      $("envelope").classList.remove("open");
      resetNoBtn();
      show("screenEnvelope");
    });
  }

  /* ---------- the dodging "No" button ---------- */
  const noTexts = [
    "No", "Are you sure?", "Really sure?", "Think again! 🙈",
    "Last chance…", "Surely not?", "You might regret this!",
    "Give it another thought 🥺", "Please? 🥹", "Pretty please?",
    "Don't be so cold ❄️", "My heart can't take it 💔",
    "I'll be sad forever 😭", "Is that final??", "Okay fine… jk no 😤",
  ];
  let noIndex = 0;
  let yesScale = 1;

  function setupQuestion() {
    const yes = $("yesBtn");
    const no = $("noBtn");
    const choices = $("choices");

    const dodge = () => {
      noIndex++;
      // grow yes, shrink no
      yesScale = Math.min(yesScale + 0.18, 2.6);
      yes.style.transform = `scale(${yesScale})`;
      yes.style.zIndex = 5;

      if (noIndex < noTexts.length) {
        no.textContent = noTexts[noIndex];
      }

      // shrink the No button as it loses confidence
      const noScale = Math.max(1 - noIndex * 0.08, 0.35);
      no.style.transform = `scale(${noScale})`;

      // after a while it just gives up
      if (noIndex >= noTexts.length) {
        no.style.transition = "transform .4s, opacity .4s";
        no.style.transform = "scale(0)";
        no.style.opacity = "0";
        no.style.pointerEvents = "none";
        $("bigEmoji").textContent = "🥹";
        return;
      }

      // teleport somewhere nearby & playful
      const stage = $("stage").getBoundingClientRect();
      const maxX = Math.max(stage.width - 130, 40);
      const x = (Math.random() - 0.5) * maxX;
      const y = (Math.random() - 0.5) * 80;
      no.style.position = "relative";
      no.style.left = x + "px";
      no.style.top = y + "px";

      // swap the emoji for extra guilt-trip
      const faces = ["🥺", "🙏", "😣", "🥹", "😢", "😭", "🫠"];
      $("bigEmoji").textContent = faces[noIndex % faces.length];
    };

    // run away on hover (desktop) and on tap/click (mobile)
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
    $("bigEmoji").textContent = "🥺";
  }

  /* ---------- confetti 🎉 ---------- */
  function celebrate() {
    const canvas = $("confetti");
    const ctx = canvas.getContext("2d");
    const DPR = window.devicePixelRatio || 1;
    canvas.width = innerWidth * DPR;
    canvas.height = innerHeight * DPR;
    ctx.scale(DPR, DPR);

    const colors = ["#ff4f8b", "#ff9bc4", "#c98bff", "#ffd86b", "#7be0c8", "#fff"];
    const pieces = [];
    for (let i = 0; i < 160; i++) {
      pieces.push({
        x: Math.random() * innerWidth,
        y: -20 - Math.random() * innerHeight,
        r: 5 + Math.random() * 7,
        c: colors[(Math.random() * colors.length) | 0],
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 4,
        rot: Math.random() * Math.PI,
        vr: (Math.random() - 0.5) * 0.3,
        shape: Math.random() < 0.35 ? "heart" : "rect",
      });
    }

    let frames = 0;
    (function frame() {
      frames++;
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      pieces.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.vy += 0.04;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.c;
        if (p.shape === "heart") {
          ctx.font = p.r * 2 + "px serif";
          ctx.fillText("❤", -p.r, p.r);
        } else {
          ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 0.6);
        }
        ctx.restore();
      });
      if (frames < 320) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, innerWidth, innerHeight);
    })();
  }
})();
