/* ==========================================================================
   editor.js
   A small textarea-based code editor (HTML/CSS/JS tabs), a sandboxed
   live-preview iframe, and the validation runner that checks a learner's
   submission against a challenge's validationRules.
   ========================================================================== */

const Editor = {
  currentChallenge: null,
  buffers: { html: "", css: "", js: "" },
  activeTab: "html",

  load(challenge) {
    this.currentChallenge = challenge;
    const saved = Store.getSavedCode(challenge.id);
    this.buffers = saved ? { ...saved } : { ...challenge.starterCode };
    this.activeTab = "html";
    this.renderTabs();
    this.renderBuffer();
    this.updateLineNumbers();
    document.getElementById("challengeResult").classList.add("is-hidden");
    document.getElementById("challengeResult").innerHTML = "";
    this.runPreview();
  },

  renderTabs() {
    document.querySelectorAll("[data-editor-tab]").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.editorTab === this.activeTab);
    });
  },

  switchTab(tab) {
    this.activeTab = tab;
    this.renderTabs();
    this.renderBuffer();
    this.updateLineNumbers();
  },

  renderBuffer() {
    const textarea = document.getElementById("codeTextarea");
    textarea.value = this.buffers[this.activeTab];
    textarea.dataset.lang = this.activeTab;
  },

  handleInput(value) {
    this.buffers[this.activeTab] = value;
    this.updateLineNumbers();
    Store.saveCode(this.currentChallenge.id, this.buffers);
    Store.markInProgress(this.currentChallenge.id);
  },

  updateLineNumbers() {
    const textarea = document.getElementById("codeTextarea");
    const gutter = document.getElementById("editorGutter");
    const lines = textarea.value.split("\n").length;
    let html = "";
    for (let i = 1; i <= lines; i++) html += `<span>${i}</span>`;
    gutter.innerHTML = html;
  },

  syncScroll() {
    const textarea = document.getElementById("codeTextarea");
    const gutter = document.getElementById("editorGutter");
    gutter.scrollTop = textarea.scrollTop;
  },

  clearActiveBuffer() {
    this.buffers[this.activeTab] = "";
    this.renderBuffer();
    this.updateLineNumbers();
    Store.saveCode(this.currentChallenge.id, this.buffers);
  },

  resetToStarter() {
    this.buffers = { ...this.currentChallenge.starterCode };
    this.renderBuffer();
    this.updateLineNumbers();
    Store.saveCode(this.currentChallenge.id, this.buffers);
    UI.toast("Reset to starter code", "default");
  },

  buildDocument() {
    const { html, css, js } = this.buffers;
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${html}<script>${js}<\/script></body></html>`;
  },

  runPreview() {
    const frame = document.getElementById("previewFrame");
    frame.srcdoc = this.buildDocument();
  },

  /* Validate the current buffers against the loaded challenge's rules.
     For rules that need to inspect the rendered DOM, we spin up a
     detached (not appended) sandboxed iframe, write the document into it,
     and query its contentDocument once loaded. */
  submit() {
    const challenge = this.currentChallenge;
    const rules = challenge.validationRules;
    const staticSource = { html: this.buffers.html, css: this.buffers.css, js: this.buffers.js };

    const needsDom = rules.some(r => r.type === "domQuery" || r.type === "domStyle");

    const finish = (doc) => {
      const results = rules.map(rule => this.evaluateRule(rule, staticSource, doc));
      const passed = results.every(r => r.passed);
      this.renderResult(passed, results);

      if (passed) {
        const outcome = Store.completeChallenge(challenge.id);
        if (outcome && !outcome.alreadyCompleted) {
          UI.toast(`+${outcome.xpAwarded} XP earned.`, "success");
          if (outcome.leveledUp) {
            setTimeout(() => UI.toast(`Level up! You reached Level ${outcome.newLevel}.`, "success"), 500);
          }
          (outcome.newlyUnlocked || []).forEach((id, idx) => {
            const def = ACHIEVEMENT_DEFS.find(a => a.id === id);
            setTimeout(() => UI.toast(`Achievement unlocked: ${def ? def.name : id}`, "success"), 900 + idx * 500);
          });
          document.dispatchEvent(new CustomEvent("challenge:completed", { detail: { challengeId: challenge.id } }));
        } else {
          UI.toast("Challenge passed again — XP already awarded.", "default");
        }
        App.renderChallengeStatusBadge();
      }
    };

    if (!needsDom) {
      finish(null);
      return;
    }

    const sandbox = document.createElement("iframe");
    sandbox.setAttribute("sandbox", "allow-scripts");
    sandbox.style.display = "none";
    document.body.appendChild(sandbox);
    sandbox.srcdoc = this.buildDocument();
    sandbox.onload = () => {
      let doc = null;
      try { doc = sandbox.contentDocument; } catch (e) { doc = null; }
      finish(doc);
      setTimeout(() => sandbox.remove(), 50);
    };
  },

  evaluateRule(rule, source, doc) {
    const code = source[rule.target] || "";
    switch (rule.type) {
      case "contains": {
        const passed = rule.pattern instanceof RegExp ? rule.pattern.test(code) : code.includes(rule.pattern);
        return { passed, message: rule.message };
      }
      case "notContains": {
        const passed = rule.pattern instanceof RegExp ? !rule.pattern.test(code) : !code.includes(rule.pattern);
        return { passed, message: rule.message };
      }
      case "count": {
        const matches = code.match(rule.pattern) || [];
        return { passed: matches.length >= rule.min, message: rule.message };
      }
      case "domQuery": {
        if (!doc) return { passed: false, message: rule.message };
        let found;
        try { found = doc.querySelector(rule.selector); } catch (e) { found = null; }
        return { passed: !!found, message: rule.message };
      }
      case "domStyle": {
        if (!doc) return { passed: false, message: rule.message };
        let el;
        try { el = doc.querySelector(rule.selector); } catch (e) { el = null; }
        if (!el) return { passed: false, message: rule.message };
        const value = doc.defaultView.getComputedStyle(el)[rule.property];
        const passed = rule.matches instanceof RegExp ? rule.matches.test(value) : value === rule.value;
        return { passed, message: rule.message };
      }
      default:
        return { passed: false, message: rule.message || "Unknown rule" };
    }
  },

  renderResult(passed, results) {
    const box = document.getElementById("challengeResult");
    box.classList.remove("is-hidden");
    box.className = `challenge-result ${passed ? "challenge-result--pass" : "challenge-result--fail"}`;
    const failing = results.filter(r => !r.passed);
    box.innerHTML = `
      <div class="challenge-result__head">
        ${UI.icon(passed ? "check" : "cross", 20)}
        <span>${passed ? "Challenge Passed" : "Challenge Failed"}</span>
      </div>
      ${failing.length ? `<ul class="challenge-result__list">${failing.map(f => `<li>${UI.escapeHtml(f.message)}</li>`).join("")}</ul>`
        : `<p class="challenge-result__note">All requirements met. Nice work.</p>`}
    `;
  }
};
