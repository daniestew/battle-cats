// ── Boot ──────────────────────────────────────────────────────

window.addEventListener('DOMContentLoaded', () => {
  PlayerProfile.load();

  const canvas  = document.getElementById('game-canvas');
  window._game  = new Game(canvas);

  window._game.onGameOver = (winner, score, xpEarned, coinsEarned) => {
    const leveled = PlayerProfile.addXp(xpEarned);
    PlayerProfile.addCoins(coinsEarned);
    window._game.ui.showOverlay(winner, score, xpEarned, coinsEarned);
  };

  window.addEventListener('resize', () => window._game.resize());

  // ── Auto-save on tab switch or close ─────────────────────────
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') PlayerProfile.save();
  });
  window.addEventListener('beforeunload', () => PlayerProfile.save());

  // ── "Saved ✓" indicator ───────────────────────────────────────
  window.addEventListener('profileSaved', () => {
    const el = document.getElementById('save-indicator');
    if (!el) return;
    el.classList.remove('fade');
    void el.offsetWidth; // force reflow to restart animation
    el.classList.add('fade');
  });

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

function showEquipment() {
  _showScreen('equipment');
  _refreshProfileBar();
  _buildEquipmentGrid();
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

  const canvases = [];

  buyable.forEach(cat => {
    const owned     = PlayerProfile.ownsCat(cat.id);
    const canAfford = PlayerProfile.data.coins >= cat.marketPrice;

    const card = document.createElement('div');
    card.className = 'market-card';

    const previewCanvas = document.createElement('canvas');
    previewCanvas.width  = 120;
    previewCanvas.height = 110;
    canvases.push({ canvas: previewCanvas, cat });

    const btnLabel = owned ? 'Owned ✓' : `Buy — 🪙 ${cat.marketPrice}`;
    const btnClass = owned ? 'btn-buy owned' : 'btn-buy';

    card.innerHTML = `
      <div class="mcat-name">${cat.icon} ${cat.name}</div>
      <div class="mcat-stats">
        ❤️ HP: ${cat.hp} &nbsp; ⚡ Cost: ${cat.cost}<br>
        💨 Speed: ${cat.speed} &nbsp; ⚔️ DMG: ${cat.damage}<br>
        ${cat.attackType === 'laser' ? '🔫 Ranged laser' : '🥊 Melee'}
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

  // Draw previews one per frame to avoid blocking the browser
  let i = 0;
  function drawNext() {
    if (i >= canvases.length) return;
    _drawCatPreview(canvases[i].canvas, canvases[i].cat);
    i++;
    requestAnimationFrame(drawNext);
  }
  requestAnimationFrame(drawNext);
}

function _buildEquipmentGrid() {
  const grid  = document.getElementById('equip-grid');
  const owned = CAT_TYPES.filter(c => PlayerProfile.ownsCat(c.id));
  grid.innerHTML = '';
  _refreshSquadCounter();

  const canvases = [];

  owned.forEach(cat => {
    const inSquad   = PlayerProfile.isInLoadout(cat.id);
    const squadFull = PlayerProfile.data.loadout.length >= 5;

    const card = document.createElement('div');
    card.className = 'equip-card' + (inSquad ? ' in-squad' : '');
    card.id = 'equipcard-' + cat.id;

    const previewCanvas = document.createElement('canvas');
    previewCanvas.width  = 120;
    previewCanvas.height = 110;
    canvases.push({ canvas: previewCanvas, cat });

    const btnLabel = inSquad ? 'In Squad ✓' : 'Add to Squad';
    const btnClass = inSquad ? 'btn-squad remove' : 'btn-squad add';
    const disabled = !inSquad && squadFull ? 'disabled' : '';

    card.innerHTML = `
      <div class="ecat-name">${cat.icon} ${cat.name}</div>
      <button class="${btnClass}" id="squadbtn-${cat.id}" ${disabled}
        onclick="toggleSquad('${cat.id}')">
        ${btnLabel}
      </button>
    `;
    card.insertBefore(previewCanvas, card.firstChild);
    grid.appendChild(card);
  });

  let i = 0;
  function drawNext() {
    if (i >= canvases.length) return;
    _drawCatPreview(canvases[i].canvas, canvases[i].cat);
    i++;
    requestAnimationFrame(drawNext);
  }
  requestAnimationFrame(drawNext);
}

function _refreshSquadCounter() {
  document.getElementById('squad-counter').textContent =
    `Squad: ${PlayerProfile.data.loadout.length} / 5`;
}

function toggleSquad(catId) {
  PlayerProfile.toggleLoadout(catId);
  _buildEquipmentGrid();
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
  // Tall humanoid cats need a smaller size + lower anchor to fit the 120×110 preview canvas
  const tallCats = new Set(['alienCat','samuraiCat','cyberCat','stormCat','gothicCat','nightCat']);
  const size = tallCats.has(cat.drawFn) ? 24 : 36;
  if (tallCats.has(cat.drawFn)) fakeUnit.y = 108;

  renderer._drawShadow(fakeUnit.x, fakeUnit.y, size);
  const fn = cat.drawFn;
  const method = fn ? '_draw' + fn[0].toUpperCase() + fn.slice(1) : null;
  if (method && typeof renderer[method] === 'function') renderer[method](fakeUnit, size);
  else renderer._drawGenericUnit(fakeUnit, size);
}
