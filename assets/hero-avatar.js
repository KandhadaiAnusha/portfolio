/* ============================================================
   Hero avatar — layered portrait cutout with a waving hand.
   Renders into any element with [data-hero-avatar].

   Assets (assets/avatar/):
     neutral.webp    resting portrait
     wave-body.webp  wave portrait, raised hand removed
     wave-hand.webp  the raised hand, swings from the elbow

   Behavior:
   - Load: neutral portrait.
   - First scroll (or a tap on her): switches to the wave art and
     the hand swings, then settles back to neutral.
   ============================================================ */
(function () {
  "use strict";

  const base = (window.HERO_AVATAR && window.HERO_AVATAR.base) || "assets/avatar/";
  const mount = document.querySelector("[data-hero-avatar]");
  if (!mount) return;

  const isStatic = new URLSearchParams(location.search).has("static");
  const reducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches || isStatic;

  mount.classList.add("hero-avatar");
  mount.innerHTML = `
    <div class="ha-stage">
      <img class="ha-frame ha-neutral" src="${base}neutral.webp" alt="Portrait of Anusha Kandhadai" fetchpriority="high" />
      <div class="ha-wave" aria-hidden="true">
        <img class="ha-hand" src="${base}wave-hand.webp" alt="" />
        <img class="ha-body" src="${base}wave-body.webp" alt="" />
      </div>
    </div>`;

  const stage = mount.querySelector(".ha-stage");

  /* ---------- Wave: on first scroll, replayable with a tap ---------- */
  let waveOff = null;
  const wave = () => {
    if (stage.classList.contains("is-waving")) return;
    stage.classList.add("is-waving");
    clearTimeout(waveOff);
    /* fade-in 0.24s + hand swing 1.8s + a short hold, then settle back */
    waveOff = setTimeout(
      () => stage.classList.remove("is-waving"),
      reducedMotion ? 1400 : 2450
    );
  };

  if (!isStatic) {
    const onFirstScroll = () => {
      if (window.scrollY > 40) {
        wave();
        window.removeEventListener("scroll", onFirstScroll);
      }
    };
    window.addEventListener("scroll", onFirstScroll, { passive: true });
    stage.addEventListener("click", wave);
  }
})();
