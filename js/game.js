/* G0096 – Ocean Base | Core Game Controller */

window.OceanBase = window.OceanBase || {};

OceanBase.Game = {
  canvas: null,
  ctx: null,
  width: 1280,
  height: 720,

  state: "menu", // menu | playing | paused | levelComplete | victory | gameover
  currentLevelIndex: 0,
  score: 0,
  lastTime: 0,
  rafId: null,

  input: {
    keys: {}
  },

  init(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.width = canvas.width;
    this.height = canvas.height;

    this.bindInput();
    OceanBase.UI.init();
    OceanBase.UI.bindActions({
      onStart: () => this.startGame(),
      onRestart: () => this.startGame()
    });

    this.loadLevel(0);
    this.render();
  },

  bindInput() {
    window.addEventListener("keydown", (e) => {
      this.input.keys[e.code] = true;
    });
    window.addEventListener("keyup", (e) => {
      this.input.keys[e.code] = false;
    });
  },

  startGame() {
    this.score = 0;
    this.loadLevel(0);
    this.state = "playing";
    OceanBase.UI.hideOverlay();
    OceanBase.UI.showHUD();

    this.lastTime = performance.now();
    if (!this.rafId) {
      this.rafId = requestAnimationFrame((t) => this.loop(t));
    }
  },

  loadLevel(index) {
    this.currentLevelIndex = index;
    const levelConfig = OceanBase.Levels.getByIndex(index);

    OceanBase.Player.reset(levelConfig.spawnPlayer);
    OceanBase.Resources.reset(levelConfig);
    OceanBase.Enemies.reset(levelConfig);

    this.syncHUD();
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
      score: this.score
    });
  },

  loop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    if (this.state === "playing") {
      this.update(dt);
    }
    this.render();

    this.rafId = requestAnimationFrame((t) => this.loop(t));
  },

  update(dt) {
    const bounds = { width: this.width, height: this.height };
    OceanBase.Player.update(dt, this.input, bounds);
    OceanBase.Resources.update(dt, OceanBase.Player);
    OceanBase.Enemies.update(dt, OceanBase.Player, bounds);
    this.syncHUD();
  },

  render() {
    const ctx = this.ctx;
    const levelConfig = OceanBase.Levels.getByIndex(this.currentLevelIndex);

    // Ocean gradient background
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, levelConfig.backgroundTop);
    grad.addColorStop(1, levelConfig.backgroundBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);

    // Render modules
    OceanBase.Resources.render(ctx);
    OceanBase.Enemies.render(ctx);
    OceanBase.Player.render(ctx);

    // Level label watermark for setup verification
    ctx.save();
    ctx.fillStyle = "rgba(230, 246, 255, 0.35)";
    ctx.font = "16px Segoe UI, sans-serif";
    ctx.fillText(`Level ${levelConfig.id}: ${levelConfig.name}`, 20, this.height - 20);
    ctx.restore();
  }
};
