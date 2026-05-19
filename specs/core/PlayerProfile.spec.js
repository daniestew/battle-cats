require('../setup-globals');

const { PlayerProfile, XP_PER_LEVEL } = require('../../src/core/PlayerProfile');

// Reset profile state before each test so tests are independent
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  PlayerProfile.load();
});

// ── load / defaults ───────────────────────────────────────────

describe('PlayerProfile — load', () => {
  test('starts with level 1, 0 xp, 0 coins on a fresh save', () => {
    expect(PlayerProfile.data.level).toBe(1);
    expect(PlayerProfile.data.xp).toBe(0);
    expect(PlayerProfile.data.coins).toBe(0);
  });

  test('default unlockedCats contains the four starter cats', () => {
    const starters = ['basic', 'laser', 'tank', 'rocket'];
    starters.forEach(id => expect(PlayerProfile.data.unlockedCats).toContain(id));
  });

  test('default loadout is non-empty', () => {
    expect(PlayerProfile.data.loadout.length).toBeGreaterThan(0);
  });

  test('restores data from localStorage on reload', () => {
    PlayerProfile.addCoins(500);
    PlayerProfile.load(); // simulate page refresh
    expect(PlayerProfile.data.coins).toBe(500);
  });

  test('falls back to defaults when localStorage is empty', () => {
    localStorage.clear();
    PlayerProfile.load();
    expect(PlayerProfile.data.level).toBe(1);
  });

  test('migrates old saves missing loadout field', () => {
    localStorage.setItem('battlecats_profile', JSON.stringify({
      xp: 0, coins: 0, level: 1, unlockedCats: ['basic', 'laser'],
    }));
    PlayerProfile.load();
    expect(Array.isArray(PlayerProfile.data.loadout)).toBe(true);
    expect(PlayerProfile.data.loadout.length).toBeGreaterThan(0);
  });
});

// ── XP & levelling ───────────────────────────────────────────

describe('PlayerProfile — XP and levelling', () => {
  test('addXp increases xp', () => {
    PlayerProfile.addXp(50);
    expect(PlayerProfile.data.xp).toBe(50);
  });

  test('addXp rounds fractional amounts', () => {
    PlayerProfile.addXp(10.7);
    expect(PlayerProfile.data.xp).toBe(11);
  });

  test('level is 1 before hitting XP_PER_LEVEL', () => {
    PlayerProfile.addXp(XP_PER_LEVEL - 1);
    expect(PlayerProfile.data.level).toBe(1);
  });

  test('level increases to 2 at exactly XP_PER_LEVEL xp', () => {
    PlayerProfile.addXp(XP_PER_LEVEL);
    expect(PlayerProfile.data.level).toBe(2);
  });

  test('addXp returns true when levelling up', () => {
    const leveled = PlayerProfile.addXp(XP_PER_LEVEL);
    expect(leveled).toBe(true);
  });

  test('addXp returns false when not levelling up', () => {
    const leveled = PlayerProfile.addXp(10);
    expect(leveled).toBe(false);
  });

  test('xpIntoCurrentLevel resets to 0 after level up', () => {
    PlayerProfile.addXp(XP_PER_LEVEL);
    expect(PlayerProfile.xpIntoCurrentLevel()).toBe(0);
  });

  test('xpIntoCurrentLevel shows partial progress within current level', () => {
    PlayerProfile.addXp(XP_PER_LEVEL + 30);
    expect(PlayerProfile.xpIntoCurrentLevel()).toBe(30);
  });

  test('xpNeededForNextLevel is always XP_PER_LEVEL', () => {
    expect(PlayerProfile.xpNeededForNextLevel()).toBe(XP_PER_LEVEL);
  });
});

// ── Coins ────────────────────────────────────────────────────

describe('PlayerProfile — coins', () => {
  test('addCoins increases coin balance', () => {
    PlayerProfile.addCoins(100);
    expect(PlayerProfile.data.coins).toBe(100);
  });

  test('addCoins rounds fractional amounts', () => {
    PlayerProfile.addCoins(9.9);
    expect(PlayerProfile.data.coins).toBe(10);
  });

  test('spendCoins deducts from balance and returns true', () => {
    PlayerProfile.addCoins(200);
    const result = PlayerProfile.spendCoins(50);
    expect(result).toBe(true);
    expect(PlayerProfile.data.coins).toBe(150);
  });

  test('spendCoins returns false and does not deduct when insufficient', () => {
    PlayerProfile.addCoins(30);
    const result = PlayerProfile.spendCoins(50);
    expect(result).toBe(false);
    expect(PlayerProfile.data.coins).toBe(30);
  });

  test('spendCoins works when balance exactly equals cost', () => {
    PlayerProfile.addCoins(50);
    expect(PlayerProfile.spendCoins(50)).toBe(true);
    expect(PlayerProfile.data.coins).toBe(0);
  });
});

// ── Cat ownership ─────────────────────────────────────────────

describe('PlayerProfile — cat ownership', () => {
  test('starter cats are owned by default', () => {
    expect(PlayerProfile.ownsCat('basic')).toBe(true);
    expect(PlayerProfile.ownsCat('laser')).toBe(true);
  });

  test('market cats are not owned by default', () => {
    expect(PlayerProfile.ownsCat('mario')).toBe(false);
    expect(PlayerProfile.ownsCat('zombie')).toBe(false);
  });

  test('unlockCat adds the cat to unlockedCats', () => {
    PlayerProfile.unlockCat('mario');
    expect(PlayerProfile.ownsCat('mario')).toBe(true);
  });

  test('unlockCat is idempotent — does not add duplicates', () => {
    PlayerProfile.unlockCat('mario');
    PlayerProfile.unlockCat('mario');
    const count = PlayerProfile.data.unlockedCats.filter(id => id === 'mario').length;
    expect(count).toBe(1);
  });
});

// ── Loadout ───────────────────────────────────────────────────

describe('PlayerProfile — loadout', () => {
  test('isInLoadout returns true for cats in the loadout', () => {
    const id = PlayerProfile.data.loadout[0];
    expect(PlayerProfile.isInLoadout(id)).toBe(true);
  });

  test('isInLoadout returns false for cats not in the loadout', () => {
    // mario is not unlocked by default so definitely not in loadout
    expect(PlayerProfile.isInLoadout('mario')).toBe(false);
  });

  test('toggleLoadout adds a cat not currently in the squad', () => {
    PlayerProfile.unlockCat('mario');
    // Remove until loadout has < 5 to make room
    while (PlayerProfile.data.loadout.length >= 5) {
      const id = PlayerProfile.data.loadout[PlayerProfile.data.loadout.length - 1];
      PlayerProfile.toggleLoadout(id);
    }
    PlayerProfile.toggleLoadout('mario');
    expect(PlayerProfile.isInLoadout('mario')).toBe(true);
  });

  test('toggleLoadout removes a cat that is in the squad', () => {
    const id = PlayerProfile.data.loadout[0];
    // Only remove if loadout has more than 1
    if (PlayerProfile.data.loadout.length > 1) {
      PlayerProfile.toggleLoadout(id);
      expect(PlayerProfile.isInLoadout(id)).toBe(false);
    }
  });

  test('toggleLoadout returns false when trying to add to a full squad (5 cats)', () => {
    // Ensure 5 cats in loadout
    const allIds = CAT_TYPES.map(c => c.id);
    for (const id of allIds) {
      if (PlayerProfile.data.loadout.length >= 5) break;
      PlayerProfile.unlockCat(id);
      if (!PlayerProfile.isInLoadout(id)) PlayerProfile.toggleLoadout(id);
    }
    expect(PlayerProfile.data.loadout.length).toBe(5);

    // Try to add a 6th
    const outsider = allIds.find(id => !PlayerProfile.isInLoadout(id));
    if (outsider) {
      PlayerProfile.unlockCat(outsider);
      const result = PlayerProfile.toggleLoadout(outsider);
      expect(result).toBe(false);
      expect(PlayerProfile.data.loadout.length).toBe(5);
    }
  });

  test('toggleLoadout returns false when trying to remove the last cat', () => {
    // Empty loadout down to 1
    while (PlayerProfile.data.loadout.length > 1) {
      PlayerProfile.toggleLoadout(PlayerProfile.data.loadout[PlayerProfile.data.loadout.length - 1]);
    }
    const lastId = PlayerProfile.data.loadout[0];
    const result = PlayerProfile.toggleLoadout(lastId);
    expect(result).toBe(false);
    expect(PlayerProfile.data.loadout.length).toBe(1);
  });

  test('loadout persists after save and reload', () => {
    const id = PlayerProfile.data.loadout[0];
    PlayerProfile.load();
    expect(PlayerProfile.isInLoadout(id)).toBe(true);
  });
});
