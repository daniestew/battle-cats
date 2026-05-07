class Effect {
  constructor({ x, y, text, color = '#ffffff', duration = 0.7 }) {
    this.x       = x;
    this.y       = y;
    this.text    = String(text);
    this.color   = color;
    this.life    = duration;
    this.maxLife = duration;
  }

  get isAlive() { return this.life > 0; }
  get alpha()   { return Math.max(0, this.life / this.maxLife); }

  tick(dt) {
    this.life -= dt;
    this.y    -= 30 * dt;
  }
}

if (typeof module !== 'undefined') {
  module.exports = { Effect };
}
