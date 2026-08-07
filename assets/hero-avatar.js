/* ============================================================
   Inline hero avatar — shared by v2 & v3.
   Renders into any element with [data-hero-avatar].
   Config: window.HERO_AVATAR = { base, caption: {title, text, ctaHref, ctaText} }

   Behavior:
   - Load: neutral portrait fades in with the hero.
   - Idle > 5s: blinks every 5s.
   - First scroll: waves, smiles, shows an intro caption near her.
   - Caption auto-dismisses after a few seconds; she stays smiling.
   ============================================================ */
(function () {
  "use strict";

  const cfg = window.HERO_AVATAR || {};
  const base = cfg.base || "../assets/character/";
  const FRAMES = {
    neutral: base + "neutral.webp",
    blink: base + "blink.webp",
    smile: base + "smile.webp",
    wave: base + "wave.webp",
  };

  const mount = document.querySelector("[data-hero-avatar]");
  if (!mount) return;

  const isStatic = new URLSearchParams(location.search).has("static");
  const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches || isStatic;

  mount.classList.add("hero-avatar");

  // A forwards-filled transform animation never truly returns to a plain
  // `none` transform (browsers resolve it to an identity matrix instead),
  // which keeps this element acting as a containing block for any
  // position:fixed descendant (our mobile caption toast). Drop the
  // animation once it's done so that quirk goes away for the rest of the
  // page's life — well before the caption can ever open.
  if (isStatic || prefersReducedMotion) {
    mount.classList.add("ha-settled");
  } else {
    mount.addEventListener("animationend", function onIntroEnd(e) {
      if (e.animationName === "haIntro") {
        mount.classList.add("ha-settled");
        mount.removeEventListener("animationend", onIntroEnd);
      }
    });
  }

  mount.innerHTML = `
    <div class="hero-avatar-frame">
      <img class="ha-active" data-frame="neutral" src="${FRAMES.neutral}" alt="Illustrated portrait of Anusha Kandhadai" />
      <img data-frame="blink" alt="" aria-hidden="true" />
      <img data-frame="smile" alt="" aria-hidden="true" />
      <img data-frame="wave" alt="" aria-hidden="true" />
    </div>
    <div class="hero-avatar-caption" role="status" aria-live="polite">
      <strong></strong>
      <p></p>
    </div>`;

  const caption = cfg.caption || {};
  mount.querySelector(".hero-avatar-caption strong").textContent =
    caption.title || "Hi, I'm Anusha \u{1F44B}";
  const captionP = mount.querySelector(".hero-avatar-caption p");
  captionP.textContent = caption.text || "Welcome to my portfolio.";
  if (caption.ctaHref) {
    const a = document.createElement("a");
    a.href = caption.ctaHref;
    a.textContent = caption.ctaText || "Take a look →";
    captionP.appendChild(document.createTextNode(" "));
    captionP.appendChild(a);
  }

  const imgs = {};
  mount.querySelectorAll(".hero-avatar-frame img").forEach((img) => {
    imgs[img.dataset.frame] = img;
  });
  // Preload frames not shown initially.
  Object.keys(FRAMES).forEach((name) => {
    if (imgs[name].src) return;
    imgs[name].src = FRAMES[name];
  });

  let current = "neutral";
  const setFrame = (name) => {
    if (current === name || !imgs[name]) return;
    imgs[current].classList.remove("ha-active");
    imgs[name].classList.add("ha-active");
    current = name;
  };

  const captionEl = mount.querySelector(".hero-avatar-caption");
  let captionTimer = null;
  const openCaption = (autoHideMs) => {
    mount.classList.add("caption-open");
    clearTimeout(captionTimer);
    if (autoHideMs) captionTimer = setTimeout(closeCaption, autoHideMs);
  };
  const closeCaption = () => {
    mount.classList.remove("caption-open");
    clearTimeout(captionTimer);
  };

  let waveTimer = null;
  const wave = (thenSmile) => {
    setFrame("wave");
    if (!prefersReducedMotion) mount.classList.add("is-waving");
    clearTimeout(waveTimer);
    waveTimer = setTimeout(() => {
      mount.classList.remove("is-waving");
      setFrame(thenSmile ? "smile" : "neutral");
    }, prefersReducedMotion ? 1000 : 1800);
  };

  let greeted = false;
  const greet = () => {
    if (greeted) return;
    greeted = true;
    wave(true);
    openCaption(8000);
  };

  /* ---------- Idle blink ---------- */
  let lastActivity = Date.now();
  const markActive = () => { lastActivity = Date.now(); };
  ["mousemove", "keydown", "touchstart", "wheel"].forEach((ev) =>
    window.addEventListener(ev, markActive, { passive: true })
  );

  let blinkBack = null;
  if (!isStatic) {
    setInterval(() => {
      if (mount.classList.contains("is-waving")) return;
      if (Date.now() - lastActivity < 5000) return;
      const before = current === "smile" ? "smile" : "neutral";
      setFrame("blink");
      clearTimeout(blinkBack);
      blinkBack = setTimeout(() => setFrame(before), 160);
    }, 5000);
  }

  /* ---------- Trigger: first scroll ---------- */
  if (!isStatic) {
    const onFirstScroll = () => {
      if (window.scrollY > 40) {
        greet();
        window.removeEventListener("scroll", onFirstScroll);
      }
    };
    window.addEventListener("scroll", onFirstScroll, { passive: true });
  } else {
    setFrame("smile");
    openCaption(0);
  }
})();
