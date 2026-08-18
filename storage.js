/* ==========================================================================
   storage.js
   Thin persistence layer over localStorage + the core game-state logic:
   XP, levels, streaks and achievements. Every other module reads/writes
   state exclusively through the Store object defined here.
   ========================================================================== */

const STORAGE_KEYS = {
  user: "codearena_user",
  progress: "codearena_progress",
  achievements: "codearena_achievements",
  streak: "codearena_streak",
  settings: "codearena_settings"
};

/* ---- generic reusable storage functions -------------------------------- */

function saveData(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    console.error("saveData failed:", err);
    return false;
  }
}

function loadData(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.error("loadData failed:", err);
    return fallback;
  }
}

function updateData(key, updater, fallback) {
  const current = loadData(key, fallback);
  const next = updater(current);
  saveData(key, next);
  return next;
}

function removeData(key) {
  localStorage.removeItem(key);
}

/* ---- level curve --------------------------------------------------------
   Level N requires roughly N^2 * growth XP, giving the familiar
   "each level takes a bit more" curve without hardcoding results. */

const LEVEL_GROWTH = 50;

function xpRequiredForLevel(level) {
  if (level <= 1) return 0;
  return Math.round(LEVEL_GROWTH * Math.pow(level - 1, 1.6) * 3.2 / 3.2) +
    (level - 1) * 100 - (level - 1) * 0; // keep formula simple & monotonic
}

/* Simpler, explicit monotonic curve (kept deterministic + easy to read). */
function levelThreshold(level) {
  // Level 1 -> 0, Level 2 -> 100, Level 3 -> 250, Level 4 -> 450, Level 5 -> 700 ...
  if (level <= 1) return 0;
  let total = 0;
  for (let l = 2; l <= level; l++) {
    total += 100 + (l - 2) * 50;
  }
  return total;
}

function calculateLevel(totalXp) {
  let level = 1;
  while (levelThreshold(level + 1) <= totalXp) {
    level++;
    if (level > 200) break; // safety valve
  }
  const currentFloor = levelThreshold(level);
  const nextCeiling = levelThreshold(level + 1);
  const xpIntoLevel = totalXp - currentFloor;
  const xpForThisLevel = nextCeiling - currentFloor;
  return {
    level,
    currentFloor,
    nextCeiling,
    xpIntoLevel,
    xpForThisLevel,
    progressPercent: xpForThisLevel > 0 ? Math.min(100, Math.round((xpIntoLevel / xpForThisLevel) * 100)) : 100
  };
}

/* ---- default state -------------------------------------------------------*/

function defaultUser() {
  return {
    name: "Mazen",
    username: "mazen.dev",
    bio: "Frontend developer leveling up one challenge at a time.",
    joined: new Date().toISOString(),
    totalXp: 0,
    skills: { HTML: 0, CSS: 0, JavaScript: 0 }
  };
}

function defaultProgress() {
  // Map of challengeId -> { status: 'not-started'|'in-progress'|'completed', xpAwarded, completedAt, code }
  return {};
}

function defaultAchievements() {
  return {}; // map of achievementId -> unlockedAt ISO string
}

function defaultStreak() {
  return { current: 0, longest: 0, lastActiveDate: null, activityLog: {} }; // activityLog: 'YYYY-MM-DD' -> count
}

function defaultSettings() {
  return { theme: "dark", notifications: true };
}

/* ---- Store: single access point used by the rest of the app ------------- */

const Store = {
  init() {
    if (loadData(STORAGE_KEYS.user, null) === null) saveData(STORAGE_KEYS.user, defaultUser());
    if (loadData(STORAGE_KEYS.progress, null) === null) saveData(STORAGE_KEYS.progress, defaultProgress());
    if (loadData(STORAGE_KEYS.achievements, null) === null) saveData(STORAGE_KEYS.achievements, defaultAchievements());
    if (loadData(STORAGE_KEYS.streak, null) === null) saveData(STORAGE_KEYS.streak, defaultStreak());
    if (loadData(STORAGE_KEYS.settings, null) === null) saveData(STORAGE_KEYS.settings, defaultSettings());
  },

  getUser() { return loadData(STORAGE_KEYS.user, defaultUser()); },
  setUser(user) { saveData(STORAGE_KEYS.user, user); },

  getProgress() { return loadData(STORAGE_KEYS.progress, defaultProgress()); },
  setProgress(progress) { saveData(STORAGE_KEYS.progress, progress); },

  getAchievements() { return loadData(STORAGE_KEYS.achievements, defaultAchievements()); },
  setAchievements(a) { saveData(STORAGE_KEYS.achievements, a); },

  getStreak() { return loadData(STORAGE_KEYS.streak, defaultStreak()); },
  setStreak(s) { saveData(STORAGE_KEYS.streak, s); },

  getSettings() { return loadData(STORAGE_KEYS.settings, defaultSettings()); },
  setSettings(s) { saveData(STORAGE_KEYS.settings, s); },

  /* Challenge-in-progress code buffers (kept separate from progress meta so
     saving a keystroke doesn't rewrite completion records). */
  getSavedCode(challengeId) {
    return loadData("codearena_code_" + challengeId, null);
  },
  saveCode(challengeId, code) {
    saveData("codearena_code_" + challengeId, code);
  },

  todayKey() {
    const d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  },

  /* Record activity for today's date and recompute the streak. Called any
     time a challenge is completed. */
  recordActivity() {
    const streak = this.getStreak();
    const today = this.todayKey();
    streak.activityLog[today] = (streak.activityLog[today] || 0) + 1;

    if (streak.lastActiveDate === today) {
      // already counted today, streak unchanged
    } else {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const yKey = yesterday.getFullYear() + "-" + String(yesterday.getMonth() + 1).padStart(2, "0") + "-" + String(yesterday.getDate()).padStart(2, "0");

      if (streak.lastActiveDate === yKey) {
        streak.current += 1;
      } else {
        streak.current = 1;
      }
      streak.lastActiveDate = today;
      streak.longest = Math.max(streak.longest, streak.current);
    }
    this.setStreak(streak);
    return streak;
  },

  /* Checks whether the streak should be reset because a day was missed.
     Call this once on load, before rendering anything streak-related. */
  reconcileStreak() {
    const streak = this.getStreak();
    if (!streak.lastActiveDate) return streak;
    const today = this.todayKey();
    if (streak.lastActiveDate === today) return streak;

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yKey = yesterday.getFullYear() + "-" + String(yesterday.getMonth() + 1).padStart(2, "0") + "-" + String(yesterday.getDate()).padStart(2, "0");

    if (streak.lastActiveDate !== yKey) {
      streak.current = 0;
      this.setStreak(streak);
    }
    return streak;
  },

  stats() {
    const user = this.getUser();
    const progress = this.getProgress();
    const streak = this.getStreak();
    const completed = Object.values(progress).filter(p => p.status === "completed");
    const totalChallenges = CHALLENGES.length;
    const levelInfo = calculateLevel(user.totalXp);
    return {
      level: levelInfo.level,
      levelInfo,
      totalXp: user.totalXp,
      completedCount: completed.length,
      totalChallenges,
      completionRate: totalChallenges > 0 ? Math.round((completed.length / totalChallenges) * 100) : 0,
      currentStreak: streak.current,
      longestStreak: streak.longest
    };
  },

  /* Award XP + mark a challenge completed. No-ops (returns null) if the
     challenge already awarded XP, preventing double-dipping. */
  completeChallenge(challengeId) {
    const challenge = CHALLENGES.find(c => c.id === challengeId);
    if (!challenge) return null;

    const progress = this.getProgress();
    const entry = progress[challengeId] || { status: "not-started" };

    if (entry.status === "completed") {
      return { alreadyCompleted: true };
    }

    entry.status = "completed";
    entry.xpAwarded = challenge.xp;
    entry.completedAt = new Date().toISOString();
    progress[challengeId] = entry;
    this.setProgress(progress);

    const user = this.getUser();
    const prevLevel = calculateLevel(user.totalXp).level;
    user.totalXp += challenge.xp;
    user.skills[challenge.technology] = (user.skills[challenge.technology] || 0) + 1;
    this.setUser(user);

    const streak = this.recordActivity();
    const newLevel = calculateLevel(user.totalXp).level;

    const newlyUnlocked = this.checkAchievements();

    return {
      alreadyCompleted: false,
      xpAwarded: challenge.xp,
      leveledUp: newLevel > prevLevel,
      newLevel,
      streak,
      newlyUnlocked
    };
  },

  markInProgress(challengeId) {
    const progress = this.getProgress();
    if (!progress[challengeId] || progress[challengeId].status === "not-started") {
      progress[challengeId] = { status: "in-progress" };
      this.setProgress(progress);
    }
  },

  getChallengeStatus(challengeId) {
    const progress = this.getProgress();
    return (progress[challengeId] && progress[challengeId].status) || "not-started";
  },

  /* ---- achievements ---- */
  checkAchievements() {
    const progress = this.getProgress();
    const completed = Object.entries(progress).filter(([, v]) => v.status === "completed");
    const user = this.getUser();
    const streak = this.getStreak();
    const levelInfo = calculateLevel(user.totalXp);
    const achievements = this.getAchievements();

    const cssCompleted = completed.filter(([id]) => id.startsWith("css-")).length;
    const jsCompleted = completed.filter(([id]) => id.startsWith("js-")).length;

    const checks = {
      "first-code": completed.length >= 1,
      "getting-started": completed.length >= 5,
      "css-explorer": cssCompleted >= 10,
      "js-builder": jsCompleted >= 10,
      "challenge-hunter": completed.length >= 25,
      "on-fire": streak.current >= 7,
      "level-up": levelInfo.level >= 5,
      "elite-developer": levelInfo.level >= 10
    };

    const newlyUnlocked = [];
    Object.entries(checks).forEach(([id, met]) => {
      if (met && !achievements[id]) {
        achievements[id] = new Date().toISOString();
        newlyUnlocked.push(id);
      }
    });

    if (newlyUnlocked.length) this.setAchievements(achievements);
    return newlyUnlocked;
  },

  exportProgress() {
    return {
      exportedAt: new Date().toISOString(),
      user: this.getUser(),
      progress: this.getProgress(),
      achievements: this.getAchievements(),
      streak: this.getStreak(),
      settings: this.getSettings()
    };
  },

  resetProgress() {
    saveData(STORAGE_KEYS.user, defaultUser());
    saveData(STORAGE_KEYS.progress, defaultProgress());
    saveData(STORAGE_KEYS.achievements, defaultAchievements());
    saveData(STORAGE_KEYS.streak, defaultStreak());
    // settings (theme) intentionally preserved across a progress reset
    CHALLENGES.forEach(c => removeData("codearena_code_" + c.id));
  }
};

const ACHIEVEMENT_DEFS = [
  { id: "first-code", name: "First Code", description: "Complete your first challenge.", icon: "spark" },
  { id: "getting-started", name: "Getting Started", description: "Complete 5 challenges.", icon: "rocket" },
  { id: "css-explorer", name: "CSS Explorer", description: "Complete 10 CSS challenges.", icon: "brush" },
  { id: "js-builder", name: "JavaScript Builder", description: "Complete 10 JavaScript challenges.", icon: "bolt" },
  { id: "challenge-hunter", name: "Challenge Hunter", description: "Complete 25 challenges.", icon: "target" },
  { id: "on-fire", name: "On Fire", description: "Maintain a 7-day streak.", icon: "flame" },
  { id: "level-up", name: "Level Up", description: "Reach Level 5.", icon: "arrow-up" },
  { id: "elite-developer", name: "Elite Developer", description: "Reach Level 10.", icon: "crown" }
];
