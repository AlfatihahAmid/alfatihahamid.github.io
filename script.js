const navButtons = document.querySelectorAll(".nav-btn");
const jumpButtons = document.querySelectorAll("[data-jump]");
const panels = document.querySelectorAll(".section-panel");
const toggleEditBtn = document.getElementById("toggleEditBtn");
const printBtn = document.getElementById("printBtn");
const editStatus = document.getElementById("editStatus");
const appLayout = document.getElementById("appLayout");
const menuToggle = document.getElementById("menuToggle");
const navWrap = document.getElementById("navWrap");
const brandHome = document.getElementById("brandHome");

function openSection(targetId, scrollToMain = false) {
  navButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.target === targetId);
  });

  panels.forEach((panel) => {
    panel.classList.toggle("active", panel.id === targetId);
  });

  if (navWrap.classList.contains("open")) {
    navWrap.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  if (scrollToMain) {
    document.querySelector(".main-content").scrollIntoView({ behavior: "smooth" });
  } else {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

navButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    openSection(btn.dataset.target, true);
  });
});

jumpButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    openSection(btn.dataset.jump, true);
  });
});

brandHome.addEventListener("click", (e) => {
  e.preventDefault();
  openSection("sec-a", false);
});

menuToggle.addEventListener("click", () => {
  const isOpen = navWrap.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

let isEditing = false;
toggleEditBtn.addEventListener("click", () => {
  isEditing = !isEditing;
  const editableTargets = document.querySelectorAll("h1, h2, h3, h4, p, li");

  editableTargets.forEach((el) => {
    el.setAttribute("contenteditable", isEditing ? "true" : "false");
  });

  appLayout.classList.toggle("editable-active", isEditing);
  toggleEditBtn.textContent = isEditing ? "Done Edit" : "Quick Edit";
  editStatus.textContent = isEditing
    ? "Quick Edit Mode — click any text to edit"
    : "View Mode • Ready for Review";
});

printBtn.addEventListener("click", () => {
  window.print();
});