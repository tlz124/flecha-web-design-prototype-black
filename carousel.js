/* =========================================================
   FLECHA WEB DESIGN — carousel.js
   "Recent projects" 3D drum — MOBILE ONLY (screens under 900px).

   On desktop this file does nothing: the projects stay in the
   normal grid. On phones it takes the same project cards from
   index.html and arranges them around a rotating drum.

     • Swipe or drag sideways to turn it (it keeps a little momentum,
       then always settles with one project facing front).
     • Up-and-down swipes still scroll the page.
     • Tap a side project to turn it to the front.
     • Tap the front project to open its site, if the card has a link:
         <article class="project" data-link="https://...">
     • Left / right arrow keys work when the drum has focus.
     • The filter buttons rebuild the drum with just those projects.
     • Visitors with "reduce motion" turned on get the simple flat
       swipe row instead.

   Styles live in Business_Portfolio.css, PART 3 — MOBILE,
   under "Work (3D drum carousel)".
   ========================================================= */

(function () {
  const MOBILE = window.matchMedia("(max-width: 899.98px)");
  const REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const track = document.getElementById("workTrack");
  if (!track || REDUCED) return;

  const section = track.closest("section");
  const hint = section && section.querySelector(".swipe-hint");
  const hintText = hint ? hint.innerHTML : "";

  /* ---------- Look & feel (adjust here) ---------- */
  const STEP_DEG = 38;        // angle between neighbouring projects on the drum
  const VISIBLE = 2;          // how many projects show on each side of the front one
  const SIDE_BRIGHTNESS = 0.45;
  const DRAG_FACTOR = 0.85;   // how far one card-width of swipe turns the drum
  const SPREAD = 0.78;        // how far the side projects sit from the front one (× card width)

  let active = false;
  let cards = [];             // the visible (unfiltered) project cards
  let pos = 0;                // current position: 0 = first card in front, can be fractional
  let target = 0;             // where the drum is settling to
  let raf = null;
  let lastFront = -1;
  let caption, dotsWrap, cardW = 260;

  const mod = (a, n) => ((a % n) + n) % n;
  // shortest signed distance from the drum position to card i (so it loops forever)
  const offset = (i, n) => { let d = mod(i - pos, n); if (d > n / 2) d -= n; return d; };

  /* ---------- Build the caption + dots shown under the drum ---------- */
  function buildChrome() {
    caption = document.createElement("div");
    caption.className = "drum-caption";
    caption.setAttribute("aria-live", "polite");
    caption.innerHTML = `
      <span class="drum-caption__tag"></span>
      <span class="drum-caption__title"></span>
      <span class="drum-caption__meta"><span class="drum-caption__count"></span><span class="drum-caption__year"></span></span>`;
    dotsWrap = document.createElement("div");
    dotsWrap.className = "drum-dots";
    track.after(caption, dotsWrap);
  }

  function buildDots() {
    dotsWrap.innerHTML = "";
    cards.forEach((card, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.setAttribute("aria-label", `Show project ${i + 1}: ${card.querySelector("h3")?.textContent || ""}`);
      b.addEventListener("click", () => goTo(i));
      dotsWrap.appendChild(b);
    });
  }

  /* ---------- Place every card on the drum for the current position ---------- */
  function render() {
    const n = cards.length;
    if (!n) return;
    const R = (cardW * SPREAD) / Math.sin((STEP_DEG * Math.PI) / 180);   // drum radius from card width
    cards.forEach((card, i) => {
      const d = n > 1 ? offset(i, n) : 0;
      const a = d * STEP_DEG;
      const rad = (a * Math.PI) / 180;
      const x = R * Math.sin(rad);
      const z = R * Math.cos(rad) - R;
      const dist = Math.abs(d);
      card.style.transform = `translate(-50%, 0) translate3d(${x.toFixed(1)}px, 0, ${z.toFixed(1)}px) rotateY(${a.toFixed(2)}deg)`;
      card.style.zIndex = String(100 - Math.round(dist * 10));
      card.style.opacity = dist > VISIBLE + 0.5 ? "0" : String(Math.max(0, 1 - Math.max(0, dist - VISIBLE + 0.5) * 2));
      card.style.filter = `brightness(${(1 - Math.min(1, dist) * (1 - SIDE_BRIGHTNESS)).toFixed(3)})`;
      card.style.pointerEvents = dist > VISIBLE ? "none" : "";
      card.setAttribute("aria-hidden", dist > 0.5 ? "true" : "false");
    });
    updateFront();
  }

  function frontIndex() { return mod(Math.round(pos), cards.length || 1); }

  function updateFront() {
    const i = frontIndex();
    if (i === lastFront) return;
    lastFront = i;
    const card = cards[i];
    if (!card) return;
    caption.querySelector(".drum-caption__tag").textContent = card.querySelector(".project__tag")?.textContent || "";
    caption.querySelector(".drum-caption__title").textContent = card.querySelector("h3")?.textContent || "";
    caption.querySelector(".drum-caption__year").textContent = card.querySelector(".project__year")?.textContent || "";
    caption.querySelector(".drum-caption__count").textContent =
      `${String(i + 1).padStart(2, "0")} / ${String(cards.length).padStart(2, "0")}`;
    [...dotsWrap.children].forEach((b, k) => b.classList.toggle("is-active", k === i));
    cards.forEach((c, k) => c.classList.toggle("is-front", k === i));
    if (dragging && navigator.vibrate) navigator.vibrate(8);   // tiny tick on Android while swiping
  }

  /* ---------- Smooth settling ---------- */
  function animateTo(t) {
    target = t;
    cancelAnimationFrame(raf);
    const tick = () => {
      pos += (target - pos) * 0.16;
      if (Math.abs(target - pos) < 0.001) pos = target;
      render();
      if (pos !== target) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  // turn to card i the short way round
  function goTo(i) {
    const n = cards.length;
    let d = mod(i - Math.round(target), n);
    if (d > n / 2) d -= n;
    animateTo(Math.round(target) + d);
  }

  /* ---------- Swipe / drag ---------- */
  let dragging = false, decided = false, horizontal = false;
  let startX = 0, startY = 0, startPos = 0, lastX = 0, lastT = 0, vel = 0, moved = 0;

  function onDown(e) {
    if (!active || e.button > 0) return;
    cancelAnimationFrame(raf);
    dragging = true; decided = false; horizontal = false; moved = 0;
    startX = lastX = e.clientX; startY = e.clientY; startPos = pos; lastT = performance.now(); vel = 0;
  }
  function onMove(e) {
    if (!dragging) return;
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (!decided && Math.hypot(dx, dy) > 8) {
      decided = true;
      horizontal = Math.abs(dx) > Math.abs(dy);   // vertical = let the page scroll
      if (horizontal) track.setPointerCapture?.(e.pointerId);
      else { dragging = false; return; }
    }
    if (!horizontal) return;
    moved = Math.abs(dx);
    const now = performance.now();
    const per = cardW * DRAG_FACTOR;
    vel = ((lastX - e.clientX) / per) / Math.max(1, now - lastT) * 16;   // cards per frame
    lastX = e.clientX; lastT = now;
    pos = startPos - dx / per;
    render();
  }
  function onUp(e) {
    if (!dragging) return;
    dragging = false;
    if (horizontal) {
      // throw: carry momentum a little, then snap to the nearest project
      const fling = Math.max(-1.5, Math.min(1.5, vel * 7));
      animateTo(Math.round(pos + fling));
      return;
    }
    if (!decided) handleTap(e);
  }

  function handleTap(e) {
    const card = e.target.closest(".project");
    if (!card || !cards.includes(card)) return;
    const i = cards.indexOf(card);
    if (i === frontIndex() && Math.abs(target - pos) < 0.05) {
      const link = card.dataset.link;
      if (link) window.open(link, "_blank", "noopener");
    } else {
      goTo(i);
    }
  }

  function onKey(e) {
    if (!active) return;
    if (e.key === "ArrowRight") { e.preventDefault(); animateTo(Math.round(target) + 1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); animateTo(Math.round(target) - 1); }
    if (e.key === "Enter") { const link = cards[frontIndex()]?.dataset.link; if (link) window.open(link, "_blank", "noopener"); }
  }

  /* ---------- Turn on / off with the screen size ---------- */
  function collect() {
    cards = [...track.querySelectorAll(".project")].filter((c) => !c.classList.contains("is-filtered"));
  }
  function measure() { cardW = (cards[0] && cards[0].offsetWidth) || 260; }

  function enable() {
    if (active) return;
    active = true;
    if (!caption) buildChrome();
    caption.hidden = false; dotsWrap.hidden = false;
    track.classList.add("is-drum");
    track.setAttribute("tabindex", "0");
    track.setAttribute("aria-roledescription", "carousel");
    track.setAttribute("aria-label", "Recent projects. Use left and right arrow keys to turn.");
    if (hint) hint.innerHTML = 'Swipe to turn <span>&harr;</span>';
    track.scrollLeft = 0;
    collect(); buildDots(); measure();
    pos = target = 0; lastFront = -1;
    render();
  }

  function disable() {
    if (!active) return;
    active = false;
    cancelAnimationFrame(raf);
    track.classList.remove("is-drum");
    ["tabindex", "aria-roledescription", "aria-label"].forEach((a) => track.removeAttribute(a));
    track.querySelectorAll(".project").forEach((c) => {
      c.style.transform = c.style.zIndex = c.style.opacity = c.style.filter = c.style.pointerEvents = "";
      c.removeAttribute("aria-hidden");
      c.classList.remove("is-front");
    });
    if (caption) { caption.hidden = true; dotsWrap.hidden = true; }
    if (hint) hint.innerHTML = hintText;
  }

  const sync = () => (MOBILE.matches ? enable() : disable());

  // the filter buttons hide cards by adding .is-filtered — rebuild when that happens
  const filterKey = () => [...track.querySelectorAll(".project")].map((c) => (c.classList.contains("is-filtered") ? 0 : 1)).join("");
  let lastKey = filterKey();
  const filterWatch = new MutationObserver(() => {
    const key = filterKey();
    if (key === lastKey) return;        // ignore our own class changes (e.g. is-front)
    lastKey = key;
    if (!active) return;
    collect(); buildDots(); pos = target = 0; lastFront = -1; render();
  });
  track.querySelectorAll(".project").forEach((c) => filterWatch.observe(c, { attributes: true, attributeFilter: ["class"] }));

  track.addEventListener("pointerdown", onDown);
  track.addEventListener("pointermove", onMove);
  track.addEventListener("pointerup", onUp);
  track.addEventListener("pointercancel", () => { if (dragging && horizontal) animateTo(Math.round(pos)); dragging = false; });
  track.addEventListener("keydown", onKey);
  track.addEventListener("dragstart", (e) => e.preventDefault());
  window.addEventListener("resize", () => { if (active) { measure(); render(); } });
  MOBILE.addEventListener("change", sync);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", sync);
  else sync();
})();
