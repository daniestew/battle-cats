require('../setup-globals');

const { SpawnSystem }    = require('../../src/systems/SpawnSystem');
const { EnergySystem }   = require('../../src/systems/EnergySystem');
const { createGameState } = require('../../src/core/GameState');

const CANVAS_W = 1000;
const CANVAS_H = 600;
const basicCat  = CAT_TYPES.find(c => c.id === 'basic');
const laserCat  = CAT_TYPES.find(c => c.id === 'laser');
const rocketCat = CAT_TYPES.find(c => c.id === 'rocket');

function makeState(difficulty = 'easy') {
  return createGameState('test', difficulty);
}

// ── spawnPlayerUnit ───────────────────────────────────────────

describe('SpawnSystem.spawnPlayerUnit', () => {
  test('adds a unit to state.units', () => {
    const state = makeState();
    SpawnSystem.spawnPlayerUnit(state, 'basic', CANVAS_W, CANVAS_H);
    expect(state.units.length).toBe(1);
  });

  test('spawned unit is on the player side', () => {
    const state = makeState();
    SpawnSystem.spawnPlayerUnit(state, 'basic', CANVAS_W, CANVAS_H);
    expect(state.units[0].side).toBe('player');
  });

  test('spawned unit has the correct type', () => {
    const state = makeState();
    SpawnSystem.spawnPlayerUnit(state, 'laser', CANVAS_W, CANVAS_H);
    expect(state.units[0].type.id).toBe('laser');
  });

  test('deducts energy equal to cat cost', () => {
    const state = makeState();
    const energyBefore = state.energy;
    SpawnSystem.spawnPlayerUnit(state, 'basic', CANVAS_W, CANVAS_H);
    expect(state.energy).toBe(energyBefore - basicCat.cost);
  });

  test('sets cooldown after spawning', () => {
    const state = makeState();
    SpawnSystem.spawnPlayerUnit(state, 'laser', CANVAS_W, CANVAS_H);
    expect(state.cooldowns[laserCat.id]).toBe(laserCat.cooldown);
  });

  test('returns null and does nothing when not enough energy', () => {
    const state = makeState();
    state.energy = rocketCat.cost - 1;
    const result = SpawnSystem.spawnPlayerUnit(state, 'rocket', CANVAS_W, CANVAS_H);
    expect(result).toBeNull();
    expect(state.units.length).toBe(0);
  });

  test('returns null when cat is on cooldown', () => {
    const state = makeState();
    state.cooldowns[basicCat.id] = 1.5;
    const result = SpawnSystem.spawnPlayerUnit(state, 'basic', CANVAS_W, CANVAS_H);
    expect(result).toBeNull();
    expect(state.units.length).toBe(0);
  });

  test('returns null when game is over', () => {
    const state = makeState();
    state.gameOver = true;
    const result = SpawnSystem.spawnPlayerUnit(state, 'basic', CANVAS_W, CANVAS_H);
    expect(result).toBeNull();
  });

  test('returns null for unknown cat id', () => {
    const state = makeState();
    const result = SpawnSystem.spawnPlayerUnit(state, 'unknowncat', CANVAS_W, CANVAS_H);
    expect(result).toBeNull();
  });

  test('increments nextId after spawning', () => {
    const state = makeState();
    const idBefore = state.nextId;
    SpawnSystem.spawnPlayerUnit(state, 'basic', CANVAS_W, CANVAS_H);
    expect(state.nextId).toBe(idBefore + 1);
  });

  test('two spawned units get different ids', () => {
    const state = makeState();
    state.energy = 100;
    state.cooldowns[basicCat.id] = 0;
    SpawnSystem.spawnPlayerUnit(state, 'basic', CANVAS_W, CANVAS_H);
    state.cooldowns[basicCat.id] = 0;
    SpawnSystem.spawnPlayerUnit(state, 'basic', CANVAS_W, CANVAS_H);
    expect(state.units[0].id).not.toBe(state.units[1].id);
  });
});

// ── _pickEnemyType ────────────────────────────────────────────

describe('SpawnSystem._pickEnemyType', () => {
  test('returns a valid enemy type', () => {
    const diff   = DIFFICULTY_SETTINGS.easy;
    const type   = SpawnSystem._pickEnemyType(diff);
    const validIds = ENEMY_TYPES.map(e => e.id);
    expect(validIds).toContain(type.id);
  });

  test('spawns titan more often on hard difficulty', () => {
    const hardDiff = DIFFICULTY_SETTINGS.hard;
    const easyDiff = DIFFICULTY_SETTINGS.easy;
    const trials   = 2000;
    let hardTitans = 0, easyTitans = 0;

    for (let i = 0; i < trials; i++) {
      if (SpawnSystem._pickEnemyType(hardDiff).id === 'titan') hardTitans++;
      if (SpawnSystem._pickEnemyType(easyDiff).id === 'titan') easyTitans++;
    }

    expect(hardTitans).toBeGreaterThan(easyTitans);
  });
});

// ── tick — enemy auto-spawning ────────────────────────────────

describe('SpawnSystem.tick', () => {
  test('adds an enemy when spawn timer expires', () => {
    const state = makeState();
    state.spawnTimer = 0.01;
    SpawnSystem.tick(state, CANVAS_W, CANVAS_H, 0.05);
    expect(state.units.some(u => u.side === 'enemy')).toBe(true);
  });

  test('does not add an enemy when timer has not expired', () => {
    const state = makeState();
    state.spawnTimer = 10;
    SpawnSystem.tick(state, CANVAS_W, CANVAS_H, 0.05);
    expect(state.units.length).toBe(0);
  });

  test('resets spawn timer after spawning', () => {
    const state = makeState();
    state.spawnTimer = 0;
    SpawnSystem.tick(state, CANVAS_W, CANVAS_H, 0.05);
    expect(state.spawnTimer).toBeGreaterThan(0);
  });

  test('spawned enemy has side = "enemy"', () => {
    const state = makeState();
    state.spawnTimer = 0;
    SpawnSystem.tick(state, CANVAS_W, CANVAS_H, 0.05);
    expect(state.units[0].side).toBe('enemy');
  });
});
