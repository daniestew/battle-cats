function createGameState(level, difficulty) {
  const diff = DIFFICULTY_SETTINGS[difficulty];
  if (!diff) throw new Error(`Unknown difficulty: "${difficulty}"`);

  return {
    level,
    difficulty,
    diff,
    energy:          GAME_CONSTANTS.MAX_ENERGY,
    maxEnergy:       GAME_CONSTANTS.MAX_ENERGY,
    score:           0,
    playerBaseHp:    diff.baseHp,
    playerBaseMaxHp: diff.baseHp,
    enemyBaseHp:     diff.baseHp,
    enemyBaseMaxHp:  diff.baseHp,
    units:           [],
    projectiles:     [],
    effects:         [],
    cooldowns:       {},
    spawnTimer:      diff.spawnInterval,
    gameOver:        false,
    winner:          null,
    nextId:          1,
  };
}

function checkWinCondition(state) {
  if (state.enemyBaseHp  <= 0) return 'player';
  if (state.playerBaseHp <= 0) return 'enemy';
  return null;
}

if (typeof module !== 'undefined') {
  module.exports = { createGameState, checkWinCondition };
}
