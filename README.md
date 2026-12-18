# Youssef Zakaria: Portfolio

A premium, animation-rich portfolio built with **pure HTML5, CSS3 and vanilla JavaScript (ES6+)**. No frameworks, no build step, no Node.js, no npm. It is a plain static site that runs on GitHub Pages.

## Features
- Dark neon design (cyan, blue, purple) with glass cards, gradient text and glow effects
- Hero with staged entrance, typing roles, animated grid and gradient background, floating particles, parallax and scroll cue
- Sticky navigation that gains a blurred background on scroll, a sliding active indicator, scroll-spy and an animated hamburger menu
- Scroll-reveal animations, scroll progress bar, scroll-to-top button, animated timeline line
- 3D tilt, cursor spotlight and animated gradient borders on cards, image/diagram zoom, button shine, cursor glow (mouse users only)
- Project cards with category filter and a detail page per project
- Respects `prefers-reduced-motion`; looping effects pause when the hero is off screen
- Responsive from 320 px phones to large desktops; no horizontal overflow
- Semantic HTML, keyboard friendly, visible focus, skip link, Open Graph and JSON-LD metadata
- About 15 KB HTML, 10 KB CSS and 4 KB JS (gzipped), plus about 70 KB of self-hosted fonts

## Structure
```
index.html                 single-page portfolio
projects/<slug>.html       one page per project
css/style.css              tokens, layout, components
css/animations.css         keyframes and motion (incl. reduced-motion rules)
css/responsive.css         tablet / laptop / desktop layers
js/main.js                 shared scroll loop, header, progress, mobile menu, scroll-spy
js/animations.js           reveal, typing, parallax, timeline, ambient pausing
js/interactions.js         cursor glow, 3D tilt, project filter, email composer
assets/images|icons|fonts  AVIF/WebP/JPG images, favicon, self-hosted variable fonts
source/photo.jpg           original full-size photo (not deployed)
.github/workflows/pages.yml  GitHub Pages deployment
```
All asset paths are **relative**, so the site works at `https://USER.github.io/REPO/`, at a user site, from a custom domain, and from `file://`.

## Preview locally
Open `index.html` in a browser, or serve the folder:
```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

## Deploy to GitHub Pages
1. Create a repository on GitHub and push this folder to the `main` branch.
2. **Settings, Pages, Build and deployment, Source: GitHub Actions**.
3. Push to `main` (or run **Actions, Deploy to GitHub Pages, Run workflow**).

The workflow copies the site files and replaces the `__SITE_URL__` placeholder (canonical link and Open Graph tags) with the real Pages URL. It never needs your repository name in advance.

*Alternative without Actions:* Settings, Pages, **Deploy from a branch**, `main` / root. Then replace `__SITE_URL__` in the HTML files with your site URL yourself, or social-share previews will not resolve.

## Editing content
Everything is plain HTML in `index.html` and `projects/*.html`.
- **CV:** add `assets/Youssef_Zakaria_CV.pdf`, then uncomment the "Download CV" link in the hero section of `index.html`.
- **Project screenshots:** add an image to `assets/images/` and replace the diagram block (`<div class="shot-inner" ...>`) inside that project's `.shot` element with `<img src="assets/images/NAME.webp" alt="..." width="1280" height="800" loading="lazy">`. The zoom-on-hover effect applies automatically.
- **Live demo links:** add a button next to "GitHub" in the project's `project-actions`. Only real URLs.

## Contact
The message box opens a draft in the visitor's email app (`mailto:`). Nothing is sent from the page and no backend is involved.
