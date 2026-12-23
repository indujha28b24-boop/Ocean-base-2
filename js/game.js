/* G0096 – Ocean Base | Core Game Engine (Phase 02) */

window.OceanBase = window.OceanBase || {};

OceanBase.STATES = {
  MENU: "MENU",
  PLAYING: "PLAYING",
  PAUSED: "PAUSED",
  WON: "WON",
  LOST: "LOST"
};

OceanBase.Game = {
  canvas: null,
  ctx: null,
  width: 1280,
  height: 720,
  dpr: 1,

  state: OceanBase.STATES.MENU,
  currentLevelIndex: 0,
  score: 0,
  elapsedTime: 0,
  failReason: "",
  lastTime: 0,
  rafId: null,
  bubbles: [],

  input: {
    keys: {},
    justPressed: {},
    mouse: {
      x: 0,
      y: 0,
      down: false,
      clicked: false
    }
  },

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.resizeCanvas();
    OceanBase.Environment.init(this.width, this.height);

    this.bindInput();
    window.addEventListener("resize", () => this.resizeCanvas());

    OceanBase.UI.init();
    OceanBase.UI.bindActions({
      onStart: () => this.startGame(),
      onRestart: () => this.startLevel(this.currentLevelIndex),
      onNextLevel: () => this.startLevel(this.currentLevelIndex + 1),
      onMenu: () => this.setState(OceanBase.STATES.MENU)
    });

    this.loadLevel(0);
    this.setState(OceanBase.STATES.MENU);

    // Start the continuous requestAnimationFrame loop
    this.lastTime = performance.now();
    if (!this.rafId) {
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
  },

  resizeCanvas() {
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = this.width * this.dpr;
    this.canvas.height = this.height * this.dpr;
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  },

  initBubbles() {
    this.bubbles = [];
    for (let i = 0; i < 24; i++) {
      this.bubbles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.5 + Math.random() * 4,
        speed: 18 + Math.random() * 38,
        drift: Math.random() * Math.PI * 2
      });
    }
  },

  bindInput() {
    const preventKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"];

    window.addEventListener("keydown", (e) => {
      if (preventKeys.includes(e.code)) {
        e.preventDefault();
      }
      if (!this.input.keys[e.code]) {
        this.input.justPressed[e.code] = true;
      }
      this.input.keys[e.code] = true;
      this.handleGlobalKey(e.code);
    });

    window.addEventListener("keyup", (e) => {
      this.input.keys[e.code] = false;
    });

    window.addEventListener("blur", () => {
      this.input.keys = {};
      this.input.mouse.down = false;
    });

    this.canvas.addEventListener("mousemove", (e) => {
      const rect = this.canvas.getBoundingClientRect();
      this.input.mouse.x = ((e.clientX - rect.left) / rect.width) * this.width;
      this.input.mouse.y = ((e.clientY - rect.top) / rect.height) * this.height;
    });

    this.canvas.addEventListener("mousedown", (e) => {
      if (e.button === 0) {
        this.input.mouse.down = true;
        this.input.mouse.clicked = true;
      }
    });

    window.addEventListener("mouseup", (e) => {
      if (e.button === 0) {
        this.input.mouse.down = false;
      }
    });
  },

  handleGlobalKey(code) {
    if (code === "KeyP" || code === "Escape") {
      if (this.state === OceanBase.STATES.PLAYING) {
        this.setState(OceanBase.STATES.PAUSED);
      } else if (this.state === OceanBase.STATES.PAUSED) {
        this.setState(OceanBase.STATES.PLAYING);
      }
    } else if (code === "KeyR") {
      if (
        this.state === OceanBase.STATES.PAUSED ||
        this.state === OceanBase.STATES.WON ||
        this.state === OceanBase.STATES.LOST
      ) {
        this.startGame();
      }
    } else if (code === "KeyH" || code === "KeyE" || code === "Digit3") {
      if (this.state === OceanBase.STATES.PLAYING) {
        OceanBase.Player.repairHull();
        this.syncHUD();
      }
    } else if (code === "Digit1") {
      if (this.state === OceanBase.STATES.PLAYING) {
        OceanBase.Player.toggleScrubber();
        this.syncHUD();
      }
    } else if (code === "Digit2") {
      if (this.state === OceanBase.STATES.PLAYING) {
        OceanBase.Player.toggleShield();
        this.syncHUD();
      }
    } else if (code === "Space") {
      if (this.state === OceanBase.STATES.PLAYING) {
        if (OceanBase.Player.triggerShockPulse() && OceanBase.Audio) {
          OceanBase.Audio.playPulse();
        }
        this.syncHUD();
      }
    } else if (code === "KeyM") {
      if (OceanBase.Audio) OceanBase.Audio.toggleMute();
    }
  },

  setState(newState) {
    this.state = newState;
    const S = OceanBase.STATES;

    if (newState === S.MENU) {
      OceanBase.UI.hideHUD();
      OceanBase.UI.showOverlay("Select a sector to begin your mission", false, true);
    } else if (newState === S.PLAYING) {
      OceanBase.UI.hideOverlay();
      OceanBase.UI.showHUD();
    } else if (newState === S.PAUSED) {
      OceanBase.UI.showHUD();
      OceanBase.UI.showOverlay("Paused • Press P or Esc to Resume", true);
    } else if (newState === S.WON) {
      if (OceanBase.Audio) OceanBase.Audio.playVictory();
      const lvl = OceanBase.Levels.getByIndex(this.currentLevelIndex);
      const cleared = Math.max(0, (lvl.enemyCount || 0) - OceanBase.Enemies.list.length);
      const hasNext = this.currentLevelIndex + 1 < OceanBase.Levels.getTotal();
      OceanBase.UI.showHUD();
      OceanBase.UI.showOverlay(
        `Level ${lvl.code} Completed! Score: ${this.score} • Crystals: ${OceanBase.Resources.collected}/${lvl.resourceGoal} • Threats Cleared: ${cleared}`,
        true,
        false,
        hasNext
      );
    } else if (newState === S.LOST) {
      if (OceanBase.Audio) OceanBase.Audio.playDefeat();
      const reason = this.failReason || "Mission Failed";
      OceanBase.UI.showHUD();
      OceanBase.UI.showOverlay(`${reason} • Final Score: ${this.score}`, true, false, false);
    }
  },

  startGame() {
    this.startLevel(0);
  },

  startLevel(index) {
    const unlockedCount = OceanBase.Levels.getUnlockedCount();
    const safeIndex = Math.max(0, Math.min(index, OceanBase.Levels.getTotal() - 1));
    if (safeIndex + 1 > unlockedCount) {
      return; // Locked levels cannot be started
    }
    this.score = 0;
    this.elapsedTime = 0;
    this.loadLevel(safeIndex);
    this.setState(OceanBase.STATES.PLAYING);
  },

  loadLevel(index) {
    const total = OceanBase.Levels.getTotal();
    this.currentLevelIndex = Math.max(0, Math.min(index, total - 1));
    const levelConfig = OceanBase.Levels.getByIndex(this.currentLevelIndex);

    OceanBase.Player.reset(levelConfig.spawnPlayer);
    OceanBase.Resources.reset(levelConfig);
    OceanBase.Enemies.reset(levelConfig);
    OceanBase.Collision.reset();

    // Prepared placeholders for level hazards & base dock
    this.mines = (levelConfig.mines || []).map((m) => ({ ...m, exploded: false }));
    this.gates = (levelConfig.gates || []).map((g) => ({ ...g }));
    OceanBase.Base.reset(levelConfig);
    this.dock = OceanBase.Base.rect;

    this.syncHUD();
  },

  nextLevel() {
    if (this.currentLevelIndex + 1 < OceanBase.Levels.getTotal()) {
      OceanBase.Levels.unlock(this.currentLevelIndex + 2);
    }
    this.setState(OceanBase.STATES.WON);
  },

  syncHUD() {
    const levelConfig = OceanBase.Levels.getByIndex(this.currentLevelIndex);
    OceanBase.UI.updateHUD({
      levelNumber: levelConfig.id,
      totalLevels: OceanBase.Levels.getTotal(),
      health: OceanBase.Player.health,
      oxygen: OceanBase.Player.oxygen,
      resources: OceanBase.Resources.collected,
      resourceGoal: levelConfig.resourceGoal,
      score: this.score,
      ore: OceanBase.Player.ore,
      cargo: OceanBase.Player.cargo,
      cargoCapacity: OceanBase.Player.cargoCapacity,
      elapsedTime: this.elapsedTime,
      threatsRemaining: OceanBase.Enemies.list.length
    });
  },

  loop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    this.update(dt);
    this.render();

    // Reset per-frame edge inputs
    this.input.justPressed = {};
    this.input.mouse.clicked = false;

    this.rafId = requestAnimationFrame((t) => this.loop(t));
  },

  update(dt) {
    // Keep underwater environment animated in every state
    OceanBase.Environment.update(dt);

    if (this.state !== OceanBase.STATES.PLAYING) {
      return;
    }

    this.elapsedTime += dt;

    const bounds = { width: this.width, height: this.height };
    // Update moving patrol gates
    for (const g of this.gates) {
      g.y += g.vy * dt;
      if (g.y < g.minY) {
        g.y = g.minY;
        g.vy = Math.abs(g.vy);
      } else if (g.y > g.maxY) {
        g.y = g.maxY;
        g.vy = -Math.abs(g.vy);
      }
    }

    // Update weaving sea mines
    for (const m of this.mines) {
      if (m.exploded) continue;
      m.phase += dt * 2.2;
      m.x = m.baseX + Math.sin(m.phase * 0.9) * (m.amp * 0.5);
      m.y = m.baseY + Math.cos(m.phase) * m.amp;
    }

    OceanBase.Player.update(dt, this.input, bounds);
    OceanBase.Resources.update(dt, OceanBase.Player);
    OceanBase.Enemies.update(dt, OceanBase.Player, bounds);
    OceanBase.Collision.checkAll(this, dt);
    OceanBase.Base.update(dt, this);

    // Gradual oxygen consumption balanced per level
    const levelConfig = OceanBase.Levels.getByIndex(this.currentLevelIndex);
    const drain = levelConfig.oxygenDrain || 2.2;
    OceanBase.Player.oxygen = Math.max(0, OceanBase.Player.oxygen - drain * dt);
    if (OceanBase.Player.oxygen <= 0) {
      this.failReason = "Oxygen Depleted";
      this.setState(OceanBase.STATES.LOST);
    }

    // Check survival / boss time limit
    if (levelConfig.timeLimit && this.elapsedTime >= levelConfig.timeLimit) {
      if (levelConfig.hasBoss) {
        this.failReason = "Time Expired";
        this.setState(OceanBase.STATES.LOST);
      } else {
        this.elapsedTime = 0;
        this.nextLevel();
      }
    }

    this.syncHUD();
  },

  updateBubbles(dt) {
    for (const b of this.bubbles) {
      b.y -= b.speed * dt;
      b.drift += dt * 1.4;
      b.x += Math.sin(b.drift) * 10 * dt;
      if (b.y + b.r < 0) {
        b.y = this.height + b.r;
        b.x = Math.random() * this.width;
      }
    }
  },

  render() {
    const ctx = this.ctx;
    const levelConfig = OceanBase.Levels.getByIndex(this.currentLevelIndex);

    const shake = OceanBase.Collision.getShakeOffset();
    ctx.save();
    ctx.translate(shake.x, shake.y);

    // 1. Layered underwater environment
    OceanBase.Environment.render(ctx, levelConfig);

    // 2. Render game modules
    OceanBase.Base.render(ctx, this);
    // Moving patrol gates
    for (const g of this.gates) {
      ctx.save();
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#facc15";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(g.x, g.y, g.width, g.height, 6);
      ctx.fill();
      ctx.stroke();

      // Warning hazard stripes
      ctx.fillStyle = "#facc15";
      for (let sy = g.y + 18; sy < g.y + g.height - 14; sy += 28) {
        ctx.fillRect(g.x + 5, sy, g.width - 10, 8);
      }
      ctx.restore();
    }
    // Weaving sea mines
    for (const m of this.mines) {
      if (m.exploded) continue;
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.strokeStyle = "#f97316";
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + this.elapsedTime * 0.8;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 10, Math.sin(a) * 10);
        ctx.lineTo(Math.cos(a) * 22, Math.sin(a) * 22);
        ctx.stroke();
      }
      ctx.fillStyle = "#1e293b";
      ctx.strokeStyle = "#fb923c";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ef4444";
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    OceanBase.Resources.render(ctx);
    OceanBase.Enemies.render(ctx);
    OceanBase.Player.render(ctx);
    OceanBase.Collision.renderEffects(ctx);

    ctx.restore();

    // 3. Boss health bar (Level 4)
    const boss = OceanBase.Enemies.list.find((e) => e.type === "boss");
    if (this.state === OceanBase.STATES.PLAYING && boss) {
      const bw = 340;
      const bh = 16;
      const bx = this.width / 2 - bw / 2;
      const by = 48;
      const pct = Math.max(0, boss.hp / (boss.maxHp || 5));

      ctx.save();
      ctx.fillStyle = "rgba(4, 19, 34, 0.85)";
      ctx.strokeStyle = "#f43f5e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(bx - 4, by - 4, bw + 8, bh + 8, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "#e11d48";
      ctx.beginPath();
      ctx.roundRect(bx, by, bw * pct, bh, 5);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(`ABYSSAL LEVIATHAN — ${boss.hp}/${boss.maxHp} HP`, this.width / 2, by + bh / 2);
      ctx.restore();
    }

    // 4. Low oxygen warning banner
    if (this.state === OceanBase.STATES.PLAYING && OceanBase.Player.oxygen <= 25) {
      const pulse = 0.55 + 0.45 * Math.sin(this.elapsedTime * 8);
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = "rgba(225, 29, 72, 0.85)";
      ctx.beginPath();
      ctx.roundRect(this.width / 2 - 115, 48, 230, 30, 6);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 14px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("⚠ LOW OXYGEN WARNING", this.width / 2, 63);
      ctx.restore();
    }

    // 4. Engine status watermark (level + state)
    ctx.save();
    ctx.fillStyle = "rgba(230, 246, 255, 0.45)";
    ctx.font = "15px Segoe UI, sans-serif";
    ctx.fillText(
      `Level ${levelConfig.id}/${OceanBase.Levels.getTotal()}: ${levelConfig.name}  |  State: ${this.state}`,
      20,
      this.height - 20
    );
    ctx.restore();
  }
};
