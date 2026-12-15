/* =========================================================
   FLECHA WEB DESIGN — Case_Study.js
   Runs only on case study pages, after ../Business_Portfoliio.js
   (which handles the nav, mobile menu, reveal animations,
   and provides window.FlechaArt.buildCompass).

     PART 1 — SHARED   Reading progress, before/after slider, compass
     PART 2 — DESKTOP  Chapter index highlights as you read
     PART 3 — MOBILE   Sticky chapter bar shows where you are
   ========================================================= */

document.addEventListener("DOMContentLoaded", () => {
  const mobile = () => window.matchMedia("(max-width: 899.98px)").matches;
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));

  /* =======================================================
     PART 1 — SHARED
     ======================================================= */

  /* ---------- Reading progress line ---------- */
  const progress = document.getElementById("csProgress");
  const body = document.querySelector(".cs-body");
  const updateProgress = () => {
    if (!progress || !body) return;
    const r = body.getBoundingClientRect();
    const p = clamp01(-r.top / Math.max(1, r.height - window.innerHeight));
    progress.style.width = `${p * 100}%`;
  };

  /* ---------- Before / after slider ----------
     Drag anywhere on it (mouse or finger), or Tab to it and use the arrow keys. */
  const ba = document.getElementById("beforeAfter");
  if (ba) {
    const range = ba.querySelector(".ba__range");
    const set = (pct) => {
      const v = Math.max(0, Math.min(100, pct));
      ba.style.setProperty("--pos", `${v}%`);
      range.value = v;
    };
    // the range input stays for keyboard users; pointer dragging is handled below
    range.style.pointerEvents = "none";
    range.addEventListener("input", () => set(+range.value));

    let dragging = false;
    const fromEvent = (e) => {
      const r = ba.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 100);
    };
    ba.addEventListener("pointerdown", (e) => {
      dragging = true;
      ba.setPointerCapture(e.pointerId);
      fromEvent(e);
    });
    ba.addEventListener("pointermove", (e) => { if (dragging) fromEvent(e); });
    const stop = () => { dragging = false; };
    ba.addEventListener("pointerup", stop);
    ba.addEventListener("pointercancel", stop);
    set(50);
  }

  /* ---------- Compass illustration: draws itself once when it comes into view ---------- */
  const compassSvg = document.getElementById("csCompass");
  if (compassSvg && window.FlechaArt) {
    const compass = window.FlechaArt.buildCompass(compassSvg);
    if (REDUCED || !("IntersectionObserver" in window)) {
      compass.render(1);
    } else {
      compass.render(0);
      const io = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now(), dur = mobile() ? 2200 : 2800;
        const tick = (now) => {
          const p = clamp01((now - t0) / dur);
          compass.render(p);
          if (p < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }, { threshold: 0.45 });
      io.observe(compassSvg);
    }
  }

  /* ---------- Which chapter is being read ---------- */
  const chapters = [...document.querySelectorAll(".cs-chapter")];
  const indexLinks = [...document.querySelectorAll(".cs-index a")];
  const barNum = document.getElementById("csChapterNum");
  const barName = document.getElementById("csChapterName");
  let currentChapter = -1;

  const updateChapter = () => {
    const line = window.innerHeight * (mobile() ? 0.3 : 0.4);
    let idx = 0;
    chapters.forEach((c, i) => { if (c.getBoundingClientRect().top <= line) idx = i; });
    if (idx === currentChapter) return;
    currentChapter = idx;

    /* =====================================================
       PART 2 — DESKTOP: highlight the chapter in the index
       ===================================================== */
    indexLinks.forEach((a, i) => a.classList.toggle("is-active", i === idx));

    /* =====================================================
       PART 3 — MOBILE: update the sticky chapter bar
       ===================================================== */
    if (barNum && barName) {
      barNum.textContent = String(idx + 1).padStart(2, "0");
      barName.textContent = chapters[idx].dataset.chapter || "";
    }
  };

  /* ---------- Scroll loop ---------- */
  let ticking = false;
  const onScroll = () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      updateProgress();
      updateChapter();
      ticking = false;
    });
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();
});
