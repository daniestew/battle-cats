const SpawnSystem = {
  tick(state, canvasWidth, canvasHeight, dt) {
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      this._spawnEnemy(state, canvasWidth, canvasHeight);
      state.spawnTimer = state.diff.spawnInterval + (Math.random() * 0.8 - 0.4);
    }
  },

  spawnPlayerUnit(state, catId, canvasWidth, canvasHeight) {
    if (state.gameOver) return null;

    const catType = CAT_TYPES.find(c => c.id === catId);
    if (!catType) return null;
    if (!EnergySystem.canSpawnCat(state, catType)) return null;

    EnergySystem.spendForCat(state, catType);

    const unit = new Unit({
      id:   state.nextId++,
      side: 'player',
      type: catType,
      x:    GAME_CONSTANTS.PLAYER_BASE_X + 40,
      y:    canvasHeight * GAME_CONSTANTS.GROUND_Y_RATIO,
    });

    state.units.push(unit);
    return unit;
  },

  _spawnEnemy(state, canvasWidth, canvasHeight) {
    const type = this._pickEnemyType(state.diff);

    const unit = new Unit({
      id:          state.nextId++,
      side:        'enemy',
      type,
      x:           canvasWidth - GAME_CONSTANTS.PLAYER_BASE_X - 40,
      y:           canvasHeight * GAME_CONSTANTS.GROUND_Y_RATIO,
      diffSettings: state.diff,
    });

    state.units.push(unit);
    return unit;
  },

  _pickEnemyType(diff) {
    const roll = Math.random();
    if (roll < diff.titanChance)               return ENEMY_TYPES.find(e => e.id === 'titan');
    if (roll < diff.titanChance + diff.bruteChance) return ENEMY_TYPES.find(e => e.id === 'brute');
    return Math.random() < 0.4
      ? ENEMY_TYPES.find(e => e.id === 'runner')
      : ENEMY_TYPES.find(e => e.id === 'grunt');
  },
};

if (typeof module !== 'undefined') {
  module.exports = { SpawnSystem };
}
