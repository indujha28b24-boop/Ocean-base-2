/* G0096 – Ocean Base | Entry Point */

window.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("game-canvas");
  if (!canvas) {
    console.error("G0096 Ocean Base: Canvas element #game-canvas not found.");
    return;
  }

  OceanBase.Game.init(canvas);
});
