const STORAGE_KEY   = 'battlecats_profile';
const XP_PER_LEVEL  = 150;

const PlayerProfile = {
  data: null,

  load() {
    try {
      const raw  = localStorage.getItem(STORAGE_KEY);
      this.data  = raw ? JSON.parse(raw) : this._defaults();
    } catch (_) {
      this.data = this._defaults();
    }
    // Ensure new fields exist on older saves
    if (!this.data.unlockedCats) this.data.unlockedCats = ['basic', 'laser', 'tank', 'rocket'];
    return this;
  },

  save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(this.data));
    return this;
  },

  _defaults() {
    return {
      xp:           0,
      level:        1,
      coins:        0,
      unlockedCats: ['basic', 'laser', 'tank', 'rocket'],
    };
  },

  // ── XP & levelling ───────────────────────────────────────────

  addXp(amount) {
    this.data.xp   += Math.round(amount);
    const newLevel  = this._calcLevel(this.data.xp);
    const leveled   = newLevel > this.data.level;
    this.data.level = newLevel;
    this.save();
    return leveled;
  },

  _calcLevel(xp) {
    return Math.floor(xp / XP_PER_LEVEL) + 1;
  },

  xpIntoCurrentLevel() {
    return this.data.xp - (this.data.level - 1) * XP_PER_LEVEL;
  },

  xpNeededForNextLevel() {
    return XP_PER_LEVEL;
  },

  // ── Coins ────────────────────────────────────────────────────

  addCoins(amount) {
    this.data.coins += Math.round(amount);
    this.save();
  },

  spendCoins(amount) {
    if (this.data.coins < amount) return false;
    this.data.coins -= amount;
    this.save();
    return true;
  },

  // ── Cat ownership ─────────────────────────────────────────────

  unlockCat(catId) {
    if (!this.data.unlockedCats.includes(catId)) {
      this.data.unlockedCats.push(catId);
      this.save();
    }
  },

  ownsCat(catId) {
    return this.data.unlockedCats.includes(catId);
  },
};

if (typeof module !== 'undefined') {
  module.exports = { PlayerProfile, XP_PER_LEVEL };
}
