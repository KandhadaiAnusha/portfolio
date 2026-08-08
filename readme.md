# Anusha Kandhadai — Portfolio

A portfolio for product management and consulting roles — **"The Strategy Brief"**.
Warm paper + red pen. The site *is* a consulting document: stamped cover, executive
summary, an interactive 2×2 of her projects, McKinsey-style exhibits with action
titles, career as release notes. GSAP scroll choreography + hand-drawn SVG
annotations.

## Stack

Plain HTML + CSS + vanilla JS. No build step, no dependencies (fonts load from Google Fonts).

```
index.html    — site content
styles.css    — design system & layout
script.js     — scroll choreography, 2×2 matrix, changelog, nav
assets/       — profile.jpg + resume.pdf go here (see assets/README.md)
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
