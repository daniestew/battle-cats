class Unit {
  constructor({ id, side, type, x, y, diffSettings = null }) {
    this.id   = id;
    this.side = side;
    this.type = type;
    this.x    = x;
    this.y    = y;

    const hpMult  = side === 'enemy' && diffSettings ? diffSettings.hpMult     : 1;
    const dmgMult = side === 'enemy' && diffSettings ? diffSettings.damageMult  : 1;

    this.maxHp  = Math.round(type.hp     * hpMult);
    this.hp     = this.maxHp;
    this.damage = Math.round(type.damage * dmgMult);

    this.attackTimer = 0;
    this.knockTimer  = 0;
    this.hammerSwing = 0;
    this.attacking   = false;
  }

  get isAlive()       { return this.hp > 0; }
  get isKnockedBack() { return this.knockTimer > 0; }
  get isBig()         { return !!(this.type.isBig || ['brute', 'titan', 'tank'].includes(this.type.id)); }
  get isRanged()      { return this.type.attackType === 'laser'; }
  get usesHammer()    { return this.type.attackType === 'hammer'; }
  get attackRange()   { return this.type.range > 0 ? this.type.range : GAME_CONSTANTS.MELEE_RANGE; }

  takeDamage(amount) {
    this.hp         = Math.max(0, this.hp - amount);
    this.knockTimer = GAME_CONSTANTS.KNOCKBACK_DURATION;
  }

  tick(dt) {
    this.attackTimer = Math.max(0, this.attackTimer - dt);
    this.knockTimer  = Math.max(0, this.knockTimer  - dt);
    this.hammerSwing = Math.max(0, this.hammerSwing - dt);
  }

  canAttack()          { return this.attackTimer <= 0; }
  resetAttackCooldown(){ this.attackTimer = GAME_CONSTANTS.ATTACK_INTERVAL; }
  startHammerSwing()   { this.hammerSwing = GAME_CONSTANTS.HAMMER_SWING_DURATION; }
}

if (typeof module !== 'undefined') {
  module.exports = { Unit };
}
