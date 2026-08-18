/* ==========================================================================
   app.js
   Application entry point. Wires up navigation, renders the dashboard,
   the challenge library (search/filter/sort), the achievements grid,
   settings, and the challenge workspace. Everything reads/writes state
   through Store (storage.js).
   ========================================================================== */

const App = {
  filters: { tech: "All", difficulty: "All", status: "All", sort: "newest", query: "" },
  activeChallengeId: null,

  init() {
    Store.init();
    Store.reconcileStreak();
    UI.hydrateIcons();
    this.applyTheme(Store.getSettings().theme);
    this.bindGlobalEvents();
    this.bindLanding();
    this.bindNav();
    this.bindChallengesPage();
    this.bindEditor();
    this.bindLeaderboard();
    this.bindSettings();
    this.bindModals();

    document.addEventListener("view:changed", (e) => this.onViewChanged(e.detail.view));
    document.addEventListener("challenge:completed", () => {
      this.renderDashboard();
    });

    // Enter straight into the app if the user has already made progress.
    const hasProgress = Object.keys(Store.getProgress()).length > 0;
    if (hasProgress) {
      this.enterApp("dashboard");
    } else {
      UI.showScreen("landing");
    }
  },

  /* ---- theme ------------------------------------------------------------*/
  applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
  },

  /* ---- landing ------------------------------------------------------------*/
  bindLanding() {
    document.getElementById("startCodingBtn").addEventListener("click", () => this.enterApp("dashboard"));
    document.getElementById("exploreChallengesBtn").addEventListener("click", () => this.enterApp("challenges"));
    document.getElementById("finalCtaBtn").addEventListener("click", () => this.enterApp("dashboard"));
    document.getElementById("landingStartLink").addEventListener("click", () => this.enterApp("dashboard"));
    document.getElementById("landingExploreLink").addEventListener("click", () => this.enterApp("challenges"));
    document.getElementById("landingLogo").addEventListener("click", () => UI.showScreen("landing"));
  },

  enterApp(view) {
    UI.showScreen("app");
    UI.showView(view);
  },

  /* ---- top-level nav ------------------------------------------------------*/
  bindNav() {
    document.querySelectorAll("[data-nav-target]").forEach(btn => {
      btn.addEventListener("click", () => UI.showView(btn.dataset.navTarget));
    });
    document.getElementById("appLogo").addEventListener("click", () => UI.showView("dashboard"));
  },

  onViewChanged(view) {
    if (view === "dashboard") this.renderDashboard();
    if (view === "challenges") this.renderChallengeList();
    if (view === "leaderboard") Leaderboard.render();
    if (view === "achievements") this.renderAchievements();
    if (view === "profile") Profile.render();
    if (view === "settings") this.renderSettings();
  },

  bindGlobalEvents() {
    // Escape closes any open modal
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        document.querySelectorAll(".modal.is-open").forEach(m => UI.closeModal(m.id));
      }
      // Make role="button" elements (e.g. the logo) activatable from the keyboard.
      if ((e.key === "Enter" || e.key === " ") && e.target.matches('[role="button"]')) {
        e.preventDefault();
        e.target.click();
      }
    });
  },

  /* ======================= DASHBOARD ======================= */
  renderDashboard() {
    const stats = Store.stats();
    const user = Store.getUser();

    document.getElementById("dashboardGreeting").textContent = `Welcome back, ${user.name}.`;
    document.getElementById("statLevel").textContent = stats.level;
    document.getElementById("statXp").textContent = stats.totalXp.toLocaleString();
    document.getElementById("statCompleted").textContent = stats.completedCount;
    document.getElementById("statStreak").textContent = stats.currentStreak;
    document.getElementById("statCompletionRate").textContent = stats.completionRate + "%";

    const li = stats.levelInfo;
    document.getElementById("levelProgressLabel").textContent = `${li.xpIntoLevel.toLocaleString()} / ${li.xpForThisLevel.toLocaleString()} XP to Level ${stats.level + 1}`;
    document.getElementById("levelProgressBar").style.width = li.progressPercent + "%";
    document.getElementById("levelBadge").textContent = "Lv. " + stats.level;

    this.renderRecentChallenges();
    this.renderRecommended();
  },

  renderRecentChallenges() {
    const progress = Store.getProgress();
    const entries = Object.entries(progress)
      .filter(([, v]) => v.status !== "not-started")
      .sort((a, b) => new Date(b[1].completedAt || 0) - new Date(a[1].completedAt || 0))
      .slice(0, 4);

    const container = document.getElementById("recentChallenges");
    if (!entries.length) {
      container.innerHTML = `<div class="empty-state">
        <p class="empty-state__title">You haven't started any challenges yet.</p>
        <p class="empty-state__hint">Jump into the library to begin your streak.</p>
      </div>`;
      return;
    }

    container.innerHTML = entries.map(([id, entry]) => {
      const c = CHALLENGES.find(ch => ch.id === id);
      if (!c) return "";
      return this.challengeRowTemplate(c, entry.status);
    }).join("");

    container.querySelectorAll("[data-open-challenge]").forEach(row => {
      row.addEventListener("click", () => this.openChallenge(row.dataset.openChallenge));
    });
  },

  challengeRowTemplate(c, status) {
    return `
      <button class="challenge-row" data-open-challenge="${c.id}">
        <div class="challenge-row__main">
          <p class="challenge-row__title">${UI.escapeHtml(c.title)}</p>
          <div class="challenge-row__meta">
            <span class="tag ${UI.difficultyClass(c.difficulty)}">${c.difficulty}</span>
            <span class="challenge-row__tech">${c.technology}</span>
            <span class="challenge-row__xp">${c.xp} XP</span>
          </div>
        </div>
        <span class="status-pill ${UI.statusClass(status)}">${UI.statusLabel(status)}</span>
      </button>
    `;
  },

  renderRecommended() {
    const progress = Store.getProgress();
    const stats = Store.stats();
    const user = Store.getUser();

    const notDone = CHALLENGES.filter(c => (progress[c.id]?.status || "not-started") !== "completed");

    // Prefer the technology the user has engaged with least, at a difficulty
    // that roughly matches their current level, favoring Easy early on.
    const preferredDifficulty = stats.level < 3 ? "Easy" : stats.level < 7 ? "Medium" : "Hard";
    const leastPracticedTech = ["HTML", "CSS", "JavaScript"].sort((a, b) => (user.skills[a] || 0) - (user.skills[b] || 0))[0];

    let recs = notDone.filter(c => c.technology === leastPracticedTech && c.difficulty === preferredDifficulty);
    if (recs.length < 3) recs = recs.concat(notDone.filter(c => c.technology === leastPracticedTech && !recs.includes(c)));
    if (recs.length < 3) recs = recs.concat(notDone.filter(c => !recs.includes(c)));
    recs = recs.slice(0, 3);

    const container = document.getElementById("recommendedChallenges");
    if (!recs.length) {
      container.innerHTML = `<div class="empty-state">
        <p class="empty-state__title">You've completed every challenge.</p>
        <p class="empty-state__hint">Check the leaderboard to see how you stack up.</p>
      </div>`;
      return;
    }
    container.innerHTML = recs.map(c => this.challengeCardTemplate(c, "not-started")).join("");
    this.bindChallengeCardButtons(container);
  },

  /* ======================= CHALLENGES LIBRARY ======================= */
  bindChallengesPage() {
    document.getElementById("challengeSearch").addEventListener("input", (e) => {
      this.filters.query = e.target.value.trim().toLowerCase();
      this.renderChallengeList();
    });

    document.querySelectorAll("[data-filter-tech]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-filter-tech]").forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        this.filters.tech = btn.dataset.filterTech;
        this.renderChallengeList();
      });
    });
    document.querySelectorAll("[data-filter-difficulty]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-filter-difficulty]").forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        this.filters.difficulty = btn.dataset.filterDifficulty;
        this.renderChallengeList();
      });
    });
    document.querySelectorAll("[data-filter-status]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-filter-status]").forEach(b => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        this.filters.status = btn.dataset.filterStatus;
        this.renderChallengeList();
      });
    });
    document.getElementById("challengeSort").addEventListener("change", (e) => {
      this.filters.sort = e.target.value;
      this.renderChallengeList();
    });

    document.getElementById("backToChallenges").addEventListener("click", () => UI.showView("challenges"));
  },

  getFilteredChallenges() {
    const progress = Store.getProgress();
    let list = CHALLENGES.map(c => ({ ...c, status: (progress[c.id]?.status) || "not-started" }));

    if (this.filters.tech !== "All") list = list.filter(c => c.technology === this.filters.tech);
    if (this.filters.difficulty !== "All") list = list.filter(c => c.difficulty === this.filters.difficulty);
    if (this.filters.status !== "All") {
      const map = { Completed: "completed", "In Progress": "in-progress", "Not Started": "not-started" };
      list = list.filter(c => c.status === map[this.filters.status]);
    }
    if (this.filters.query) {
      const q = this.filters.query;
      list = list.filter(c => c.title.toLowerCase().includes(q) || c.technology.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
    }

    const difficultyRank = { Easy: 0, Medium: 1, Hard: 2 };
    const statusRank = { "completed": 2, "in-progress": 1, "not-started": 0 };
    switch (this.filters.sort) {
      case "difficulty": list.sort((a, b) => difficultyRank[a.difficulty] - difficultyRank[b.difficulty]); break;
      case "xp": list.sort((a, b) => b.xp - a.xp); break;
      case "completion": list.sort((a, b) => statusRank[b.status] - statusRank[a.status]); break;
      case "newest":
      default: list.sort((a, b) => CHALLENGES.indexOf(b) - CHALLENGES.indexOf(a));
    }
    return list;
  },

  renderChallengeList() {
    const list = this.getFilteredChallenges();
    const grid = document.getElementById("challengeGrid");
    document.getElementById("challengeCount").textContent = `${list.length} challenge${list.length === 1 ? "" : "s"}`;

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state empty-state--wide">
        <p class="empty-state__title">No challenges found.</p>
        <p class="empty-state__hint">Try another search or filter.</p>
      </div>`;
      return;
    }

    grid.innerHTML = list.map(c => this.challengeCardTemplate(c, c.status)).join("");
    this.bindChallengeCardButtons(grid);
  },

  challengeCardTemplate(c, status) {
    return `
      <article class="challenge-card">
        <div class="challenge-card__top">
          <span class="tag ${UI.difficultyClass(c.difficulty)}">${c.difficulty}</span>
          <span class="status-pill ${UI.statusClass(status)}">${UI.statusLabel(status)}</span>
        </div>
        <h3 class="challenge-card__title">${UI.escapeHtml(c.title)}</h3>
        <p class="challenge-card__desc">${UI.escapeHtml(c.description)}</p>
        <div class="challenge-card__meta">
          <span>${c.technology}</span>
          <span>${c.xp} XP</span>
          <span>${c.estimatedTime}</span>
        </div>
        <button class="btn btn--secondary btn--block" data-start-challenge="${c.id}">Start Challenge</button>
      </article>
    `;
  },

  bindChallengeCardButtons(scope) {
    scope.querySelectorAll("[data-start-challenge]").forEach(btn => {
      btn.addEventListener("click", () => this.openChallenge(btn.dataset.startChallenge));
    });
  },

  /* ======================= CHALLENGE DETAIL ======================= */
  openChallenge(id) {
    const challenge = CHALLENGES.find(c => c.id === id);
    if (!challenge) return;
    this.activeChallengeId = id;
    Store.markInProgress(id);

    document.getElementById("challengeTitle").textContent = challenge.title;
    document.getElementById("challengeDifficultyTag").className = `tag ${UI.difficultyClass(challenge.difficulty)}`;
    document.getElementById("challengeDifficultyTag").textContent = challenge.difficulty;
    document.getElementById("challengeXpTag").textContent = challenge.xp + " XP";
    document.getElementById("challengeTimeTag").textContent = challenge.estimatedTime;
    document.getElementById("challengeDescription").textContent = challenge.instructions.description;
    document.getElementById("challengeRequirements").innerHTML = challenge.instructions.requirements.map(r => `<li>${UI.escapeHtml(r)}</li>`).join("");
    document.getElementById("challengeExpected").textContent = challenge.instructions.expected;
    document.getElementById("challengeHints").innerHTML = challenge.instructions.hints.map(h => `<li>${UI.escapeHtml(h)}</li>`).join("");

    this.renderChallengeStatusBadge();
    Editor.load(challenge);
    UI.showView("challenge-detail", { silent: true });
    document.querySelectorAll(".view").forEach(v => v.classList.toggle("is-active", v.dataset.view === "challenge-detail"));
  },

  renderChallengeStatusBadge() {
    const status = Store.getChallengeStatus(this.activeChallengeId);
    const badge = document.getElementById("challengeStatusBadge");
    badge.textContent = UI.statusLabel(status);
    badge.className = `status-pill ${UI.statusClass(status)}`;
  },

  bindEditor() {
    document.querySelectorAll("[data-editor-tab]").forEach(btn => {
      btn.addEventListener("click", () => Editor.switchTab(btn.dataset.editorTab));
    });
    const textarea = document.getElementById("codeTextarea");
    textarea.addEventListener("input", (e) => Editor.handleInput(e.target.value));
    textarea.addEventListener("scroll", () => Editor.syncScroll());
    textarea.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const start = textarea.selectionStart, end = textarea.selectionEnd;
        textarea.value = textarea.value.slice(0, start) + "  " + textarea.value.slice(end);
        textarea.selectionStart = textarea.selectionEnd = start + 2;
        Editor.handleInput(textarea.value);
      }
    });

    document.getElementById("runCodeBtn").addEventListener("click", () => Editor.runPreview());
    document.getElementById("submitSolutionBtn").addEventListener("click", () => Editor.submit());
    document.getElementById("clearBufferBtn").addEventListener("click", () => Editor.clearActiveBuffer());
    document.getElementById("resetStarterBtn").addEventListener("click", () => Editor.resetToStarter());
  },

  /* ======================= ACHIEVEMENTS ======================= */
  renderAchievements() {
    const unlocked = Store.getAchievements();
    const grid = document.getElementById("achievementsGrid");
    const unlockedCount = Object.keys(unlocked).length;
    document.getElementById("achievementsSummary").textContent = `${unlockedCount} / ${ACHIEVEMENT_DEFS.length} unlocked`;

    grid.innerHTML = ACHIEVEMENT_DEFS.map(def => {
      const isUnlocked = !!unlocked[def.id];
      return `
        <div class="achievement-card ${isUnlocked ? "achievement-card--unlocked" : ""}">
          <div class="achievement-card__icon">${UI.icon(isUnlocked ? def.icon : "lock", 22)}</div>
          <div>
            <p class="achievement-card__name">${def.name}</p>
            <p class="achievement-card__desc">${def.description}</p>
            ${isUnlocked ? `<p class="achievement-card__date">Unlocked ${UI.formatDate(unlocked[def.id])}</p>` : ""}
          </div>
        </div>
      `;
    }).join("");
  },

  /* ======================= LEADERBOARD ======================= */
  bindLeaderboard() {
    document.querySelectorAll("[data-leaderboard-tab]").forEach(btn => {
      btn.addEventListener("click", () => Leaderboard.switchTab(btn.dataset.leaderboardTab));
    });
  },

  /* ======================= SETTINGS ======================= */
  bindSettings() {
    document.querySelectorAll("[data-theme-option]").forEach(btn => {
      btn.addEventListener("click", () => {
        const theme = btn.dataset.themeOption;
        const settings = Store.getSettings();
        settings.theme = theme;
        Store.setSettings(settings);
        this.applyTheme(theme);
        this.renderSettings();
        UI.toast("Settings saved.", "default");
      });
    });

    document.getElementById("notificationsToggle").addEventListener("change", (e) => {
      const settings = Store.getSettings();
      settings.notifications = e.target.checked;
      Store.setSettings(settings);
      UI.toast("Settings saved.", "default");
    });

    document.getElementById("profileNameInput").addEventListener("change", (e) => {
      const user = Store.getUser();
      user.name = e.target.value.trim() || user.name;
      Store.setUser(user);
      UI.toast("Settings saved.", "default");
    });
    document.getElementById("profileBioInput").addEventListener("change", (e) => {
      const user = Store.getUser();
      user.bio = e.target.value.trim();
      Store.setUser(user);
      UI.toast("Settings saved.", "default");
    });

    document.getElementById("exportProgressBtn").addEventListener("click", () => {
      const data = Store.exportProgress();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "codearena-progress.json";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      UI.toast("Progress exported successfully.", "success");
    });

    document.getElementById("resetProgressBtn").addEventListener("click", () => UI.openModal("resetModal"));
    document.getElementById("confirmResetBtn").addEventListener("click", () => {
      Store.resetProgress();
      UI.closeModal("resetModal");
      UI.toast("Progress reset.", "default");
      this.renderSettings();
      UI.showView("dashboard");
    });
  },

  renderSettings() {
    const settings = Store.getSettings();
    const user = Store.getUser();
    document.querySelectorAll("[data-theme-option]").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.themeOption === settings.theme);
    });
    document.getElementById("notificationsToggle").checked = settings.notifications;
    document.getElementById("profileNameInput").value = user.name;
    document.getElementById("profileBioInput").value = user.bio;
  },

  /* ======================= MODALS ======================= */
  bindModals() {
    document.getElementById("cancelResetBtn").addEventListener("click", () => UI.closeModal("resetModal"));
  }
};

document.addEventListener("DOMContentLoaded", () => App.init());
