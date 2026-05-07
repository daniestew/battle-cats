const MovementSystem = {
  tick(state, canvasWidth, dt) {
    state.units.forEach(unit => {
      unit.tick(dt);
      if (unit.isKnockedBack) return;

      const target  = this.findNearestEnemy(unit, state.units);
      const baseX   = this._opposingBaseX(unit, canvasWidth);
      const inRange = this._isInRange(unit, target, baseX);

      unit.attacking = inRange;

      if (!inRange) {
        const dir = unit.side === 'player' ? 1 : -1;
        unit.x   += dir * unit.type.speed * dt;
      }
    });
  },

  findNearestEnemy(unit, allUnits) {
    let nearest = null;
    let minDist = Infinity;

    for (const other of allUnits) {
      if (other.side === unit.side) continue;
      const dist = Math.abs(unit.x - other.x);
      if (dist < minDist) { minDist = dist; nearest = other; }
    }
    return nearest;
  },

  _isInRange(unit, target, baseX) {
    if (target && Math.abs(unit.x - target.x) <= unit.attackRange) return true;
    if (!target && Math.abs(unit.x - baseX)   <= unit.attackRange) return true;
    return false;
  },

  _opposingBaseX(unit, canvasWidth) {
    return unit.side === 'player'
      ? canvasWidth - GAME_CONSTANTS.PLAYER_BASE_X
      : GAME_CONSTANTS.PLAYER_BASE_X;
  },
};

if (typeof module !== 'undefined') {
  module.exports = { MovementSystem };
}
