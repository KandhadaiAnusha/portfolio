/* Anusha Kandhadai — Portfolio · "The Strategy Brief" */
(function () {
  "use strict";

  const isStatic = new URLSearchParams(location.search).has("static");
  if (isStatic) document.documentElement.classList.add("static-mode");
  const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches || isStatic;

  /* ---------- Contour-line canvas (the terrain of ambiguity) ---------- */
  const canvas = document.getElementById("contours");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, raf = null, running = false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      ctx.lineWidth = 1;
      const lines = 16;
      for (let i = 0; i < lines; i++) {
        const y0 = ((i + 0.5) / lines) * h;
        const fade = 1 - Math.abs(i / lines - 0.45) * 1.4;
        ctx.strokeStyle = `rgba(11, 61, 56, ${0.16 * Math.max(fade, 0.15)})`;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 7) {
          const y =
            y0 +
            26 * Math.sin(x * 0.0042 + t * 0.00028 + i * 0.85) +
            12 * Math.sin(x * 0.011 - t * 0.00042 + i * 1.4) +
            5 * Math.sin(x * 0.023 + t * 0.0006 + i * 2.1);
          x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    };

    const loop = (t) => {
      draw(t);
      if (running) raf = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener("resize", () => { resize(); if (!running) draw(0); });

    if (prefersReducedMotion) {
      draw(0);
    } else {
      // Only animate while the cover is on screen.
      const coverWatch = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !running) {
            running = true;
            raf = requestAnimationFrame(loop);
          } else if (!entry.isIntersecting && running) {
            running = false;
            if (raf) cancelAnimationFrame(raf);
          }
        });
      });
      coverWatch.observe(canvas);
    }
  }

  /* ---------- SVG draw-on (red pen) ---------- */
  const drawPaths = [...document.querySelectorAll("svg .draw")];
  if (!prefersReducedMotion) {
    drawPaths.forEach((p) => {
      const L = p.getTotalLength();
      p.style.strokeDasharray = L;
      p.style.strokeDashoffset = L;
    });
    const svgs = [...new Set(drawPaths.map((p) => p.closest("svg")))];
    const drawObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.querySelectorAll(".draw").forEach((p, i) => {
            setTimeout(() => { p.style.strokeDashoffset = 0; }, i * 260);
          });
          drawObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.4 }
    );
    svgs.forEach((s) => drawObserver.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll(".reveal, .reveal-stamp");
  if (prefersReducedMotion) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    // Stagger the cover's own reveals on load.
    document.querySelectorAll(".cover .reveal").forEach((el, i) => {
      el.style.transitionDelay = `${i * 130}ms`;
      setTimeout(() => { el.style.transitionDelay = ""; }, i * 130 + 1000);
    });
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Counters ---------- */
  const counters = document.querySelectorAll(".count");
  const runCounter = (el) => {
    const target = parseInt(el.dataset.count, 10);
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / 1300, 1);
      el.textContent = Math.round((1 - Math.pow(1 - p, 3)) * target);
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if (prefersReducedMotion) {
    counters.forEach((c) => { c.textContent = c.dataset.count; });
  } else {
    const counterObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            counterObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.6 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  }

  /* ---------- 2×2 dots → exhibits ---------- */
  document.querySelectorAll(".dot[data-target]").forEach((dot) => {
    dot.addEventListener("click", () => {
      const target = document.getElementById(dot.dataset.target);
      if (!target) return;
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "start" });
      target.style.outline = "2.5px solid var(--red)";
      target.style.outlineOffset = "6px";
      setTimeout(() => { target.style.outline = ""; target.style.outlineOffset = ""; }, 1600);
    });
  });

  /* ---------- Case operating model ---------- */
  const methodShell = document.querySelector(".method-scroll-shell");
  const methodSteps = [...document.querySelectorAll("[data-method-step]")];
  const methodPanels = [...document.querySelectorAll("[data-method-panel]")];
  const methodTrackFill = document.getElementById("methodTrackFill");
  const methodActiveIndex = document.getElementById("methodActiveIndex");
  const methodActiveCount = document.getElementById("methodActiveCount");
  let activeMethodStep = 0;

  const setMethodStage = (index) => {
    const next = Math.max(0, Math.min(index, methodSteps.length - 1));
    activeMethodStep = next;

    methodSteps.forEach((step, i) => {
      const active = i === next;
      step.classList.toggle("is-active", active);
      step.classList.toggle("is-complete", i < next);
      step.setAttribute("aria-selected", String(active));
      step.tabIndex = active ? 0 : -1;
    });

    methodPanels.forEach((panel, i) => {
      const active = i === next;
      panel.hidden = !active;
      panel.classList.toggle("is-active", active);
    });

    const label = String(next + 1).padStart(2, "0");
    if (methodActiveIndex) methodActiveIndex.textContent = label;
    if (methodActiveCount) methodActiveCount.textContent = label;
  };

  const scrollToMethodStage = (index) => {
    setMethodStage(index);
    if (!methodShell || prefersReducedMotion) return;
    const start = window.scrollY + methodShell.getBoundingClientRect().top;
    const distance = Math.max(methodShell.offsetHeight - window.innerHeight, 0);
    const progress = index === 0 ? 0 : (index + 0.08) / methodSteps.length;
    window.scrollTo({ top: start + distance * progress, behavior: "smooth" });
  };

  methodSteps.forEach((step, index) => {
    step.addEventListener("click", () => scrollToMethodStage(index));
    step.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const delta = event.key === "ArrowRight" ? 1 : -1;
      const next = (index + delta + methodSteps.length) % methodSteps.length;
      methodSteps[next].focus();
      scrollToMethodStage(next);
    });
  });

  const updateMethodOnScroll = () => {
    if (!methodShell || prefersReducedMotion) return;
    const rect = methodShell.getBoundingClientRect();
    const distance = methodShell.offsetHeight - window.innerHeight;
    const progress = distance > 0 ? Math.max(0, Math.min(-rect.top / distance, 1)) : 0;
    const index = Math.min(methodSteps.length - 1, Math.floor(progress * methodSteps.length));
    if (index !== activeMethodStep) setMethodStage(index);
    if (methodTrackFill) methodTrackFill.style.width = `${Math.min(progress * 125, 100)}%`;
  };

  if (methodSteps.length) setMethodStage(0);

  /* ---------- Progress bar ---------- */
  const progress = document.getElementById("progress");
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && max > 0) {
      progress.style.transform = `scaleX(${Math.min(window.scrollY / max, 1)})`;
    }
    updateMethodOnScroll();
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Active nav ---------- */
  const navLinks = [...document.querySelectorAll(".mast-nav a")];
  const secObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.remove("active"));
        const link = navLinks.find((a) => a.getAttribute("href") === "#" + entry.target.id);
        if (link) link.classList.add("active");
      });
    },
    { rootMargin: "-30% 0px -60% 0px" }
  );
  document.querySelectorAll("section[id]").forEach((s) => secObserver.observe(s));

  /* ---------- Mobile menu (with focus management) ---------- */
  const burger = document.getElementById("navBurger");
  const menu = document.getElementById("mobileMenu");
  const menuLinks = () => [...menu.querySelectorAll("a")];
  const setMenu = (open) => {
    burger.classList.toggle("open", open);
    menu.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    menu.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      const first = menuLinks()[0];
      if (first) first.focus();
    } else {
      burger.focus();
    }
  };
  burger.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => {
    if (!menu.classList.contains("open")) return;
    if (e.key === "Escape") { e.preventDefault(); setMenu(false); return; }
    if (e.key === "Tab") {
      const links = menuLinks();
      const first = links[0], last = links[links.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- GSAP seasoning (optional enhancement) ---------- */
  if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
    gsap.registerPlugin(ScrollTrigger);

    // 2×2 dots pop in together like a partner placing all the magnets at once.
    gsap.from(".dot .dot-mark", {
      scale: 0,
      duration: 0.6,
      ease: "back.out(2.2)",
      scrollTrigger: { trigger: ".matrix-stage", start: "top 70%" },
    });

    // Contours drift slightly slower than the page (paper depth).
    gsap.to(".contours", {
      yPercent: 18,
      ease: "none",
      scrollTrigger: { trigger: ".cover", start: "top top", end: "bottom top", scrub: true },
    });

    // Stamp gets a tiny press on scroll back past it.
    gsap.to(".stamp", {
      rotate: -6,
      ease: "none",
      scrollTrigger: { trigger: ".cover", start: "top top", end: "40% top", scrub: true },
    });

    // Sticky notes drift apart subtly as you scroll through them.
    gsap.to(".sticky-row", {
      y: -14,
      ease: "none",
      scrollTrigger: { trigger: ".numbers", start: "top bottom", end: "bottom top", scrub: true },
    });
  }
})();
