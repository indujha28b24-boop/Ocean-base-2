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
      difficulty: "Advanced",
      timeLimit: 85,
      description: "Weave past sea mines, erratic gates, and faster stalkers for 85 seconds.",
      objectiveText: "Survive 85s • Dodge Sea Mines",
      backgroundTop: "#0a2f47",
      backgroundBottom: "#041522",
      resourceGoal: 12,
      enemyCount: 6,
      oxygenDrain: 3.6,
      oxygenCapsules: 4,
      gates: [
        { x: 430, y: 120, width: 26, height: 190, vy: 165, minY: 60, maxY: 450 },
        { x: 700, y: 310, width: 26, height: 210, vy: -185, minY: 60, maxY: 430 },
        { x: 930, y: 100, width: 26, height: 170, vy: 195, minY: 60, maxY: 470 }
      ],
      mines: [
        { x: 320, y: 260, baseX: 320, baseY: 260, radius: 18, damage: 25, phase: 0.2, amp: 55 },
        { x: 560, y: 420, baseX: 560, baseY: 420, radius: 18, damage: 25, phase: 1.5, amp: 65 },
        { x: 810, y: 220, baseX: 810, baseY: 220, radius: 18, damage: 25, phase: 2.8, amp: 60 }
      ],
      spawnPlayer: { x: 160, y: 360 }
    },
    {
      id: 4,
      code: "04",
      name: "Abyss Final Challenge",
      difficulty: "Expert",
      timeLimit: 110,
      hasBoss: true,
      description: "Confront the Abyssal Leviathan (5 HP). Use Shield and Shock Pulse to survive.",
      objectiveText: "Defeat Abyssal Leviathan (5 HP)",
      backgroundTop: "#071f33",
      backgroundBottom: "#020b14",
      resourceGoal: 12,
      enemyCount: 3,
      oxygenDrain: 3.4,
      oxygenCapsules: 4,
      gates: [
        { x: 520, y: 120, width: 26, height: 180, vy: 155, minY: 60, maxY: 460 }
      ],
      mines: [
        { x: 350, y: 240, baseX: 350, baseY: 240, radius: 18, damage: 25, phase: 0.4, amp: 50 },
        { x: 760, y: 460, baseX: 760, baseY: 460, radius: 18, damage: 25, phase: 2.1, amp: 55 }
      ],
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
