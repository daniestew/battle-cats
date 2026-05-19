require('../setup-globals');

const { Unit } = require('../../src/core/Unit');

const basicType  = CAT_TYPES.find(c => c.id === 'basic');
const laserType  = CAT_TYPES.find(c => c.id === 'laser');
const tankType   = CAT_TYPES.find(c => c.id === 'tank');
const bruteType  = ENEMY_TYPES.find(e => e.id === 'brute');
const titanType  = ENEMY_TYPES.find(e => e.id === 'titan');
const easyDiff   = DIFFICULTY_SETTINGS.easy;
const hardDiff   = DIFFICULTY_SETTINGS.hard;

function makeUnit(overrides = {}) {
  return new Unit({
    id: 1, side: 'player', type: basicType, x: 100, y: 400,
    ...overrides,
  });
}

// ── Construction ─────────────────────────────────────────────

describe('Unit — construction', () => {
  test('player unit uses base hp and damage with no multiplier', () => {
    const u = makeUnit({ type: basicType });
    expect(u.hp).toBe(basicType.hp);
    expect(u.damage).toBe(basicType.damage);
    expect(u.maxHp).toBe(basicType.hp);
  });

  test('enemy unit scales hp and damage by difficulty', () => {
    const u = makeUnit({ side: 'enemy', type: bruteType, diffSettings: hardDiff });
    expect(u.hp).toBe(Math.round(bruteType.hp * hardDiff.hpMult));
    expect(u.damage).toBe(Math.round(bruteType.damage * hardDiff.damageMult));
  });

  test('enemy unit on easy difficulty gets reduced stats', () => {
    const u = makeUnit({ side: 'enemy', type: bruteType, diffSettings: easyDiff });
    expect(u.hp).toBeLessThan(bruteType.hp);
    expect(u.damage).toBeLessThan(bruteType.damage);
  });

  test('enemy unit with no diffSettings uses 1x multiplier', () => {
    const u = makeUnit({ side: 'enemy', type: bruteType });
    expect(u.hp).toBe(bruteType.hp);
    expect(u.damage).toBe(bruteType.damage);
  });

  test('timers start at zero', () => {
    const u = makeUnit();
    expect(u.attackTimer).toBe(0);
    expect(u.knockTimer).toBe(0);
    expect(u.hammerSwing).toBe(0);
  });

  test('attacking starts false', () => {
    const u = makeUnit();
    expect(u.attacking).toBe(false);
  });
});

// ── Computed properties ───────────────────────────────────────

describe('Unit — computed properties', () => {
  test('isAlive is true when hp > 0', () => {
    const u = makeUnit();
    expect(u.isAlive).toBe(true);
  });

  test('isAlive is false when hp reaches 0', () => {
    const u = makeUnit();
    u.hp = 0;
    expect(u.isAlive).toBe(false);
  });

  test('isRanged is true only for laser attack types', () => {
    expect(makeUnit({ type: laserType }).isRanged).toBe(true);
    expect(makeUnit({ type: basicType }).isRanged).toBe(false);
    expect(makeUnit({ side: 'enemy', type: bruteType }).isRanged).toBe(false);
  });

  test('usesHammer is true for hammer attack types', () => {
    expect(makeUnit({ side: 'enemy', type: bruteType }).usesHammer).toBe(true);
    expect(makeUnit({ side: 'enemy', type: titanType }).usesHammer).toBe(true);
    expect(makeUnit({ type: basicType }).usesHammer).toBe(false);
  });

  test('isBig is true for tank, brute, titan (hardcoded ids)', () => {
    expect(makeUnit({ type: tankType }).isBig).toBe(true);
    expect(makeUnit({ side: 'enemy', type: bruteType }).isBig).toBe(true);
    expect(makeUnit({ side: 'enemy', type: titanType }).isBig).toBe(true);
    expect(makeUnit({ type: basicType }).isBig).toBe(false);
  });

  test('isBig is true when cat type has isBig: true in config', () => {
    const titanKitty = CAT_TYPES.find(c => c.id === 'titankitty');
    expect(makeUnit({ type: titanKitty }).isBig).toBe(true);
  });

  test('attackRange returns type.range for ranged units', () => {
    const u = makeUnit({ type: laserType });
    expect(u.attackRange).toBe(laserType.range);
  });

  test('attackRange returns MELEE_RANGE for melee units', () => {
    const u = makeUnit({ type: basicType });
    expect(u.attackRange).toBe(GAME_CONSTANTS.MELEE_RANGE);
  });

  test('isKnockedBack is true when knockTimer > 0', () => {
    const u = makeUnit();
    u.knockTimer = 0.1;
    expect(u.isKnockedBack).toBe(true);
  });

  test('isKnockedBack is false when knockTimer is 0', () => {
    const u = makeUnit();
    expect(u.isKnockedBack).toBe(false);
  });
});

// ── takeDamage ────────────────────────────────────────────────

describe('Unit — takeDamage', () => {
  test('reduces hp by the given amount', () => {
    const u = makeUnit();
    u.takeDamage(10);
    expect(u.hp).toBe(basicType.hp - 10);
  });

  test('hp never goes below zero', () => {
    const u = makeUnit();
    u.takeDamage(9999);
    expect(u.hp).toBe(0);
  });

  test('sets knockTimer on hit', () => {
    const u = makeUnit();
    u.takeDamage(5);
    expect(u.knockTimer).toBe(GAME_CONSTANTS.KNOCKBACK_DURATION);
  });

  test('does not go below 0 when already at 0', () => {
    const u = makeUnit();
    u.hp = 0;
    u.takeDamage(50);
    expect(u.hp).toBe(0);
  });
});

// ── tick ──────────────────────────────────────────────────────

describe('Unit — tick', () => {
  test('decrements all active timers', () => {
    const u = makeUnit();
    u.attackTimer = 1;
    u.knockTimer  = 1;
    u.hammerSwing = 1;
    u.tick(0.5);
    expect(u.attackTimer).toBeCloseTo(0.5);
    expect(u.knockTimer).toBeCloseTo(0.5);
    expect(u.hammerSwing).toBeCloseTo(0.5);
  });

  test('timers never go below 0', () => {
    const u = makeUnit();
    u.attackTimer = 0.1;
    u.tick(10);
    expect(u.attackTimer).toBe(0);
  });
});

// ── Attack cooldown ───────────────────────────────────────────

describe('Unit — attack cooldown', () => {
  test('canAttack is true when attackTimer is 0', () => {
    const u = makeUnit();
    expect(u.canAttack()).toBe(true);
  });

  test('canAttack is false when attackTimer > 0', () => {
    const u = makeUnit();
    u.attackTimer = 0.5;
    expect(u.canAttack()).toBe(false);
  });

  test('resetAttackCooldown sets timer to ATTACK_INTERVAL', () => {
    const u = makeUnit();
    u.resetAttackCooldown();
    expect(u.attackTimer).toBe(GAME_CONSTANTS.ATTACK_INTERVAL);
  });

  test('startHammerSwing sets hammerSwing timer', () => {
    const u = makeUnit({ side: 'enemy', type: bruteType });
    u.startHammerSwing();
    expect(u.hammerSwing).toBe(GAME_CONSTANTS.HAMMER_SWING_DURATION);
  });
});
