/* ==========================================================================
   interactions.js: cursor glow, 3D card tilt + spotlight, project filter, mailto composer.
   Pointer effects are enabled only for mouse users who have not asked for reduced motion.
   ========================================================================== */
(() => {
  "use strict";
  const { $, $$, reduced, fine } = PF;
  const canFx = fine() && !reduced();

  /* ----- Cursor glow: eased follower; its rAF loop stops as soon as it catches up ----- */
  const glow = $(".cursor-glow");
  if (glow && canFx) {
    let tx = 0, ty = 0, x = 0, y = 0, running = false;
    const loop = () => {
      x += (tx - x) * 0.14;
      y += (ty - y) * 0.14;
      glow.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      if (Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) requestAnimationFrame(loop);
      else running = false;
    };
    addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return;
        tx = e.clientX;
        ty = e.clientY;
        glow.classList.add("on");
        if (!running) {
          running = true;
          requestAnimationFrame(loop);
        }
      },
      { passive: true },
    );
    document.documentElement.addEventListener("mouseleave", () => glow.classList.remove("on"));
  }

  /* ----- 3D tilt + spotlight on [data-tilt] cards ----- */
  if (canFx) {
    const MAX = 6; // degrees
    $$("[data-tilt]").forEach((el) => {
      let raf = 0;
      let last;
      el.addEventListener(
        "pointermove",
        (e) => {
          if (e.pointerType !== "mouse") return;
          last = e;
          if (raf) return;
          raf = requestAnimationFrame(() => {
            raf = 0;
            const r = el.getBoundingClientRect();
            const px = (last.clientX - r.left) / r.width;
            const py = (last.clientY - r.top) / r.height;
            el.style.setProperty("--ry", `${((px - 0.5) * 2 * MAX).toFixed(2)}deg`);
            el.style.setProperty("--rx", `${((0.5 - py) * 2 * MAX).toFixed(2)}deg`);
            el.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
            el.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
          });
        },
        { passive: true },
      );
      el.addEventListener("pointerleave", () => {
        cancelAnimationFrame(raf);
        raf = 0;
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* ----- Project filter (cards stay in the DOM; hidden ones reveal when shown) ----- */
  const buttons = $$("[data-filter]");
  const cards = $$("[data-cats]");
  buttons.forEach((btn) =>
    btn.addEventListener("click", () => {
      const f = btn.dataset.filter;
      buttons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      cards.forEach((c) => (c.hidden = !(f === "all" || c.dataset.cats.split("|").includes(f))));
    }),
  );

  /* ----- Contact composer: opens the visitor's email app with a prepared draft (no backend) ----- */
  const form = $("[data-mailto]");
  if (form) {
    const status = $(".form-status", form.parentElement);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = new FormData(form);
      const body = `${d.get("message")}\n\n${d.get("name")} (${d.get("email")})`;
      location.href = `mailto:${form.dataset.mailto}?subject=${encodeURIComponent(d.get("subject"))}&body=${encodeURIComponent(body)}`;
      if (status) status.textContent = "Opening your email app. Send the draft there to finish.";
    });
  }
})();
