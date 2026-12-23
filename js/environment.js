/* G0096 – Ocean Base | Underwater Environment Module (Phase 03) */

window.OceanBase = window.OceanBase || {};

OceanBase.Environment = {
  width: 1280,
  height: 720,
  time: 0,

  bubbles: [],
  particles: [],
  plants: [],
  corals: [],
  fish: [],
  jellyfish: [],
  rocks: [],
  floorPoints: [],

  init(width, height) {
    this.width = width;
    this.height = height;
    this.buildFloor();
    this.buildRocks();
    this.buildPlants();
    this.buildCorals();
    this.buildBubbles();
    this.buildParticles();
    this.buildFish();
    this.buildJellyfish();
  },

  buildFloor() {
    this.floorPoints = [];
    const baseY = this.height - 68;
    const steps = 16;
    for (let i = 0; i <= steps; i++) {
      const x = (i / steps) * this.width;
      const wave = Math.sin(i * 0.9) * 14 + Math.cos(i * 0.45) * 8;
      this.floorPoints.push({ x, y: baseY + wave });
    }
  },

  buildRocks() {
    this.rocks = [
      { x: 90, y: this.height - 54, rx: 58, ry: 22 },
      { x: 340, y: this.height - 50, rx: 46, ry: 18 },
      { x: 640, y: this.height - 58, rx: 68, ry: 24 },
      { x: 930, y: this.height - 48, rx: 52, ry: 20 },
      { x: 1185, y: this.height - 56, rx: 64, ry: 24 }
    ];
  },

  buildPlants() {
    this.plants = [];
    const count = 18;
    for (let i = 0; i < count; i++) {
      const x = 35 + (i * (this.width - 70)) / (count - 1) + (Math.random() * 24 - 12);
      const blades = 2 + Math.floor(Math.random() * 3);
      for (let b = 0; b < blades; b++) {
        this.plants.push({
          x: x + (b - 1) * 10,
          baseY: this.height - 48 - Math.random() * 16,
          height: 55 + Math.random() * 95,
          swayAmp: 8 + Math.random() * 14,
          swaySpeed: 0.9 + Math.random() * 0.9,
          phase: Math.random() * Math.PI * 2,
          width: 4 + Math.random() * 4,
          hue: 145 + Math.random() * 35
        });
      }
    }
  },

  buildCorals() {
    this.corals = [
      { x: 120, y: this.height - 62, scale: 1.0, color: "#ff6b6b", type: "branch" },
      { x: 260, y: this.height - 58, scale: 0.85, color: "#f59e0b", type: "dome" },
      { x: 470, y: this.height - 60, scale: 1.1, color: "#ec4899", type: "branch" },
      { x: 760, y: this.height - 58, scale: 0.95, color: "#fb7185", type: "dome" },
      { x: 1030, y: this.height - 62, scale: 1.15, color: "#a855f7", type: "branch" },
      { x: 1140, y: this.height - 56, scale: 0.8, color: "#2dd4bf", type: "dome" }
    ];
  },

  buildBubbles() {
    this.bubbles = [];
    for (let i = 0; i < 36; i++) {
      this.bubbles.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.5 + Math.random() * 5,
        speed: 18 + Math.random() * 42,
        drift: Math.random() * Math.PI * 2
      });
    }
  },

  buildParticles() {
    this.particles = [];
    for (let i = 0; i < 42; i++) {
      this.particles.push({
        x: Math.random() * this.width,
        y: Math.random() * (this.height - 80),
        r: 1 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * 12,
        vy: (Math.random() - 0.5) * 8,
        phase: Math.random() * Math.PI * 2,
        color: i % 3 === 0 ? "#7dd3fc" : i % 3 === 1 ? "#5eead4" : "#fef08a"
      });
    }
  },

  buildFish() {
    this.fish = [];
    const colors = ["#38bdf8", "#fbbf24", "#fb7185", "#34d399", "#93c5fd"];
    for (let i = 0; i < 12; i++) {
      const dir = i % 2 === 0 ? 1 : -1;
      this.fish.push({
        x: Math.random() * this.width,
        y: 90 + Math.random() * (this.height - 230),
        size: 6 + Math.random() * 6,
        speed: (28 + Math.random() * 34) * dir,
        dir,
        phase: Math.random() * Math.PI * 2,
        color: colors[i % colors.length]
      });
    }
  },

  buildJellyfish() {
    this.jellyfish = [
      { x: 310, y: 180, scale: 0.9, phase: 0.4, speedY: 14, color: "rgba(192, 132, 252, 0.55)" },
      { x: 960, y: 240, scale: 1.05, phase: 2.1, speedY: 11, color: "rgba(103, 232, 249, 0.5)" },
      { x: 670, y: 130, scale: 0.72, phase: 4.0, speedY: 16, color: "rgba(244, 114, 182, 0.48)" }
    ];
  },

  update(dt) {
    this.time += dt;

    // Bubbles
    for (const b of this.bubbles) {
      b.y -= b.speed * dt;
      b.drift += dt * 1.4;
      b.x += Math.sin(b.drift) * 10 * dt;
      if (b.y + b.r < 0) {
        b.y = this.height + b.r;
        b.x = Math.random() * this.width;
      }
    }

    // Glowing particles
    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.phase += dt * 2.2;
      if (p.x < 0) p.x = this.width;
      if (p.x > this.width) p.x = 0;
      if (p.y < 0) p.y = this.height - 90;
      if (p.y > this.height - 90) p.y = 0;
    }

    // Small fish
    for (const f of this.fish) {
      f.x += f.speed * dt;
      f.phase += dt * 7;
      f.y += Math.sin(f.phase * 0.25) * 6 * dt;
      if (f.dir === 1 && f.x > this.width + 30) f.x = -30;
      if (f.dir === -1 && f.x < -30) f.x = this.width + 30;
    }

    // Jellyfish gentle bobbing
    for (const j of this.jellyfish) {
      j.phase += dt * 1.8;
      j.y += Math.sin(j.phase) * j.speedY * dt;
    }
  },

  render(ctx, levelConfig) {
    this.renderBackdrop(ctx, levelConfig);
    this.renderLightRays(ctx);
    this.renderDistantRidge(ctx);
    this.renderParticles(ctx);
    this.renderJellyfish(ctx);
    this.renderFish(ctx);
    this.renderPlants(ctx);
    this.renderCorals(ctx);
    this.renderFloor(ctx);
    this.renderBubbles(ctx);
  },

  renderBackdrop(ctx, levelConfig) {
    const grad = ctx.createLinearGradient(0, 0, 0, this.height);
    grad.addColorStop(0, levelConfig.backgroundTop || "#0b2e52");
    grad.addColorStop(0.55, "#051a33");
    grad.addColorStop(1, levelConfig.backgroundBottom || "#020c1b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, this.width, this.height);
  },

  renderLightRays(ctx) {
    ctx.save();
    for (let i = 0; i < 5; i++) {
      const baseX = 120 + i * 260 + Math.sin(this.time * 0.35 + i) * 35;
      const grad = ctx.createLinearGradient(baseX, 0, baseX + 120, this.height * 0.78);
      grad.addColorStop(0, "rgba(125, 211, 252, 0.11)");
      grad.addColorStop(1, "rgba(125, 211, 252, 0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(baseX, 0);
      ctx.lineTo(baseX + 85, 0);
      ctx.lineTo(baseX + 240, this.height * 0.8);
      ctx.lineTo(baseX + 60, this.height * 0.8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  },

  renderDistantRidge(ctx) {
    ctx.save();
    ctx.fillStyle = "rgba(3, 16, 32, 0.65)";
    ctx.beginPath();
    ctx.moveTo(0, this.height);
    ctx.lineTo(0, this.height - 140);
    ctx.quadraticCurveTo(210, this.height - 195, 430, this.height - 130);
    ctx.quadraticCurveTo(680, this.height - 205, 920, this.height - 135);
    ctx.quadraticCurveTo(1120, this.height - 185, this.width, this.height - 125);
    ctx.lineTo(this.width, this.height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  renderParticles(ctx) {
    ctx.save();
    for (const p of this.particles) {
      const alpha = 0.25 + 0.5 * (0.5 + 0.5 * Math.sin(p.phase));
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  },

  renderJellyfish(ctx) {
    for (const j of this.jellyfish) {
      ctx.save();
      ctx.translate(j.x, j.y);
      ctx.scale(j.scale, j.scale);

      const pulse = 1 + Math.sin(j.phase * 1.6) * 0.08;

      // Tentacles
      ctx.strokeStyle = j.color;
      ctx.lineWidth = 2;
      for (let t = -2; t <= 2; t++) {
        const tx = t * 7;
        ctx.beginPath();
        ctx.moveTo(tx, 6);
        ctx.quadraticCurveTo(
          tx + Math.sin(this.time * 2.5 + t) * 9,
          28,
          tx + Math.cos(this.time * 2 + t) * 12,
          50
        );
        ctx.stroke();
      }

      // Translucent bell
      ctx.fillStyle = j.color;
      ctx.beginPath();
      ctx.arc(0, 0, 22 * pulse, Math.PI, 0, false);
      ctx.quadraticCurveTo(0, 12, -22 * pulse, 0);
      ctx.fill();

      // Inner glow
      ctx.fillStyle = "rgba(255, 255, 255, 0.28)";
      ctx.beginPath();
      ctx.ellipse(0, -8, 9 * pulse, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  },

  renderFish(ctx) {
    for (const f of this.fish) {
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.scale(f.dir, 1);

      const tailWag = Math.sin(f.phase) * 3;
      ctx.fillStyle = f.color;

      // Body
      ctx.beginPath();
      ctx.ellipse(0, 0, f.size * 1.3, f.size * 0.65, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tail
      ctx.beginPath();
      ctx.moveTo(-f.size * 1.1, 0);
      ctx.lineTo(-f.size * 2.0, -f.size * 0.55 + tailWag);
      ctx.lineTo(-f.size * 2.0, f.size * 0.55 + tailWag);
      ctx.closePath();
      ctx.fill();

      // Eye
      ctx.fillStyle = "#041322";
      ctx.beginPath();
      ctx.arc(f.size * 0.6, -f.size * 0.14, f.size * 0.14, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  },

  renderPlants(ctx) {
    ctx.save();
    for (const p of this.plants) {
      const sway = Math.sin(this.time * p.swaySpeed + p.phase) * p.swayAmp;
      ctx.strokeStyle = `hsla(${p.hue}, 55%, 36%, 0.85)`;
      ctx.lineWidth = p.width;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(p.x, p.baseY);
      ctx.quadraticCurveTo(
        p.x + sway * 0.6,
        p.baseY - p.height * 0.55,
        p.x + sway,
        p.baseY - p.height
      );
      ctx.stroke();
    }
    ctx.restore();
  },

  renderCorals(ctx) {
    for (const c of this.corals) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(c.scale, c.scale);
      ctx.fillStyle = c.color;
      ctx.strokeStyle = c.color;

      if (c.type === "branch") {
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(0, 8);
        ctx.lineTo(0, -34);
        ctx.moveTo(0, -10);
        ctx.lineTo(-20, -28);
        ctx.moveTo(0, -16);
        ctx.lineTo(22, -32);
        ctx.moveTo(-12, -20);
        ctx.lineTo(-16, -42);
        ctx.moveTo(12, -24);
        ctx.lineTo(18, -44);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.arc(0, 4, 24, Math.PI, 0);
        ctx.arc(-18, 6, 15, Math.PI, 0);
        ctx.arc(18, 6, 14, Math.PI, 0);
        ctx.fill();
      }
      ctx.restore();
    }
  },

  renderFloor(ctx) {
    // Rocks
    ctx.save();
    ctx.fillStyle = "#0a2238";
    for (const r of this.rocks) {
      ctx.beginPath();
      ctx.ellipse(r.x, r.y, r.rx, r.ry, 0, Math.PI, 0);
      ctx.fill();
    }

    // Sandy / navy ocean floor
    const floorGrad = ctx.createLinearGradient(0, this.height - 90, 0, this.height);
    floorGrad.addColorStop(0, "#0f324d");
    floorGrad.addColorStop(1, "#051424");
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.moveTo(0, this.height);
    for (const pt of this.floorPoints) {
      ctx.lineTo(pt.x, pt.y);
    }
    ctx.lineTo(this.width, this.height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  },

  renderBubbles(ctx) {
    ctx.save();
    for (const b of this.bubbles) {
      ctx.fillStyle = "rgba(186, 230, 253, 0.18)";
      ctx.strokeStyle = "rgba(224, 242, 254, 0.32)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }
};
