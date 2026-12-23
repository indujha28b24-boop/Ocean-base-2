/* G0096 – Ocean Base | Player Research Submarine (Phase 04) */

window.OceanBase = window.OceanBase || {};

OceanBase.Player = {
  x: 160,
  y: 360,
  vx: 0,
  vy: 0,
  width: 68,
  height: 34,

  maxSpeed: 300,
  accel: 1200,
  drag: 4.5,

  facing: 1, // 1 = right, -1 = left
  angle: 0,  // gentle pitch tilt in radians
  propAngle: 0,
  thrust: 0,

  health: 100,
  maxHealth: 100,
  oxygen: 100,
  maxOxygen: 100,
  energy: 100,
  maxEnergy: 100,
  scrubberOn: false,
  scrubberCooldown: 0,
  scrubberAnim: 0,
  shieldOn: false,
  shieldCooldown: 0,
  shieldAnim: 0,
  pulseCooldown: 0,
  pulseWave: null,
  ore: 0,
  cargo: 0,
  cargoCapacity: 10,
  damageFlash: 0,

  reset(spawn = { x: 160, y: 360 }) {
    this.x = spawn.x;
    this.y = spawn.y;
    this.vx = 0;
    this.vy = 0;
    this.facing = 1;
    this.angle = 0;
    this.thrust = 0;
    this.health = this.maxHealth;
    this.oxygen = this.maxOxygen;
    this.energy = this.maxEnergy;
    this.scrubberOn = false;
    this.scrubberCooldown = 0;
    this.scrubberAnim = 0;
    this.shieldOn = false;
    this.shieldCooldown = 0;
    this.shieldAnim = 0;
    this.pulseCooldown = 0;
    this.pulseWave = null;
    this.ore = 0;
    this.cargo = 0;
    this.damageFlash = 0;
  },

  toggleScrubber() {
    if (this.scrubberOn) {
      this.scrubberOn = false;
      this.scrubberCooldown = 0.6;
      return false;
    }
    if (this.scrubberCooldown > 0 || this.energy < 10) {
      return false;
    }
    this.scrubberOn = true;
    return true;
  },

  toggleShield() {
    if (this.shieldOn) {
      this.shieldOn = false;
      this.shieldCooldown = 0.8;
      return false;
    }
    if (this.shieldCooldown > 0 || this.energy < 10) {
      return false;
    }
    this.shieldOn = true;
    return true;
  },

  triggerShockPulse() {
    if (this.pulseCooldown > 0 || this.energy < 12) {
      return false;
    }
    this.energy = Math.max(0, this.energy - 12);
    this.pulseCooldown = 2.0;
    this.pulseWave = { x: this.x, y: this.y, radius: 18, maxRadius: 175, life: 0, duration: 0.45 };

    if (OceanBase.Enemies && OceanBase.Enemies.damageAt) {
      OceanBase.Enemies.damageAt(this.x, this.y, 175, 2);
    }
    if (OceanBase.Game && Array.isArray(OceanBase.Game.mines)) {
      for (const mine of OceanBase.Game.mines) {
        if (!mine.exploded && Math.hypot(mine.x - this.x, mine.y - this.y) <= 175) {
          mine.exploded = true;
          if (OceanBase.Collision) {
            OceanBase.Collision.spawnEffect(mine.x, mine.y, "#38bdf8", 8, 24);
          }
        }
      }
    }
    if (OceanBase.Collision) {
      OceanBase.Collision.triggerShake(4, 0.14);
    }
    return true;
  },

  canRepairHull() {
    return this.ore >= 2 && this.oxygen >= 14 && this.health < this.maxHealth;
  },

  repairHull() {
    if (!this.canRepairHull()) return false;
    this.ore -= 2;
    this.cargo = Math.max(0, this.cargo - 2);
    this.oxygen = Math.max(0, this.oxygen - 14);
    this.health = Math.min(this.maxHealth, this.health + 25);
    if (OceanBase.Collision) {
      OceanBase.Collision.spawnEffect(this.x, this.y, "#4ade80", 12, 34);
    }
    return true;
  },

  getHitbox() {
    return {
      x: this.x - this.width * 0.44,
      y: this.y - this.height * 0.44,
      width: this.width * 0.88,
      height: this.height * 0.88,
      cx: this.x,
      cy: this.y,
      radius: this.height * 0.55
    };
  },

  update(dt, input, bounds) {
    const keys = input.keys;
    let ix = 0;
    let iy = 0;

    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;
    if (keys.KeyW || keys.ArrowUp) iy -= 1;
    if (keys.KeyS || keys.ArrowDown) iy += 1;

    // Normalize diagonal input
    if (ix !== 0 && iy !== 0) {
      const inv = 1 / Math.SQRT2;
      ix *= inv;
      iy *= inv;
    }

    // Apply acceleration and smooth drag
    this.vx += ix * this.accel * dt;
    this.vy += iy * this.accel * dt;

    const damping = Math.exp(-this.drag * dt);
    this.vx *= damping;
    this.vy *= damping;

    // Clamp max speed
    const speed = Math.hypot(this.vx, this.vy);
    if (speed > this.maxSpeed) {
      const s = this.maxSpeed / speed;
      this.vx *= s;
      this.vy *= s;
    }

    // Update position
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Keep inside arena bounds (above ocean floor)
    const padX = this.width * 0.52;
    const padTop = this.height * 0.85;
    const padBottom = 86;

    if (this.x < padX) {
      this.x = padX;
      this.vx = 0;
    } else if (this.x > bounds.width - padX) {
      this.x = bounds.width - padX;
      this.vx = 0;
    }

    if (this.y < padTop) {
      this.y = padTop;
      this.vy = 0;
    } else if (this.y > bounds.height - padBottom) {
      this.y = bounds.height - padBottom;
      this.vy = 0;
    }

    // Facing direction & smooth pitch tilt
    if (ix > 0.1) this.facing = 1;
    else if (ix < -0.1) this.facing = -1;

    const targetAngle = (this.vy / this.maxSpeed) * 0.24;
    this.angle += (targetAngle - this.angle) * Math.min(1, dt * 8);

    // Propeller & engine glow intensity
    this.thrust = Math.min(1, speed / this.maxSpeed);
    this.propAngle += dt * (8 + this.thrust * 22);

    if (this.damageFlash > 0) {
      this.damageFlash = Math.max(0, this.damageFlash - dt);
    }

    if (this.scrubberCooldown > 0) {
      this.scrubberCooldown = Math.max(0, this.scrubberCooldown - dt);
    }
    if (this.shieldCooldown > 0) {
      this.shieldCooldown = Math.max(0, this.shieldCooldown - dt);
    }
    if (this.pulseCooldown > 0) {
      this.pulseCooldown = Math.max(0, this.pulseCooldown - dt);
    }

    // Shockwave animation
    if (this.pulseWave) {
      this.pulseWave.life += dt;
      const t = this.pulseWave.life / this.pulseWave.duration;
      this.pulseWave.radius = 18 + (this.pulseWave.maxRadius - 18) * t;
      if (this.pulseWave.life >= this.pulseWave.duration) {
        this.pulseWave = null;
      }
    }

    // Repulsor Shield active logic
    if (this.shieldOn) {
      this.shieldAnim += dt * 7;
      this.energy = Math.max(0, this.energy - 12 * dt);
      if (this.energy <= 0) {
        this.shieldOn = false;
        this.shieldCooldown = 1.2;
      }
    }

    // O2 Scrubber active logic: consumes energy, restores oxygen
    if (this.scrubberOn) {
      this.scrubberAnim += dt * 6;
      this.energy = Math.max(0, this.energy - 14 * dt);
      this.oxygen = Math.min(this.maxOxygen, this.oxygen + 16 * dt);
      if (this.energy <= 0 || this.oxygen >= this.maxOxygen) {
        this.scrubberOn = false;
        this.scrubberCooldown = 1.0;
      }
    } else if (!this.shieldOn) {
      // Slow passive energy trickle when no active drain is running
      this.energy = Math.min(this.maxEnergy, this.energy + 1.5 * dt);
    }
  },

  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.facing, 1);
    ctx.rotate(this.angle);

    // 1. Scanning headlight cone
    const beamGrad = ctx.createLinearGradient(28, 0, 175, 0);
    beamGrad.addColorStop(0, "rgba(103, 232, 249, 0.34)");
    beamGrad.addColorStop(1, "rgba(103, 232, 249, 0)");
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(28, -4);
    ctx.lineTo(175, -52);
    ctx.lineTo(175, 52);
    ctx.lineTo(28, 8);
    ctx.closePath();
    ctx.fill();

    // 2. Engine glow plume
    const glowLen = 14 + this.thrust * 26 + Math.sin(this.propAngle * 2) * 3;
    const glowGrad = ctx.createLinearGradient(-34, 0, -34 - glowLen, 0);
    glowGrad.addColorStop(0, `rgba(34, 211, 238, ${0.55 + this.thrust * 0.4})`);
    glowGrad.addColorStop(1, "rgba(34, 211, 238, 0)");
    ctx.fillStyle = glowGrad;
    ctx.beginPath();
    ctx.moveTo(-34, -7);
    ctx.lineTo(-34 - glowLen, 0);
    ctx.lineTo(-34, 7);
    ctx.closePath();
    ctx.fill();

    // 3. Animated propeller
    ctx.fillStyle = "#0ea5e9";
    const bladeH = 6 + Math.abs(Math.sin(this.propAngle)) * 8;
    ctx.fillRect(-38, -bladeH, 5, bladeH * 2);

    // 4. Conning tower (top fin)
    ctx.fillStyle = "#eab308";
    ctx.beginPath();
    ctx.roundRect(-10, -24, 20, 12, 4);
    ctx.fill();

    // Periscope
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(2, -24);
    ctx.lineTo(2, -31);
    ctx.lineTo(8, -31);
    ctx.stroke();

    // 5. Rear stabilizer fins
    ctx.fillStyle = "#06b6d4";
    ctx.beginPath();
    ctx.moveTo(-26, -12);
    ctx.lineTo(-36, -18);
    ctx.lineTo(-32, -8);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(-26, 12);
    ctx.lineTo(-36, 18);
    ctx.lineTo(-32, 8);
    ctx.closePath();
    ctx.fill();

    // 6. Main yellow submarine hull
    const hullGrad = ctx.createLinearGradient(0, -17, 0, 17);
    hullGrad.addColorStop(0, "#fde047");
    hullGrad.addColorStop(0.55, "#facc15");
    hullGrad.addColorStop(1, "#ca8a04");
    ctx.fillStyle = hullGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, 34, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#083344";
    ctx.lineWidth = 2;
    ctx.stroke();

    // 7. Cyan hull stripe
    ctx.fillStyle = "#06b6d4";
    ctx.fillRect(-26, 2, 46, 5);

    // 8. Glowing cyan viewport (cockpit dome)
    ctx.fillStyle = "#67e8f9";
    ctx.strokeStyle = "#0e7490";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(17, -2, 8.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Viewport specular highlight
    ctx.fillStyle = "rgba(255, 255, 255, 0.7)";
    ctx.beginPath();
    ctx.arc(19.5, -5, 2.6, 0, Math.PI * 2);
    ctx.fill();

    // Side porthole
    ctx.fillStyle = "#67e8f9";
    ctx.beginPath();
    ctx.arc(-4, -3, 4.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hull damage flash overlay
    if (this.damageFlash > 0) {
      ctx.fillStyle = `rgba(244, 63, 94, ${Math.min(0.75, this.damageFlash * 2.2)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, 34, 17, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();

    // O2 Scrubber active aura ring
    if (this.scrubberOn) {
      ctx.save();
      const pulse = 0.5 + 0.5 * Math.sin(this.scrubberAnim);
      ctx.strokeStyle = `rgba(52, 211, 153, ${0.4 + pulse * 0.45})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 44 + pulse * 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Repulsor Shield barrier
    if (this.shieldOn) {
      ctx.save();
      const pulse = 0.5 + 0.5 * Math.sin(this.shieldAnim);
      const shieldGrad = ctx.createRadialGradient(this.x, this.y, 20, this.x, this.y, 54);
      shieldGrad.addColorStop(0, "rgba(56, 189, 248, 0.08)");
      shieldGrad.addColorStop(1, `rgba(56, 189, 248, ${0.35 + pulse * 0.25})`);
      ctx.fillStyle = shieldGrad;
      ctx.strokeStyle = "#7dd3fc";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.x, this.y, 52 + pulse * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Sub Shock Pulse circular shockwave
    if (this.pulseWave) {
      const pw = this.pulseWave;
      const alpha = 1 - pw.life / pw.duration;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 6 * alpha + 1;
      ctx.beginPath();
      ctx.arc(pw.x, pw.y, pw.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }
};
