/* ============================================================
   Hero avatar wave state machine.

   The SVG (portrait + arm) is in the markup, so no-JS visitors
   get the resting portrait. This only drives the wave:

   - Scrolling while she is on screen raises the arm; it waves,
     then HOLDS the raised pose.
   - Once she scrolls fully out of view, the arm resets (unseen)
     and re-arms, so scrolling back to her waves again.
   - Clicking her replays the wave too.
   ============================================================ */
(function () {
  "use strict";

  const mount = document.querySelector("[data-hero-avatar]");
  if (!mount) return;

  const isStatic = new URLSearchParams(location.search).has("static");
  mount.classList.add("hero-avatar");

  let waving = false;
  let ratio = 1;
  let scrolled = false;

  const start = () => {
    if (waving) return;
    waving = true;
    mount.classList.add("is-waving");
  };

  const reset = () => {
    if (!waving) return;
    waving = false;
    mount.classList.remove("is-waving");
    /* Flush the removal so re-adding the class restarts the
       animation rather than continuing the finished one. */
    void mount.getBoundingClientRect();
  };

  if (isStatic) {
    start();
    return;
  }

  /* Wave once the user has scrolled at all AND she is properly in view. */
  const maybeWave = () => {
    if (scrolled && ratio >= 0.4) start();
  };

  /* The observer both resets her (once she is completely gone) and
     re-triggers the wave when she comes back. Re-entry has to be driven
     from here, not from the scroll handler: the observer updates
     asynchronously, so a scroll event that brings her back on screen
     still sees the stale off-screen state. */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(
      (entries) => {
        const e = entries[entries.length - 1];
        ratio = e.intersectionRatio;
        if (!e.isIntersecting) reset();
        else maybeWave();
      },
      { threshold: [0, 0.4] }
    ).observe(mount);
  }

  window.addEventListener(
    "scroll",
    () => {
      if (window.scrollY > 40) {
        scrolled = true;
        maybeWave();
      }
    },
    { passive: true }
  );

  mount.addEventListener("click", start);
})();
