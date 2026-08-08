/* ============================================================
   Hero avatar — layered portrait cutout with a waving hand.
   Progressive enhancement over a static <img> inside
   [data-hero-avatar] (the no-JS fallback).

   Assets (assets/avatar/):
     neutral.webp    resting portrait (in the HTML)
     wave-body.webp  wave portrait, raised hand removed
     wave-hand.webp  the raised hand, swings from the elbow

   Behavior:
   - Load: neutral portrait (already in the markup).
   - Wave layers fetch after the portrait loads; triggers arm only
     once they are decoded, so the swap can never flash blank.
   - First scroll while the hero is on screen (or a tap on her):
     wave art crossfades in, the hand swings, then settles back.
   ============================================================ */
(function () {
  "use strict";

  const base = (window.HERO_AVATAR && window.HERO_AVATAR.base) || "assets/avatar/";
  const mount = document.querySelector("[data-hero-avatar]");
  if (!mount) return;

  const isStatic = new URLSearchParams(location.search).has("static");
  const rmq = window.matchMedia("(prefers-reduced-motion: reduce)");

  mount.classList.add("hero-avatar");
  if (isStatic) return; // static mode: just the portrait

  /* ---------- Wave state ---------- */
  const wave = () => {
    if (mount.classList.contains("is-waving")) return;
    mount.classList.add("is-waving");
    /* fade-in 0.24s + hand swing 1.8s + a short hold, then settle back.
       Read the media query live so an OS-level toggle mid-session can't
       desync this timeout from the CSS animation. */
    setTimeout(
      () => mount.classList.remove("is-waving"),
      rmq.matches ? 1400 : 2450
    );
  };

  const heroVisible = () => {
    const r = mount.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  };

  /* Arm the triggers only after both wave frames are decoded. The scroll
     listener stays armed until a scroll happens while the hero is on
     screen — an anchor jump or scroll restoration with the hero off
     screen must not consume the one wave. */
  let armed = false;
  const arm = () => {
    if (armed) return;
    armed = true;
    const onScroll = () => {
      if (window.scrollY > 40 && heroVisible()) {
        wave();
        window.removeEventListener("scroll", onScroll);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    mount.addEventListener("click", wave);
  };

  /* ---------- Build the wave layer after the portrait loads ---------- */
  let built = false;
  const buildWave = () => {
    if (built) return;
    built = true;
    const layer = document.createElement("div");
    layer.className = "ha-wave";
    layer.setAttribute("aria-hidden", "true");
    layer.innerHTML =
      `<img class="ha-hand" src="${base}wave-hand.webp" alt="" width="1024" height="1024" />` +
      `<img class="ha-body" src="${base}wave-body.webp" alt="" width="1024" height="1024" />`;
    mount.appendChild(layer);
    /* Arm once both frames have loaded. (Not img.decode() — browsers may
       queue that indefinitely for hidden tabs, which would leave the
       wave permanently unarmed.) */
    const whenLoaded = (im) =>
      new Promise((resolve) => {
        if (im.complete) return resolve();
        im.addEventListener("load", resolve, { once: true });
        im.addEventListener("error", resolve, { once: true });
      });
    const frames = Array.from(layer.querySelectorAll("img"));
    Promise.all(frames.map(whenLoaded)).then(arm);
  };

  const portrait = mount.querySelector("img");
  if (!portrait || portrait.complete) {
    buildWave();
  } else {
    portrait.addEventListener("load", buildWave, { once: true });
    portrait.addEventListener("error", buildWave, { once: true });
  }
})();
