/* ==========================================================================
   main.js: core. Shared helpers, ONE rAF-batched passive scroll listener,
   header state, scroll progress, mobile menu, active-section nav + indicator.
   Plain ES6+, no dependencies. Loaded first; animations.js and interactions.js build on window.PF.
   ========================================================================== */
(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const mqReduce = matchMedia("(prefers-reduced-motion: reduce)");
  const mqFine = matchMedia("(hover: hover) and (pointer: fine)");
  const mqDesktopNav = matchMedia("(min-width: 860px)");

  /* ----- Shared scroll loop: one passive listener, work batched into one rAF per frame ----- */
  const subscribers = [];
  const state = { y: 0, max: 1, vh: innerHeight };
  let queued = false;

  const measure = () => {
    queued = false;
    state.y = scrollY;
    state.vh = innerHeight;
    state.max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    subscribers.forEach((fn) => fn(state));
  };
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(measure);
    }
  };

  window.PF = {
    $,
    $$,
    reduced: () => mqReduce.matches,
    fine: () => mqFine.matches,
    /** Register a function that receives {y, max, vh} at most once per frame while scrolling/resizing. */
    onScroll: (fn) => subscribers.push(fn),
  };

  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue, { passive: true });
  document.addEventListener("DOMContentLoaded", measure); // runs after all deferred scripts have registered

  /* ----- Header background, scroll progress bar, scroll-to-top button ----- */
  const header = $(".site-header");
  const progress = $(".progress");
  const toTop = $(".to-top");

  PF.onScroll((s) => {
    if (header) header.classList.toggle("is-scrolled", s.y > 24);
    if (progress) progress.style.transform = `scaleX(${Math.min(1, s.y / s.max).toFixed(4)})`;
    if (toTop) toTop.classList.toggle("show", s.y > s.vh * 0.8);
  });

  if (toTop) {
    toTop.addEventListener("click", () => scrollTo({ top: 0, behavior: PF.reduced() ? "auto" : "smooth" }));
  }

  /* ----- Mobile menu ----- */
  const toggle = $(".nav-toggle");
  const menu = $(".nav-menu");

  const setMenu = (open) => {
    document.body.classList.toggle("menu-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  };

  if (toggle && menu) {
    toggle.addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
    menu.addEventListener("click", (e) => e.target.closest("a") && setMenu(false));
    addEventListener("keydown", (e) => {
      if (e.key === "Escape" && document.body.classList.contains("menu-open")) {
        setMenu(false);
        toggle.focus();
      }
    });
    mqDesktopNav.addEventListener("change", (e) => e.matches && setMenu(false));
  }

  /* ----- Active section highlighting + sliding indicator (desktop) ----- */
  const links = $$(".nav-link[data-nav]");
  const indicator = $(".nav-indicator");
  let activeId = "";

  const moveIndicator = () => {
    if (!indicator) return;
    const active = links.find((a) => a.dataset.nav === activeId);
    if (!active || !mqDesktopNav.matches) {
      indicator.classList.remove("on");
      return;
    }
    indicator.style.setProperty("--x", `${active.offsetLeft}px`);
    indicator.style.setProperty("--w", `${active.offsetWidth}px`);
    indicator.classList.add("on");
  };

  const setActive = (id) => {
    activeId = id;
    links.forEach((a) => a.setAttribute("aria-current", String(a.dataset.nav === id)));
    moveIndicator();
  };

  const sections = $$("main section[id]");
  if (sections.length && links.length) {
    const spy = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((s) => spy.observe(s));
    addEventListener("resize", moveIndicator, { passive: true });
    if (document.fonts) document.fonts.ready.then(moveIndicator);
  }

  /* ----- Footer year ----- */
  const year = $("[data-year]");
  if (year) year.textContent = new Date().getFullYear();
})();
