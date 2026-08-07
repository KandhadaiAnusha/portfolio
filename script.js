/* Anusha Kandhadai — Portfolio interactions */
(function () {
  "use strict";

  const isStatic = new URLSearchParams(location.search).has("static");
  if (isStatic) document.documentElement.classList.add("static-mode");
  const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches || isStatic;

  /* ---------- Nav: scrolled state ---------- */
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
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
    if (e.key === "Escape") {
      e.preventDefault();
      setMenu(false);
      return;
    }
    if (e.key === "Tab") {
      const links = menuLinks();
      const first = links[0];
      const last = links[links.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  /* ---------- Active nav link ---------- */
  const sections = [...document.querySelectorAll("section[id]")];
  const navLinks = [...document.querySelectorAll(".nav-links a")];
  const linkFor = (id) => navLinks.find((a) => a.getAttribute("href") === "#" + id);
  const sectionObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.remove("active"));
        const link = linkFor(entry.target.id);
        if (link) link.classList.add("active");
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((s) => sectionObserver.observe(s));

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if (prefersReducedMotion) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            const delay = Math.min(i * 70, 350);
            el.style.transitionDelay = `${delay}ms`;
            el.classList.add("in");
            // Clear the stagger delay once the reveal lands so hover
            // transitions on cards aren't lagged by it.
            setTimeout(() => { el.style.transitionDelay = ""; }, delay + 950);
            revealObserver.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
    );
    reveals.forEach((el) => revealObserver.observe(el));
  }

  /* ---------- Rotating role ---------- */
  const rotator = document.getElementById("roleRotator");
  if (rotator && !prefersReducedMotion) {
    const roles = [...rotator.querySelectorAll(".role")];
    let idx = 0;
    setInterval(() => {
      const current = roles[idx];
      idx = (idx + 1) % roles.length;
      const next = roles[idx];
      current.classList.remove("is-active");
      current.classList.add("is-leaving");
      next.classList.remove("is-leaving");
      next.classList.add("is-active");
      setTimeout(() => current.classList.remove("is-leaving"), 700);
    }, 2800);
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll(".count");
  const runCounter = (el) => {
    const target = parseInt(el.dataset.count, 10);
    if (prefersReducedMotion) { el.textContent = target; return; }
    const duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target);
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

  /* ---------- Cursor spotlight (desktop only) ---------- */
  const spotlight = document.querySelector(".spotlight");
  if (spotlight && !prefersReducedMotion && matchMedia("(pointer: fine)").matches) {
    let raf = null;
    window.addEventListener("mousemove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        spotlight.style.setProperty("--mx", e.clientX + "px");
        spotlight.style.setProperty("--my", e.clientY + "px");
        raf = null;
      });
    }, { passive: true });
  }

  /* ---------- Footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
