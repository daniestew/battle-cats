require('../setup-globals');

const { MovementSystem } = require('../../src/systems/MovementSystem');
const { createGameState } = require('../../src/core/GameState');

const CANVAS_W = 1000;
const CANVAS_H = 600;
const basicType  = CAT_TYPES.find(c => c.id === 'basic');
const laserType  = CAT_TYPES.find(c => c.id === 'laser');
const gruntType  = ENEMY_TYPES.find(e => e.id === 'grunt');

function makePlayerUnit(x = 100) {
  return new Unit({ id: 1, side: 'player', type: basicType, x, y: 400 });
}

function makeEnemyUnit(x = 800) {
  return new Unit({ id: 2, side: 'enemy', type: gruntType, x, y: 400 });
}

function makeState() {
  return createGameState('test', 'easy');
}

// ── findNearestEnemy ──────────────────────────────────────────

describe('MovementSystem.findNearestEnemy', () => {
  test('returns null when no enemies exist', () => {
    const player = makePlayerUnit();
    expect(MovementSystem.findNearestEnemy(player, [player])).toBeNull();
  });

  test('returns the single enemy unit', () => {
    const player = makePlayerUnit(100);
    const enemy  = makeEnemyUnit(800);
    const result = MovementSystem.findNearestEnemy(player, [player, enemy]);
    expect(result).toBe(enemy);
  });

  test('returns the closer of two enemies', () => {
    const player  = makePlayerUnit(100);
    const close   = makeEnemyUnit(200);
    const far     = makeEnemyUnit(700);
    const result  = MovementSystem.findNearestEnemy(player, [player, close, far]);
    expect(result).toBe(close);
  });

  test('ignores units on the same side', () => {
    const player1 = makePlayerUnit(100);
    const player2 = makePlayerUnit(150);
    const result  = MovementSystem.findNearestEnemy(player1, [player1, player2]);
    expect(result).toBeNull();
  });
});

// ── movement ──────────────────────────────────────────────────

describe('MovementSystem.tick — movement', () => {
  test('player unit moves right when no enemy in range', () => {
    const state = makeState();
    const player = makePlayerUnit(100);
    state.units  = [player];

    const xBefore = player.x;
    MovementSystem.tick(state, CANVAS_W, 1);

    expect(player.x).toBeGreaterThan(xBefore);
  });

  test('enemy unit moves left when no player in range', () => {
    const state = makeState();
    const enemy  = makeEnemyUnit(800);
    state.units  = [enemy];

    const xBefore = enemy.x;
    MovementSystem.tick(state, CANVAS_W, 1);

    expect(enemy.x).toBeLessThan(xBefore);
  });

  test('unit does not move when in melee range of enemy', () => {
    const state  = makeState();
    const player = makePlayerUnit(100);
    const enemy  = makeEnemyUnit(100 + GAME_CONSTANTS.MELEE_RANGE - 1);
    state.units  = [player, enemy];

    const xBefore = player.x;
    MovementSystem.tick(state, CANVAS_W, 1);

    expect(player.x).toBe(xBefore);
  });

  test('ranged unit stops when target is within range', () => {
    const state  = makeState();
    const player = new Unit({ id: 1, side: 'player', type: laserType, x: 200, y: 400 });
    const enemy  = makeEnemyUnit(200 + laserType.range - 1);
    state.units  = [player, enemy];

    const xBefore = player.x;
    MovementSystem.tick(state, CANVAS_W, 0.5);

    expect(player.x).toBe(xBefore);
  });

  test('unit does not move while knocked back', () => {
    const state  = makeState();
    const player = makePlayerUnit(100);
    player.knockTimer = 0.5;
    state.units  = [player];

    const xBefore = player.x;
    MovementSystem.tick(state, CANVAS_W, 0.1);

    expect(player.x).toBe(xBefore);
  });

  test('unit sets attacking = true when in range', () => {
    const state  = makeState();
    const player = makePlayerUnit(100);
    const enemy  = makeEnemyUnit(100 + GAME_CONSTANTS.MELEE_RANGE - 1);
    state.units  = [player, enemy];

    MovementSystem.tick(state, CANVAS_W, 0.1);

    expect(player.attacking).toBe(true);
  });

  test('unit sets attacking = false when out of range', () => {
    const state  = makeState();
    const player = makePlayerUnit(100);
    state.units  = [player];

    MovementSystem.tick(state, CANVAS_W, 0.1);

    expect(player.attacking).toBe(false);
  });

  test('movement speed scales with dt', () => {
    const state1 = makeState();
    const u1 = makePlayerUnit(100);
    state1.units = [u1];
    MovementSystem.tick(state1, CANVAS_W, 1);

    const state2 = makeState();
    const u2 = makePlayerUnit(100);
    state2.units = [u2];
    MovementSystem.tick(state2, CANVAS_W, 2);

    expect(u2.x - 100).toBeCloseTo((u1.x - 100) * 2);
  });
});
