/* ==========================================================================
   profile.js
   Renders the developer profile page: identity, stats, skill bars, and a
   GitHub-style activity heatmap built from the streak's activityLog.
   ========================================================================== */

const Profile = {
  render() {
    const user = Store.getUser();
    const stats = Store.stats();
    const streak = Store.getStreak();

    document.getElementById("profileName").textContent = user.name;
    document.getElementById("profileUsername").textContent = "@" + user.username;
    document.getElementById("profileBio").textContent = user.bio;
    document.getElementById("profileAvatar").textContent = user.name.charAt(0).toUpperCase();

    document.getElementById("profileLevel").textContent = stats.level;
    document.getElementById("profileXp").textContent = stats.totalXp.toLocaleString();
    document.getElementById("profileCompleted").textContent = stats.completedCount;
    document.getElementById("profileStreak").textContent = stats.currentStreak;
    document.getElementById("profileLongestStreak").textContent = streak.longest;

    this.renderSkills(user.skills);
    this.renderHeatmap(streak.activityLog);
    this.renderActivityList();
  },

  renderSkills(skills) {
    const container = document.getElementById("profileSkills");
    const maxCompleted = Math.max(1, ...Object.values(skills));
    const order = ["HTML", "CSS", "JavaScript"];
    container.innerHTML = order.map(tech => {
      const count = skills[tech] || 0;
      const pct = Math.round((count / maxCompleted) * 100);
      return `
        <div class="skill-row">
          <div class="skill-row__label"><span>${tech}</span><span class="skill-row__count">${count} solved</span></div>
          <div class="skill-row__track"><div class="skill-row__fill" style="width:${count ? Math.max(pct, 8) : 0}%"></div></div>
        </div>
      `;
    }).join("");
  },

  /* GitHub-style contribution heatmap for the last 12 weeks, built from
     activityLog which maps 'YYYY-MM-DD' -> completions that day. */
  renderHeatmap(activityLog) {
    const grid = document.getElementById("activityHeatmap");
    if (!grid) return;

    const days = [];
    const today = new Date();
    const totalDays = 84; // 12 weeks
    for (let i = totalDays - 1; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      const key = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
      days.push({ key, count: activityLog[key] || 0 });
    }

    const levelOf = (count) => count === 0 ? 0 : count === 1 ? 1 : count === 2 ? 2 : count <= 4 ? 3 : 4;

    grid.innerHTML = days.map(d => `<span class="heatmap-cell" data-level="${levelOf(d.count)}" title="${d.key}: ${d.count} completed"></span>`).join("");
  },

  renderActivityList() {
    const list = document.getElementById("profileActivityList");
    const progress = Store.getProgress();
    const completed = Object.entries(progress)
      .filter(([, v]) => v.status === "completed")
      .sort((a, b) => new Date(b[1].completedAt) - new Date(a[1].completedAt))
      .slice(0, 6);

    if (!completed.length) {
      list.innerHTML = `<div class="empty-state">
        <p class="empty-state__title">You haven't completed any challenges yet.</p>
        <p class="empty-state__hint">Solve a challenge to see it appear here.</p>
      </div>`;
      return;
    }

    list.innerHTML = completed.map(([id, entry]) => {
      const challenge = CHALLENGES.find(c => c.id === id);
      if (!challenge) return "";
      return `
        <div class="activity-item">
          <span class="activity-item__dot"></span>
          <div>
            <p class="activity-item__title">${UI.escapeHtml(challenge.title)}</p>
            <p class="activity-item__meta">${challenge.technology} · +${entry.xpAwarded} XP · ${UI.formatDate(entry.completedAt)}</p>
          </div>
        </div>
      `;
    }).join("");
  }
};
