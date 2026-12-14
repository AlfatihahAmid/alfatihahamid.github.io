const aboutTabButtons = document.querySelectorAll(".about-tab-btn");
const aboutSubpanels = document.querySelectorAll(".about-subpanel");
const toggleEditBtn = document.getElementById("toggleEditBtn");
const printBtn = document.getElementById("printBtn");
const editStatus = document.getElementById("editStatus");
const appLayout = document.getElementById("appLayout");
const menuToggle = document.getElementById("menuToggle");
const navWrap = document.getElementById("navWrap");

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const pageSlug = (window.location.pathname.split("/").pop() || "index.html").replace(/[^a-zA-Z0-9_-]/g, "_");
const STORAGE_KEY = `alfatihah_eportfolio_edits_${pageSlug}_v1`;

function animateSkillBars() {
  const skillItems = document.querySelectorAll("#about-skills .skill-bar-item");
  if (!skillItems.length) return;

  skillItems.forEach((item, index) => {
    const targetPct = parseInt(item.dataset.percent || "0", 10);
    const pctEl = item.querySelector(".skill-pct");

    item.classList.remove("animated");

    if (prefersReducedMotion) {
      item.classList.add("animated");
      if (pctEl) pctEl.textContent = `${targetPct}%`;
      return;
    }

    if (pctEl) pctEl.textContent = "0%";

    setTimeout(() => {
      item.classList.add("animated");

      if (pctEl) {
        const duration = 1000;
        const startTime = performance.now();

        function updateCounter(now) {
          const progress = Math.min((now - startTime) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = Math.round(eased * targetPct);
          pctEl.textContent = `${current}%`;
          if (progress < 1) {
            requestAnimationFrame(updateCounter);
          }
        }

        requestAnimationFrame(updateCounter);
      }
    }, 90 * index);
  });
}

function openAboutSubpanel(tabId) {
  if (!tabId) return;

  aboutSubpanels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === tabId);
  });

  aboutTabButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.aboutTab === tabId);
  });

  if (tabId === "about-skills") {
    setTimeout(animateSkillBars, 40);
  }
}

aboutTabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    openAboutSubpanel(btn.dataset.aboutTab);
  });
});

if (window.location.hash === "#about-skills") {
  openAboutSubpanel("about-skills");
}

if (menuToggle && navWrap) {
  menuToggle.addEventListener("click", () => {
    const isOpen = navWrap.classList.toggle("open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navWrap.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navWrap.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 1080 && navWrap.classList.contains("open")) {
      navWrap.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  });
}

// Quick edit mode with per-page localStorage persistence
const EDITABLE_SELECTOR = "h1, h2, h3, h4, p, li, td";
let isEditing = false;

function saveEdits() {
  const editableTargets = document.querySelectorAll(EDITABLE_SELECTOR);
  const saved = [];
  editableTargets.forEach((el, index) => {
    if (el.closest(".no-print")) return;
    saved.push({ idx: index, html: el.innerHTML });
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch (_) {}
}

function restoreEdits() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    const editableTargets = document.querySelectorAll(EDITABLE_SELECTOR);
    saved.forEach((item) => {
      const target = editableTargets[item.idx];
      if (target && !target.closest(".no-print") && typeof item.html === "string") {
        target.innerHTML = item.html;
      }
    });
  } catch (_) {}
}

if (appLayout) {
  appLayout.addEventListener("input", (e) => {
    if (!isEditing) return;
    if (e.target && e.target.matches(EDITABLE_SELECTOR) && !e.target.closest(".no-print")) {
      saveEdits();
    }
  });
}

restoreEdits();

if (toggleEditBtn) {
  toggleEditBtn.addEventListener("click", () => {
    isEditing = !isEditing;
    const editableTargets = document.querySelectorAll(EDITABLE_SELECTOR);

    editableTargets.forEach((el) => {
      if (el.closest(".no-print")) return;
      el.setAttribute("contenteditable", isEditing ? "true" : "false");
    });

    if (!isEditing) {
      saveEdits();
    }

    if (appLayout) {
      appLayout.classList.toggle("editable-active", isEditing);
    }

    toggleEditBtn.textContent = isEditing ? "Done Edit" : "Quick Edit";
    if (editStatus) {
      editStatus.textContent = isEditing
        ? "Quick Edit Mode — edits auto-saved"
        : "View Mode • Ready for Review";
    }
  });
}

if (printBtn) {
  printBtn.addEventListener("click", () => {
    window.print();
  });
}

// Smooth scroll for same-page hash links (such as #profile-hero)
const scrollMouseBtn = document.querySelector(".scroll-mouse-btn");
if (scrollMouseBtn) {
  scrollMouseBtn.addEventListener("click", (e) => {
    const href = scrollMouseBtn.getAttribute("href");
    if (href && href.startsWith("#")) {
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start"
        });
      }
    }
  });
}

// Free-roaming background security icons inside opening banner
(function initRoamingSecurityIcons() {
  const container = document.getElementById("bgSecIcons");
  if (!container) return;

  const iconTemplates = [
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
      <rect x="5" y="11" width="14" height="10" rx="2.5" />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
      <circle cx="12" cy="16" r="1.3" />
    </svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
      <path d="M9 10V7a3 3 0 0 1 6 0v3" />
      <rect x="4" y="10" width="16" height="9" rx="2" />
      <circle cx="8.5" cy="14.5" r="1" fill="currentColor" />
      <circle cx="12" cy="14.5" r="1" fill="currentColor" />
      <circle cx="15.5" cy="14.5" r="1" fill="currentColor" />
    </svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7">
      <path d="M12 2.5L4.5 6v6.2c0 5.1 3.2 9.7 7.5 11.3 4.3-1.6 7.5-6.2 7.5-11.3V6L12 2.5z" />
      <path d="M8.8 12.2l2.2 2.2 4.3-4.5" />
    </svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
      <circle cx="8" cy="14" r="4" />
      <path d="M11.5 11.5L20 3" />
      <path d="M17 6l2.5 2.5" />
      <path d="M14.5 8.5L17 11" />
    </svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v6M12 15v6M3 12h6M15 12h6" />
    </svg>`,
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6">
      <path d="M12 2.5L4.5 6v6.2c0 5.1 3.2 9.7 7.5 11.3 4.3-1.6 7.5-6.2 7.5-11.3V6L12 2.5z" />
      <rect x="9.5" y="11" width="5" height="4.5" rx="1" />
      <path d="M10.7 11V9.5a1.3 1.3 0 0 1 2.6 0V11" />
    </svg>`
  ];

  const totalIcons = 16;
  const items = [];

  function getBounds() {
    const rect = container.getBoundingClientRect();
    const iconSize = items.length > 0 ? items[0].el.getBoundingClientRect().width || 36 : 36;
    return {
      maxW: Math.max(rect.width - iconSize - 4, 120),
      maxH: Math.max(rect.height - iconSize - 4, 120)
    };
  }

  for (let i = 0; i < totalIcons; i++) {
    const el = document.createElement("span");
    el.className = "bg-sec-icon";
    el.innerHTML = iconTemplates[i % iconTemplates.length];
    container.appendChild(el);

    const bounds = getBounds();
    const x = Math.random() * bounds.maxW;
    const y = Math.random() * bounds.maxH;
    const rot = (Math.random() - 0.5) * 24;

    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(1)}deg)`;

    items.push({
      el,
      x,
      y,
      vx: (Math.random() * 0.75 + 0.35) * (Math.random() < 0.5 ? -1 : 1),
      vy: (Math.random() * 0.75 + 0.35) * (Math.random() < 0.5 ? -1 : 1),
      rot,
      vrot: (Math.random() - 0.5) * 0.25
    });
  }

  if (prefersReducedMotion) return;

  function animate() {
    const { maxW, maxH } = getBounds();

    for (const item of items) {
      item.x += item.vx;
      item.y += item.vy;
      item.rot += item.vrot;

      if (item.x <= 0) {
        item.x = 0;
        item.vx *= -1;
      } else if (item.x >= maxW) {
        item.x = maxW;
        item.vx *= -1;
      }

      if (item.y <= 0) {
        item.y = 0;
        item.vy *= -1;
      } else if (item.y >= maxH) {
        item.y = maxH;
        item.vy *= -1;
      }

      item.el.style.transform = `translate3d(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px, 0) rotate(${item.rot.toFixed(1)}deg)`;
    }

    requestAnimationFrame(animate);
  }

  requestAnimationFrame(animate);
})();

// 1. Selaraskan kedudukan tepat .celestial-bar di bawah .topbar
function syncCelestialPosition() {
  const topbar = document.querySelector(".topbar");
  const celestialBar = document.querySelector(".celestial-bar");
  if (topbar && celestialBar) {
    celestialBar.style.top = `${topbar.offsetHeight}px`;
  }
}

window.addEventListener("load", syncCelestialPosition);
window.addEventListener("resize", syncCelestialPosition);

// 2. Kawalan butang Moon & Sun (lebih kemas & konsisten)
const moonTrigger = document.getElementById("moonTrigger");
const sunTrigger = document.getElementById("sunTrigger");

if (moonTrigger && sunTrigger) {
  moonTrigger.addEventListener("click", () => {
    document.body.classList.remove("sunlit-mode");
    moonTrigger.classList.add("is-active");
    sunTrigger.classList.remove("is-active");
  });

  sunTrigger.addEventListener("click", () => {
    document.body.classList.add("sunlit-mode");
    sunTrigger.classList.add("is-active");
    moonTrigger.classList.remove("is-active");
  });
}