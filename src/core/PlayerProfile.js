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
    if (!this.data.unlockedCats) this.data.unlockedCats = ['basic', 'laser', 'tank', 'rocket'];
    if (!this.data.loadout)      this.data.loadout = this.data.unlockedCats.slice(0, 5);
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

  // ── Loadout (squad of up to 5 cats) ──────────────────────────

  isInLoadout(catId) {
    return this.data.loadout.includes(catId);
  },

  toggleLoadout(catId) {
    if (this.isInLoadout(catId)) {
      if (this.data.loadout.length <= 1) return false; // must keep at least 1
      this.data.loadout = this.data.loadout.filter(id => id !== catId);
    } else {
      if (this.data.loadout.length >= 5) return false; // squad is full
      this.data.loadout.push(catId);
    }
    this.save();
    return true;
  },
};

if (typeof module !== 'undefined') {
  module.exports = { PlayerProfile, XP_PER_LEVEL };
}
