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
  { id: 'alien',      name: 'Alien Cat',    icon: '👽', cost: 50, cooldown: 5.0, hp: 400, speed: 35,  damage: 80, range: 300, attackType: 'laser', color: '#cc88ff', drawFn: 'alienCat',      marketPrice: 999 },
  // Row 1 — colorful
  { id: 'aqua',       name: 'Aqua Cat',     icon: '💧', cost: 20, cooldown: 2.0, hp: 100, speed: 70,  damage: 20, range: 200, attackType: 'laser', color: '#4fc3f7', drawFn: 'aquaCat',       marketPrice: 180 },
  { id: 'nature',     name: 'Nature Cat',   icon: '🌿', cost: 25, cooldown: 2.5, hp: 120, speed: 55,  damage: 18, range: 0,   attackType: 'melee', color: '#81c784', drawFn: 'natureCat',     marketPrice: 160 },
  { id: 'thunder',    name: 'Thunder Cat',  icon: '🌩', cost: 30, cooldown: 1.5, hp: 70,  speed: 90,  damage: 45, range: 250, attackType: 'laser', color: '#fdd835', drawFn: 'thunderCat',    marketPrice: 220 },
  { id: 'rose',       name: 'Rose Cat',     icon: '🌹', cost: 25, cooldown: 2.0, hp: 110, speed: 60,  damage: 25, range: 0,   attackType: 'melee', color: '#ce93d8', drawFn: 'roseCat',       marketPrice: 240 },
  { id: 'pixel',      name: 'Pixel Cat',    icon: '🎮', cost: 20, cooldown: 2.0, hp: 95,  speed: 50,  damage: 30, range: 0,   attackType: 'melee', color: '#ff7043', drawFn: 'pixelCat',      marketPrice: 200 },
  { id: 'muscle',     name: 'Muscle Cat',   icon: '💪', cost: 35, cooldown: 4.0, hp: 280, speed: 30,  damage: 40, range: 0,   attackType: 'melee', color: '#ff8f00', drawFn: 'muscleCat',     marketPrice: 270 },
  // Row 2 — anime B&W
  { id: 'samurai',    name: 'Samurai Cat',  icon: '⚔️', cost: 40, cooldown: 2.5, hp: 150, speed: 65,  damage: 55, range: 0,   attackType: 'melee', color: '#eceff1', drawFn: 'samuraiCat',    marketPrice: 320 },
  { id: 'mummy',      name: 'Mummy Cat',    icon: '🩹', cost: 30, cooldown: 4.5, hp: 400, speed: 18,  damage: 35, range: 0,   attackType: 'melee', color: '#f5f5dc', drawFn: 'mummyCat',      marketPrice: 280 },
  { id: 'wolf',       name: 'Wolf Cat',     icon: '🐺', cost: 30, cooldown: 2.0, hp: 130, speed: 100, damage: 40, range: 0,   attackType: 'melee', color: '#90a4ae', drawFn: 'wolfCat',       marketPrice: 300 },
  { id: 'bride',      name: 'Bride Cat',    icon: '👰', cost: 25, cooldown: 2.5, hp: 140, speed: 50,  damage: 30, range: 200, attackType: 'laser', color: '#fafafa', drawFn: 'brideCat',      marketPrice: 260 },
  { id: 'pilot',      name: 'Pilot Cat',    icon: '🥽', cost: 35, cooldown: 2.0, hp: 100, speed: 80,  damage: 50, range: 220, attackType: 'laser', color: '#b0bec5', drawFn: 'pilotCat',      marketPrice: 290 },
  { id: 'petal',      name: 'Petal Cat',    icon: '🌸', cost: 25, cooldown: 2.5, hp: 160, speed: 55,  damage: 28, range: 0,   attackType: 'melee', color: '#f8bbd0', drawFn: 'petalCat',      marketPrice: 310 },
  // Row 3 — mixed
  { id: 'cyber',      name: 'Cyber Cat',    icon: '🤖', cost: 45, cooldown: 3.0, hp: 200, speed: 45,  damage: 60, range: 280, attackType: 'laser', color: '#546e7a', drawFn: 'cyberCat',      marketPrice: 380 },
  { id: 'bat',        name: 'Bat Cat',      icon: '🦇', cost: 20, cooldown: 1.5, hp: 80,  speed: 120, damage: 35, range: 0,   attackType: 'melee', color: '#6a1b9a', drawFn: 'batCat',        marketPrice: 200 },
  { id: 'spirit',     name: 'Spirit Cat',   icon: '👻', cost: 25, cooldown: 2.0, hp: 60,  speed: 70,  damage: 40, range: 230, attackType: 'laser', color: '#b3e5fc', drawFn: 'spiritCat',     marketPrice: 250 },
  { id: 'doll',       name: 'Doll Cat',     icon: '🪆', cost: 15, cooldown: 1.8, hp: 100, speed: 60,  damage: 22, range: 0,   attackType: 'melee', color: '#fff9c4', drawFn: 'dollCat',       marketPrice: 150 },
  { id: 'frog',       name: 'Frog Cat',     icon: '🐸', cost: 20, cooldown: 2.0, hp: 110, speed: 65,  damage: 20, range: 0,   attackType: 'melee', color: '#aed581', drawFn: 'frogCat',       marketPrice: 175 },
  { id: 'pup',        name: 'Pup Cat',      icon: '🐾', cost: 15, cooldown: 1.5, hp: 75,  speed: 90,  damage: 15, range: 0,   attackType: 'melee', color: '#ffe0b2', drawFn: 'pupCat',        marketPrice: 165 },
  // Row 4 — dark / dragon
  { id: 'darkdragon', name: 'Dark Dragon',  icon: '🐲', cost: 50, cooldown: 5.0, hp: 500, speed: 35,  damage: 70, range: 0,   attackType: 'melee', color: '#1a237e', drawFn: 'darkDragonCat', marketPrice: 500 },
  { id: 'storm',      name: 'Storm Cat',    icon: '⛈️', cost: 45, cooldown: 3.5, hp: 300, speed: 55,  damage: 65, range: 270, attackType: 'laser', color: '#0d1b2a', drawFn: 'stormCat',      marketPrice: 450 },
  { id: 'gothic',     name: 'Gothic Cat',   icon: '🖤', cost: 40, cooldown: 3.0, hp: 220, speed: 50,  damage: 50, range: 0,   attackType: 'melee', color: '#212121', drawFn: 'gothicCat',     marketPrice: 400 },
  { id: 'abyss',      name: 'Abyss Cat',    icon: '🌑', cost: 45, cooldown: 3.5, hp: 250, speed: 40,  damage: 60, range: 260, attackType: 'laser', color: '#0a0020', drawFn: 'abyssCat',      marketPrice: 420 },
  { id: 'shadow',     name: 'Shadow Cat',   icon: '🌚', cost: 35, cooldown: 2.5, hp: 180, speed: 75,  damage: 45, range: 0,   attackType: 'melee', color: '#111111', drawFn: 'shadowCat',     marketPrice: 380 },
  { id: 'night',      name: 'Night Cat',    icon: '🌙', cost: 45, cooldown: 3.5, hp: 270, speed: 60,  damage: 55, range: 250, attackType: 'laser', color: '#1a1a3a', drawFn: 'nightCat',      marketPrice: 460 },
  // ── Classic Battle Cats evolutions ──
  { id: 'axe',        name: 'Axe Cat',      icon: '🪓', cost: 22, cooldown: 2.0, hp: 110, speed: 48,  damage: 28, range: 0,   attackType: 'melee', color: '#b0864a', drawFn: 'axeCat',        marketPrice: 180 },
  { id: 'bird',       name: 'Bird Cat',     icon: '🐦', cost: 28, cooldown: 3.0, hp: 75,  speed: 75,  damage: 32, range: 220, attackType: 'laser', color: '#87ceeb', drawFn: 'birdCat',       marketPrice: 220 },
  { id: 'fish',       name: 'Fish Cat',     icon: '🐟', cost: 25, cooldown: 2.5, hp: 95,  speed: 38,  damage: 24, range: 190, attackType: 'laser', color: '#4488cc', drawFn: 'fishCat',       marketPrice: 170 },
  { id: 'lion',       name: 'Lion Cat',     icon: '🦁', cost: 38, cooldown: 3.5, hp: 280, speed: 38,  damage: 48, range: 0,   attackType: 'melee', color: '#d4a020', drawFn: 'lionCat',       marketPrice: 350 },
  { id: 'titankitty', name: 'Titan Kitty',  icon: '🗼', cost: 48, cooldown: 6.5, hp: 700, speed: 14,  damage: 80, range: 0,   attackType: 'melee', color: '#888888', drawFn: 'titanKittyCat', isBig: true, marketPrice: 500 },
  // ── Role cats (from tier list) ──
  { id: 'shield',    name: 'Shield Cat',   icon: '🛡️', cost: 5,  cooldown: 0.9, hp: 150, speed: 28,  damage: 4,  range: 0,   attackType: 'melee', color: '#90a4ae', drawFn: 'shieldCat',   marketPrice: 80  },
  { id: 'ninja',     name: 'Ninja Cat',    icon: '🥷', cost: 18, cooldown: 1.5, hp: 65,  speed: 155, damage: 25, range: 0,   attackType: 'melee', color: '#263238', drawFn: 'ninjaCat',    marketPrice: 190 },
  { id: 'dragon2',   name: 'Dragon Cat',   icon: '🔥', cost: 32, cooldown: 3.0, hp: 170, speed: 44,  damage: 44, range: 0,   attackType: 'melee', color: '#d32f2f', drawFn: 'dragonCat',   marketPrice: 240 },
  { id: 'valkyrie',  name: 'Valkyrie Cat', icon: '👼', cost: 42, cooldown: 5.0, hp: 200, speed: 38,  damage: 70, range: 260, attackType: 'laser', color: '#fff9c4', drawFn: 'valkyrieCat', marketPrice: 420 },
  { id: 'bomber',    name: 'Bomber Cat',   icon: '💣', cost: 48, cooldown: 9.0, hp: 55,  speed: 55,  damage: 220,range: 160, attackType: 'laser', color: '#e65100', drawFn: 'bomberCat',   marketPrice: 500 },
  { id: 'crazylegs', name: 'Crazy Legs',   icon: '🦵', cost: 20, cooldown: 2.0, hp: 80,  speed: 90,  damage: 30, range: 0,   attackType: 'melee', color: '#f9a825', drawFn: 'crazyLegsCat',marketPrice: 210 },
  // ── Extended market cats ──
  { id: 'knight',     name: 'Knight Cat',      icon: '⚔️',  cost: 35, cooldown: 4.0, hp: 300, speed: 30,  damage: 55, range: 0,   attackType: 'melee', color: '#78909c', drawFn: 'knightCat',     marketPrice: 320 },
  { id: 'whale',      name: 'Whale Cat',       icon: '🐋',  cost: 60, cooldown: 8.0, hp: 900, speed: 10,  damage: 95, range: 0,   attackType: 'melee', color: '#5c9bd6', drawFn: 'whaleCat',      isBig: true, marketPrice: 650 },
  { id: 'pirate',     name: 'Pirate Cat',      icon: '🏴',  cost: 30, cooldown: 3.0, hp: 130, speed: 52,  damage: 38, range: 0,   attackType: 'melee', color: '#5d4037', drawFn: 'pirateCat',     marketPrice: 260 },
  { id: 'afro',       name: 'Afro Cat',        icon: '🎵',  cost: 15, cooldown: 1.8, hp: 70,  speed: 62,  damage: 18, range: 0,   attackType: 'melee', color: '#111111', drawFn: 'afroCat',       marketPrice: 130 },
  { id: 'void',       name: 'Void Cat',        icon: '🌑',  cost: 40, cooldown: 4.5, hp: 180, speed: 42,  damage: 60, range: 0,   attackType: 'melee', color: '#090909', drawFn: 'voidCat',       marketPrice: 400 },
  { id: 'pillar',     name: 'Pillar Cat',      icon: '🏛️',  cost: 12, cooldown: 1.2, hp: 200, speed: 20,  damage: 10, range: 0,   attackType: 'melee', color: '#bfbfbf', drawFn: 'pillarCat',     marketPrice: 110 },
  { id: 'cactus',     name: 'Cactus Cat',      icon: '🌵',  cost: 22, cooldown: 2.8, hp: 110, speed: 26,  damage: 20, range: 120, attackType: 'laser', color: '#6d9b3a', drawFn: 'cactusCat',     marketPrice: 190 },
  { id: 'nessie',     name: 'Nessie Cat',      icon: '🦕',  cost: 50, cooldown: 6.0, hp: 450, speed: 22,  damage: 65, range: 180, attackType: 'laser', color: '#2e8b57', drawFn: 'nessieCat',     isBig: true, marketPrice: 480 },
  { id: 'unicorn',    name: 'Unicorn Cat',     icon: '🦄',  cost: 45, cooldown: 5.5, hp: 200, speed: 55,  damage: 58, range: 200, attackType: 'laser', color: '#f8bbd0', drawFn: 'unicornCat',    marketPrice: 440 },
  { id: 'darkhorse',  name: 'Dark Horse Cat',  icon: '🐴',  cost: 35, cooldown: 3.5, hp: 160, speed: 70,  damage: 42, range: 0,   attackType: 'melee', color: '#3e2723', drawFn: 'darkHorseCat',  marketPrice: 310 },
  { id: 'megamuscle', name: 'Mega Muscle Cat', icon: '💪',  cost: 55, cooldown: 7.0, hp: 800, speed: 16,  damage: 90, range: 0,   attackType: 'melee', color: '#ff6f00', drawFn: 'megaMuscleCat', isBig: true, marketPrice: 600 },
  { id: 'wyrm',       name: 'Wyrm Cat',        icon: '🐲',  cost: 42, cooldown: 5.0, hp: 320, speed: 36,  damage: 62, range: 220, attackType: 'laser', color: '#eceff1', drawFn: 'wyrmCat',       isBig: true, marketPrice: 460 },
  { id: 'koi',        name: 'Koi Cat',         icon: '🐠',  cost: 28, cooldown: 3.2, hp: 120, speed: 44,  damage: 35, range: 160, attackType: 'laser', color: '#ff8a65', drawFn: 'koiCat',        marketPrice: 240 },
  { id: 'unicycle',   name: 'Unicycle Cat',    icon: '🎪',  cost: 16, cooldown: 1.6, hp: 55,  speed: 100, damage: 22, range: 0,   attackType: 'melee', color: '#e91e63', drawFn: 'unicycleCat',   marketPrice: 140 },
  { id: 'ballet',     name: 'Ballet Cat',      icon: '🩰',  cost: 24, cooldown: 2.5, hp: 85,  speed: 68,  damage: 30, range: 140, attackType: 'laser', color: '#f48fb1', drawFn: 'balletCat',     marketPrice: 210 },
  { id: 'duck',       name: 'Duck Cat',        icon: '🦆',  cost: 18, cooldown: 2.0, hp: 90,  speed: 50,  damage: 20, range: 0,   attackType: 'melee', color: '#fff176', drawFn: 'duckCat',       marketPrice: 155 },
  { id: 'crab',       name: 'Crab Cat',        icon: '🦀',  cost: 30, cooldown: 3.5, hp: 200, speed: 30,  damage: 40, range: 0,   attackType: 'melee', color: '#e53935', drawFn: 'crabCat',       marketPrice: 270 },
  { id: 'gecko',      name: 'Gecko Cat',       icon: '🦎',  cost: 20, cooldown: 2.2, hp: 95,  speed: 72,  damage: 28, range: 0,   attackType: 'melee', color: '#4caf50', drawFn: 'geckoCat',      marketPrice: 175 },
  { id: 'ghost',      name: 'Ghost Cat',       icon: '👻',  cost: 22, cooldown: 2.8, hp: 70,  speed: 58,  damage: 32, range: 180, attackType: 'laser', color: '#eeeeee', drawFn: 'ghostCat',      marketPrice: 195 },
  { id: 'strong',     name: 'Strong Cat',      icon: '🏋️', cost: 38, cooldown: 4.5, hp: 380, speed: 28,  damage: 68, range: 0,   attackType: 'melee', color: '#ff7043', drawFn: 'strongCat',     marketPrice: 370 },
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
  noder:    { spawnInterval: 1.8, hpMult: 1.5, damageMult: 1.3, energyRate: 5,  baseHp: 1000, bruteChance: 0.20, titanChance: 0.08 },
  survival: { spawnInterval: 2.0, hpMult: 2.0, damageMult: 1.8, energyRate: 4,  baseHp: 1500, bruteChance: 0.30, titanChance: 0.12 },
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
