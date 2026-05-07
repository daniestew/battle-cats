// Loads all game constants as globals so specs can use them
// the same way the browser does (window.GAME_CONSTANTS etc.)
const config = require('../src/config');
Object.assign(global, config);

// Core classes needed by systems
const { Unit }   = require('../src/core/Unit');
const { Effect } = require('../src/core/Effect');
global.Unit   = Unit;
global.Effect = Effect;

// Systems needed by other systems
const { EnergySystem }   = require('../src/systems/EnergySystem');
const { MovementSystem } = require('../src/systems/MovementSystem');
global.EnergySystem   = EnergySystem;
global.MovementSystem = MovementSystem;
