/* ==========================================================================
   animations.js: scroll reveal, typing roles, ambient pausing, parallax,
   animated timeline. Visual motion itself is CSS (animations.css).
   ========================================================================== */
(() => {
  "use strict";
  const { $, $$, reduced } = PF;

  /* ----- Scroll reveal: Intersection Observer adds .in once; CSS plays the animation ----- */
  const revealTargets = $$(".reveal");
  if (!("IntersectionObserver" in window) || reduced()) {
    revealTargets.forEach((el) => el.classList.add("in"));
  } else {
    const io = new IntersectionObserver(
      (entries, observer) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add("in");
          observer.unobserve(e.target);
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    revealTargets.forEach((el) => io.observe(el));
  }

  /* ----- Looping CSS animations only run while the hero is visible ----- */
  const ambient = $$("[data-ambient]");
  if (ambient.length && "IntersectionObserver" in window) {
    const watcher = new IntersectionObserver((entries) =>
      entries.forEach((e) => (e.target.dataset.ambient = String(e.isIntersecting))),
    );
    ambient.forEach((el) => watcher.observe(el));
  }

  /* ----- Typing animation (roles come from data-typing, all taken from the profile) ----- */
  const typing = $("[data-typing]");
  if (typing && !reduced()) {
    const roles = JSON.parse(typing.dataset.typing);
    const out = $(".typed", typing);
    const hero = $("#home");
    let role = 0;
    let count = roles[0].length;
    let phase = "delete"; // the first role is already in the HTML; show it, then cycle

    const paused = () => document.hidden || (hero && hero.dataset.ambient === "false");
    const render = () => (out.textContent = roles[role].slice(0, count));

    const tick = () => {
      if (paused()) return setTimeout(tick, 600);
      if (phase === "hold") {
        phase = "delete";
        return setTimeout(tick, 1800);
      }
      if (phase === "delete") {
        if (count > 0) {
          count--;
          render();
          return setTimeout(tick, 30);
        }
        role = (role + 1) % roles.length;
        phase = "type";
        return setTimeout(tick, 250);
      }
      if (count < roles[role].length) {
        count++;
        render();
        return setTimeout(tick, 65);
      }
      phase = "hold";
      return setTimeout(tick, 0);
    };
    setTimeout(tick, 2600);
  }

  /* ----- Parallax: hero layers drift at different speeds (hero only, reduced-motion safe) ----- */
  const layers = $$("[data-parallax]");
  if (layers.length && !reduced()) {
    PF.onScroll((s) => {
      if (s.y > s.vh * 1.2) return;
      layers.forEach((el) => el.style.setProperty("--py", `${(s.y * parseFloat(el.dataset.parallax)).toFixed(1)}px`));
    });
  }

  /* ----- Timeline line fills as you scroll through it ----- */
  const timelines = $$(".timeline");
  if (timelines.length) {
    if (reduced()) {
      timelines.forEach((t) => t.style.setProperty("--p", "1"));
    } else {
      PF.onScroll((s) => {
        timelines.forEach((t) => {
          const r = t.getBoundingClientRect();
          if (r.bottom < 0 || r.top > s.vh) return; // off screen: skip the work
          const p = Math.min(1, Math.max(0, (s.vh * 0.65 - r.top) / r.height));
          t.style.setProperty("--p", p.toFixed(3));
        });
      });
    }
  }
})();
