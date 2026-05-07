class Game {
  constructor(canvas) {
    this.canvas   = canvas;
    this.renderer = new Renderer(canvas);
    this.ui       = new UIManager();
    this.state    = null;
    this._animId  = null;
    this._lastTs  = 0;

    this.onGameOver = null; // callback(winner, score)
  }

  start(level, difficulty) {
    this.stop();
    this.state = createGameState(level, difficulty);
    this.ui.buildCatButtons(this.state);
    this._lastTs = performance.now();
    this._tick(this._lastTs);
  }

  stop() {
    if (this._animId !== null) {
      cancelAnimationFrame(this._animId);
      this._animId = null;
    }
  }

  spawnCat(catId) {
    if (!this.state || this.state.gameOver) return;
    SpawnSystem.spawnPlayerUnit(this.state, catId, this.canvas.width, this.canvas.height);
  }

  resize() {
    this.canvas.width  = this.canvas.clientWidth;
    this.canvas.height = this.canvas.clientHeight;
  }

  // ── Private ──────────────────────────────────────────────────

  _tick(now) {
    const dt = Math.min((now - this._lastTs) / 1000, 0.05);
    this._lastTs = now;

    this._update(dt);
    this.renderer.render(this.state);
    this.ui.update(this.state);

    if (!this.state.gameOver) {
      this._animId = requestAnimationFrame(ts => this._tick(ts));
    } else if (this.onGameOver) {
      const won         = this.state.winner === 'player';
      const xpEarned    = Math.round(this.state.score * 0.5) + (won ? 50 : 10);
      const coinsEarned = Math.round(this.state.score * 0.2) + (won ? 30 : 5);
      this.onGameOver(this.state.winner, this.state.score, xpEarned, coinsEarned);
    }
  }

  _update(dt) {
    EnergySystem.tick(this.state, dt);
    SpawnSystem.tick(this.state, this.canvas.width, this.canvas.height, dt);
    MovementSystem.tick(this.state, this.canvas.width, dt);
    CombatSystem.tick(this.state, this.canvas.width, dt);

    const winner = checkWinCondition(this.state);
    if (winner) {
      this.state.gameOver = true;
      this.state.winner   = winner;
    }
  }
}

if (typeof module !== 'undefined') {
  module.exports = { Game };
}
