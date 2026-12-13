/* =========================================================
   FLECHA WEB DESIGN — Business_Portfoliio.js

   This file has three parts, same as the CSS:

     PART 1 — SHARED   Runs on every screen size.
     PART 2 — DESKTOP  Runs only on screens 900px and wider.
     PART 3 — MOBILE   Runs only on screens under 900px.

   The breakpoint below must match the one in Business_Portfolio.css.
   If the window is resized across 900px, the page switches modes live.
   ========================================================= */

const MOBILE_QUERY = window.matchMedia("(max-width: 899.98px)");
const isMobile = () => MOBILE_QUERY.matches;

document.addEventListener("DOMContentLoaded", () => {

  /* =======================================================
     PART 1 — SHARED
     ======================================================= */

  const nav = document.getElementById("nav");

  /* ---------- Nav background after scrolling a little ---------- */
  const updateNavBackground = () => nav.classList.toggle("is-scrolled", window.scrollY > 40);

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const siblings = [...entry.target.parentElement.children].filter((el) => el.classList.contains("reveal"));
        const i = Math.max(0, siblings.indexOf(entry.target));
        const step = isMobile() ? 0.05 : 0.08;          // quicker stagger on phones
        entry.target.style.transitionDelay = `${Math.min(i * step, 0.4)}s`;
        entry.target.classList.add("is-visible");
        revealObs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach((el) => revealObs.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Animated counters ---------- */
  const counters = document.querySelectorAll("[data-count]");
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const prefix = el.dataset.prefix || "";
    const suffix = el.dataset.suffix || "";
    const duration = isMobile() ? 1200 : 1600;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 4);
      el.textContent = `${prefix}${Math.round(target * eased)}${suffix}`;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  if ("IntersectionObserver" in window) {
    const countObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { animateCount(entry.target); countObs.unobserve(entry.target); }
      });
    }, { threshold: 0.6 });
    counters.forEach((c) => countObs.observe(c));
  } else {
    counters.forEach(animateCount);
  }

  /* ---------- Process timeline progress ----------
     Desktop: the line fills left → right.
     Mobile:  the line fills top → bottom.          */
  const processEl = document.querySelector(".process");
  const progressBar = document.getElementById("processProgress");
  const updateProcessLine = () => {
    if (!processEl || !progressBar) return;
    const rect = processEl.getBoundingClientRect();
    const vh = window.innerHeight;
    const progress = isMobile()
      ? (vh * 0.7 - rect.top) / rect.height
      : (vh * 0.85 - rect.top) / (rect.height + vh * 0.3);
    const pct = `${Math.max(0, Math.min(1, progress)) * 100}%`;
    progressBar.style.width = isMobile() ? "" : pct;
    progressBar.style.height = isMobile() ? pct : "";
  };

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".faq__item").forEach((item) => {
    const q = item.querySelector(".faq__q");
    const a = item.querySelector(".faq__a");
    q.addEventListener("click", () => {
      const open = q.getAttribute("aria-expanded") === "true";
      document.querySelectorAll(".faq__q[aria-expanded='true']").forEach((other) => {
        if (other !== q) {
          other.setAttribute("aria-expanded", "false");
          other.nextElementSibling.style.height = "0px";
        }
      });
      q.setAttribute("aria-expanded", String(!open));
      a.style.height = open ? "0px" : `${a.scrollHeight}px`;
    });
  });
  const refreshOpenFaqs = () => {
    document.querySelectorAll(".faq__q[aria-expanded='true']").forEach((q) => {
      q.nextElementSibling.style.height = `${q.nextElementSibling.scrollHeight}px`;
    });
  };

  /* ---------- Carousels (swipe areas on mobile) ----------
     On desktop these are normal grids and the dots are hidden by CSS. */
  const carousels = [...document.querySelectorAll(".carousel-dots")].map((dots) => {
    const track = document.getElementById(dots.dataset.track);
    const visibleItems = () => [...track.children].filter((el) => !el.classList.contains("is-filtered"));

    const build = () => {
      dots.innerHTML = "";
      visibleItems().forEach((item, i) => {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("aria-label", `Go to item ${i + 1}`);
        b.addEventListener("click", () => goTo(item));
        dots.appendChild(b);
      });
      sync();
    };
    const goTo = (item, smooth = true) => {
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      track.scrollTo({ left: item.offsetLeft - pad, behavior: smooth ? "smooth" : "auto" });
    };
    const sync = () => {
      const items = visibleItems();
      const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
      let best = 0, bestDist = Infinity;
      items.forEach((item, i) => {
        const d = Math.abs(item.offsetLeft - pad - track.scrollLeft);
        if (d < bestDist) { bestDist = d; best = i; }
      });
      [...dots.children].forEach((d, i) => d.classList.toggle("is-active", i === best));
    };
    track.addEventListener("scroll", () => requestAnimationFrame(sync), { passive: true });
    build();
    return { track, build, goTo, visibleItems };
  });
  const workCarousel = carousels.find((c) => c.track.id === "workTrack");
  const tiersCarousel = carousels.find((c) => c.track.id === "tiersTrack");

  /* ---------- Work filter ---------- */
  const filters = document.querySelectorAll(".filter");
  const projects = document.querySelectorAll(".project");
  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filters.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const f = btn.dataset.filter;
      projects.forEach((p) => {
        const show = f === "all" || p.dataset.category === f;
        p.classList.toggle("is-filtered", !show);
        p.style.gridColumn = f === "all" ? "" : "auto";   // desktop: keep grid tidy
      });
      if (workCarousel) {                                 // mobile: reset swipe area
        workCarousel.track.scrollTo({ left: 0 });
        workCarousel.build();
      }
    });
  });

  /* ---------- Contact form ----------
     Validates and shows a confirmation, but does not send email by itself.
     To receive inquiries, sign up for a form service (e.g. Formspree), then set
     FORM_ENDPOINT to the URL they give you.                                     */
  const FORM_ENDPOINT = ""; // e.g. "https://formspree.io/f/yourFormId"

  const form = document.getElementById("contactForm");
  const status = document.getElementById("formStatus");

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let valid = true;
    let firstBad = null;
    form.querySelectorAll("[required]").forEach((field) => {
      const wrap = field.closest(".field");
      const ok = field.type === "email"
        ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim())
        : field.value.trim() !== "";
      wrap.classList.toggle("has-error", !ok);
      if (!ok) { valid = false; firstBad = firstBad || field; }
    });

    if (!valid) {
      status.textContent = "Please complete the highlighted fields.";
      // On phones, bring the first missing field into view
      if (isMobile() && firstBad) firstBad.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    const submitBtn = form.querySelector("button[type='submit']");
    submitBtn.disabled = true;
    status.textContent = "Sending…";

    try {
      if (FORM_ENDPOINT) {
        const res = await fetch(FORM_ENDPOINT, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form),
        });
        if (!res.ok) throw new Error("Request failed");
      } else {
        await new Promise((r) => setTimeout(r, 700)); // demo mode
      }
      form.reset();
      if (isMobile()) document.activeElement?.blur();  // close the phone keyboard
      status.textContent = "Thank you — your inquiry has been received. We'll be in touch within one business day.";
    } catch (err) {
      status.textContent = "Something went wrong. Please email us directly at hello@flechawebdesign.com.";
    } finally {
      submitBtn.disabled = false;
    }
  });

  form.querySelectorAll("input, textarea, select").forEach((field) => {
    field.addEventListener("input", () => field.closest(".field").classList.remove("has-error"));
    field.addEventListener("change", () => field.closest(".field").classList.remove("has-error"));
  });

  document.getElementById("year").textContent = new Date().getFullYear();


  /* =======================================================
     PART 2 — DESKTOP ONLY
     ======================================================= */

  /* ---------- Hide nav when scrolling down, show when scrolling up ---------- */
  let lastY = window.scrollY;
  const desktopNavAutoHide = () => {
    const y = window.scrollY;
    nav.classList.toggle("is-hidden", y > lastY && y > 500);
    lastY = y;
  };

  /* ---------- Highlight the nav link for the section on screen ---------- */
  const navLinks = document.querySelectorAll(".nav__links a");
  const sections = [...navLinks].map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const sectionObs = new IntersectionObserver((entries) => {
      if (isMobile()) return;
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === `#${entry.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach((s) => sectionObs.observe(s));
  }


  /* =======================================================
     PART 3 — MOBILE ONLY
     ======================================================= */

  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const mobileCta = document.getElementById("mobileCta");
  const hero = document.querySelector(".hero");
  const contact = document.getElementById("contact");

  /* ---------- Full-screen menu ---------- */
  const setMenu = (open) => {
    mobileMenu.classList.toggle("is-open", open);
    navToggle.classList.toggle("is-open", open);
    nav.classList.toggle("menu-open", open);
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    mobileMenu.setAttribute("aria-hidden", String(!open));
    document.body.style.overflow = open ? "hidden" : "";
    updateMobileCta();
  };
  navToggle.addEventListener("click", () => setMenu(!mobileMenu.classList.contains("is-open")));
  mobileMenu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

  /* ---------- Sticky "Start a Project" button ----------
     Appears after the hero, hides when the contact section is on screen. */
  let contactOnScreen = false;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([entry]) => {
      contactOnScreen = entry.isIntersecting;
      updateMobileCta();
    }, { threshold: 0.05 }).observe(contact);
  }
  function updateMobileCta() {
    if (!mobileCta) return;
    const pastHero = window.scrollY > hero.offsetHeight * 0.75;
    const menuOpen = mobileMenu.classList.contains("is-open");
    mobileCta.classList.toggle("is-visible", isMobile() && pastHero && !contactOnScreen && !menuOpen);
  }

  /* ---------- Engagements: open on the featured "Signature" card ---------- */
  const centerFeaturedTier = () => {
    if (!tiersCarousel) return;
    const featured = tiersCarousel.track.querySelector(".tier--featured");
    if (!featured) return;
    const track = tiersCarousel.track;
    const left = featured.offsetLeft - (track.clientWidth - featured.offsetWidth) / 2;
    track.scrollTo({ left, behavior: "auto" });
  };


  /* =======================================================
     MODE SWITCHING + SCROLL LOOP
     ======================================================= */

  const enterMode = () => {
    if (isMobile()) {
      nav.classList.remove("is-hidden");
      navLinks.forEach((a) => a.classList.remove("is-active"));
      requestAnimationFrame(() => {
        centerFeaturedTier();
        carousels.forEach((c) => c.build());
      });
    } else {
      setMenu(false);
      mobileCta.classList.remove("is-visible");
    }
    updateProcessLine();
    refreshOpenFaqs();
  };
  MOBILE_QUERY.addEventListener("change", enterMode);

  const onScroll = () => {
    updateNavBackground();
    updateProcessLine();
    if (isMobile()) {
      updateMobileCta();
    } else {
      desktopNavAutoHide();
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", refreshOpenFaqs);

  enterMode();
  onScroll();
});
