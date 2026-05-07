const CombatSystem = {
  tick(state, canvasWidth, dt) {
    state.units.forEach(unit => {
      if (!unit.attacking || !unit.canAttack()) return;

      unit.resetAttackCooldown();

      const target = MovementSystem.findNearestEnemy(unit, state.units);
      const baseX  = unit.side === 'player'
        ? canvasWidth - GAME_CONSTANTS.PLAYER_BASE_X
        : GAME_CONSTANTS.PLAYER_BASE_X;

      if      (unit.isRanged)   this._fireLaser(state, unit, target, baseX);
      else if (unit.usesHammer) this._hammerAttack(state, unit, target, baseX);
      else                      this._meleeAttack(state, unit, target, baseX);
    });

    this._removeDeadUnits(state);

    state.projectiles = state.projectiles.filter(p => p.life > 0);
    state.effects.forEach(e => e.tick(dt));
    state.effects = state.effects.filter(e => e.isAlive);
  },

  _fireLaser(state, attacker, target, baseX) {
    const targetX = target ? target.x : baseX;

    state.projectiles.push({
      x:       attacker.x,
      y:       attacker.y - 20,
      targetX,
      life:    0.08,
      maxLife: 0.08,
      owner:   attacker.side,
      color:   attacker.side === 'player' ? '#00eaff' : '#ff4500',
    });

    if (target) {
      this._dealDamage(state, target, attacker.damage);
    } else {
      this._damageBase(state, attacker, attacker.damage, baseX);
    }
  },

  _hammerAttack(state, attacker, target, baseX) {
    attacker.startHammerSwing();
    if (target) {
      this._dealDamage(state, target, attacker.damage);
      state.effects.push(new Effect({ x: target.x, y: target.y - 30, text: '🔨' + attacker.damage, color: '#ff9900' }));
    } else {
      this._damageBase(state, attacker, attacker.damage, baseX);
      state.effects.push(new Effect({ x: baseX, y: attacker.y - 40, text: '🔨' + attacker.damage, color: '#ff9900' }));
    }
  },

  _meleeAttack(state, attacker, target, baseX) {
    if (target) {
      this._dealDamage(state, target, attacker.damage);
      state.effects.push(new Effect({ x: target.x, y: target.y - 30, text: String(attacker.damage), color: '#ffffff' }));
    } else {
      this._damageBase(state, attacker, attacker.damage, baseX);
    }
  },

  _dealDamage(state, target, amount) {
    target.takeDamage(amount);
  },

  _damageBase(state, attacker, amount, baseX) {
    if (attacker.side === 'player') {
      state.enemyBaseHp  = Math.max(0, state.enemyBaseHp  - amount);
      state.score       += Math.round(amount * 0.5);
    } else {
      state.playerBaseHp = Math.max(0, state.playerBaseHp - amount);
    }
    state.effects.push(new Effect({
      x:     baseX,
      y:     attacker.y - 40,
      text:  String(amount),
      color: attacker.side === 'player' ? '#00eaff' : '#ff4500',
    }));
  },

  _removeDeadUnits(state) {
    state.units = state.units.filter(unit => {
      if (unit.isAlive) return true;
      if (unit.side === 'enemy') {
        state.score += unit.type.reward;
        EnergySystem.awardKillEnergy(state, unit.type.reward);
      }
      return false;
    });
  },
};

if (typeof module !== 'undefined') {
  module.exports = { CombatSystem };
}
