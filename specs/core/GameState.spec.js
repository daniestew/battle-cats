require('../setup-globals');

const { createGameState, checkWinCondition } = require('../../src/core/GameState');

// ── createGameState ───────────────────────────────────────────

describe('createGameState', () => {
  test.each(['easy', 'medium', 'hard', 'extreme', 'noder', 'survival'])('creates valid state for difficulty: %s', (diff) => {
    const state = createGameState('Alicante', diff);
    expect(state.level).toBe('Alicante');
    expect(state.difficulty).toBe(diff);
    expect(state.diff).toBe(DIFFICULTY_SETTINGS[diff]);
  });

  test('throws on unknown difficulty', () => {
    expect(() => createGameState('Alicante', 'legendary')).toThrow('Unknown difficulty');
  });

  test('starts with full energy', () => {
    const state = createGameState('Alicante', 'easy');
    expect(state.energy).toBe(GAME_CONSTANTS.MAX_ENERGY);
    expect(state.maxEnergy).toBe(GAME_CONSTANTS.MAX_ENERGY);
  });

  test('player and enemy base hp match difficulty setting', () => {
    const state = createGameState('Alicante', 'hard');
    const expectedHp = DIFFICULTY_SETTINGS.hard.baseHp;
    expect(state.playerBaseHp).toBe(expectedHp);
    expect(state.enemyBaseHp).toBe(expectedHp);
    expect(state.playerBaseMaxHp).toBe(expectedHp);
    expect(state.enemyBaseMaxHp).toBe(expectedHp);
  });

  test('starts with empty collections', () => {
    const state = createGameState('Alicante', 'easy');
    expect(state.units).toEqual([]);
    expect(state.projectiles).toEqual([]);
    expect(state.effects).toEqual([]);
  });

  test('starts with score 0 and no winner', () => {
    const state = createGameState('Alicante', 'easy');
    expect(state.score).toBe(0);
    expect(state.gameOver).toBe(false);
    expect(state.winner).toBeNull();
  });

  test('nextId starts at 1', () => {
    const state = createGameState('Alicante', 'easy');
    expect(state.nextId).toBe(1);
  });

  test('spawnTimer matches difficulty spawnInterval', () => {
    const state = createGameState('Alicante', 'medium');
    expect(state.spawnTimer).toBe(DIFFICULTY_SETTINGS.medium.spawnInterval);
  });
});

// ── checkWinCondition ────────────────────────────────────────

describe('checkWinCondition', () => {
  function makeState() {
    return createGameState('Alicante', 'easy');
  }

  test('returns null when both bases are alive', () => {
    const state = makeState();
    expect(checkWinCondition(state)).toBeNull();
  });

  test('returns "player" when enemy base reaches 0', () => {
    const state = makeState();
    state.enemyBaseHp = 0;
    expect(checkWinCondition(state)).toBe('player');
  });

  test('returns "enemy" when player base reaches 0', () => {
    const state = makeState();
    state.playerBaseHp = 0;
    expect(checkWinCondition(state)).toBe('enemy');
  });

  test('enemy base checked first when both bases reach 0 simultaneously', () => {
    const state = makeState();
    state.playerBaseHp = 0;
    state.enemyBaseHp  = 0;
    // enemyBaseHp is checked first in checkWinCondition → returns 'player'
    expect(checkWinCondition(state)).toBe('player');
  });
});
