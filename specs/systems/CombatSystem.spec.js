require('../setup-globals');

const { CombatSystem }   = require('../../src/systems/CombatSystem');
const { createGameState } = require('../../src/core/GameState');

const CANVAS_W   = 1000;
const basicType  = CAT_TYPES.find(c => c.id === 'basic');
const laserType  = CAT_TYPES.find(c => c.id === 'laser');
const gruntType  = ENEMY_TYPES.find(e => e.id === 'grunt');
const bruteType  = ENEMY_TYPES.find(e => e.id === 'brute');

function makePlayerUnit(x = 100, type = basicType) {
  const u = new Unit({ id: 1, side: 'player', type, x, y: 400 });
  u.attacking = true; // already in range
  return u;
}

function makeEnemyUnit(x = 120, type = gruntType) {
  const u = new Unit({ id: 2, side: 'enemy', type, x, y: 400 });
  return u;
}

function makeState(extraUnits = []) {
  const state = createGameState('test', 'easy');
  state.units = extraUnits;
  return state;
}

// ── Melee attack deals damage ─────────────────────────────────

describe('CombatSystem — melee attack', () => {
  test('deals damage to enemy unit in melee range', () => {
    const player = makePlayerUnit();
    const enemy  = makeEnemyUnit();
    const state  = makeState([player, enemy]);

    const hpBefore = enemy.hp;
    CombatSystem.tick(state, CANVAS_W, 0.1);

    expect(enemy.hp).toBeLessThan(hpBefore);
  });

  test('resets attacker cooldown after strike', () => {
    const player = makePlayerUnit();
    const enemy  = makeEnemyUnit();
    const state  = makeState([player, enemy]);

    CombatSystem.tick(state, CANVAS_W, 0.1);

    expect(player.attackTimer).toBe(GAME_CONSTANTS.ATTACK_INTERVAL);
  });

  test('does not attack when on cooldown', () => {
    const player = makePlayerUnit();
    const enemy  = makeEnemyUnit();
    player.attackTimer = 0.5; // on cooldown
    const state = makeState([player, enemy]);

    const hpBefore = enemy.hp;
    CombatSystem.tick(state, CANVAS_W, 0.1);

    expect(enemy.hp).toBe(hpBefore);
  });

  test('does not attack when attacking = false', () => {
    const player = makePlayerUnit();
    const enemy  = makeEnemyUnit();
    player.attacking = false;
    const state = makeState([player, enemy]);

    const hpBefore = enemy.hp;
    CombatSystem.tick(state, CANVAS_W, 0.1);

    expect(enemy.hp).toBe(hpBefore);
  });
});

// ── Laser attack creates projectile ──────────────────────────

describe('CombatSystem — laser attack', () => {
  test('adds a projectile to state', () => {
    const player = makePlayerUnit(100, laserType);
    const enemy  = makeEnemyUnit(200);
    const state  = makeState([player, enemy]);

    CombatSystem.tick(state, CANVAS_W, 0.1);

    expect(state.projectiles.length).toBeGreaterThan(0);
  });

  test('projectile has correct owner and color', () => {
    const player = makePlayerUnit(100, laserType);
    const enemy  = makeEnemyUnit(200);
    const state  = makeState([player, enemy]);

    CombatSystem.tick(state, CANVAS_W, 0.1);

    const p = state.projectiles[0];
    expect(p.owner).toBe('player');
    expect(p.color).toBe('#00eaff');
  });

  test('laser damages the target enemy', () => {
    const player = makePlayerUnit(100, laserType);
    const enemy  = makeEnemyUnit(200);
    const state  = makeState([player, enemy]);

    const hpBefore = enemy.hp;
    CombatSystem.tick(state, CANVAS_W, 0.1);

    expect(enemy.hp).toBeLessThan(hpBefore);
  });
});

// ── Hammer attack ─────────────────────────────────────────────

describe('CombatSystem — hammer attack', () => {
  test('starts hammer swing animation on attacker', () => {
    const enemy  = new Unit({ id: 2, side: 'enemy', type: bruteType, x: 120, y: 400 });
    const player = makePlayerUnit(100);
    enemy.attacking = true;
    const state = makeState([player, enemy]);

    CombatSystem.tick(state, CANVAS_W, 0.1);

    expect(enemy.hammerSwing).toBeGreaterThan(0);
  });

  test('hammer deals damage to player unit', () => {
    const enemy  = new Unit({ id: 2, side: 'enemy', type: bruteType, x: 120, y: 400 });
    const player = makePlayerUnit(100);
    enemy.attacking = true;
    const state = makeState([player, enemy]);

    const hpBefore = player.hp;
    CombatSystem.tick(state, CANVAS_W, 0.1);

    expect(player.hp).toBeLessThan(hpBefore);
  });
});

// ── Dead unit removal ─────────────────────────────────────────

describe('CombatSystem — dead unit removal', () => {
  test('removes a dead enemy unit from state', () => {
    const player = makePlayerUnit();
    const enemy  = makeEnemyUnit();
    enemy.hp = 1; // one hit kills
    const state = makeState([player, enemy]);

    CombatSystem.tick(state, CANVAS_W, 0.1);

    const enemyStillAlive = state.units.some(u => u.side === 'enemy');
    expect(enemyStillAlive).toBe(false);
  });

  test('awards score when enemy is killed', () => {
    const player = makePlayerUnit();
    const enemy  = makeEnemyUnit();
    enemy.hp = 1;
    const state = makeState([player, enemy]);

    CombatSystem.tick(state, CANVAS_W, 0.1);

    expect(state.score).toBeGreaterThan(0);
  });

  test('does not award score when player unit dies', () => {
    const player = makePlayerUnit();
    const enemy  = makeEnemyUnit(120, gruntType);
    player.hp = 1;
    player.attacking = false;
    enemy.attacking  = true;
    const state = makeState([player, enemy]);

    CombatSystem.tick(state, CANVAS_W, 0.1);

    expect(state.score).toBe(0);
  });
});

// ── Base damage ───────────────────────────────────────────────

describe('CombatSystem — base damage', () => {
  test('player unit attacks enemy base when no enemies left', () => {
    const player = makePlayerUnit(CANVAS_W - GAME_CONSTANTS.PLAYER_BASE_X - 1);
    player.attacking = true;
    const state = makeState([player]);

    const baseBefore = state.enemyBaseHp;
    CombatSystem.tick(state, CANVAS_W, 0.1);

    expect(state.enemyBaseHp).toBeLessThan(baseBefore);
  });

  test('enemy unit attacks player base when no players left', () => {
    const enemy = makeEnemyUnit(GAME_CONSTANTS.PLAYER_BASE_X + 1);
    enemy.attacking = true;
    const state = makeState([enemy]);

    const baseBefore = state.playerBaseHp;
    CombatSystem.tick(state, CANVAS_W, 0.1);

    expect(state.playerBaseHp).toBeLessThan(baseBefore);
  });
});
