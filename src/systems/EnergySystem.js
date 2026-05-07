const EnergySystem = {
  tick(state, dt) {
    state.energy = Math.min(
      state.maxEnergy,
      state.energy + state.diff.energyRate * dt
    );

    for (const catId in state.cooldowns) {
      state.cooldowns[catId] = Math.max(0, state.cooldowns[catId] - dt);
    }
  },

  canSpawnCat(state, catType) {
    return (
      state.energy >= catType.cost &&
      !(state.cooldowns[catType.id] > 0)
    );
  },

  spendForCat(state, catType) {
    state.energy -= catType.cost;
    state.cooldowns[catType.id] = catType.cooldown;
  },

  awardKillEnergy(state, reward) {
    state.energy = Math.min(
      state.maxEnergy,
      state.energy + reward * GAME_CONSTANTS.ENERGY_KILL_RATIO
    );
  },
};

if (typeof module !== 'undefined') {
  module.exports = { EnergySystem };
}
