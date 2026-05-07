const CAT_TYPES = [
  { id: 'basic',  name: 'Basic Cat',  icon: '🐱', cost: 10, cooldown: 1.5, hp: 60,  speed: 55, damage: 12, range: 0,   attackType: 'melee', color: '#ffffff', drawFn: 'whiteCat' },
  { id: 'laser',  name: 'Laser Cat',  icon: '😼', cost: 20, cooldown: 2.5, hp: 80,  speed: 40, damage: 20, range: 200, attackType: 'laser', color: '#9b59b6' },
  { id: 'tank',   name: 'Tank Cat',   icon: '🐯', cost: 30, cooldown: 4.0, hp: 250, speed: 25, damage: 30, range: 0,   attackType: 'melee', color: '#27ae60' },
  { id: 'rocket',     name: 'Rocket Cat',  icon: '🐉', cost: 40, cooldown: 5.0, hp: 100, speed: 60,  damage: 45, range: 250, attackType: 'laser', color: '#e67e22' },
  { id: 'mario',      name: 'Mario Cat',   icon: '🍄', cost: 25, cooldown: 2.0, hp: 140, speed: 50,  damage: 28, range: 0,   attackType: 'melee', color: '#e74c3c', drawFn: 'marioCat',     marketPrice: 150 },
  { id: 'supersonic', name: 'Supersonic',  icon: '⚡', cost: 35, cooldown: 1.2, hp: 50,  speed: 130, damage: 40, range: 320, attackType: 'laser', color: '#00ffff', drawFn: 'supersonicCat', marketPrice: 250 },
  { id: 'mbappe',  name: 'Mbapé Cat',  icon: '⚽', cost: 30, cooldown: 1.0, hp: 90,  speed: 160, damage: 35, range: 0, attackType: 'melee', color: '#1a237e', drawFn: 'mbapeCat',  marketPrice: 200 },
  { id: 'zombie',  name: 'Zombie Cat', icon: '🧟', cost: 30, cooldown: 3.5, hp: 350, speed: 22,  damage: 50, range: 0, attackType: 'melee', color: '#4a7a4a', drawFn: 'zombieCat', marketPrice: 300 },
  { id: 'crazed',  name: 'Crazed Cat', icon: '😹', cost: 25, cooldown: 2.0, hp: 180, speed: 50,  damage: 35, range: 0,   attackType: 'melee', color: '#ff6600', drawFn: 'crazedCat', marketPrice: 350 },
  { id: 'alien',   name: 'Alien Cat',  icon: '👽', cost: 50, cooldown: 5.0, hp: 400, speed: 35,  damage: 80, range: 300, attackType: 'laser', color: '#cc88ff', drawFn: 'alienCat',  marketPrice: 999 },
];

const ENEMY_TYPES = [
  { id: 'grunt',  name: 'Grunt',  icon: '👾', hp: 40,  speed: 40, damage: 8,  range: 0, attackType: 'melee',  reward: 5  },
  { id: 'runner', name: 'Runner', icon: '🦎', hp: 30,  speed: 80, damage: 6,  range: 0, attackType: 'melee',  reward: 4  },
  { id: 'brute',  name: 'Brute',  icon: '🦣', hp: 200, speed: 20, damage: 35, range: 0, attackType: 'hammer', reward: 15 },
  { id: 'titan',  name: 'Titan',  icon: '🗿', hp: 500, speed: 12, damage: 60, range: 0, attackType: 'hammer', reward: 30 },
];

const DIFFICULTY_SETTINGS = {
  easy:   { spawnInterval: 3.0, hpMult: 0.8, damageMult: 0.8, energyRate: 6, baseHp: 600,  bruteChance: 0.08, titanChance: 0.01 },
  medium: { spawnInterval: 2.2, hpMult: 1.2, damageMult: 1.1, energyRate: 5, baseHp: 800,  bruteChance: 0.15, titanChance: 0.05 },
  hard:   { spawnInterval: 1.5, hpMult: 1.8, damageMult: 1.6, energyRate: 4, baseHp: 1200, bruteChance: 0.25, titanChance: 0.15 },
  extreme: { spawnInterval: 2.5, hpMult: 0.7, damageMult: 0.6, energyRate: 10, baseHp: 800, bruteChance: 0.05, titanChance: 0.01 },
};

const GAME_CONSTANTS = {
  MAX_ENERGY:            100,
  ATTACK_INTERVAL:       0.8,
  KNOCKBACK_DURATION:    0.15,
  HAMMER_SWING_DURATION: 0.4,
  MELEE_RANGE:           50,
  GROUND_Y_RATIO:        0.68,
  PLAYER_BASE_X:         45,
  ENERGY_KILL_RATIO:     0.5,
};

if (typeof module !== 'undefined') {
  module.exports = { CAT_TYPES, ENEMY_TYPES, DIFFICULTY_SETTINGS, GAME_CONSTANTS };
}
