/* ==========================================================================
   ui.js
   Cross-cutting UI utilities: toasts, icon rendering, view routing between
   the landing page / app shell, and small DOM helpers shared by other
   modules.
   ========================================================================== */

const UI = {

  /* ---- icon helper -------------------------------------------------------
     Small inline-SVG icon set (no icon font / library dependency). Returns
     an SVG string sized by the `size` param. */
  icon(name, size = 18) {
    const paths = {
      dashboard: '<path d="M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z"/>',
      challenges: '<path d="M9 18l6-6-6-6"/><path d="M4 4h2M4 20h2"/>',
      leaderboard: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 6h2a2 2 0 0 1 0 4h-1M7 6H5a2 2 0 0 0 0 4h1"/>',
      achievements: '<circle cx="12" cy="8" r="5"/><path d="M8.5 13 7 22l5-3 5 3-1.5-9"/>',
      profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.6V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.6-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.6V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.6 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.5 1z"/>',
      flame: '<path d="M12 2s-6 6.5-6 11a6 6 0 0 0 12 0c0-1.5-.6-2.7-1.2-3.7.1 1.3-.5 2.4-1.3 2.4-1 0-1.2-1-1-2C14.8 7 12 5 12 2z"/>',
      xp: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/>',
      check: '<path d="M20 6 9 17l-5-5"/>',
      cross: '<path d="M18 6 6 18M6 6l12 12"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
      close: '<path d="M18 6 6 18M6 6l12 12"/>',
      run: '<path d="M6 4 20 12 6 20z"/>',
      reset: '<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>',
      clear: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
      download: '<path d="M12 3v12"/><path d="m6 11 6 6 6-6"/><path d="M5 21h14"/>',
      trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
      menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
      arrowUp: '<path d="M12 19V5"/><path d="m5 12 7-7 7 7"/>',
      spark: '<path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8"/>',
      rocket: '<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/>',
      brush: '<path d="M9.06 11.9l8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.49 2.02 4 2.02 2.2 0 4-1.8 4-4.04a3.01 3.01 0 0 0-3-3.02z"/>',
      bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6l1-8z"/>',
      target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
      crown: '<path d="m2 18 2-11 5 5 3-7 3 7 5-5 2 11z"/><path d="M4 22h16"/>',
      lock: '<rect x="4" y="11" width="16" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
      trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 6h2a2 2 0 0 1 0 4h-1M7 6H5a2 2 0 0 0 0 4h1"/>'
    };
    const body = paths[name] || paths.spark;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`;
  },

  /* Replace every <span class="icon" data-icon="name"></span> placeholder
     in the static HTML with its inline SVG. Run once on init. */
  hydrateIcons(scope = document) {
    scope.querySelectorAll(".icon[data-icon]").forEach(el => {
      const size = parseInt(el.dataset.size, 10) || 18;
      el.innerHTML = UI.icon(el.dataset.icon, size);
      el.classList.add("icon--ready");
    });
  },

  /* ---- toasts -------------------------------------------------------------*/
  toast(message, variant = "default", opts = {}) {
    const stack = document.getElementById("toastStack");
    if (!stack) return;
    const el = document.createElement("div");
    el.className = `toast toast--${variant}`;
    el.setAttribute("role", "status");
    el.innerHTML = `
      <span class="toast__icon">${UI.icon(variant === "success" ? "check" : variant === "error" ? "cross" : "xp", 16)}</span>
      <span class="toast__msg">${message}</span>
    `;
    stack.appendChild(el);
    requestAnimationFrame(() => el.classList.add("toast--visible"));
    const life = opts.duration || 3200;
    setTimeout(() => {
      el.classList.remove("toast--visible");
      setTimeout(() => el.remove(), 250);
    }, life);
  },

  /* ---- view routing --------------------------------------------------------
     Two top-level "screens": the marketing landing page, and the app shell
     (sidebar + views). Within the app shell, `showView` toggles which
     [data-view] section is visible and updates nav active state. */
  showScreen(screen) {
    document.getElementById("landingScreen").classList.toggle("is-hidden", screen !== "landing");
    document.getElementById("appScreen").classList.toggle("is-hidden", screen !== "app");
  },

  showView(viewName, opts = {}) {
    document.querySelectorAll(".view").forEach(v => v.classList.toggle("is-active", v.dataset.view === viewName));
    document.querySelectorAll("[data-nav-target]").forEach(n => n.classList.toggle("is-active", n.dataset.navTarget === viewName));
    document.getElementById("appMain").scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    window.location.hash = viewName;
    if (!opts.silent) document.dispatchEvent(new CustomEvent("view:changed", { detail: { view: viewName, ...opts } }));
  },

  /* ---- modal ---------------------------------------------------------------*/
  openModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.add("is-open");
    document.body.classList.add("no-scroll");
  },
  closeModal(id) {
    const modal = document.getElementById(id);
    if (!modal) return;
    modal.classList.remove("is-open");
    document.body.classList.remove("no-scroll");
  },

  /* ---- small helpers --------------------------------------------------- */
  escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  },

  difficultyClass(difficulty) {
    return { Easy: "tag--easy", Medium: "tag--medium", Hard: "tag--hard" }[difficulty] || "";
  },

  statusLabel(status) {
    return { "not-started": "Not started", "in-progress": "In progress", "completed": "Completed" }[status] || "Not started";
  },

  statusClass(status) {
    return { "not-started": "status--pending", "in-progress": "status--progress", "completed": "status--done" }[status] || "status--pending";
  },

  formatDate(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }
};

/* Close any open modal when its backdrop or a [data-close-modal] is clicked */
document.addEventListener("click", (e) => {
  const closeBtn = e.target.closest("[data-close-modal]");
  if (closeBtn) UI.closeModal(closeBtn.closest(".modal").id);
  if (e.target.classList.contains("modal__backdrop")) UI.closeModal(e.target.closest(".modal").id);
});
