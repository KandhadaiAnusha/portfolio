# Anusha Kandhadai — Portfolio

A portfolio for product management and consulting roles — in **two designs**:

| Version | URL | Look |
|---|---|---|
| **v1 — Editorial** | `/` (root) | Dark ink + warm gold, Fraunces serif, floating pill nav, impact metrics, sector-tagged case studies |
| **v2 — Neon** | `/v2/` | Near-black + violet glows, huge Archivo display type, typewriter roles, numbered work list, tech-stack marquee (inspired by redoyanulhaque.me) |
| **v3 — Strategy Brief** | `/v3/` | Warm paper + red pen. The site *is* a consulting document: stamped cover, executive summary, an interactive 2×2 of her projects, McKinsey-style exhibits with action titles, career as release notes. GSAP scroll choreography + hand-drawn SVG annotations |

All three share the same facts and the same `assets/` folder. Keep whichever you prefer —
or deploy one and keep the others as spares.

## Stack

Plain HTML + CSS + vanilla JS. No build step, no dependencies (fonts load from Google Fonts).

```
index.html    — v1 content
styles.css    — v1 design system & layout
script.js     — v1 reveal animations, role rotator, counters, nav, mobile menu
v2/           — v2 (neon) version: index.html + styles.css + script.js
assets/       — profile.jpg + resume.pdf go here (see assets/README.md), shared by both
```

## Run locally

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173

## Deploy

Works as-is on any static host — Vercel, Netlify, GitHub Pages. For Vercel:
push to GitHub and import, or `npx vercel` from this folder. No config needed.

## Before going live

1. Add `assets/profile.jpg` (4:5 portrait) and `assets/resume.pdf`
2. Update the email/contact links in the Contact section if desired
   (currently LinkedIn + Medium — no raw email published, which also avoids scraper spam)
3. Optionally update the OG image meta tag in `index.html` for link previews
