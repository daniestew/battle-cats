require('../setup-globals');

const { EnergySystem } = require('../../src/systems/EnergySystem');
const { createGameState } = require('../../src/core/GameState');

function makeState(difficulty = 'easy') {
  return createGameState('test', difficulty);
}

const laserCat  = CAT_TYPES.find(c => c.id === 'laser');
const basicCat  = CAT_TYPES.find(c => c.id === 'basic');
const rocketCat = CAT_TYPES.find(c => c.id === 'rocket');

// ── tick — energy regen ───────────────────────────────────────

describe('EnergySystem.tick — energy regen', () => {
  test('regens energy over time', () => {
    const state = makeState();
    state.energy = 0;
    EnergySystem.tick(state, 1);
    expect(state.energy).toBeCloseTo(DIFFICULTY_SETTINGS.easy.energyRate);
  });

  test('energy does not exceed maxEnergy', () => {
    const state = makeState();
    state.energy = state.maxEnergy;
    EnergySystem.tick(state, 10);
    expect(state.energy).toBe(state.maxEnergy);
  });

  test('partial tick regens proportionally', () => {
    const state = makeState();
    state.energy = 0;
    EnergySystem.tick(state, 0.5);
    expect(state.energy).toBeCloseTo(DIFFICULTY_SETTINGS.easy.energyRate * 0.5);
  });
});

// ── tick — cooldown countdown ─────────────────────────────────

describe('EnergySystem.tick — cooldown timers', () => {
  test('decrements active cooldowns', () => {
    const state = makeState();
    state.cooldowns[laserCat.id] = 2;
    EnergySystem.tick(state, 1);
    expect(state.cooldowns[laserCat.id]).toBeCloseTo(1);
  });

  test('cooldown does not go below 0', () => {
    const state = makeState();
    state.cooldowns[laserCat.id] = 0.1;
    EnergySystem.tick(state, 10);
    expect(state.cooldowns[laserCat.id]).toBe(0);
  });

  test('ticks multiple cooldowns independently', () => {
    const state = makeState();
    state.cooldowns[basicCat.id]  = 1;
    state.cooldowns[rocketCat.id] = 3;
    EnergySystem.tick(state, 1);
    expect(state.cooldowns[basicCat.id]).toBe(0);
    expect(state.cooldowns[rocketCat.id]).toBeCloseTo(2);
  });
});

// ── canSpawnCat ───────────────────────────────────────────────

describe('EnergySystem.canSpawnCat', () => {
  test('returns true when energy is sufficient and no cooldown', () => {
    const state = makeState();
    state.energy = 100;
    state.cooldowns[laserCat.id] = 0;
    expect(EnergySystem.canSpawnCat(state, laserCat)).toBe(true);
  });

  test('returns false when energy is too low', () => {
    const state = makeState();
    state.energy = laserCat.cost - 1;
    expect(EnergySystem.canSpawnCat(state, laserCat)).toBe(false);
  });

  test('returns false when cat is on cooldown', () => {
    const state = makeState();
    state.energy = 100;
    state.cooldowns[laserCat.id] = 1.5;
    expect(EnergySystem.canSpawnCat(state, laserCat)).toBe(false);
  });

  test('returns true when energy exactly equals cost', () => {
    const state = makeState();
    state.energy = laserCat.cost;
    state.cooldowns[laserCat.id] = 0;
    expect(EnergySystem.canSpawnCat(state, laserCat)).toBe(true);
  });
});

// ── spendForCat ───────────────────────────────────────────────

describe('EnergySystem.spendForCat', () => {
  test('deducts cost from energy', () => {
    const state = makeState();
    const before = state.energy;
    EnergySystem.spendForCat(state, laserCat);
    expect(state.energy).toBe(before - laserCat.cost);
  });

  test('sets cooldown timer to cat cooldown value', () => {
    const state = makeState();
    EnergySystem.spendForCat(state, laserCat);
    expect(state.cooldowns[laserCat.id]).toBe(laserCat.cooldown);
  });
});

// ── awardKillEnergy ───────────────────────────────────────────

describe('EnergySystem.awardKillEnergy', () => {
  test('awards a fraction of the reward as energy', () => {
    const state = makeState();
    state.energy = 0;
    EnergySystem.awardKillEnergy(state, 10);
    expect(state.energy).toBeCloseTo(10 * GAME_CONSTANTS.ENERGY_KILL_RATIO);
  });

  test('does not exceed maxEnergy', () => {
    const state = makeState();
    state.energy = state.maxEnergy;
    EnergySystem.awardKillEnergy(state, 100);
    expect(state.energy).toBe(state.maxEnergy);
  });
});
