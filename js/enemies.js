/* G0096 – Ocean Base | Underwater Enemy System (Phase 11) */

window.OceanBase = window.OceanBase || {};

OceanBase.Enemies = {
  list: [],
  time: 0,

  reset(levelConfig) {
    this.list = [];
    this.time = 0;
    this.bossSpawned = false;

    const lvl = (levelConfig && levelConfig.id) || 1;
    const count = (levelConfig && levelConfig.enemyCount) || 2;
    const width = 1280;
    const height = 720;
    const speedScale = 1 + (lvl - 1) * 0.16;

    for (let i = 0; i < count; i++) {
      // Mix enemy types depending on level
      let type = "fish";
      if (lvl >= 2 && i % 3 === 1) type = "creature";
      if (lvl >= 3 && i % 3 === 2) type = "hazard";

      const x = 360 + ((i + 0.5) / count) * (width - 580);
      const y = 130 + ((i * 137) % (height - 260));
      const baseSpeed = type === "fish" ? 95 : type === "creature" ? 68 : 55;

      this.list.push({
        id: i,
        type,
        x,
        y,
        homeX: x,
        homeY: y,
        vx: (i % 2 === 0 ? 1 : -1) * baseSpeed * speedScale,
        vy: type === "hazard" ? 65 * speedScale : 0,
        speed: baseSpeed * speedScale,
        radius: type === "creature" ? 24 : type === "hazard" ? 20 : 18,
        damage: type === "hazard" ? 20 : type === "creature" ? 18 : 12,
        detectRadius: type === "creature" ? 220 + lvl * 25 : 140 + lvl * 15,
        patrolRange: 130 + (i % 3) * 35,
        phase: Math.random() * Math.PI * 2,
        facing: i % 2 === 0 ? 1 : -1,
        hp: type === "creature" ? 2 : 1,
        stunTimer: 0
      });
    }
  },

  damageAt(x, y, radius, amount = 1) {
    let hit = 0;
    for (let i = this.list.length - 1; i >= 0; i--) {
      const e = this.list[i];
      if (Math.hypot(e.x - x, e.y - y) <= e.radius + radius) {
        e.hp -= amount;
        e.stunTimer = e.type === "boss" ? 0.9 : 0.6;
        hit++;
        if (e.hp <= 0) {
          if (OceanBase.Collision) {
            OceanBase.Collision.spawnEffect(e.x, e.y, e.type === "boss" ? "#facc15" : "#fb7185", 14, e.type === "boss" ? 65 : 28);
          }
          const wasBoss = e.type === "boss";
          this.list.splice(i, 1);
          if (OceanBase.Game) {
            OceanBase.Game.score += wasBoss ? 1500 : 150;
            if (wasBoss) {
              OceanBase.Game.setState(OceanBase.STATES.WON);
            }
          }
        }
      }
    }
    return hit;
  },

  update(dt, player, bounds) {
    this.time += dt;
    const minY = 75;
    const maxY = bounds.height - 96;
    const minX = 70;
    const maxX = bounds.width - 170;

    for (const e of this.list) {
      e.phase += dt * 5;
      if (e.stunTimer > 0) {
        e.stunTimer = Math.max(0, e.stunTimer - dt);
        continue;
      }

      const dx = player ? player.x - e.x : 0;
      const dy = player ? player.y - e.y : 0;
      const dist = Math.hypot(dx, dy) || 1;
      const chasing = player && dist < e.detectRadius && e.type !== "hazard";

      if (e.type === "hazard") {
        // Vertical patrol hazard
        e.y += e.vy * dt;
        e.x = e.homeX + Math.sin(this.time * 1.4 + e.phase) * 28;
        if (e.y < minY || e.y > maxY) {
          e.vy *= -1;
          e.y = Math.max(minY, Math.min(maxY, e.y));
        }
      } else if (chasing) {
        // Threat tracking toward player
        const chaseSpeed = e.speed * 1.2;
        e.vx = (dx / dist) * chaseSpeed;
        e.vy = (dy / dist) * chaseSpeed;
        e.x += e.vx * dt;
        e.y += e.vy * dt;
        e.facing = e.vx >= 0 ? 1 : -1;
      } else if (e.type === "fish") {
        // Horizontal patrol with sine weave
        e.x += e.vx * dt;
        e.y = e.homeY + Math.sin(this.time * 2.4 + e.phase) * 26;
        if (e.x > e.homeX + e.patrolRange || e.x > maxX) {
          e.vx = -Math.abs(e.speed);
        } else if (e.x < e.homeX - e.patrolRange || e.x < minX) {
          e.vx = Math.abs(e.speed);
        }
        e.facing = e.vx >= 0 ? 1 : -1;
      } else {
        // Deep-sea creature figure-eight patrol
        e.x = e.homeX + Math.sin(this.time * 0.9 + e.phase) * e.patrolRange * 0.7;
        e.y = e.homeY + Math.sin(this.time * 1.8 + e.phase) * 44;
        e.facing = Math.cos(this.time * 0.9 + e.phase) >= 0 ? 1 : -1;
      }

      // Keep inside bounds
      e.x = Math.max(minX, Math.min(maxX, e.x));
      e.y = Math.max(minY, Math.min(maxY, e.y));
    }

    // Spawn Abyssal Leviathan boss once on Level 4
    if (OceanBase.Game && OceanBase.Game.currentLevelIndex === 3 && !this.bossSpawned) {
      this.bossSpawned = true;
      this.list.push({
        id: 999,
        type: "boss",
        name: "ABYSSAL LEVIATHAN",
        x: 920,
        y: 340,
        homeX: 900,
        homeY: 340,
        vx: -80,
        vy: 0,
        speed: 95,
        radius: 46,
        damage: 25,
        detectRadius: 900,
        patrolRange: 220,
        phase: 0,
        facing: -1,
        hp: 5,
        maxHp: 5,
        stunTimer: 0,
        chargeTimer: 3.5,
        warningTimer: 0
      });
    }
  },

  render(ctx) {
    for (const e of this.list) {
      ctx.save();
      ctx.translate(e.x, e.y);

      if (e.stunTimer > 0) {
        ctx.globalAlpha = 0.55;
      }

      if (e.type === "fish") {
        this.renderHostileFish(ctx, e);
      } else if (e.type === "creature") {
        this.renderSeaCreature(ctx, e);
      } else if (e.type === "boss") {
        this.renderBoss(ctx, e);
      } else {
        this.renderHazard(ctx, e);
      }

      ctx.restore();
    }
  },

  renderHostileFish(ctx, e) {
    ctx.scale(e.facing, 1);
    const wag = Math.sin(e.phase * 1.6) * 5;

    // Tail fin
    ctx.fillStyle = "#e11d48";
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.lineTo(-27, -10 + wag);
    ctx.lineTo(-27, 10 + wag);
    ctx.closePath();
    ctx.fill();

    // Body
    ctx.fillStyle = "#fb7185";
    ctx.strokeStyle = "#881337";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 19, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dorsal spike
    ctx.fillStyle = "#be123c";
    ctx.beginPath();
    ctx.moveTo(-6, -11);
    ctx.lineTo(0, -19);
    ctx.lineTo(7, -10);
    ctx.closePath();
    ctx.fill();

    // Glowing angry eye
    ctx.fillStyle = "#fef08a";
    ctx.beginPath();
    ctx.arc(9, -3, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(10, -3, 1.5, 0, Math.PI * 2);
    ctx.fill();
  },

  renderSeaCreature(ctx, e) {
    ctx.scale(e.facing, 1);
    const pulse = 1 + Math.sin(e.phase * 0.9) * 0.08;

    // Trailing tentacles
    ctx.strokeStyle = "#c084fc";
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(-14, i * 6);
      ctx.quadraticCurveTo(-26, i * 10 + Math.sin(e.phase + i) * 6, -34, i * 12);
      ctx.stroke();
    }

    // Main body
    ctx.fillStyle = "#7e22ce";
    ctx.strokeStyle = "#d8b4fe";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 21 * pulse, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Lure bulb
    ctx.strokeStyle = "#e9d5ff";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(8, -17);
    ctx.quadraticCurveTo(22, -26, 26, -12);
    ctx.stroke();

    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(26, -12, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = "#f43f5e";
    ctx.beginPath();
    ctx.arc(9, -2, 4, 0, Math.PI * 2);
    ctx.fill();
  },

  renderHazard(ctx, e) {
    ctx.rotate(this.time * 0.8 + e.phase);
    const spikes = 8;

    ctx.strokeStyle = "#f97316";
    ctx.lineWidth = 3;
    for (let i = 0; i < spikes; i++) {
      const a = (i / spikes) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 12, Math.sin(a) * 12);
      ctx.lineTo(Math.cos(a) * 23, Math.sin(a) * 23);
      ctx.stroke();
    }

    ctx.fillStyle = "#334155";
    ctx.strokeStyle = "#fb923c";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
  },

  renderBoss(ctx, e) {
    ctx.scale(e.facing, 1);
    const pulse = 1 + Math.sin(e.phase * 0.8) * 0.06;

    // Boss warning aura
    ctx.save();
    ctx.strokeStyle = `rgba(244, 63, 94, ${0.28 + 0.25 * Math.sin(this.time * 6)})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, 56 * pulse, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Sweeping tail
    ctx.fillStyle = "#4c1d95";
    ctx.beginPath();
    ctx.moveTo(-36, 0);
    ctx.lineTo(-76, -24 + Math.sin(e.phase) * 10);
    ctx.lineTo(-64, 0);
    ctx.lineTo(-76, 24 + Math.sin(e.phase) * 10);
    ctx.closePath();
    ctx.fill();

    // Armored body
    const grad = ctx.createRadialGradient(8, -10, 6, 0, 0, 48);
    grad.addColorStop(0, "#be123c");
    grad.addColorStop(0.6, "#581c87");
    grad.addColorStop(1, "#0f172a");
    ctx.fillStyle = grad;
    ctx.strokeStyle = "#f43f5e";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, 48 * pulse, 34 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Dorsal spines
    ctx.fillStyle = "#fb7185";
    for (let i = -2; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(i * 14, -28);
      ctx.lineTo(i * 14 + 6, -46);
      ctx.lineTo(i * 14 + 14, -26);
      ctx.closePath();
      ctx.fill();
    }

    // Glowing eyes
    ctx.fillStyle = "#fde047";
    ctx.beginPath();
    ctx.arc(24, -10, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ef4444";
    ctx.beginPath();
    ctx.arc(26, -10, 3, 0, Math.PI * 2);
    ctx.fill();
  }
};
