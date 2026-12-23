/* G0096 – Ocean Base | Energy Crystals Module (Phase 06) */

window.OceanBase = window.OceanBase || {};

OceanBase.Resources = {
  items: [],
  capsules: [],
  oreNodes: [],
  collected: 0,
  time: 0,
  audioCtx: null,
  onCollectSound: null, // Optional external sound hook

  reset(levelConfig) {
    this.items = [];
    this.capsules = [];
    this.oreNodes = [];
    this.collected = 0;
    this.time = 0;

    const count = (levelConfig && levelConfig.resourceGoal) || 5;
    const width = 1280;
    const height = 720;
    const spawn = (levelConfig && levelConfig.spawnPlayer) || { x: 160, y: 360 };
    const minX = 220;
    const maxX = width - 210;
    const minY = 95;
    const maxY = height - 125;

    for (let i = 0; i < count; i++) {
      let x = minX;
      let y = minY;
      let attempts = 0;

      // Distribute crystals cleanly across the arena without overlapping each other or spawn
      do {
        const slot = (i + 0.5) / count;
        x = minX + slot * (maxX - minX) + (Math.random() - 0.5) * 90;
        x = Math.max(minX, Math.min(maxX, x));
        y = minY + Math.random() * (maxY - minY);
        attempts++;
      } while (
        attempts < 12 &&
        (Math.hypot(x - spawn.x, y - spawn.y) < 120 ||
          this.items.some((it) => Math.hypot(it.x - x, it.y - y) < 64))
      );

      this.items.push({
        id: i,
        baseX: x,
        baseY: y,
        x,
        y,
        radius: 15,
        value: 100,
        energyRestore: 12,
        phase: Math.random() * Math.PI * 2,
        collected: false,
        collectHandled: false,
        collectAnim: 0
      });
    }

    // Spawn O2 Capsules balanced per level
    const capCount = (levelConfig && levelConfig.oxygenCapsules) || 3;
    for (let i = 0; i < capCount; i++) {
      const slot = (i + 0.5) / capCount;
      const cx = Math.max(minX, Math.min(maxX, minX + slot * (maxX - minX) + (Math.random() - 0.5) * 110));
      const cy = minY + Math.random() * (maxY - minY);
      this.capsules.push({
        id: i,
        baseX: cx,
        baseY: cy,
        x: cx,
        y: cy,
        radius: 16,
        oxygenRestore: 35,
        phase: Math.random() * Math.PI * 2,
        collected: false,
        collectAnim: 0
      });
    }

    // Spawn Ore nodes near the seabed and lower-mid arena
    const oreCount = 3 + ((levelConfig && levelConfig.id) || 1);
    for (let i = 0; i < oreCount; i++) {
      const slot = (i + 0.5) / oreCount;
      const ox = Math.max(minX, Math.min(maxX, minX + slot * (maxX - minX) + (Math.random() - 0.5) * 90));
      const oy = height - 92 - Math.random() * 140;
      this.oreNodes.push({
        id: i,
        baseX: ox,
        baseY: oy,
        x: ox,
        y: oy,
        radius: 16,
        value: 75,
        phase: Math.random() * Math.PI * 2,
        collected: false,
        collectAnim: 0
      });
    }
  },

  playCollectSound() {
    if (typeof this.onCollectSound === "function") {
      this.onCollectSound();
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      if (!this.audioCtx) this.audioCtx = new AudioCtx();
      const ctx = this.audioCtx;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(660, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1120, ctx.currentTime + 0.14);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.19);
    } catch (_err) {
      // Ignore audio errors if blocked by browser autoplay policy
    }
  },

  update(dt, player) {
    this.time += dt;

    for (const item of this.items) {
      if (item.collected) {
        if (!item.collectHandled) {
          item.collectHandled = true;
          this.playCollectSound();
          if (player) {
            player.oxygen = Math.min(player.maxOxygen, player.oxygen + item.energyRestore);
          }
        }
        item.collectAnim = Math.min(1, item.collectAnim + dt * 4.5);
        continue;
      }

      // Gentle floating bob
      item.y = item.baseY + Math.sin(this.time * 2.6 + item.phase) * 7;
    }

    // Update & collect O2 Capsules
    const pBox = player && player.getHitbox ? player.getHitbox() : null;
    for (const cap of this.capsules) {
      if (cap.collected) {
        cap.collectAnim = Math.min(1, cap.collectAnim + dt * 4.5);
        continue;
      }

      cap.y = cap.baseY + Math.sin(this.time * 2.1 + cap.phase) * 6;

      if (
        pBox &&
        OceanBase.Collision &&
        OceanBase.Collision.circleCircle(pBox.cx, pBox.cy, pBox.radius, cap.x, cap.y, cap.radius)
      ) {
        cap.collected = true;
        player.oxygen = Math.min(player.maxOxygen, player.oxygen + cap.oxygenRestore);
        this.playCollectSound();
        OceanBase.Collision.spawnEffect(cap.x, cap.y, "#34d399", 10, 30);
      }
    }

    // Update & collect Ore nodes (respects cargo capacity)
    for (const ore of this.oreNodes) {
      if (ore.collected) {
        ore.collectAnim = Math.min(1, ore.collectAnim + dt * 4.5);
        continue;
      }

      ore.y = ore.baseY + Math.sin(this.time * 1.8 + ore.phase) * 3;

      if (
        pBox &&
        player.cargo < player.cargoCapacity &&
        OceanBase.Collision &&
        OceanBase.Collision.circleCircle(pBox.cx, pBox.cy, pBox.radius, ore.x, ore.y, ore.radius)
      ) {
        ore.collected = true;
        player.ore += 1;
        player.cargo += 1;
        if (OceanBase.Game) OceanBase.Game.score += ore.value;
        this.playCollectSound();
        OceanBase.Collision.spawnEffect(ore.x, ore.y, "#f59e0b", 10, 28);
      }
    }
  },

  render(ctx) {
    for (const item of this.items) {
      if (item.collected && item.collectAnim >= 1) continue;

      const scale = item.collected ? 1 + item.collectAnim * 0.8 : 1;
      const alpha = item.collected ? 1 - item.collectAnim : 1;
      const pulse = 0.75 + 0.25 * Math.sin(this.time * 4 + item.phase);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(item.x, item.y);
      ctx.scale(scale, scale);

      // Soft outer glow
      const glow = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
      glow.addColorStop(0, `rgba(103, 232, 249, ${0.55 * pulse})`);
      glow.addColorStop(1, "rgba(103, 232, 249, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(0, 0, 26, 0, Math.PI * 2);
      ctx.fill();

      // Main diamond crystal sprite
      const bodyGrad = ctx.createLinearGradient(-10, -16, 10, 16);
      bodyGrad.addColorStop(0, "#cffafe");
      bodyGrad.addColorStop(0.45, "#22d3ee");
      bodyGrad.addColorStop(1, "#0284c7");
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = "#e0f2fe";
      ctx.lineWidth = 1.5;

      ctx.beginPath();
      ctx.moveTo(0, -16);
      ctx.lineTo(11, -3);
      ctx.lineTo(7, 13);
      ctx.lineTo(0, 17);
      ctx.lineTo(-7, 13);
      ctx.lineTo(-11, -3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Inner facet highlight
      ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      ctx.beginPath();
      ctx.moveTo(0, -13);
      ctx.lineTo(5, -2);
      ctx.lineTo(0, 6);
      ctx.lineTo(-5, -2);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }

    // Render O2 Capsules
    for (const cap of this.capsules) {
      if (cap.collected && cap.collectAnim >= 1) continue;

      const scale = cap.collected ? 1 + cap.collectAnim * 0.7 : 1;
      const alpha = cap.collected ? 1 - cap.collectAnim : 1;
      const pulse = 0.7 + 0.3 * Math.sin(this.time * 3.5 + cap.phase);

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cap.x, cap.y);
      ctx.scale(scale, scale);

      // Soft emerald/blue aura
      const aura = ctx.createRadialGradient(0, 0, 2, 0, 0, 25);
      aura.addColorStop(0, `rgba(52, 211, 153, ${0.5 * pulse})`);
      aura.addColorStop(1, "rgba(52, 211, 153, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, 25, 0, Math.PI * 2);
      ctx.fill();

      // Capsule body
      ctx.fillStyle = "#ecfdf5";
      ctx.strokeStyle = "#10b981";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-10, -16, 20, 32, 9);
      ctx.fill();
      ctx.stroke();

      // Blue band & O2 label
      ctx.fillStyle = "#0ea5e9";
      ctx.fillRect(-9, -6, 18, 12);
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 9px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("O2", 0, 0.5);

      ctx.restore();
    }

    // Render Ore nodes
    for (const ore of this.oreNodes) {
      if (ore.collected && ore.collectAnim >= 1) continue;

      const scale = ore.collected ? 1 + ore.collectAnim * 0.7 : 1;
      const alpha = ore.collected ? 1 - ore.collectAnim : 1;

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(ore.x, ore.y);
      ctx.scale(scale, scale);

      // Rock body
      ctx.fillStyle = "#57534e";
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, 4);
      ctx.lineTo(-9, -12);
      ctx.lineTo(6, -14);
      ctx.lineTo(15, -2);
      ctx.lineTo(11, 12);
      ctx.lineTo(-7, 13);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Golden ore veins
      ctx.fillStyle = "#fbbf24";
      ctx.beginPath();
      ctx.arc(-4, -3, 3.2, 0, Math.PI * 2);
      ctx.arc(5, 3, 2.8, 0, Math.PI * 2);
      ctx.arc(2, -7, 2.0, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }
  }
};
