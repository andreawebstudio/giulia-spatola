/* ==========================================================
   CONFIGURAZIONE — da completare prima della pubblicazione
   ========================================================== */
const SITE_CONFIG = {
  // Endpoint del form (es. Formspree) collegato a un recapito AUTORIZZATO.
  // Finché è vuoto, l'invio resta disabilitato e non viene simulata alcuna conferma.
  formEndpoint: "",
  // Impostare a true solo dopo aver verificato che il link MioDottore apre la scheda della professionista.
  miodottoreVerified: false,
};

(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Conditional links ---------- */
  const flags = { miodottore: SITE_CONFIG.miodottoreVerified };
  document.querySelectorAll("[data-requires]").forEach((el) => { if (flags[el.dataset.requires]) el.hidden = false; });

  /* ---------- Year ---------- */
  const y = document.getElementById("year");
  if (y) y.textContent = new Date().getFullYear();

  /* ---------- Burger menu (≤1100px) ---------- */
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  const closeMenu = () => {
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Apri il menu");
    nav.classList.remove("is-open");
  };
  toggle.addEventListener("click", () => {
    if (toggle.getAttribute("aria-expanded") === "true") { closeMenu(); return; }
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Chiudi il menu");
    nav.classList.add("is-open");
  });
  nav.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("is-open")) { closeMenu(); toggle.focus(); }
  });
  window.matchMedia("(min-width: 1101px)").addEventListener("change", (e) => { if (e.matches) closeMenu(); });

  /* ---------- Active nav link ---------- */
  const links = [...document.querySelectorAll(".nav-list a")];
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        links.forEach((l) => l.toggleAttribute("aria-current", l.getAttribute("href") === "#" + en.target.id));
        links.forEach((l) => { if (l.hasAttribute("aria-current")) l.setAttribute("aria-current", "true"); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main > section[id]").forEach((s) => io.observe(s));
  }

  /* ---------- Reveal on scroll ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if (reduce || !("IntersectionObserver" in window)) {
    reveals.forEach((el) => el.classList.add("is-visible"));
  } else {
    const ro = new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); obs.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    reveals.forEach((el) => ro.observe(el));
  }

  /* ---------- Come funziona: line fills with scroll, steps light up ---------- */
  const journey = document.querySelector(".journey");
  if (journey) {
    const steps = [...journey.querySelectorAll(".jstep")];
    if (reduce) {
      journey.style.setProperty("--progress", 1);
      steps.forEach((s) => s.classList.add("is-active"));
    } else {
      let ticking = false;
      const update = () => {
        ticking = false;
        const r = journey.getBoundingClientRect();
        const vh = window.innerHeight;
        // 0 when the timeline enters the lower part of the screen, 1 when its end passes the middle
        const start = vh * 0.85, end = vh * 0.45;
        const p = Math.min(1, Math.max(0, (start - r.top) / (r.height + start - end)));
        journey.style.setProperty("--progress", p.toFixed(3));
        steps.forEach((s, i) => {
          const threshold = steps.length === 1 ? 0 : i / (steps.length - 1) * 0.92;
          if (p > threshold + 0.02) s.classList.add("is-active");
        });
      };
      const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } };
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      update();
    }
  }

  /* ---------- Servizi: "Scopri di più" ---------- */
  document.querySelectorAll(".more-btn").forEach((btn) => {
    const panel = document.getElementById(btn.getAttribute("aria-controls"));
    const label = btn.querySelector(".more-label");
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      btn.setAttribute("aria-expanded", String(!open));
      panel.hidden = open;
      label.textContent = open ? "Scopri di più" : "Chiudi";
    });
  });

  /* ---------- FAQ accordion: all closed at start, one open at a time ---------- */
  const faqBtns = [...document.querySelectorAll(".faq-q")];
  const setFaq = (btn, open) => {
    btn.setAttribute("aria-expanded", String(open));
    document.getElementById(btn.getAttribute("aria-controls")).hidden = !open;
    btn.closest(".faq-item").classList.toggle("is-open", open);
  };
  faqBtns.forEach((btn) => setFaq(btn, false));
  faqBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") === "true";
      faqBtns.forEach((b) => setFaq(b, false));
      if (!open) setFaq(btn, true);
    });
  });

  /* ---------- Contact form ---------- */
  const form = document.getElementById("contact-form");
  const submit = document.getElementById("f-submit");
  const status = document.getElementById("form-status");
  const endpoint = SITE_CONFIG.formEndpoint.trim();

  if (!endpoint) {
    submit.disabled = true; // nessun invio simulato finché l'endpoint non è configurato
  }

  const rules = [
    { el: form.elements.nome, err: "e-name", test: (v) => v.trim().length >= 2, msg: "Inserisci il tuo nome e cognome." },
    { el: form.elements.email, err: "e-email", test: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()), msg: "Inserisci un indirizzo email valido (es. nome@dominio.it)." },
    { el: form.elements.richiesta, err: "e-msg", test: (v) => v.trim().length >= 10, msg: "Scrivi brevemente la tua richiesta di informazioni." },
    { el: form.elements.privacy, err: "e-privacy", test: (_, el) => el.checked, msg: "Per procedere è necessario prendere visione dell'informativa privacy." },
  ];

  const validate = () => {
    let first = null;
    rules.forEach((r) => {
      const ok = r.test(r.el.value, r.el);
      r.el.setAttribute("aria-invalid", ok ? "false" : "true");
      document.getElementById(r.err).textContent = ok ? "" : r.msg;
      if (!ok && !first) first = r.el;
    });
    if (first) first.focus();
    return !first;
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!endpoint || !validate()) return;
    submit.disabled = true;
    status.textContent = "Invio in corso…";
    try {
      const res = await fetch(endpoint, { method: "POST", body: new FormData(form), headers: { Accept: "application/json" } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      status.textContent = "Grazie, la tua richiesta è stata inviata. Riceverai una risposta ai recapiti indicati.";
    } catch (err) {
      status.textContent = "Non è stato possibile inviare la richiesta. Riprova più tardi oppure contattami tramite Instagram.";
    } finally {
      submit.disabled = false;
    }
  });
})();
