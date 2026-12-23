/* G0096 – Ocean Base | UI Module */

window.OceanBase = window.OceanBase || {};

OceanBase.UI = {
  elements: {},

  init() {
    this.elements = {
      hud: document.getElementById("hud"),
      level: document.getElementById("hud-level"),
      health: document.getElementById("hud-health"),
      oxygen: document.getElementById("hud-oxygen"),
      topEnergy: document.getElementById("hud-top-energy"),
      objective: document.getElementById("hud-objective"),
      threats: document.getElementById("hud-threats"),
      resources: document.getElementById("hud-resources"),
      time: document.getElementById("hud-time"),
      score: document.getElementById("hud-score"),
      overlay: document.getElementById("overlay"),
      subtitle: document.getElementById("overlay-subtitle"),
      levelGrid: document.getElementById("level-grid"),
      btnStart: document.getElementById("btn-start"),
      btnRestart: document.getElementById("btn-restart"),
      btnNextLevel: document.getElementById("btn-next-level"),
      btnMenu: document.getElementById("btn-menu"),
      abilityBar: document.getElementById("ability-bar"),
      scrubberSlot: document.getElementById("ability-scrubber"),
      scrubberState: document.getElementById("scrubber-state"),
      shieldSlot: document.getElementById("ability-shield"),
      shieldState: document.getElementById("shield-state"),
      repairSlot: document.getElementById("ability-repair"),
      repairState: document.getElementById("repair-state"),
      pulseSlot: document.getElementById("ability-pulse"),
      pulseState: document.getElementById("pulse-state")
    };
  },

  bindActions({ onStart, onRestart, onNextLevel, onMenu }) {
    const wrap = (fn) => (e) => {
      if (e.currentTarget && e.currentTarget.blur) e.currentTarget.blur();
      fn();
    };
    if (this.elements.btnStart) {
      this.elements.btnStart.addEventListener("click", wrap(onStart));
    }
    if (this.elements.btnRestart) {
      this.elements.btnRestart.addEventListener("click", wrap(onRestart));
    }
    if (this.elements.btnNextLevel && onNextLevel) {
      this.elements.btnNextLevel.addEventListener("click", wrap(onNextLevel));
    }
    if (this.elements.btnMenu && onMenu) {
      this.elements.btnMenu.addEventListener("click", wrap(onMenu));
    }
  },

  showHUD() {
    this.elements.hud.classList.remove("hidden");
    this.elements.hud.setAttribute("aria-hidden", "false");
    if (this.elements.abilityBar) {
      this.elements.abilityBar.classList.remove("hidden");
      this.elements.abilityBar.setAttribute("aria-hidden", "false");
    }
  },

  hideHUD() {
    this.elements.hud.classList.add("hidden");
    this.elements.hud.setAttribute("aria-hidden", "true");
    if (this.elements.abilityBar) {
      this.elements.abilityBar.classList.add("hidden");
      this.elements.abilityBar.setAttribute("aria-hidden", "true");
    }
  },

  showOverlay(subtitleText, showRestart = false, showLevels = false, showNext = false) {
    this.elements.subtitle.textContent = subtitleText;
    this.elements.btnStart.classList.toggle("hidden", showRestart);
    this.elements.btnRestart.classList.toggle("hidden", !showRestart);
    if (this.elements.btnNextLevel) {
      this.elements.btnNextLevel.classList.toggle("hidden", !showNext);
    }
    if (this.elements.btnMenu) {
      this.elements.btnMenu.classList.toggle("hidden", showLevels || !showRestart);
    }
    if (this.elements.levelGrid) {
      this.elements.levelGrid.classList.toggle("hidden", !showLevels);
      if (showLevels) this.renderLevelCards();
    }
    this.elements.overlay.classList.remove("hidden");
  },

  renderLevelCards() {
    const grid = this.elements.levelGrid;
    if (!grid || !OceanBase.Levels) return;
    grid.innerHTML = "";
    const unlockedCount = OceanBase.Levels.getUnlockedCount();

    OceanBase.Levels.data.forEach((lvl, idx) => {
      const unlocked = lvl.id <= unlockedCount;
      const card = document.createElement("div");
      card.className = `level-card${unlocked ? "" : " locked"}`;
      card.innerHTML = `
        <div class="level-card-header">
          <span class="level-card-title">${lvl.code} ${lvl.name}</span>
          <span class="level-card-badge">${unlocked ? "UNLOCKED" : "LOCKED"}</span>
        </div>
        <div class="level-card-meta">Difficulty: ${lvl.difficulty}</div>
        <div class="level-card-desc">${lvl.description}</div>
        <div class="level-card-obj">Objective: ${lvl.objectiveText}</div>
      `;
      if (unlocked) {
        card.addEventListener("click", () => {
          if (OceanBase.Game && OceanBase.Game.startLevel) {
            OceanBase.Game.startLevel(idx);
          }
        });
      }
      grid.appendChild(card);
    });
  },

  hideOverlay() {
    this.elements.overlay.classList.add("hidden");
  },

  updateHUD({
    levelNumber,
    totalLevels,
    health,
    oxygen,
    resources,
    resourceGoal,
    score,
    ore = 0,
    cargo = 0,
    cargoCapacity = 10,
    elapsedTime = 0,
    threatsRemaining = 0
  }) {
    const hullPct = Math.max(0, Math.ceil(health));
    const o2Pct = Math.max(0, Math.ceil(oxygen));
    const p = OceanBase.Player;
    const enPct = p ? Math.max(0, Math.ceil(p.energy)) : 100;

    const mins = String(Math.floor(elapsedTime / 60)).padStart(2, "0");
    const secs = String(Math.floor(elapsedTime % 60)).padStart(2, "0");

    this.elements.level.textContent = `LVL ${levelNumber}/${totalLevels}`;
    this.elements.health.textContent = `HULL: ${hullPct}%`;
    this.elements.health.style.color = hullPct <= 30 ? "#fb7185" : "";
    this.elements.oxygen.textContent = `O2: ${o2Pct}%`;
    this.elements.oxygen.style.color = o2Pct <= 25 ? "#fb7185" : "";
    if (this.elements.topEnergy) this.elements.topEnergy.textContent = `EN: ${enPct}%`;
    if (this.elements.objective) {
      this.elements.objective.textContent =
        resources >= resourceGoal && threatsRemaining <= 0
          ? "OBJ: Dock at Base!"
          : `OBJ: Res ${resources}/${resourceGoal} • Threats Left: ${threatsRemaining}`;
    }
    if (this.elements.threats) this.elements.threats.textContent = `THREATS: ${threatsRemaining}`;
    this.elements.resources.textContent = `ORE: ${ore} | CARGO: ${cargo}/${cargoCapacity}`;
    if (this.elements.time) this.elements.time.textContent = `${mins}:${secs}`;
    this.elements.score.textContent = `SCORE: ${score}`;

    if (p) {
      if (this.elements.scrubberSlot && this.elements.scrubberState) {
        this.elements.scrubberSlot.classList.toggle("active", p.scrubberOn);
        this.elements.scrubberState.textContent = p.scrubberOn
          ? "ON"
          : p.scrubberCooldown > 0
            ? "WAIT"
            : "OFF";
      }
      if (this.elements.shieldSlot && this.elements.shieldState) {
        this.elements.shieldSlot.classList.toggle("active", p.shieldOn);
        this.elements.shieldState.textContent = p.shieldOn
          ? "ON"
          : p.shieldCooldown > 0
            ? "WAIT"
            : "OFF";
      }
      if (this.elements.repairSlot && this.elements.repairState) {
        const canRepair = p.canRepairHull && p.canRepairHull();
        this.elements.repairSlot.classList.toggle("active", !!canRepair);
        this.elements.repairState.textContent = canRepair ? "RDY" : "2 ORE";
      }
      if (this.elements.pulseSlot && this.elements.pulseState) {
        const ready = p.pulseCooldown <= 0 && p.energy >= 12;
        this.elements.pulseSlot.classList.toggle("active", ready);
        this.elements.pulseState.textContent = p.pulseCooldown > 0 ? "WAIT" : ready ? "RDY" : "LOW";
      }
    }
  }
};
