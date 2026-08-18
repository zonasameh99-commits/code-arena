/* ==========================================================================
   leaderboard.js
   Local/demo leaderboard data + rendering. The current user's row is
   merged in dynamically from real Store data and highlighted; everyone
   else is static demo data, clearly labeled as such in the UI.
   ========================================================================== */

const LEADERBOARD_DEMO = {
  weekly: [
    { name: "Alex Rivera", level: 14, xp: 1240, challenges: 9, streak: 6 },
    { name: "Sarah Kim", level: 13, xp: 1105, challenges: 8, streak: 4 },
    { name: "Noah Bennett", level: 11, xp: 860, challenges: 6, streak: 3 },
    { name: "Priya Nair", level: 10, xp: 790, challenges: 6, streak: 9 },
    { name: "Diego Fuentes", level: 9, xp: 640, challenges: 5, streak: 2 },
    { name: "Lena Hoffmann", level: 9, xp: 590, challenges: 4, streak: 1 },
    { name: "Tomasz Wojcik", level: 7, xp: 420, challenges: 3, streak: 5 }
  ],
  monthly: [
    { name: "Alex Rivera", level: 14, xp: 4980, challenges: 34, streak: 6 },
    { name: "Sarah Kim", level: 13, xp: 4570, challenges: 31, streak: 4 },
    { name: "Priya Nair", level: 11, xp: 3620, challenges: 26, streak: 9 },
    { name: "Noah Bennett", level: 11, xp: 3510, challenges: 24, streak: 3 },
    { name: "Diego Fuentes", level: 10, xp: 2990, challenges: 21, streak: 2 },
    { name: "Yuki Tanaka", level: 9, xp: 2640, challenges: 19, streak: 7 },
    { name: "Lena Hoffmann", level: 8, xp: 2210, challenges: 16, streak: 1 }
  ],
  allTime: [
    { name: "Alex Rivera", level: 14, xp: 5820, challenges: 46, streak: 6 },
    { name: "Sarah Kim", level: 13, xp: 5410, challenges: 42, streak: 4 },
    { name: "Priya Nair", level: 12, xp: 4790, challenges: 38, streak: 9 },
    { name: "Noah Bennett", level: 11, xp: 4120, challenges: 33, streak: 3 },
    { name: "Yuki Tanaka", level: 10, xp: 3680, challenges: 29, streak: 7 },
    { name: "Diego Fuentes", level: 10, xp: 3450, challenges: 27, streak: 2 },
    { name: "Lena Hoffmann", level: 8, xp: 2610, challenges: 20, streak: 1 }
  ]
};

const Leaderboard = {
  activeTab: "allTime",

  switchTab(tab) {
    this.activeTab = tab;
    document.querySelectorAll("[data-leaderboard-tab]").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.leaderboardTab === tab);
    });
    this.render();
  },

  render() {
    const tbody = document.getElementById("leaderboardBody");
    if (!tbody) return;

    const stats = Store.stats();
    const user = Store.getUser();
    const demoRows = LEADERBOARD_DEMO[this.activeTab];

    const rows = demoRows.map(r => ({ ...r, isCurrentUser: false }));
    rows.push({
      name: `${user.name} (You)`,
      level: stats.level,
      xp: this.activeTab === "weekly" ? Math.min(stats.totalXp, 900) : stats.totalXp,
      challenges: stats.completedCount,
      streak: stats.currentStreak,
      isCurrentUser: true
    });

    rows.sort((a, b) => b.xp - a.xp);

    tbody.innerHTML = rows.map((r, i) => `
      <tr class="${r.isCurrentUser ? "leaderboard-row--you" : ""}">
        <td class="lb-rank">${i === 0 ? '<span class="lb-medal lb-medal--1">1</span>' : i === 1 ? '<span class="lb-medal lb-medal--2">2</span>' : i === 2 ? '<span class="lb-medal lb-medal--3">3</span>' : `#${i + 1}`}</td>
        <td class="lb-dev">
          <span class="lb-avatar">${UI.escapeHtml(r.name.charAt(0))}</span>
          <span>${UI.escapeHtml(r.name)}</span>
        </td>
        <td>Lv. ${r.level}</td>
        <td>${r.xp.toLocaleString()} XP</td>
        <td>${r.challenges}</td>
        <td>${r.streak} 🔥</td>
      </tr>
    `).join("");
  }
};
