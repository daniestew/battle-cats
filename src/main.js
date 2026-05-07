// ── Boot ──────────────────────────────────────────────────────

window.addEventListener('DOMContentLoaded', () => {
  PlayerProfile.load();

  const canvas  = document.getElementById('game-canvas');
  window._game  = new Game(canvas);

  window._game.onGameOver = (winner, score, xpEarned, coinsEarned) => {
    const leveled = PlayerProfile.addXp(xpEarned);
    PlayerProfile.addCoins(coinsEarned);
    window._game.ui.showOverlay(winner, score, xpEarned, coinsEarned);
    if (leveled) setTimeout(() => alert(`🎉 Level up! You are now level ${PlayerProfile.data.level}!`), 300);
  };

  window.addEventListener('resize', () => window._game.resize());

  showLocationSelect();
});

// ── Screen helpers ────────────────────────────────────────────

function _showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
}

function showLocationSelect() {
  document.getElementById('overlay').classList.remove('active');
  _showScreen('location');
  _showProfileBar(true);
  _refreshProfileBar();
}

function showMarket() {
  _showScreen('market');
  _refreshProfileBar();
  _buildMarketGrid();
}

// ── Location card click ───────────────────────────────────────

function startGame(level, difficulty) {
  document.getElementById('location-label').textContent = level;
  document.getElementById('overlay').classList.remove('active');
  _showScreen('game');
  _showProfileBar(false);
  window._game.resize();
  window._game.start(level, difficulty);
}

function quitToMenu() {
  window._game.stop();
  showLocationSelect();
}

// ── Profile bar ───────────────────────────────────────────────

function _showProfileBar(visible) {
  document.getElementById('profile-bar').style.display = visible ? 'flex' : 'none';
}

function _refreshProfileBar() {
  const d      = PlayerProfile.data;
  const xpIn   = PlayerProfile.xpIntoCurrentLevel();
  const xpNeed = PlayerProfile.xpNeededForNextLevel();
  const pct    = Math.min(100, Math.round(xpIn / xpNeed * 100));

  document.getElementById('profile-level').textContent  = d.level;
  document.getElementById('xp-bar-inner').style.width   = pct + '%';
  document.getElementById('xp-label').textContent       = `${xpIn} / ${xpNeed} XP`;
  document.getElementById('profile-coins').textContent  = `🪙 ${d.coins}`;
}

// ── Market ────────────────────────────────────────────────────

function _buildMarketGrid() {
  const grid    = document.getElementById('market-grid');
  const buyable = CAT_TYPES.filter(c => c.marketPrice !== undefined);
  grid.innerHTML = '';

  buyable.forEach(cat => {
    const owned = PlayerProfile.ownsCat(cat.id);
    const canAfford = PlayerProfile.data.coins >= cat.marketPrice;

    const card = document.createElement('div');
    card.className = 'market-card';

    // Mini canvas preview of the cat
    const previewCanvas = document.createElement('canvas');
    previewCanvas.width  = 120;
    previewCanvas.height = 110;
    _drawCatPreview(previewCanvas, cat);

    const btnLabel = owned ? 'Owned ✓' : `Buy — 🪙 ${cat.marketPrice}`;
    const btnClass = owned ? 'btn-buy owned' : 'btn-buy';

    card.innerHTML = `
      <div class="mcat-name">${cat.icon} ${cat.name}</div>
      <div class="mcat-stats">
        ❤️ HP: ${cat.hp} &nbsp; ⚡ Cost: ${cat.cost}<br>
        💨 Speed: ${cat.speed} &nbsp; ⚔️ DMG: ${cat.damage}<br>
        ${cat.isRanged || cat.attackType === 'laser' ? '🔫 Ranged laser' : '🥊 Melee'}
      </div>
      <button class="${btnClass}" id="buybtn-${cat.id}"
        ${owned || !canAfford ? 'disabled' : ''}
        onclick="buyCat('${cat.id}', ${cat.marketPrice})">
        ${btnLabel}
      </button>
    `;
    card.insertBefore(previewCanvas, card.firstChild);
    grid.appendChild(card);
  });
}

function buyCat(catId, price) {
  if (!PlayerProfile.spendCoins(price)) return;
  PlayerProfile.unlockCat(catId);
  _refreshProfileBar();
  _buildMarketGrid();
}

function _drawCatPreview(canvas, cat) {
  const renderer = new Renderer(canvas);
  const fakeUnit = {
    x: 60, y: 85,
    type:         cat,
    hp:           cat.hp,
    maxHp:        cat.hp,
    isKnockedBack: false,
    isRanged:     cat.attackType === 'laser',
    usesHammer:   cat.attackType === 'hammer',
    isBig:        false,
    attackRange:  cat.range || GAME_CONSTANTS.MELEE_RANGE,
    side:         'player',
    attacking:    false,
    hammerSwing:  0,
  };
  const size = 36;
  renderer._drawShadow(fakeUnit.x, fakeUnit.y, size);
  if      (cat.drawFn === 'whiteCat')      renderer._drawWhiteCat(fakeUnit, size);
  else if (cat.drawFn === 'marioCat')      renderer._drawMarioCat(fakeUnit, size);
  else if (cat.drawFn === 'supersonicCat') renderer._drawSupersonicCat(fakeUnit, size);
  else if (cat.drawFn === 'mbapeCat')      renderer._drawMbapeCat(fakeUnit, size);
  else if (cat.drawFn === 'zombieCat')     renderer._drawZombieCat(fakeUnit, size);
  else                                     renderer._drawGenericUnit(fakeUnit, size);
}
