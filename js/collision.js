/* G0096 – Ocean Base | Collision System (Phase 05) */

window.OceanBase = window.OceanBase || {};

OceanBase.Collision = {
  effects: [],
  shakeTime: 0,
  shakeIntensity: 0,
  invulnTimer: 0,
  dockActive: false,

  reset() {
    this.effects = [];
    this.shakeTime = 0;
    this.shakeIntensity = 0;
    this.invulnTimer = 0;
    this.dockActive = false;
  },

  // --- Geometry Helpers ---
  circleCircle(ax, ay, ar, bx, by, br) {
    const dx = bx - ax;
    const dy = by - ay;
    const r = ar + br;
    return dx * dx + dy * dy <= r * r;
  },

  rectRect(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  },

  circleRect(cx, cy, cr, rect) {
    const nearestX = Math.max(rect.x, Math.min(cx, rect.x + rect.width));
    const nearestY = Math.max(rect.y, Math.min(cy, rect.y + rect.height));
    const dx = cx - nearestX;
    const dy = cy - nearestY;
    return dx * dx + dy * dy <= cr * cr;
  },

  // --- Visual Feedback ---
  spawnEffect(x, y, color = "#67e8f9", count = 8, maxRadius = 26) {
    this.effects.push({
      x,
      y,
      color,
      radius: 4,
      maxRadius,
      life: 0,
      duration: 0.35,
      sparks: Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const speed = 45 + Math.random() * 85;
        return {
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed
        };
      })
    });
  },

  triggerShake(intensity = 6, duration = 0.2) {
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
    this.shakeTime = Math.max(this.shakeTime, duration);
  },

  getShakeOffset() {
    if (this.shakeTime <= 0) return { x: 0, y: 0 };
    return {
      x: (Math.random() - 0.5) * 2 * this.shakeIntensity,
      y: (Math.random() - 0.5) * 2 * this.shakeIntensity
    };
  },

  pushPlayerAway(player, ox, oy, strength = 220) {
    let dx = player.x - ox;
    let dy = player.y - oy;
    const dist = Math.hypot(dx, dy) || 1;
    dx /= dist;
    dy /= dist;
    player.vx = dx * strength;
    player.vy = dy * strength;
    player.x += dx * 8;
    player.y += dy * 8;
  },

  applyDamage(game, player, amount, ox, oy, color) {
    if (player.shieldOn) {
      this.pushPlayerAway(player, ox, oy, 200);
      this.spawnEffect(player.x, player.y, "#38bdf8", 10, 32);
      return false;
    }
    if (this.invulnTimer > 0) return false;
    player.health = Math.max(0, player.health - amount);
    player.damageFlash = 0.35;
    this.invulnTimer = 0.85;
    this.pushPlayerAway(player, ox, oy, 240);
    this.spawnEffect(player.x, player.y, color, 12, 36);
    this.triggerShake(7, 0.22);

    if (player.health <= 0) {
      game.failReason = "Hull Breached";
      game.setState(OceanBase.STATES.LOST);
    }
    return true;
  },

  // --- Main Per-Frame Collision Pass ---
  checkAll(game, dt) {
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    if (this.shakeTime > 0) this.shakeTime = Math.max(0, this.shakeTime - dt);

    const player = OceanBase.Player;
    const pBox = player.getHitbox();
    const resources = OceanBase.Resources;
    const enemies = OceanBase.Enemies;
    const levelConfig = OceanBase.Levels.getByIndex(game.currentLevelIndex);

    // 1. Submarine vs Ocean Boundaries (visual feedback on hard edge hit)
    if (
      pBox.x <= 4 ||
      pBox.x + pBox.width >= game.width - 4 ||
      pBox.y <= 4 ||
      pBox.y + pBox.height >= game.height - 68
    ) {
      if (Math.hypot(player.vx, player.vy) > 120) {
        this.spawnEffect(player.x, player.y, "#93c5fd", 4, 18);
      }
    }

    // 2. Submarine vs Resources
    if (Array.isArray(resources.items)) {
      for (const item of resources.items) {
        if (item.collected) continue;
        const r = item.radius || 14;
        if (this.circleCircle(pBox.cx, pBox.cy, pBox.radius, item.x, item.y, r)) {
          item.collected = true;
          resources.collected += 1;
          game.score += item.value || 100;
          this.spawnEffect(item.x, item.y, "#5eead4", 10, 28);
        }
      }
    }

    // 3. Submarine vs Enemies
    if (Array.isArray(enemies.list)) {
      for (const enemy of enemies.list) {
        const er = enemy.radius || 20;
        if (this.circleCircle(pBox.cx, pBox.cy, pBox.radius, enemy.x, enemy.y, er)) {
          this.applyDamage(game, player, enemy.damage || 15, enemy.x, enemy.y, "#fb7185");
        }
      }
    }

    // 4. Submarine vs Mines
    const mines = game.mines || [];
    for (const mine of mines) {
      if (mine.exploded) continue;
      const mr = mine.radius || 18;
      if (this.circleCircle(pBox.cx, pBox.cy, pBox.radius, mine.x, mine.y, mr)) {
        mine.exploded = true;
        this.applyDamage(game, player, mine.damage || 25, mine.x, mine.y, "#fb923c");
      }
    }

    // 5. Submarine vs Moving Gates (solid separation)
    const gates = game.gates || [];
    for (const gate of gates) {
      if (this.rectRect(pBox, gate)) {
        const gcx = gate.x + gate.width / 2;
        const gcy = gate.y + gate.height / 2;
        this.pushPlayerAway(player, gcx, gcy, 150);
        this.spawnEffect(pBox.cx, pBox.cy, "#facc15", 6, 20);
      }
    }

    // 6. Submarine vs Base Dock
    this.dockActive = false;
    if (game.dock && this.rectRect(pBox, game.dock)) {
      this.dockActive = true;
      const allResources = resources.collected >= levelConfig.resourceGoal;
      const allThreatsCleared = enemies.list.length === 0;
      if (allResources && (!levelConfig.threatsGoal || allThreatsCleared)) {
        this.spawnEffect(player.x, player.y, "#4ade80", 14, 40);
        game.nextLevel();
      }
    }

    this.updateEffects(dt);
  },

  updateEffects(dt) {
    for (let i = this.effects.length - 1; i >= 0; i--) {
      const fx = this.effects[i];
      fx.life += dt;
      if (fx.life >= fx.duration) {
        this.effects.splice(i, 1);
      }
    }
  },

  renderEffects(ctx) {
    ctx.save();
    for (const fx of this.effects) {
      const t = fx.life / fx.duration;
      const alpha = 1 - t;
      const radius = fx.radius + (fx.maxRadius - fx.radius) * t;

      // Expanding ring
      ctx.globalAlpha = alpha * 0.8;
      ctx.strokeStyle = fx.color;
      ctx.lineWidth = 2.5 * alpha;
      ctx.beginPath();
      ctx.arc(fx.x, fx.y, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Spark particles
      ctx.fillStyle = fx.color;
      for (const s of fx.sparks) {
        ctx.beginPath();
        ctx.arc(fx.x + s.vx * fx.life, fx.y + s.vy * fx.life, 2.5 * alpha, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }
};
