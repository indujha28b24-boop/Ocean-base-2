/* G0096 – Ocean Base | Underwater Research Station & Base Dock (Phase 09) */

window.OceanBase = window.OceanBase || {};

OceanBase.Base = {
  rect: { x: 1110, y: 270, width: 130, height: 180 },
  safeRadius: 165,
  depositedTotal: 0,
  time: 0,
  dockPulse: 0,

  reset(levelConfig) {
    this.rect = (levelConfig && levelConfig.dock) || { x: 1110, y: 270, width: 130, height: 180 };
    this.time = 0;
    this.dockPulse = 0;
  },

  update(dt, game) {
    this.time += dt;
    const isDocked = OceanBase.Collision && OceanBase.Collision.dockActive;
    const targetPulse = isDocked ? 1 : 0;
    this.dockPulse += (targetPulse - this.dockPulse) * Math.min(1, dt * 6);

    // Protect base safe-zone from enemies
    const cx = this.rect.x + this.rect.width / 2;
    const cy = this.rect.y + this.rect.height / 2;
    if (OceanBase.Enemies && Array.isArray(OceanBase.Enemies.list)) {
      for (const enemy of OceanBase.Enemies.list) {
        const dx = enemy.x - cx;
        const dy = enemy.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        if (dist < this.safeRadius) {
          enemy.x = cx + (dx / dist) * this.safeRadius;
          enemy.y = cy + (dy / dist) * this.safeRadius;
          if (enemy.vx !== undefined) enemy.vx = Math.abs(enemy.vx) * (dx >= 0 ? 1 : -1);
        }
      }
    }

    // Track deposited cargo when docked
    if (isDocked && OceanBase.Player.cargo > 0) {
      const deposited = OceanBase.Player.cargo;
      this.depositedTotal += deposited;
      game.score += deposited * 50;
      OceanBase.Player.cargo = 0;
      OceanBase.Player.ore = 0;
      OceanBase.Collision.spawnEffect(OceanBase.Player.x, OceanBase.Player.y, "#38bdf8", 12, 34);
    }
  },

  render(ctx, game) {
    const r = this.rect;
    const cx = r.x + r.width / 2;
    const cy = r.y + r.height / 2;
    const beacon = 0.5 + 0.5 * Math.sin(this.time * 4);
    const readyToAdvance =
      OceanBase.Resources.collected >= OceanBase.Levels.getByIndex(game.currentLevelIndex).resourceGoal;

    ctx.save();

    // 1. Protective shield dome halo (subtle)
    ctx.strokeStyle = readyToAdvance
      ? `rgba(74, 222, 128, ${0.28 + beacon * 0.25})`
      : `rgba(56, 189, 248, ${0.14 + this.dockPulse * 0.22})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 8]);
    ctx.beginPath();
    ctx.arc(cx, cy, this.safeRadius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 2. Docking bay glow
    const bayGrad = ctx.createRadialGradient(r.x + 24, cy, 8, r.x + 24, cy, 110);
    bayGrad.addColorStop(
      0,
      readyToAdvance
        ? `rgba(74, 222, 128, ${0.32 + this.dockPulse * 0.25})`
        : `rgba(56, 189, 248, ${0.22 + this.dockPulse * 0.25})`
    );
    bayGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.fillStyle = bayGrad;
    ctx.beginPath();
    ctx.arc(r.x + 24, cy, 110, 0, Math.PI * 2);
    ctx.fill();

    // 3. Support struts anchored to the ocean floor
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(r.x + 26, r.y + r.height - 6, 14, 190);
    ctx.fillRect(r.x + r.width - 34, r.y + r.height - 6, 14, 190);

    // 4. Main station body
    const hullGrad = ctx.createLinearGradient(r.x, r.y, r.x + r.width, r.y);
    hullGrad.addColorStop(0, "#1e3a5f");
    hullGrad.addColorStop(0.5, "#334155");
    hullGrad.addColorStop(1, "#0f172a");
    ctx.fillStyle = hullGrad;
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.width, r.height, 18);
    ctx.fill();
    ctx.stroke();

    // 5. Top glass research dome
    const domeGrad = ctx.createLinearGradient(cx, r.y - 46, cx, r.y + 4);
    domeGrad.addColorStop(0, "rgba(186, 230, 253, 0.72)");
    domeGrad.addColorStop(1, "rgba(14, 165, 233, 0.28)");
    ctx.fillStyle = domeGrad;
    ctx.strokeStyle = "#7dd3fc";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx + 4, r.y + 6, 44, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Antenna & pulsing beacon
    ctx.strokeStyle = "#94a3b8";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + 4, r.y - 38);
    ctx.lineTo(cx + 4, r.y - 68);
    ctx.stroke();

    ctx.fillStyle = readyToAdvance ? "#4ade80" : "#38bdf8";
    ctx.beginPath();
    ctx.arc(cx + 4, r.y - 70, 5 + beacon * 2.5, 0, Math.PI * 2);
    ctx.fill();

    // 6. Airlock docking bay opening (left side)
    ctx.fillStyle = "#082032";
    ctx.strokeStyle = readyToAdvance ? "#4ade80" : "#22d3ee";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(r.x - 4, cy - 42, 34, 84, 8);
    ctx.fill();
    ctx.stroke();

    // Animated guide lights along bay
    for (let i = -1; i <= 1; i++) {
      ctx.fillStyle = readyToAdvance
        ? `rgba(74, 222, 128, ${0.4 + beacon * 0.6})`
        : `rgba(56, 189, 248, ${0.35 + beacon * 0.65})`;
      ctx.beginPath();
      ctx.arc(r.x + 12, cy + i * 24, 4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 7. Illuminated station portholes
    ctx.fillStyle = "#fde047";
    ctx.strokeStyle = "#0c4a6e";
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(r.x + 76, r.y + 44 + i * 44, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // 8. Station sign / info badge
    ctx.fillStyle = "rgba(4, 19, 34, 0.85)";
    ctx.beginPath();
    ctx.roundRect(r.x + 8, r.y + r.height + 10, r.width - 16, 40, 6);
    ctx.fill();

    ctx.fillStyle = readyToAdvance ? "#4ade80" : "#7dd3fc";
    ctx.font = "bold 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(readyToAdvance ? "DOCK TO ADVANCE" : "BASE DOCK", cx, r.y + r.height + 25);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "11px Segoe UI, sans-serif";
    ctx.fillText(`DEPOSITED: ${this.depositedTotal}`, cx, r.y + r.height + 41);

    ctx.restore();
  }
};
