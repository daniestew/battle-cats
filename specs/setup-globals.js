// Loads all game constants as globals so specs can use them
// the same way the browser does (window.GAME_CONSTANTS etc.)
const config = require('../src/config');
Object.assign(global, config);

// Core classes needed by systems
const { Unit }   = require('../src/core/Unit');
const { Effect } = require('../src/core/Effect');
global.Unit   = Unit;
global.Effect = Effect;

// PlayerProfile needs localStorage / sessionStorage / CustomEvent — mock them all
const _makeStorage = () => {
  let store = {};
  return {
    getItem:    (k)    => store[k] ?? null,
    setItem:    (k, v) => { store[k] = String(v); },
    removeItem: (k)    => { delete store[k]; },
    clear:      ()     => { store = {}; },
  };
};
global.localStorage   = _makeStorage();
global.sessionStorage = _makeStorage();
global.CustomEvent    = class CustomEvent { constructor(name) { this.type = name; } };
global.window         = { dispatchEvent: () => {} };

const { PlayerProfile } = require('../src/core/PlayerProfile');
global.PlayerProfile = PlayerProfile;

// Systems needed by other systems
const { EnergySystem }   = require('../src/systems/EnergySystem');
const { MovementSystem } = require('../src/systems/MovementSystem');
global.EnergySystem   = EnergySystem;
global.MovementSystem = MovementSystem;
