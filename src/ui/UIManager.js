class UIManager {
  constructor() {
    this._energyBar   = document.getElementById('energy-bar-inner');
    this._energyLabel = document.getElementById('energy-label');
    this._scoreLabel  = document.getElementById('score-display');
    this._playerHpBar = document.getElementById('player-hp-inner');
    this._enemyHpBar  = document.getElementById('enemy-hp-inner');
  }

  update(state) {
    this._updateEnergyBar(state);
    this._updateBaseHpBars(state);
    this._updateScore(state);
    this._updateCatButtons(state);
  }

  buildCatButtons(state) {
    const bar     = document.getElementById('bottombar');
    const owned   = PlayerProfile.data.unlockedCats;
    bar.innerHTML = '';

    CAT_TYPES.filter(cat => owned.includes(cat.id)).forEach(cat => {
      state.cooldowns[cat.id] = 0;

      const btn = document.createElement('button');
      btn.className = 'cat-btn';
      btn.id        = `catbtn-${cat.id}`;
      btn.innerHTML = `
        <div class="cat-icon">${cat.icon}</div>
        <div>${cat.name}</div>
        <div class="cat-cost">⚡${cat.cost}</div>
        <div class="cat-cd hidden" id="cdoverlay-${cat.id}"></div>
      `;
      btn.onclick = () => window._game && window._game.spawnCat(cat.id);
      bar.appendChild(btn);
    });
  }

  _updateEnergyBar(state) {
    const pct = state.energy / state.maxEnergy;
    this._energyBar.style.width = (pct * 100) + '%';
    this._energyLabel.textContent = `${Math.floor(state.energy)} / ${state.maxEnergy}`;
  }

  _updateBaseHpBars(state) {
    const pPct = Math.max(0, state.playerBaseHp / state.playerBaseMaxHp) * 100;
    const ePct = Math.max(0, state.enemyBaseHp  / state.enemyBaseMaxHp)  * 100;
    this._playerHpBar.style.width = pPct + '%';
    this._enemyHpBar.style.width  = ePct + '%';
  }

  _updateScore(state) {
    this._scoreLabel.textContent = 'Score: ' + state.score;
  }

  _updateCatButtons(state) {
    CAT_TYPES.forEach(cat => {
      const btn  = document.getElementById(`catbtn-${cat.id}`);
      const cdEl = document.getElementById(`cdoverlay-${cat.id}`);
      if (!btn) return;

      const cd         = state.cooldowns[cat.id] || 0;
      const affordable = state.energy >= cat.cost;
      btn.disabled = cd > 0 || !affordable || state.gameOver;

      if (cd > 0) {
        cdEl.classList.remove('hidden');
        cdEl.textContent = cd.toFixed(1);
      } else {
        cdEl.classList.add('hidden');
      }
    });
  }

  showOverlay(winner, score, xpEarned, coinsEarned) {
    const overlay  = document.getElementById('overlay');
    const title    = document.getElementById('overlay-title');
    const msg      = document.getElementById('overlay-msg');
    const rewards  = document.getElementById('overlay-rewards');

    if (winner === 'player') {
      title.textContent = '🎉 YOU WIN!';
      title.className   = 'win';
      msg.textContent   = `Great job, Daniel! Final score: ${score}`;
    } else {
      title.textContent = '💀 YOU LOSE...';
      title.className   = 'lose';
      msg.textContent   = 'The enemy took your base! Try again.';
    }

    rewards.textContent = `+${xpEarned} XP   🪙 +${coinsEarned} coins`;
    overlay.classList.add('active');
  }
}

if (typeof module !== 'undefined') {
  module.exports = { UIManager };
}
