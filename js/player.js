/* G0096 – Ocean Base | Player Module (Placeholder) */

window.OceanBase = window.OceanBase || {};

OceanBase.Player = {
  x: 160,
  y: 360,
  width: 44,
  height: 28,
  speed: 260,
  health: 100,
  maxHealth: 100,
  oxygen: 100,
  maxOxygen: 100,

  reset(spawn = { x: 160, y: 360 }) {
    this.x = spawn.x;
    this.y = spawn.y;
    this.health = this.maxHealth;
    this.oxygen = this.maxOxygen;
  },

  update(_dt, _input, _bounds) {
    // Movement, physics, and oxygen mechanics will be implemented in later phases.
  },

  render(ctx) {
    // Placeholder submarine / diver silhouette
    ctx.save();
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(this.x - this.width / 2, this.y - this.height / 2, this.width, this.height);
    ctx.restore();
  }
};
