/* G0096 – Ocean Base | Levels Configuration (4 Playable Levels) */

window.OceanBase = window.OceanBase || {};

OceanBase.Levels = {
  STORAGE_KEY: "oceanBase_unlockedLevel",

  data: [
    {
      id: 1,
      code: "01",
      name: "Training Trench",
      difficulty: "Tutorial",
      description: "Learn submarine controls, gather resources, clear threats, and dock safely.",
      objectiveText: "Deposit 8 Resources • Clear 4 Threats",
      backgroundTop: "#0e4d73",
      backgroundBottom: "#06253b",
      resourceGoal: 8,
      enemyCount: 4,
      threatsGoal: 4,
      oxygenDrain: 1.8,
      oxygenCapsules: 4,
      spawnPlayer: { x: 160, y: 360 }
    },
    {
      id: 2,
      code: "02",
      name: "Abyssal Chokepoint",
      difficulty: "Intermediate",
      timeLimit: 75,
      description: "Navigate moving patrol gates and narrow passages. Survive for 75 seconds.",
      objectiveText: "Survive 75s • Avoid Patrol Gates",
      backgroundTop: "#0b3d5c",
      backgroundBottom: "#051d2e",
      resourceGoal: 8,
      enemyCount: 5,
      oxygenDrain: 2.9,
      oxygenCapsules: 3,
      gates: [
        { x: 480, y: 80, width: 28, height: 220, vy: 110, minY: 60, maxY: 420 },
        { x: 820, y: 340, width: 28, height: 220, vy: -125, minY: 60, maxY: 420 }
      ],
      spawnPlayer: { x: 160, y: 360 }
    },
    {
      id: 3,
      code: "03",
      name: "Deep Ocean Challenge",
      difficulty: "Hard",
      description: "Endure heavy oxygen drain while avoiding spinning hazards and stalkers.",
      objectiveText: "Collect 12 Crystals & Dock",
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
      code: "04",
      name: "Abyss Final Challenge",
      difficulty: "Extreme",
      description: "Master every ability to harvest the deepest sector and return to base.",
      objectiveText: "Collect 16 Crystals & Dock",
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
  },

  getUnlockedCount() {
    try {
      const saved = parseInt(localStorage.getItem(this.STORAGE_KEY), 10);
      return Number.isFinite(saved) ? Math.max(1, Math.min(saved, this.data.length)) : 1;
    } catch (_err) {
      return 1;
    }
  },

  unlock(levelNumber) {
    try {
      const next = Math.max(this.getUnlockedCount(), Math.min(levelNumber, this.data.length));
      localStorage.setItem(this.STORAGE_KEY, String(next));
    } catch (_err) {
      // Ignore storage errors
    }
  }
};
