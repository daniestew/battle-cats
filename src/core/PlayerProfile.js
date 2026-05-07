const STORAGE_KEY        = 'battlecats_profile';
const STORAGE_KEY_BACKUP = 'battlecats_profile_bak';
const XP_PER_LEVEL       = 150;

const PlayerProfile = {
  data: null,

  load() {
    // Try primary, then backup, then defaults
    this.data = this._tryLoad(STORAGE_KEY)
              || this._tryLoad(STORAGE_KEY_BACKUP)
              || this._defaults();

    // Migrations
    if (!this.data.unlockedCats) this.data.unlockedCats = ['basic', 'laser', 'tank', 'rocket'];
    if (!this.data.loadout)      this.data.loadout = this.data.unlockedCats.slice(0, 5);

    this.save(); // Immediately write both slots so backup is in sync
    return this;
  },

  _tryLoad(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return null;
      const d = JSON.parse(raw);
      // Basic sanity check — must have xp and coins
      if (typeof d.xp !== 'number' || typeof d.coins !== 'number') return null;
      return d;
    } catch (_) {
      return null;
    }
  },

  save() {
    const json = JSON.stringify({ ...this.data, _savedAt: Date.now() });
    try { localStorage.setItem(STORAGE_KEY,        json); } catch (_) {}
    try { localStorage.setItem(STORAGE_KEY_BACKUP, json); } catch (_) {}
    // Also mirror to sessionStorage so a hard-refresh within the same tab can recover
    try { sessionStorage.setItem(STORAGE_KEY,      json); } catch (_) {}
    // Notify the UI
    try { window.dispatchEvent(new CustomEvent('profileSaved')); } catch (_) {}
    return this;
  },

  _defaults() {
    return {
      xp:           0,
      level:        1,
      coins:        0,
      unlockedCats: ['basic', 'laser', 'tank', 'rocket'],
      loadout:      ['basic', 'laser', 'tank', 'rocket'],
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
      if (this.data.loadout.length <= 1) return false;
      this.data.loadout = this.data.loadout.filter(id => id !== catId);
    } else {
      if (this.data.loadout.length >= 5) return false;
      this.data.loadout.push(catId);
    }
    this.save();
    return true;
  },
};

if (typeof module !== 'undefined') {
  module.exports = { PlayerProfile, XP_PER_LEVEL };
}
