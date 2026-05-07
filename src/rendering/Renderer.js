class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx    = canvas.getContext('2d');
  }

  render(state) {
    const { canvas: cv, ctx } = this;
    const cw = cv.width;
    const ch = cv.height;

    ctx.clearRect(0, 0, cw, ch);
    this._drawBackground(state.level, cw, ch);
    this._drawBases(cw, ch);
    this._drawUnits(state.units, ch);
    this._drawProjectiles(state.projectiles);
    this._drawEffects(state.effects);
  }

  // ── Background ──────────────────────────────────────────────

  _drawBackground(level, cw, ch) {
    const groundY = ch * GAME_CONSTANTS.GROUND_Y_RATIO;

    this._drawSky(level, cw, groundY);
    if (level === 'Galaxy Jump Alicante' || level === 'X Jump Alicante') this._drawStars(cw, groundY);
    if (level === 'X Jump Alicante') this._drawNeonGrid(cw, groundY);
    this._drawCelestialBody(level, cw, ch);
    this._drawGround(level, cw, ch, groundY);
  }

  _drawSky(level, cw, groundY) {
    const { ctx } = this;
    const skyColors = {
      'Newton College Elche':  ['#87ceeb', '#c9e8f5'],
      'Alicante':              ['#ff7e5f', '#feb47b'],
      'Galaxy Jump Alicante':  ['#0d0d2b', '#1a1a4e'],
      'X Jump Alicante':       ['#0a0010', '#1a0030'],
    };
    const [top, bot] = skyColors[level] || skyColors['Newton College Elche'];
    const grad = ctx.createLinearGradient(0, 0, 0, groundY);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, cw, groundY);
  }

  _drawStars(cw, groundY) {
    const { ctx } = this;
    ctx.fillStyle = 'white';
    for (let i = 0; i < 80; i++) {
      const sx = (i * 137.5) % cw;
      const sy = (i * 73.3)  % groundY;
      const r  = i % 3 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawCelestialBody(level, cw, ch) {
    const { ctx } = this;
    if (level === 'Newton College Elche') {
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.arc(cw * 0.8, ch * 0.15, 35, 0, Math.PI * 2);
      ctx.fill();
    } else if (level === 'Alicante') {
      ctx.fillStyle = '#ff6b35';
      ctx.beginPath();
      ctx.arc(cw * 0.5, ch * 0.2, 50, 0, Math.PI * 2);
      ctx.fill();
    } else if (level === 'X Jump Alicante') {
      // Cracked red moon
      const pg = ctx.createRadialGradient(cw * 0.7, ch * 0.18, 4, cw * 0.7, ch * 0.18, 42);
      pg.addColorStop(0, '#ff2244');
      pg.addColorStop(1, '#550011');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(cw * 0.7, ch * 0.18, 42, 0, Math.PI * 2);
      ctx.fill();
      // Crack lines on the moon
      ctx.strokeStyle = '#ff6688';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cw * 0.7, ch * 0.18 - 20);
      ctx.lineTo(cw * 0.7 + 10, ch * 0.18 + 5);
      ctx.lineTo(cw * 0.7 - 8, ch * 0.18 + 18);
      ctx.stroke();
    } else {
      const pg = ctx.createRadialGradient(cw * 0.3, ch * 0.2, 5, cw * 0.3, ch * 0.2, 45);
      pg.addColorStop(0, '#9b59b6');
      pg.addColorStop(1, '#2c3e50');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(cw * 0.3, ch * 0.2, 45, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawNeonGrid(cw, groundY) {
    const { ctx } = this;
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = '#cc00ff';
    ctx.lineWidth   = 1;
    const cols = 12;
    for (let i = 0; i <= cols; i++) {
      const x = (cw / cols) * i;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, groundY);
      ctx.stroke();
    }
    const rows = 6;
    for (let i = 0; i <= rows; i++) {
      const y = (groundY / rows) * i;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(cw, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  _drawGround(level, cw, ch, groundY) {
    const { ctx } = this;
    const groundColors = {
      'Newton College Elche': ['#5d8a3c', '#3d5c28'],
      'Alicante':             ['#c8a96e', '#9a7a4a'],
      'Galaxy Jump Alicante': ['#1a0a2e', '#0d0520'],
      'X Jump Alicante':      ['#1a0020', '#0a0010'],
    };
    const [top, bot] = groundColors[level] || groundColors['Newton College Elche'];
    const grad = ctx.createLinearGradient(0, groundY, 0, ch);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, groundY, cw, ch - groundY);

    const lineColors = {
      'Newton College Elche': '#3d7a28',
      'Alicante':             '#9a6a2a',
      'Galaxy Jump Alicante': '#4a1a6e',
      'X Jump Alicante':      '#cc00ff',
    };
    ctx.strokeStyle = lineColors[level] || '#3d7a28';
    ctx.lineWidth   = 3;
    ctx.beginPath();
    ctx.moveTo(0, groundY);
    ctx.lineTo(cw, groundY);
    ctx.stroke();
  }

  // ── Bases ────────────────────────────────────────────────────

  _drawBases(cw, ch) {
    const groundY = ch * GAME_CONSTANTS.GROUND_Y_RATIO;
    const bw = 70, bh = 90;
    const px = GAME_CONSTANTS.PLAYER_BASE_X - bw / 2;
    const ex = cw - GAME_CONSTANTS.PLAYER_BASE_X - bw / 2;

    this._drawBase({ x: px, groundY, bw, bh, fillColor: '#2c3e50', borderColor: '#3498db', flagColor: '#3498db', icon: '🏠', flagDir:  1 });
    this._drawBase({ x: ex, groundY, bw, bh, fillColor: '#4a0000', borderColor: '#e74c3c', flagColor: '#e74c3c', icon: '🏚️', flagDir: -1 });
  }

  _drawBase({ x, groundY, bw, bh, fillColor, borderColor, flagColor, icon, flagDir }) {
    const { ctx } = this;
    const midX = x + bw / 2;

    ctx.fillStyle   = fillColor;
    ctx.strokeStyle = borderColor;
    ctx.lineWidth   = 3;
    ctx.beginPath();
    ctx.rect(x, groundY - bh, bw, bh);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = flagColor;
    ctx.beginPath();
    ctx.moveTo(midX, groundY - bh);
    ctx.lineTo(midX + flagDir * 22, groundY - bh - 15);
    ctx.lineTo(midX, groundY - bh - 30);
    ctx.fill();

    ctx.font      = 'bold 22px serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'white';
    ctx.fillText(icon, midX, groundY - 20);
  }

  // ── Units ────────────────────────────────────────────────────

  _drawUnits(units, ch) {
    units.forEach(unit => this._drawUnit(unit));
  }

  _drawUnit(unit) {
    const size = unit.isBig ? 46 : 30;

    this._drawShadow(unit.x, unit.y, size);

    if      (unit.type.drawFn === 'whiteCat')      this._drawWhiteCat(unit, size);
    else if (unit.type.drawFn === 'marioCat')      this._drawMarioCat(unit, size);
    else if (unit.type.drawFn === 'supersonicCat') this._drawSupersonicCat(unit, size);
    else if (unit.type.drawFn === 'mbapeCat')      this._drawMbapeCat(unit, size);
    else if (unit.type.drawFn === 'zombieCat')     this._drawZombieCat(unit, size);
    else if (unit.type.drawFn === 'crazedCat')     this._drawCrazedCat(unit, size);
    else if (unit.type.drawFn === 'alienCat')      this._drawAlienCat(unit, size);
    else                                           this._drawGenericUnit(unit, size);

    if (unit.hammerSwing > 0) this._drawHammerSwing(unit, size);
    this._drawHpBar(unit, size);
    if (unit.isRanged && unit.attacking && unit.side === 'player') {
      this._drawLaserRange(unit, size);
    }
  }

  _drawShadow(x, y, size) {
    const { ctx } = this;
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(x, y, size * 0.7, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // ── Classic white Battle Cat ──────────────────────────────────

  _drawWhiteCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x;
    const cy = unit.y - size;                 // centre of body
    const rw = size * 1.15;                   // half-width of oval
    const rh = size * 0.9;                    // half-height of oval
    const flash = unit.isKnockedBack;

    ctx.save();

    // ── Ears ──
    const earW = rw * 0.28, earH = rh * 0.45;
    ctx.fillStyle   = flash ? '#ccc' : '#ffffff';
    ctx.strokeStyle = '#111';
    ctx.lineWidth   = 2;
    // left ear
    ctx.beginPath();
    ctx.moveTo(cx - rw * 0.55, cy - rh * 0.7);
    ctx.lineTo(cx - rw * 0.55 - earW, cy - rh * 0.7 - earH);
    ctx.lineTo(cx - rw * 0.2,  cy - rh * 0.85);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    // right ear
    ctx.beginPath();
    ctx.moveTo(cx + rw * 0.55, cy - rh * 0.7);
    ctx.lineTo(cx + rw * 0.55 + earW, cy - rh * 0.7 - earH);
    ctx.lineTo(cx + rw * 0.2,  cy - rh * 0.85);
    ctx.closePath();
    ctx.fill(); ctx.stroke();

    // ── Body oval ──
    ctx.fillStyle   = flash ? '#eee' : '#ffffff';
    ctx.strokeStyle = '#111';
    ctx.lineWidth   = 2.5;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // ── Eyes ──
    ctx.fillStyle = '#111';
    const eyeY = cy - rh * 0.1;
    const eyeR = size * 0.1;
    ctx.beginPath(); ctx.arc(cx - rw * 0.28, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + rw * 0.28, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();

    // ── Nose (three small dots) ──
    const noseY = cy + rh * 0.12;
    ctx.beginPath(); ctx.arc(cx - 4, noseY, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + 4, noseY, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx,     noseY + 4, 2.5, 0, Math.PI * 2); ctx.fill();

    // ── Mouth / smile ──
    ctx.strokeStyle = '#111';
    ctx.lineWidth   = 2;
    ctx.beginPath();
    ctx.arc(cx, noseY + 2, rw * 0.18, 0.2, Math.PI - 0.2);
    ctx.stroke();

    // ── Paw spikes at bottom ──
    const spikeY = cy + rh * 0.88;
    const spikeCount = 5;
    const spikeSpan  = rw * 1.0;
    ctx.fillStyle   = flash ? '#eee' : '#ffffff';
    ctx.strokeStyle = '#111';
    ctx.lineWidth   = 1.8;
    for (let i = 0; i < spikeCount; i++) {
      const sx = cx - spikeSpan / 2 + (spikeSpan / (spikeCount - 1)) * i;
      ctx.beginPath();
      ctx.moveTo(sx - 7, spikeY);
      ctx.lineTo(sx,     spikeY + 14);
      ctx.lineTo(sx + 7, spikeY);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    // ── Player-side glow ring ──
    if (unit.side === 'player' && !flash) {
      ctx.strokeStyle = 'rgba(127,219,255,0.5)';
      ctx.lineWidth   = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rw + 4, rh + 4, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.restore();
  }

  // ── Mario Cat ────────────────────────────────────────────────

  _drawMarioCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x;
    const cy = unit.y - size;
    const rw = size * 1.1, rh = size * 0.88;
    const flash = unit.isKnockedBack;

    ctx.save();

    // Ears
    ctx.fillStyle = flash ? '#ccc' : '#fff';
    ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * rw * 0.5,  cy - rh * 0.7);
      ctx.lineTo(cx + side * (rw * 0.5 + size * 0.28), cy - rh * 0.7 - size * 0.4);
      ctx.lineTo(cx + side * rw * 0.18, cy - rh * 0.85);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Body
    ctx.fillStyle = flash ? '#eee' : '#fff';
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Red hat
    ctx.fillStyle = flash ? '#c0392b' : '#e74c3c';
    ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy - rh * 0.62, rw * 0.7, rh * 0.18, 0, Math.PI, 0);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx - rw * 0.1, cy - rh * 0.78, rw * 0.45, rh * 0.28, -0.15, Math.PI, 0);
    ctx.fill(); ctx.stroke();

    // 'M' on hat
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${size * 0.38}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('M', cx - rw * 0.08, cy - rh * 0.68);

    // Eyes
    ctx.fillStyle = '#111';
    const eyeY = cy - rh * 0.08, eyeR = size * 0.1;
    ctx.beginPath(); ctx.arc(cx - rw * 0.27, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + rw * 0.27, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();

    // Moustache
    ctx.strokeStyle = '#5d3a1a'; ctx.lineWidth = 2.5;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + rh * 0.15);
      ctx.quadraticCurveTo(cx + side * rw * 0.35, cy + rh * 0.08, cx + side * rw * 0.45, cy + rh * 0.2);
      ctx.stroke();
    }

    // Overalls strap hint (blue stripe)
    ctx.strokeStyle = flash ? '#5d6dbe' : '#3498db';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - rw * 0.2, cy + rh * 0.35);
    ctx.lineTo(cx - rw * 0.2, cy + rh * 0.75);
    ctx.moveTo(cx + rw * 0.2, cy + rh * 0.35);
    ctx.lineTo(cx + rw * 0.2, cy + rh * 0.75);
    ctx.stroke();

    // Paw spikes
    const spikeY = cy + rh * 0.88;
    ctx.fillStyle = flash ? '#eee' : '#fff';
    ctx.strokeStyle = '#111'; ctx.lineWidth = 1.8;
    for (let i = 0; i < 5; i++) {
      const sx = cx - rw * 0.95 + (rw * 1.9 / 4) * i;
      ctx.beginPath();
      ctx.moveTo(sx - 6, spikeY); ctx.lineTo(sx, spikeY + 13); ctx.lineTo(sx + 6, spikeY);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    if (unit.side === 'player' && !flash) {
      ctx.strokeStyle = 'rgba(231,76,60,0.5)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rw + 4, rh + 4, 0, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore();
  }

  // ── Supersonic Cat ───────────────────────────────────────────

  _drawSupersonicCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x;
    const cy = unit.y - size;
    const rw = size * 1.25, rh = size * 0.7;
    const flash = unit.isKnockedBack;
    const dir = unit.side === 'player' ? 1 : -1;

    ctx.save();

    // Speed trail lines
    if (!flash) {
      ctx.strokeStyle = 'rgba(0,255,255,0.25)';
      ctx.lineWidth = 3;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - dir * (rw * 0.6 + i * 14), cy - rh * 0.3);
        ctx.lineTo(cx - dir * (rw * 0.6 + i * 14), cy + rh * 0.3);
        ctx.stroke();
      }
    }

    // Pointed ears (like lightning bolts on top)
    ctx.fillStyle = flash ? '#aee' : '#00ffff';
    ctx.strokeStyle = '#007799'; ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * rw * 0.42, cy - rh * 0.7);
      ctx.lineTo(cx + side * rw * 0.55, cy - rh * 1.25);
      ctx.lineTo(cx + side * rw * 0.18, cy - rh * 0.85);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Body — sleek horizontal oval
    const grad = ctx.createLinearGradient(cx - rw, cy, cx + rw, cy);
    if (flash) {
      grad.addColorStop(0, '#eee'); grad.addColorStop(1, '#eee');
    } else {
      grad.addColorStop(0, '#00ffff'); grad.addColorStop(1, '#007799');
    }
    ctx.fillStyle = grad;
    ctx.strokeStyle = '#007799'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Eyes — glowing dots
    ctx.fillStyle = flash ? '#111' : '#fff';
    const eyeR = size * 0.12;
    ctx.beginPath(); ctx.arc(cx - rw * 0.25, cy - rh * 0.1, eyeR, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + rw * 0.25, cy - rh * 0.1, eyeR, 0, Math.PI * 2); ctx.fill();
    if (!flash) {
      ctx.fillStyle = '#00ffff';
      ctx.beginPath(); ctx.arc(cx - rw * 0.25, cy - rh * 0.1, eyeR * 0.45, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + rw * 0.25, cy - rh * 0.1, eyeR * 0.45, 0, Math.PI * 2); ctx.fill();
    }

    // Lightning bolt on body
    ctx.fillStyle = flash ? '#ccc' : '#fff';
    ctx.beginPath();
    ctx.moveTo(cx + dir * rw * 0.1,  cy - rh * 0.45);
    ctx.lineTo(cx - dir * rw * 0.08, cy);
    ctx.lineTo(cx + dir * rw * 0.08, cy + rh * 0.05);
    ctx.lineTo(cx - dir * rw * 0.1,  cy + rh * 0.45);
    ctx.lineTo(cx + dir * rw * 0.08, cy);
    ctx.lineTo(cx - dir * rw * 0.06, cy - rh * 0.05);
    ctx.closePath(); ctx.fill();

    // Paw spikes
    const spikeY = cy + rh * 0.88;
    ctx.fillStyle = flash ? '#aee' : '#00ffff';
    ctx.strokeStyle = '#007799'; ctx.lineWidth = 1.8;
    for (let i = 0; i < 5; i++) {
      const sx = cx - rw * 0.95 + (rw * 1.9 / 4) * i;
      ctx.beginPath();
      ctx.moveTo(sx - 6, spikeY); ctx.lineTo(sx, spikeY + 13); ctx.lineTo(sx + 6, spikeY);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    if (unit.side === 'player' && !flash) {
      ctx.shadowBlur = 12; ctx.shadowColor = '#00ffff';
      ctx.strokeStyle = 'rgba(0,255,255,0.6)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rw + 5, rh + 5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
    }

    ctx.restore();
  }

  // ── Mbapé Cat ────────────────────────────────────────────────

  _drawMbapeCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x;
    const cy = unit.y - size;
    const rw = size * 1.05, rh = size * 0.9;
    const flash = unit.isKnockedBack;
    const dir = unit.side === 'player' ? 1 : -1;

    ctx.save();

    // Speed blur lines (he's fast!)
    if (!flash) {
      ctx.strokeStyle = 'rgba(26,35,126,0.3)';
      ctx.lineWidth = 2.5;
      for (let i = 1; i <= 4; i++) {
        const len = i * 10 + 5;
        ctx.beginPath();
        ctx.moveTo(cx - dir * (rw * 0.7 + i * 10), cy - rh * 0.2 + i * 4);
        ctx.lineTo(cx - dir * (rw * 0.7 + i * 10 + len), cy - rh * 0.2 + i * 4);
        ctx.stroke();
      }
    }

    // Ears
    ctx.fillStyle   = flash ? '#ccc' : '#fff';
    ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * rw * 0.5,  cy - rh * 0.72);
      ctx.lineTo(cx + side * (rw * 0.5 + size * 0.25), cy - rh * 0.72 - size * 0.38);
      ctx.lineTo(cx + side * rw * 0.18, cy - rh * 0.88);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Body — white with blue French jersey
    ctx.fillStyle   = flash ? '#eee' : '#fff';
    ctx.strokeStyle = '#111'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Jersey colour band (blue stripe across chest)
    ctx.save();
    ctx.clip();
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = flash ? '#555' : '#1a237e';
    ctx.fillRect(cx - rw, cy + rh * 0.05, rw * 2, rh * 0.8);
    ctx.restore();

    // Stroke body outline again on top
    ctx.strokeStyle = '#111'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.stroke();

    // Number 10 on jersey
    ctx.fillStyle = '#fff';
    ctx.font = `bold ${size * 0.38}px sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('10', cx, cy + rh * 0.5);

    // Eyes
    ctx.fillStyle = '#111';
    const eyeY = cy - rh * 0.1, eyeR = size * 0.1;
    ctx.beginPath(); ctx.arc(cx - rw * 0.27, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + rw * 0.27, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();

    // Smile
    ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy + rh * 0.1, rw * 0.2, 0.15, Math.PI - 0.15);
    ctx.stroke();

    // Football at the feet (attacking pose)
    if (unit.attacking) {
      const bx = cx + dir * rw * 0.9;
      const by = cy + rh * 0.75;
      ctx.fillStyle = flash ? '#ccc' : '#fff';
      ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(bx, by, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Ball pentagon patches
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.arc(bx, by, 3.5, 0, Math.PI * 2); ctx.fill();
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(bx + Math.cos(a) * 5.5, by + Math.sin(a) * 5.5, 2, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Paw spikes
    const spikeY = cy + rh * 0.9;
    ctx.fillStyle   = flash ? '#eee' : '#fff';
    ctx.strokeStyle = '#111'; ctx.lineWidth = 1.8;
    for (let i = 0; i < 5; i++) {
      const sx = cx - rw * 0.95 + (rw * 1.9 / 4) * i;
      ctx.beginPath();
      ctx.moveTo(sx - 6, spikeY); ctx.lineTo(sx, spikeY + 13); ctx.lineTo(sx + 6, spikeY);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Blue glow ring
    if (unit.side === 'player' && !flash) {
      ctx.strokeStyle = 'rgba(26,35,126,0.55)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rw + 4, rh + 4, 0, 0, Math.PI * 2); ctx.stroke();
    }

    ctx.restore();
  }

  // ── Zombie Cat ───────────────────────────────────────────────

  _drawZombieCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x;
    const cy = unit.y - size;
    const rw = size * 1.12, rh = size * 0.92;
    const flash = unit.isKnockedBack;
    const dir   = unit.side === 'player' ? 1 : -1;

    ctx.save();

    // Torn ears (jagged, uneven)
    ctx.fillStyle   = flash ? '#aaa' : '#5a8a5a';
    ctx.strokeStyle = '#1a2e1a'; ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * rw * 0.45, cy - rh * 0.72);
      ctx.lineTo(cx + side * (rw * 0.55 + size * 0.1), cy - rh * 0.72 - size * 0.35);
      ctx.lineTo(cx + side * (rw * 0.42 + size * 0.08), cy - rh * 0.62);  // bite chunk missing
      ctx.lineTo(cx + side * (rw * 0.62), cy - rh * 0.72 - size * 0.15);
      ctx.lineTo(cx + side * rw * 0.16, cy - rh * 0.86);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Body — sickly green-grey
    const bodyColor = flash ? '#aaa' : '#6aaa6a';
    ctx.fillStyle   = bodyColor;
    ctx.strokeStyle = '#1a2e1a'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Stitches across body (3 X stitches)
    ctx.strokeStyle = flash ? '#888' : '#1a4a1a';
    ctx.lineWidth = 1.8;
    const stitchPositions = [
      { x: cx - rw * 0.3, y: cy - rh * 0.05 },
      { x: cx,             y: cy + rh * 0.15 },
      { x: cx + rw * 0.35, y: cy - rh * 0.1  },
    ];
    stitchPositions.forEach(({ x, y }) => {
      const s = 5;
      ctx.beginPath(); ctx.moveTo(x - s, y - s); ctx.lineTo(x + s, y + s); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x + s, y - s); ctx.lineTo(x - s, y + s); ctx.stroke();
    });

    // Wound / scratch mark
    ctx.strokeStyle = flash ? '#999' : '#2d5a2d';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - rw * 0.15, cy - rh * 0.45);
    ctx.lineTo(cx + rw * 0.05, cy - rh * 0.2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + rw * 0.05, cy - rh * 0.45);
    ctx.lineTo(cx - rw * 0.1,  cy - rh * 0.18);
    ctx.stroke();

    // Eyes — X left eye, droopy right eye
    ctx.strokeStyle = '#1a2e1a'; ctx.lineWidth = 2;
    // Left eye: X
    const lx = cx - rw * 0.28, ly = cy - rh * 0.1, er = size * 0.1;
    ctx.beginPath(); ctx.moveTo(lx - er, ly - er); ctx.lineTo(lx + er, ly + er); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(lx + er, ly - er); ctx.lineTo(lx - er, ly + er); ctx.stroke();
    // Right eye: half-closed dot
    ctx.fillStyle = '#1a2e1a';
    ctx.beginPath(); ctx.arc(cx + rw * 0.28, ly + er * 0.5, er * 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx + rw * 0.28 - er * 1.2, ly + er * 0.5 - er * 0.3);
    ctx.lineTo(cx + rw * 0.28 + er * 1.2, ly + er * 0.5 - er * 0.3);
    ctx.stroke();

    // Open drooling mouth
    ctx.fillStyle   = flash ? '#888' : '#1a4a1a';
    ctx.strokeStyle = '#1a2e1a'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx, cy + rh * 0.18, rw * 0.22, 0, Math.PI);
    ctx.fill(); ctx.stroke();
    // Drool drop
    if (!flash) {
      ctx.fillStyle = '#4aaa4a';
      ctx.beginPath();
      ctx.ellipse(cx + rw * 0.06, cy + rh * 0.42, 3.5, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Outstretched arm reaching forward
    ctx.strokeStyle = flash ? '#aaa' : '#5a8a5a';
    ctx.lineWidth   = 7;
    ctx.lineCap     = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + dir * rw * 0.8, cy);
    ctx.lineTo(cx + dir * (rw * 0.8 + size * 0.7), cy - rh * 0.1);
    ctx.stroke();
    // Hand/claws
    ctx.lineWidth = 2; ctx.strokeStyle = '#1a2e1a';
    for (let i = -1; i <= 1; i++) {
      const hx = cx + dir * (rw * 0.8 + size * 0.7);
      const hy = cy - rh * 0.1;
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx + dir * 10, hy + i * 8 - 4);
      ctx.stroke();
    }
    ctx.lineCap = 'butt';

    // Torn paw spikes (uneven)
    const spikeY = cy + rh * 0.9;
    ctx.fillStyle   = flash ? '#aaa' : '#5a8a5a';
    ctx.strokeStyle = '#1a2e1a'; ctx.lineWidth = 1.8;
    for (let i = 0; i < 5; i++) {
      const sx  = cx - rw * 0.95 + (rw * 1.9 / 4) * i;
      const tilt = (i % 2 === 0 ? -2 : 3);  // uneven, zombie-like
      ctx.beginPath();
      ctx.moveTo(sx - 6, spikeY);
      ctx.lineTo(sx + tilt, spikeY + 13);
      ctx.lineTo(sx + 7, spikeY);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Green glow
    if (unit.side === 'player' && !flash) {
      ctx.shadowBlur  = 10; ctx.shadowColor = '#00ff44';
      ctx.strokeStyle = 'rgba(74,170,74,0.5)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rw + 4, rh + 4, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
    }

    ctx.restore();
  }

  // ── Alien Cat ────────────────────────────────────────────────

  _drawAlienCat(unit, size) {
    const { ctx } = this;
    const cx    = unit.x;
    const cy    = unit.y;           // feet anchor
    const flash = unit.isKnockedBack;
    const dir   = unit.side === 'player' ? 1 : -1;

    const skin  = flash ? '#ddd' : '#e8d8ff';
    const dark  = flash ? '#aaa' : '#b090e0';

    ctx.save();

    if (!flash) { ctx.shadowBlur = 16; ctx.shadowColor = '#cc88ff'; }

    // ── Legs ──
    ctx.strokeStyle = dark; ctx.lineWidth = size * 0.2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - size * 0.14, cy - size * 0.82); ctx.lineTo(cx - size * 0.2, cy - size * 0.08); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.14, cy - size * 0.82); ctx.lineTo(cx + size * 0.2, cy - size * 0.08); ctx.stroke();
    // Feet
    ctx.lineWidth = size * 0.15;
    ctx.beginPath(); ctx.moveTo(cx - size * 0.2,  cy - size * 0.08); ctx.lineTo(cx - size * 0.42, cy - size * 0.02); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.2,  cy - size * 0.08); ctx.lineTo(cx + size * 0.42, cy - size * 0.02); ctx.stroke();

    // ── Torso ──
    ctx.fillStyle = skin; ctx.strokeStyle = dark; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 1.22, size * 0.28, size * 0.42, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // ── Arms ──
    ctx.strokeStyle = dark; ctx.lineWidth = size * 0.17; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.24, cy - size * 1.52);
    ctx.quadraticCurveTo(cx - size * 0.55, cy - size * 1.0, cx - size * 0.44, cy - size * 0.52);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.24, cy - size * 1.52);
    ctx.quadraticCurveTo(cx + size * 0.55, cy - size * 1.0, cx + size * 0.44, cy - size * 0.52);
    ctx.stroke();
    // Fingers (3 long thin ones each hand)
    ctx.lineWidth = size * 0.08;
    for (let f = -1; f <= 1; f++) {
      ctx.beginPath(); ctx.moveTo(cx - size * 0.44, cy - size * 0.52); ctx.lineTo(cx - size * (0.44 + f * 0.13), cy - size * 0.22); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + size * 0.44, cy - size * 0.52); ctx.lineTo(cx + size * (0.44 + f * 0.13), cy - size * 0.22); ctx.stroke();
    }
    ctx.lineCap = 'butt';

    // ── Neck ──
    ctx.fillStyle = skin; ctx.strokeStyle = dark; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 1.7, size * 0.11, size * 0.17, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // ── Head ──
    ctx.fillStyle = skin; ctx.strokeStyle = dark; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 2.08, size * 0.44, size * 0.52, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Cat ears
    for (const s of [-1, 1]) {
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.2,  cy - size * 2.42);
      ctx.lineTo(cx + s * size * 0.5,  cy - size * 2.76);
      ctx.lineTo(cx + s * size * 0.44, cy - size * 2.35);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Large alien eyes
    ctx.shadowBlur = 0;
    ctx.fillStyle = flash ? '#555' : '#1a0030';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.17, cy - size * 2.1, size * 0.14, size * 0.1, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + size * 0.17, cy - size * 2.1, size * 0.14, size * 0.1,  0.3, 0, Math.PI * 2); ctx.fill();
    // Eye glow highlights
    if (!flash) {
      ctx.fillStyle = 'rgba(220,170,255,0.7)';
      ctx.beginPath(); ctx.ellipse(cx - size * 0.17, cy - size * 2.12, size * 0.06, size * 0.04, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx + size * 0.17, cy - size * 2.12, size * 0.06, size * 0.04,  0.3, 0, Math.PI * 2); ctx.fill();
    }

    // Nose slit
    ctx.strokeStyle = dark; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(cx - 3, cy - size * 1.9); ctx.lineTo(cx, cy - size * 1.85); ctx.lineTo(cx + 3, cy - size * 1.9); ctx.stroke();
    // Thin mouth
    ctx.beginPath(); ctx.moveTo(cx - size * 0.1, cy - size * 1.77); ctx.quadraticCurveTo(cx, cy - size * 1.72, cx + size * 0.1, cy - size * 1.77); ctx.stroke();

    // Cosmic aura ring
    if (!flash) {
      ctx.shadowBlur = 14; ctx.shadowColor = '#cc88ff';
      ctx.strokeStyle = 'rgba(200,136,255,0.35)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.ellipse(cx, cy - size * 1.3, size * 0.7, size * 1.5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
    }

    ctx.restore();
  }

  // ── Crazed Cat ───────────────────────────────────────────────

  _drawCrazedCat(unit, size) {
    const { ctx } = this;
    const cx    = unit.x;
    const cy    = unit.y - size;
    const r     = size * 0.95;
    const flash = unit.isKnockedBack;
    const dir   = unit.side === 'player' ? 1 : -1;

    ctx.save();

    // Ears
    ctx.fillStyle   = flash ? '#ddd' : '#ffffff';
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2.5;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + side * r * 0.3,  cy - r * 0.75);
      ctx.lineTo(cx + side * r * 0.65, cy - r * 1.4);
      ctx.lineTo(cx + side * r * 0.78, cy - r * 0.65);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Loop handle on top
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy - r * 1.08, r * 0.27, 0, Math.PI * 2);
    ctx.stroke();

    // Body
    ctx.fillStyle   = flash ? '#eee' : '#ffffff';
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Eyes
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(cx - r * 0.27, cy - r * 0.08, r * 0.1,  0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + r * 0.27, cy - r * 0.08, r * 0.1,  0, Math.PI * 2); ctx.fill();

    // Open mouth
    ctx.fillStyle   = '#1a1a1a';
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy + r * 0.22, r * 0.28, 0, Math.PI);
    ctx.fill();
    // Teeth
    ctx.fillStyle = flash ? '#eee' : '#ffffff';
    for (let i = 0; i < 3; i++) {
      const tx = cx - r * 0.18 + i * r * 0.18;
      ctx.beginPath();
      ctx.arc(tx, cy + r * 0.22, r * 0.08, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    // Stubby arms
    ctx.fillStyle   = flash ? '#eee' : '#ffffff';
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2;
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(cx + side * r * 1.08, cy + r * 0.08, r * 0.22, r * 0.17, side * 0.3, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Claws
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + side * (r * 1.08 + r * 0.18), cy + r * 0.08 + i * r * 0.1);
        ctx.lineTo(cx + side * (r * 1.08 + r * 0.3),  cy + r * 0.08 + i * r * 0.1 - 2);
        ctx.stroke();
      }
    }

    // Feet spikes
    const spikeY = cy + r * 0.92;
    ctx.fillStyle   = flash ? '#eee' : '#ffffff';
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const sx = cx - r * 0.5 + (r * 1.0 / 3) * i;
      ctx.beginPath();
      ctx.moveTo(sx - 5, spikeY);
      ctx.lineTo(sx,     spikeY + 12);
      ctx.lineTo(sx + 5, spikeY);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Orange glow
    if (unit.side === 'player' && !flash) {
      ctx.shadowBlur  = 12; ctx.shadowColor = '#ff6600';
      ctx.strokeStyle = 'rgba(255,100,0,0.4)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, r + 4, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur  = 0;
    }

    ctx.restore();
  }

  // ── Generic emoji unit ────────────────────────────────────────

  _drawGenericUnit(unit, size) {
    const { ctx } = this;
    const { x, y } = unit;

    ctx.beginPath();
    ctx.arc(x, y - size, size, 0, Math.PI * 2);
    ctx.fillStyle   = unit.isKnockedBack ? '#ffffff' : unit.type.color;
    ctx.fill();
    ctx.strokeStyle = unit.side === 'player' ? '#7fdbff' : '#ff4444';
    ctx.lineWidth   = 2;
    ctx.stroke();

    ctx.font      = `${size * 1.1}px serif`;
    ctx.textAlign = 'center';
    ctx.fillText(unit.type.icon, x, y - size * 0.55);
  }

  _drawHammerSwing(unit, size) {
    const { ctx } = this;
    ctx.save();
    ctx.translate(unit.x, unit.y - size);
    ctx.rotate((unit.side === 'player' ? 0.8 : -0.8) * (unit.hammerSwing / GAME_CONSTANTS.HAMMER_SWING_DURATION));
    ctx.font = '28px serif';
    ctx.textAlign = 'center';
    ctx.fillText('🔨', 20, -10);
    ctx.restore();
  }

  _drawHpBar(unit, size) {
    const { ctx } = this;
    const barW  = size * 2;
    const hpPct = unit.hp / unit.maxHp;
    ctx.fillStyle = '#333';
    ctx.fillRect(unit.x - size, unit.y - size * 2 - 12, barW, 6);
    ctx.fillStyle = hpPct > 0.5 ? '#2ecc71' : hpPct > 0.25 ? '#f39c12' : '#e74c3c';
    ctx.fillRect(unit.x - size, unit.y - size * 2 - 12, barW * hpPct, 6);
  }

  _drawLaserRange(unit, size) {
    const { ctx } = this;
    ctx.strokeStyle = 'rgba(0,234,255,0.35)';
    ctx.lineWidth   = 2;
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.moveTo(unit.x, unit.y - size);
    ctx.lineTo(unit.x + unit.type.range, unit.y - size);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // ── Projectiles ──────────────────────────────────────────────

  _drawProjectiles(projectiles) {
    const { ctx } = this;
    projectiles.forEach(p => {
      const alpha = p.life / p.maxLife;
      ctx.save();
      ctx.globalAlpha  = alpha;
      ctx.strokeStyle  = p.color;
      ctx.lineWidth    = 4;
      ctx.shadowBlur   = 14;
      ctx.shadowColor  = p.color;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.targetX, p.y);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.restore();
    });
  }

  // ── Effects ──────────────────────────────────────────────────

  _drawEffects(effects) {
    const { ctx } = this;
    effects.forEach(e => {
      ctx.save();
      ctx.globalAlpha = e.alpha;
      ctx.fillStyle   = e.color;
      ctx.font        = 'bold 16px sans-serif';
      ctx.textAlign   = 'center';
      ctx.fillText(e.text, e.x, e.y);
      ctx.restore();
    });
  }
}

if (typeof module !== 'undefined') {
  module.exports = { Renderer };
}
