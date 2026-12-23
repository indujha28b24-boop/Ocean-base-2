/* G0096 – Ocean Base | Levels Configuration (4 Playable Levels) */

window.OceanBase = window.OceanBase || {};

OceanBase.Levels = {
  data: [
    {
      id: 1,
      name: "Shallow Reef",
      backgroundTop: "#0e4d73",
      backgroundBottom: "#06253b",
      resourceGoal: 5,
      enemyCount: 2,
      oxygenDrain: 2.2,
      oxygenCapsules: 3,
      spawnPlayer: { x: 160, y: 360 }
    },
    {
      id: 2,
      name: "Kelp Trench",
      backgroundTop: "#0b3d5c",
      backgroundBottom: "#051d2e",
      resourceGoal: 8,
      enemyCount: 4,
      oxygenDrain: 2.9,
      oxygenCapsules: 4,
      spawnPlayer: { x: 160, y: 360 }
    },
    {
      id: 3,
      name: "Thermal Vents",
      backgroundTop: "#0a2f47",
      backgroundBottom: "#041522",
      resourceGoal: 12,
      enemyCount: 6,
      oxygenDrain: 3.6,
      oxygenCapsules: 5,
      spawnPlayer: { x: 160, y: 360 }
    },
    {
      id: 4,
      name: "Abyssal Sector",
      backgroundTop: "#071f33",
      backgroundBottom: "#020b14",
      resourceGoal: 16,
      enemyCount: 8,
      oxygenDrain: 4.3,
      oxygenCapsules: 6,
      spawnPlayer: { x: 160, y: 360 }
    }
  ],

  getTotal() {
    return this.data.length;
  },

  getByIndex(index) {
    const safeIndex = Math.max(0, Math.min(index, this.data.length - 1));
    return this.data[safeIndex];
  }
};
