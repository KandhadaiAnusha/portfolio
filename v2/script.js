/* Anusha Kandhadai — Portfolio v2 interactions */
(function () {
  "use strict";

  const isStatic = new URLSearchParams(location.search).has("static");
  if (isStatic) document.documentElement.classList.add("static-mode");
  const prefersReducedMotion =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches || isStatic;

  /* ---------- Split hero name into animated letters ---------- */
  document.querySelectorAll(".hero-line").forEach((line, li) => {
    const text = line.dataset.text || line.textContent;
    line.textContent = "";
    [...text].forEach((ch, i) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.style.setProperty("--ci", li * 7 + i);
      s.textContent = ch;
      line.appendChild(s);
    });
  });

  /* ---------- Typewriter roles ---------- */
  const ROLES = [
    "PRODUCT MANAGER",
    "TECHNOLOGY CONSULTANT",
    "INTEGRATION ARCHITECT",
    "MBA @ CORNELL TECH",
  ];
  const typed = document.getElementById("typed");
  if (typed) {
    if (prefersReducedMotion) {
      typed.textContent = ROLES[0];
    } else {
      let ri = 0, ci = 0, deleting = false;
      const tick = () => {
        const word = ROLES[ri];
        if (!deleting) {
          ci++;
          typed.textContent = word.slice(0, ci);
          if (ci === word.length) {
            deleting = true;
            setTimeout(tick, 1700);
            return;
          }
          setTimeout(tick, 65 + Math.random() * 55);
        } else {
          ci--;
          typed.textContent = word.slice(0, ci);
          if (ci === 0) {
            deleting = false;
            ri = (ri + 1) % ROLES.length;
            setTimeout(tick, 350);
            return;
          }
          setTimeout(tick, 32);
        }
      };
      setTimeout(tick, 1300);
    }
  }

  /* ---------- Nav scrolled + progress bar ---------- */
  const nav = document.getElementById("nav");
  const progress = document.getElementById("progress");
  const onScroll = () => {
    nav.classList.toggle("scrolled", window.scrollY > 30);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress && max > 0) {
      progress.style.transform = `scaleX(${Math.min(window.scrollY / max, 1)})`;
    }
  };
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
  const secObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.remove("active"));
        const link = navLinks.find((a) => a.getAttribute("href") === "#" + entry.target.id);
        if (link) link.classList.add("active");
      });
    },
    { rootMargin: "-40% 0px -55% 0px" }
  );
  sections.forEach((s) => secObserver.observe(s));

  /* ---------- Scroll reveal (staggered) ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if (prefersReducedMotion) {
    reveals.forEach((el) => el.classList.add("in"));
  } else {
    const revObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            revObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -50px 0px" }
    );
    reveals.forEach((el) => revObserver.observe(el));
  }

  /* ---------- Cursor glow + card hover position ---------- */
  if (!prefersReducedMotion && matchMedia("(pointer: fine)").matches) {
    const glow = document.getElementById("cursorGlow");
    let raf = null;
    window.addEventListener("mousemove", (e) => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        if (glow) {
          glow.style.left = e.clientX + "px";
          glow.style.top = e.clientY + "px";
        }
        raf = null;
      });
    }, { passive: true });

    document.querySelectorAll(".spec").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        card.style.setProperty("--hx", ((e.clientX - r.left) / r.width) * 100 + "%");
        card.style.setProperty("--hy", ((e.clientY - r.top) / r.height) * 100 + "%");
      });
    });
  }

  /* ---------- Footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
})();
