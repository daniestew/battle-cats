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

    if (level === 'Minecraft World')       { this._drawMinecraftBackground(cw, ch, groundY); return; }
    if (level === '99 Days in the Forest') { this._drawForestBackground(cw, ch, groundY); return; }
    this._drawSky(level, cw, groundY);
    if (level === 'Galaxy Jump Alicante' || level === 'X Jump Alicante') this._drawStars(cw, groundY);
    if (level === 'X Jump Alicante') this._drawNeonGrid(cw, groundY);
    this._drawCelestialBody(level, cw, ch);
    this._drawGround(level, cw, ch, groundY);
  }

  _drawSky(level, cw, groundY) {
    const { ctx } = this;
    if (level === 'Minecraft World') { this._drawMinecraftSky(cw, groundY); return; }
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

  _drawForestBackground(cw, ch, groundY) {
    const { ctx } = this;

    // Night sky gradient
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#050d05');
    sky.addColorStop(0.6, '#0a1f0a');
    sky.addColorStop(1, '#0f2a0f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, cw, groundY);

    // Stars
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 60; i++) {
      const sx = (i * 193.7 + 41) % cw;
      const sy = (i * 87.3 + 13)  % (groundY * 0.6);
      ctx.fillRect(sx, sy, i % 4 === 0 ? 2 : 1, i % 4 === 0 ? 2 : 1);
    }

    // Moon — pale crescent glow
    const mx = cw * 0.78, my = ch * 0.14, mr = 30;
    const moonGlow = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 2.5);
    moonGlow.addColorStop(0, 'rgba(220,240,200,0.18)');
    moonGlow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath(); ctx.arc(mx, my, mr * 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d4e8b0';
    ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
    // Crescent shadow
    ctx.fillStyle = '#0a1a0a';
    ctx.beginPath(); ctx.arc(mx - 10, my - 4, mr - 4, 0, Math.PI * 2); ctx.fill();

    // Far background trees (dark silhouettes, tall pines)
    const drawPine = (x, h, col) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(x, groundY - h);
      ctx.lineTo(x - h * 0.35, groundY);
      ctx.lineTo(x + h * 0.35, groundY);
      ctx.closePath(); ctx.fill();
    };
    const farTrees = [0.04,0.10,0.18,0.26,0.33,0.40,0.50,0.58,0.65,0.73,0.82,0.90,0.97];
    farTrees.forEach((fx, i) => drawPine(fx * cw, 80 + (i % 3) * 20, '#0d1f0d'));

    // Mid trees (slightly brighter)
    const midTrees = [0.07,0.15,0.23,0.35,0.46,0.54,0.62,0.70,0.79,0.87,0.94];
    midTrees.forEach((fx, i) => drawPine(fx * cw, 60 + (i % 3) * 15, '#142814'));

    // Fog layer at ground level
    const fog = ctx.createLinearGradient(0, groundY - 30, 0, groundY + 20);
    fog.addColorStop(0, 'rgba(180,220,160,0)');
    fog.addColorStop(0.5, 'rgba(180,220,160,0.12)');
    fog.addColorStop(1, 'rgba(180,220,160,0)');
    ctx.fillStyle = fog;
    ctx.fillRect(0, groundY - 30, cw, 50);

    // Forest floor — dark earth with mossy green top
    const ground = ctx.createLinearGradient(0, groundY, 0, ch);
    ground.addColorStop(0, '#2a4a1a');
    ground.addColorStop(0.15, '#1a3010');
    ground.addColorStop(1, '#0a1508');
    ctx.fillStyle = ground;
    ctx.fillRect(0, groundY, cw, ch - groundY);

    // Grass tuft line
    ctx.strokeStyle = '#3a6020';
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, groundY); ctx.lineTo(cw, groundY); ctx.stroke();

    // Random grass tufts
    ctx.strokeStyle = '#4a7a28';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 40; i++) {
      const gx = (i * 197.3 + 30) % cw;
      const gy = groundY;
      const h2 = 4 + (i % 5);
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx - 3, gy - h2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + 3, gy - h2); ctx.stroke();
    }

    // Fireflies
    const t = (Date.now() / 1000) % (Math.PI * 2);
    ctx.fillStyle = 'rgba(180,255,120,0.8)';
    for (let i = 0; i < 8; i++) {
      const fx2 = ((i * 277.1 + 50) % (cw * 0.8)) + cw * 0.1;
      const fy2 = groundY - 20 - (i * 37.3) % 60;
      const pulse = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i * 0.9));
      ctx.globalAlpha = pulse;
      ctx.beginPath(); ctx.arc(fx2, fy2, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  _drawMinecraftBackground(cw, ch, groundY) {
    const { ctx } = this;
    const B = 16; // block size in pixels

    // Sky — flat Minecraft blue
    ctx.fillStyle = '#7ec0e8';
    ctx.fillRect(0, 0, cw, groundY);

    // Pixel clouds
    ctx.fillStyle = '#ffffff';
    const clouds = [[0.15, 0.12], [0.45, 0.08], [0.72, 0.15], [0.88, 0.06]];
    clouds.forEach(([fx, fy]) => {
      const cx = Math.floor(fx * cw / B) * B;
      const cy = Math.floor(fy * groundY / B) * B;
      [[0,0],[B,0],[2*B,0],[B,-B],[0,-B]].forEach(([dx,dy]) => ctx.fillRect(cx+dx, cy+dy, B, B));
    });

    // Pixel sun — yellow square
    const sx = Math.floor(cw * 0.82 / B) * B;
    const sy = Math.floor(ch * 0.08 / B) * B;
    ctx.fillStyle = '#ffff00';
    ctx.fillRect(sx, sy, B * 3, B * 3);
    ctx.fillStyle = '#ffff55';
    ctx.fillRect(sx + 2, sy + 2, B * 3 - 4, B * 3 - 4);

    // Ground — rows of dirt/grass blocks
    const grassRow = Math.floor(groundY / B) * B;
    const cols = Math.ceil(cw / B);
    for (let c = 0; c < cols; c++) {
      // Grass block top
      ctx.fillStyle = c % 3 === 0 ? '#5a9e2a' : '#5db832';
      ctx.fillRect(c * B, grassRow, B, B);
      ctx.strokeStyle = '#3d7a1a';
      ctx.lineWidth = 1;
      ctx.strokeRect(c * B, grassRow, B, B);
      // Dirt layer 1
      ctx.fillStyle = c % 2 === 0 ? '#8b5e3c' : '#7a5230';
      ctx.fillRect(c * B, grassRow + B, B, B);
      ctx.strokeStyle = '#5a3a1a';
      ctx.strokeRect(c * B, grassRow + B, B, B);
      // Dirt layer 2
      ctx.fillStyle = c % 3 === 1 ? '#7a5230' : '#8b5e3c';
      ctx.fillRect(c * B, grassRow + B * 2, B, B);
      ctx.strokeStyle = '#5a3a1a';
      ctx.strokeRect(c * B, grassRow + B * 2, B, B);
    }

    // Stone fill below
    ctx.fillStyle = '#888888';
    ctx.fillRect(0, grassRow + B * 3, cw, ch - (grassRow + B * 3));
    for (let c = 0; c < cols; c++) {
      ctx.strokeStyle = '#666666';
      ctx.lineWidth = 1;
      ctx.strokeRect(c * B, grassRow + B * 3, B, B);
    }

    // Pixel trees in the background (decorative, distant)
    [[0.05], [0.25], [0.55], [0.78], [0.92]].forEach(([fx]) => {
      const tx = Math.floor(fx * cw / B) * B;
      const ty = grassRow - B * 4;
      // Trunk
      ctx.fillStyle = '#6b3e1e';
      ctx.fillRect(tx + B, ty + B * 2, B, B * 2);
      // Leaves
      ctx.fillStyle = '#2d7a1a';
      [[0,0],[B,0],[2*B,0],[0,B],[2*B,B],[B,-B]].forEach(([dx,dy]) => ctx.fillRect(tx+dx, ty+dy, B, B));
      ctx.fillStyle = '#3a9a22';
      ctx.fillRect(tx + B, ty + B, B, B);
    });
  }

  _drawMinecraftSky(cw, groundY) {
    const { ctx } = this;
    ctx.fillStyle = '#7ec0e8';
    ctx.fillRect(0, 0, cw, groundY);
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

    const fn = unit.type.drawFn;
    const method = fn ? '_draw' + fn[0].toUpperCase() + fn.slice(1) : null;
    if (method && typeof this[method] === 'function') this[method](unit, size);
    else this._drawGenericUnit(unit, size);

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

  // ── Shared round-cat helper ───────────────────────────────────

  _drawStyledCat(unit, size, o) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size, r = size * 0.92;
    const fl = unit.isKnockedBack;
    const bc = fl ? '#ccc' : o.body, oc = o.outline || '#222';
    ctx.save();
    if (o.glow && !fl) { ctx.shadowBlur = 14; ctx.shadowColor = o.glow; }
    ctx.fillStyle = fl ? '#ccc' : (o.earCol || o.body); ctx.strokeStyle = oc; ctx.lineWidth = 2;
    if (o.ears === 'bat') {
      for (const s of [-1,1]) { ctx.beginPath(); ctx.moveTo(cx+s*r*0.22,cy-r*0.7); ctx.lineTo(cx+s*r*0.55,cy-r*1.55); ctx.lineTo(cx+s*r*0.18,cy-r*1.3); ctx.lineTo(cx+s*r*0.62,cy-r*1.65); ctx.lineTo(cx+s*r*0.72,cy-r*0.6); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    } else {
      for (const s of [-1,1]) { ctx.beginPath(); ctx.moveTo(cx+s*r*0.3,cy-r*0.75); ctx.lineTo(cx+s*r*0.65,cy-r*1.4); ctx.lineTo(cx+s*r*0.78,cy-r*0.65); ctx.closePath(); ctx.fill(); ctx.stroke(); }
    }
    ctx.fillStyle = bc; ctx.strokeStyle = oc; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.shadowBlur = 0;
    if (o.mark && !fl) o.mark(ctx, cx, cy, r, size);
    if (o.eye === 'glowing') {
      ctx.fillStyle = fl ? '#555' : o.eyeCol; ctx.shadowBlur = 8; ctx.shadowColor = o.eyeCol;
      ctx.beginPath(); ctx.ellipse(cx-r*0.27,cy-r*0.05,r*0.13,r*0.1,0,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(cx+r*0.27,cy-r*0.05,r*0.13,r*0.1,0,0,Math.PI*2); ctx.fill();
      ctx.shadowBlur = 0;
    } else if (o.eye === 'wide') {
      ctx.fillStyle = '#fff'; ctx.strokeStyle = oc; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(cx-r*0.27,cy-r*0.05,r*0.15,r*0.18,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx+r*0.27,cy-r*0.05,r*0.15,r*0.18,0,0,Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#111';
      ctx.beginPath(); ctx.arc(cx-r*0.27,cy-r*0.06,r*0.09,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx+r*0.27,cy-r*0.06,r*0.09,0,Math.PI*2); ctx.fill();
    } else {
      ctx.fillStyle = fl ? '#999' : (o.eyeCol || '#111');
      ctx.beginPath(); ctx.arc(cx-r*0.27,cy-r*0.05,r*0.1,0,Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx+r*0.27,cy-r*0.05,r*0.1,0,Math.PI*2); ctx.fill();
    }
    ctx.strokeStyle = oc; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx,cy+r*0.15,r*0.2,0.1,Math.PI-0.1); ctx.stroke();
    if (o.acc && !fl) {
      const a = o.acc;
      if (a.type==='drops') {
        ctx.fillStyle=a.col; for(let i=0;i<3;i++){const ox=(i-1)*r*0.35,ty=cy-r*1.42-Math.abs(ox)*0.5; ctx.beginPath();ctx.arc(cx+ox,ty,r*0.1,0,Math.PI*2);ctx.fill(); ctx.beginPath();ctx.moveTo(cx+ox-r*0.07,ty);ctx.lineTo(cx+ox,ty-r*0.22);ctx.lineTo(cx+ox+r*0.07,ty);ctx.closePath();ctx.fill();}
      } else if (a.type==='flower') {
        ctx.fillStyle=a.col; for(let i=0;i<5;i++){const ag=(i/5)*Math.PI*2;ctx.beginPath();ctx.arc(cx+Math.cos(ag)*r*0.16,cy-r*1.5+Math.sin(ag)*r*0.16,r*0.13,0,Math.PI*2);ctx.fill();}
        ctx.fillStyle='#ffd700';ctx.beginPath();ctx.arc(cx,cy-r*1.5,r*0.09,0,Math.PI*2);ctx.fill();
      } else if (a.type==='bolt') {
        ctx.fillStyle=a.col;ctx.strokeStyle='#f57f17';ctx.lineWidth=1;
        ctx.beginPath();ctx.moveTo(cx+r*0.08,cy-r*1.35);ctx.lineTo(cx-r*0.05,cy-r*1.58);ctx.lineTo(cx+r*0.02,cy-r*1.58);ctx.lineTo(cx-r*0.1,cy-r*1.9);ctx.lineTo(cx+r*0.12,cy-r*1.54);ctx.lineTo(cx+r*0.03,cy-r*1.54);ctx.closePath();ctx.fill();ctx.stroke();
      } else if (a.type==='crown') {
        const by=cy-r*1.42;ctx.fillStyle=a.col;ctx.strokeStyle='#c8a000';ctx.lineWidth=1.5;
        ctx.beginPath();ctx.moveTo(cx-r*0.42,by);ctx.lineTo(cx-r*0.42,by-r*0.28);ctx.lineTo(cx-r*0.2,by-r*0.14);ctx.lineTo(cx,by-r*0.3);ctx.lineTo(cx+r*0.2,by-r*0.14);ctx.lineTo(cx+r*0.42,by-r*0.28);ctx.lineTo(cx+r*0.42,by);ctx.closePath();ctx.fill();ctx.stroke();
      }
    }
    const sy=cy+r*0.88;ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.lineWidth=1.8;
    for(let i=0;i<4;i++){const sx=cx-r*0.5+(r/3)*i;ctx.beginPath();ctx.moveTo(sx-5,sy);ctx.lineTo(sx,sy+11);ctx.lineTo(sx+5,sy);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.restore();
  }

  // ── Row 1: Colorful cats ──────────────────────────────────────

  _drawAquaCat(unit, size)    { this._drawStyledCat(unit, size, {body:'#64b5f6',outline:'#1565c0',glow:'#29b6f6',acc:{type:'drops',col:'#29b6f6'}}); }
  _drawNatureCat(unit, size)  { this._drawStyledCat(unit, size, {body:'#81c784',outline:'#2e7d32',glow:'#4caf50',acc:{type:'flower',col:'#ffcc02'}}); }
  _drawThunderCat(unit, size) { this._drawStyledCat(unit, size, {body:'#fdd835',outline:'#f57f17',glow:'#ffee58',eye:'glowing',eyeCol:'#1565c0',acc:{type:'bolt',col:'#fff176'},mark:(ctx,cx,cy,r)=>{ctx.strokeStyle='#e65100';ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(cx+r*0.05,cy-r*0.08);ctx.lineTo(cx-r*0.1,cy+r*0.2);ctx.lineTo(cx+r*0.04,cy+r*0.12);ctx.lineTo(cx-r*0.05,cy+r*0.35);ctx.stroke();}}); }
  _drawRoseCat(unit, size)    { this._drawStyledCat(unit, size, {body:'#ce93d8',earCol:'#f48fb1',outline:'#7b1fa2',glow:'#ab47bc',acc:{type:'flower',col:'#e91e63'}}); }
  _drawPetalCat(unit, size)   { this._drawStyledCat(unit, size, {body:'#f8bbd0',earCol:'#f48fb1',outline:'#880e4f',glow:'#f48fb1',acc:{type:'crown',col:'#f06292'}}); }
  _drawBatCat(unit, size)     { this._drawStyledCat(unit, size, {body:'#6a1b9a',outline:'#1a0030',ears:'bat',glow:'#9c27b0',eye:'glowing',eyeCol:'#ea00ff'}); }
  _drawSpiritCat(unit, size)  { this._drawStyledCat(unit, size, {body:'#b3e5fc',outline:'#4fc3f7',glow:'#e1f5fe',eye:'glowing',eyeCol:'#4fc3f7',mark:(ctx,cx,cy,r)=>{ctx.fillStyle='rgba(255,255,255,0.4)';ctx.beginPath();ctx.ellipse(cx,cy,r*0.6,r*0.45,0,0,Math.PI*2);ctx.fill();}}); }
  _drawDollCat(unit, size)    { this._drawStyledCat(unit, size, {body:'#fff9c4',outline:'#bdbdbd',eye:'wide'}); }
  _drawFrogCat(unit, size)    { this._drawStyledCat(unit, size, {body:'#aed581',earCol:'#8bc34a',outline:'#33691e',glow:'#8bc34a',mark:(ctx,cx,cy,r)=>{ctx.fillStyle='#c5e1a5';ctx.beginPath();ctx.ellipse(cx,cy+r*0.12,r*0.52,r*0.32,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#33691e';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx,cy+r*0.38,r*0.26,0,Math.PI);ctx.stroke();}}); }
  _drawPupCat(unit, size)     { this._drawStyledCat(unit, size, {body:'#ffe0b2',earCol:'#ffccbc',outline:'#795548',mark:(ctx,cx,cy,r)=>{ctx.fillStyle='#ffccbc';ctx.beginPath();ctx.ellipse(cx,cy+r*0.1,r*0.35,r*0.25,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#795548';ctx.beginPath();ctx.arc(cx-r*0.08,cy+r*0.08,3.5,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(cx+r*0.08,cy+r*0.08,3.5,0,Math.PI*2);ctx.fill();}}); }

  // ── Row 1: Pixel Cat & Muscle Cat (custom) ────────────────────

  _drawPixelCat(unit, size) {
    const { ctx } = this;
    const cx=unit.x, cy=unit.y-size, r=size*0.92, fl=unit.isKnockedBack;
    const bc=fl?'#ccc':'#ff7043', oc='#bf360c';
    ctx.save();
    for(const s of[-1,1]){ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx+s*r*0.3,cy-r*0.75);ctx.lineTo(cx+s*r*0.65,cy-r*1.4);ctx.lineTo(cx+s*r*0.78,cy-r*0.65);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    if(!fl){const ps=size*0.14;ctx.fillStyle='rgba(0,0,0,0.12)';for(let px=-3;px<=3;px++)for(let py=-3;py<=3;py++){if(px*px+py*py>9)continue;if((px+py)%2===0)ctx.fillRect(cx+px*ps-ps/2,cy+py*ps-ps/2,ps,ps);}}
    ctx.fillStyle=fl?'#999':'#111';ctx.beginPath();ctx.arc(cx-r*0.27,cy-r*0.05,r*0.1,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(cx+r*0.27,cy-r*0.05,r*0.1,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=oc;ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy+r*0.15,r*0.2,0.1,Math.PI-0.1);ctx.stroke();
    const sy=cy+r*0.88;ctx.lineWidth=1.8;for(let i=0;i<4;i++){const sx=cx-r*0.5+(r/3)*i;ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.beginPath();ctx.moveTo(sx-5,sy);ctx.lineTo(sx,sy+11);ctx.lineTo(sx+5,sy);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.restore();
  }

  _drawMuscleCat(unit, size) {
    const { ctx } = this;
    const cx=unit.x, cy=unit.y-size, r=size*0.95, fl=unit.isKnockedBack;
    const bc=fl?'#ccc':'#ff8f00', oc='#e65100';
    ctx.save();
    ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.lineWidth=2;
    for(const s of[-1,1]){ctx.beginPath();ctx.ellipse(cx+s*(r*0.95+r*0.35),cy-r*0.1,r*0.38,r*0.28,s*0.3,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(cx+s*(r*0.95+r*0.72),cy-r*0.05,r*0.25,r*0.22,0,0,Math.PI*2);ctx.fill();ctx.stroke();}
    for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(cx+s*r*0.3,cy-r*0.75);ctx.lineTo(cx+s*r*0.65,cy-r*1.35);ctx.lineTo(cx+s*r*0.78,cy-r*0.65);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle=fl?'#999':'#111';ctx.beginPath();ctx.arc(cx-r*0.27,cy-r*0.05,r*0.1,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(cx+r*0.27,cy-r*0.05,r*0.1,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=oc;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(cx-r*0.4,cy-r*0.2);ctx.lineTo(cx-r*0.14,cy-r*0.12);ctx.stroke();ctx.beginPath();ctx.moveTo(cx+r*0.4,cy-r*0.2);ctx.lineTo(cx+r*0.14,cy-r*0.12);ctx.stroke();
    ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy+r*0.15,r*0.2,0.1,Math.PI-0.1);ctx.stroke();
    const sy=cy+r*0.88;ctx.lineWidth=1.8;for(let i=0;i<4;i++){const sx=cx-r*0.5+(r/3)*i;ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.beginPath();ctx.moveTo(sx-5,sy);ctx.lineTo(sx,sy+11);ctx.lineTo(sx+5,sy);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.restore();
  }

  // ── Row 2: Anime B&W cats ─────────────────────────────────────

  _drawSamuraiCat(unit, size) {
    const { ctx } = this;
    const cx=unit.x, cy=unit.y, fl=unit.isKnockedBack;
    const skin=fl?'#ddd':'#eceff1', dark=fl?'#aaa':'#37474f', dir=unit.side==='player'?1:-1;
    ctx.save();
    // Legs
    ctx.strokeStyle=dark;ctx.lineWidth=size*0.2;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(cx-size*0.14,cy-size*0.82);ctx.lineTo(cx-size*0.18,cy-size*0.08);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx+size*0.14,cy-size*0.82);ctx.lineTo(cx+size*0.18,cy-size*0.08);ctx.stroke();
    // Armor body
    ctx.fillStyle=fl?'#ccc':'#b0bec5';ctx.strokeStyle=dark;ctx.lineWidth=1.8;
    ctx.beginPath();ctx.ellipse(cx,cy-size*1.22,size*0.32,size*0.45,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    // Armor lines
    if(!fl){ctx.strokeStyle='#546e7a';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cx-size*0.2,cy-size*1.52);ctx.lineTo(cx-size*0.2,cy-size*0.9);ctx.stroke();ctx.beginPath();ctx.moveTo(cx+size*0.2,cy-size*1.52);ctx.lineTo(cx+size*0.2,cy-size*0.9);ctx.stroke();}
    // Arms + sword
    ctx.strokeStyle=dark;ctx.lineWidth=size*0.17;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(cx-size*0.28,cy-size*1.52);ctx.lineTo(cx-size*0.5,cy-size*0.95);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx+size*0.28,cy-size*1.52);ctx.lineTo(cx+size*0.55,cy-size*0.95);ctx.stroke();
    // Sword
    if(!fl){ctx.strokeStyle='#b0bec5';ctx.lineWidth=4;ctx.lineCap='square';ctx.beginPath();ctx.moveTo(cx+dir*size*0.55,cy-size*0.92);ctx.lineTo(cx+dir*size*0.55,cy-size*1.9);ctx.stroke();ctx.fillStyle='#ffd700';ctx.beginPath();ctx.ellipse(cx+dir*size*0.55,cy-size*0.92,size*0.1,size*0.05,0,0,Math.PI*2);ctx.fill();}
    ctx.lineCap='butt';
    // Neck + head
    ctx.fillStyle=skin;ctx.strokeStyle=dark;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,cy-size*1.7,size*0.11,size*0.17,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,cy-size*2.05,size*0.38,size*0.44,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    // Cat ears
    for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(cx+s*size*0.18,cy-size*2.38);ctx.lineTo(cx+s*size*0.42,cy-size*2.65);ctx.lineTo(cx+s*size*0.37,cy-size*2.28);ctx.closePath();ctx.fill();ctx.stroke();}
    // Eyes + mouth
    ctx.fillStyle=fl?'#999':'#263238';ctx.beginPath();ctx.arc(cx-size*0.14,cy-size*2.07,size*0.07,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(cx+size*0.14,cy-size*2.07,size*0.07,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=dark;ctx.lineWidth=1.2;ctx.beginPath();ctx.arc(cx,cy-size*1.88,size*0.1,0.2,Math.PI-0.2);ctx.stroke();
    ctx.restore();
  }

  _drawMummyCat(unit, size) {
    const { ctx } = this;
    const cx=unit.x, cy=unit.y-size, r=size*0.95, fl=unit.isKnockedBack;
    const bc=fl?'#ddd':'#f5f5dc', oc='#9e9e9e';
    ctx.save();
    for(const s of[-1,1]){ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx+s*r*0.3,cy-r*0.75);ctx.lineTo(cx+s*r*0.65,cy-r*1.4);ctx.lineTo(cx+s*r*0.78,cy-r*0.65);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    if(!fl){ctx.strokeStyle='#bdbdbd';ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.arc(cx,cy,r*0.85,-Math.PI*0.7,-Math.PI*0.1);ctx.stroke();ctx.beginPath();ctx.arc(cx,cy,r*0.65,-Math.PI*0.45,Math.PI*0.35);ctx.stroke();ctx.beginPath();ctx.arc(cx,cy,r*0.45,-Math.PI*0.75,Math.PI*0.5);ctx.stroke();ctx.beginPath();ctx.moveTo(cx-r*0.42,cy-r*0.55);ctx.lineTo(cx+r*0.35,cy-r*0.35);ctx.stroke();ctx.beginPath();ctx.moveTo(cx-r*0.3,cy+r*0.1);ctx.lineTo(cx+r*0.5,cy+r*0.32);ctx.stroke();ctx.lineCap='butt';}
    ctx.fillStyle=fl?'#bbb':'#ef5350';ctx.beginPath();ctx.arc(cx-r*0.2,cy-r*0.08,r*0.11,0,Math.PI*2);ctx.fill();ctx.fillStyle='#b71c1c';ctx.beginPath();ctx.arc(cx-r*0.2,cy-r*0.08,r*0.06,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=oc;ctx.lineWidth=5;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx+r*0.08,cy-r*0.16);ctx.lineTo(cx+r*0.42,cy-r*0.05);ctx.stroke();ctx.lineCap='butt';
    const sy=cy+r*0.88;ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.lineWidth=1.8;for(let i=0;i<4;i++){const sx=cx-r*0.5+(r/3)*i;ctx.beginPath();ctx.moveTo(sx-5,sy);ctx.lineTo(sx,sy+11);ctx.lineTo(sx+5,sy);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.restore();
  }

  _drawWolfCat(unit, size) {
    const { ctx } = this;
    const cx=unit.x, cy=unit.y-size, r=size*0.92, fl=unit.isKnockedBack;
    const bc=fl?'#ccc':'#90a4ae', oc='#37474f';
    ctx.save();
    ctx.strokeStyle=oc;ctx.lineWidth=2;
    for(const s of[-1,1]){ctx.fillStyle=bc;ctx.beginPath();ctx.moveTo(cx+s*r*0.25,cy-r*0.8);ctx.lineTo(cx+s*r*0.55,cy-r*1.55);ctx.lineTo(cx+s*r*0.72,cy-r*0.72);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle=fl?'#ddd':'#ef9a9a';ctx.beginPath();ctx.moveTo(cx+s*r*0.3,cy-r*0.88);ctx.lineTo(cx+s*r*0.52,cy-r*1.42);ctx.lineTo(cx+s*r*0.64,cy-r*0.82);ctx.closePath();ctx.fill();}
    ctx.fillStyle=bc;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle=fl?'#ddd':'#b0bec5';ctx.strokeStyle=oc;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,cy+r*0.12,r*0.38,r*0.28,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#263238';ctx.beginPath();ctx.ellipse(cx,cy-r*0.08,r*0.1,r*0.07,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle=fl?'#999':'#263238';ctx.beginPath();ctx.arc(cx-r*0.27,cy-r*0.18,r*0.1,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(cx+r*0.27,cy-r*0.18,r*0.1,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=oc;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy+r*0.08);ctx.lineTo(cx-r*0.15,cy+r*0.28);ctx.stroke();ctx.beginPath();ctx.moveTo(cx,cy+r*0.08);ctx.lineTo(cx+r*0.15,cy+r*0.28);ctx.stroke();
    const sy=cy+r*0.88;ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.lineWidth=1.8;for(let i=0;i<4;i++){const sx=cx-r*0.5+(r/3)*i;ctx.beginPath();ctx.moveTo(sx-5,sy);ctx.lineTo(sx,sy+11);ctx.lineTo(sx+5,sy);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.restore();
  }

  _drawBrideCat(unit, size) {
    const { ctx } = this;
    const cx=unit.x, cy=unit.y-size, r=size*0.92, fl=unit.isKnockedBack;
    const bc=fl?'#eee':'#fafafa', oc='#bdbdbd';
    ctx.save();
    if(!fl){ctx.fillStyle='rgba(255,255,255,0.7)';ctx.beginPath();ctx.ellipse(cx,cy-r*1.28,r*0.58,r*0.18,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#e0e0e0';ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(cx-r*0.55,cy-r*1.28);ctx.quadraticCurveTo(cx-r*0.72,cy+r*0.4,cx-r*0.5,cy+r*0.8);ctx.stroke();ctx.beginPath();ctx.moveTo(cx+r*0.55,cy-r*1.28);ctx.quadraticCurveTo(cx+r*0.72,cy+r*0.4,cx+r*0.5,cy+r*0.8);ctx.stroke();ctx.lineCap='butt';}
    ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.lineWidth=2;for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(cx+s*r*0.3,cy-r*0.75);ctx.lineTo(cx+s*r*0.65,cy-r*1.35);ctx.lineTo(cx+s*r*0.78,cy-r*0.65);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    if(!fl){ctx.fillStyle='rgba(255,150,150,0.35)';ctx.beginPath();ctx.ellipse(cx-r*0.42,cy+r*0.08,r*0.16,r*0.1,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(cx+r*0.42,cy+r*0.08,r*0.16,r*0.1,0,0,Math.PI*2);ctx.fill();}
    ctx.fillStyle=fl?'#ccc':'#111';ctx.beginPath();ctx.arc(cx-r*0.27,cy-r*0.05,r*0.1,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.arc(cx+r*0.27,cy-r*0.05,r*0.1,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=oc;ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy+r*0.15,r*0.2,0.1,Math.PI-0.1);ctx.stroke();
    const sy=cy+r*0.88;ctx.lineWidth=1.8;for(let i=0;i<4;i++){const sx=cx-r*0.5+(r/3)*i;ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.beginPath();ctx.moveTo(sx-5,sy);ctx.lineTo(sx,sy+11);ctx.lineTo(sx+5,sy);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.restore();
  }

  _drawPilotCat(unit, size) {
    const { ctx } = this;
    const cx=unit.x, cy=unit.y-size, r=size*0.92, fl=unit.isKnockedBack;
    const bc=fl?'#ccc':'#b0bec5', oc='#546e7a';
    ctx.save();
    if(!fl){ctx.fillStyle='#78909c';ctx.strokeStyle=oc;ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy-r*0.2,r*1.04,Math.PI,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#546e7a';ctx.beginPath();ctx.ellipse(cx,cy-r*0.2,r*1.04,r*0.24,0,0,Math.PI*2);ctx.fill();ctx.stroke();}
    ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.lineWidth=2;for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(cx+s*r*0.3,cy-r*0.75);ctx.lineTo(cx+s*r*0.65,cy-r*1.35);ctx.lineTo(cx+s*r*0.78,cy-r*0.65);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.fillStyle='#455a64';ctx.strokeStyle='#263238';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx-r*0.28,cy-r*0.06,r*0.18,r*0.14,0,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.beginPath();ctx.ellipse(cx+r*0.28,cy-r*0.06,r*0.18,r*0.14,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.strokeStyle='#37474f';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx-r*0.1,cy-r*0.06);ctx.lineTo(cx+r*0.1,cy-r*0.06);ctx.stroke();
    ctx.fillStyle='rgba(100,200,255,0.5)';ctx.beginPath();ctx.ellipse(cx-r*0.28,cy-r*0.06,r*0.14,r*0.1,0,0,Math.PI*2);ctx.fill();ctx.beginPath();ctx.ellipse(cx+r*0.28,cy-r*0.06,r*0.14,r*0.1,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=oc;ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy+r*0.2,r*0.2,0.1,Math.PI-0.1);ctx.stroke();
    const sy=cy+r*0.88;ctx.lineWidth=1.8;for(let i=0;i<4;i++){const sx=cx-r*0.5+(r/3)*i;ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.beginPath();ctx.moveTo(sx-5,sy);ctx.lineTo(sx,sy+11);ctx.lineTo(sx+5,sy);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.restore();
  }

  // ── Row 3: Cyber Cat (humanoid) ───────────────────────────────

  _drawCyberCat(unit, size) {
    const { ctx } = this;
    const cx=unit.x, cy=unit.y, fl=unit.isKnockedBack;
    const skin=fl?'#aaa':'#78909c', dark=fl?'#888':'#37474f', glow='#00e5ff';
    const dir=unit.side==='player'?1:-1;
    ctx.save();
    if(!fl){ctx.shadowBlur=10;ctx.shadowColor=glow;}
    ctx.strokeStyle=dark;ctx.lineWidth=size*0.22;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(cx-size*0.14,cy-size*0.82);ctx.lineTo(cx-size*0.18,cy-size*0.08);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx+size*0.14,cy-size*0.82);ctx.lineTo(cx+size*0.18,cy-size*0.08);ctx.stroke();
    ctx.fillStyle=fl?'#aaa':'#546e7a';ctx.strokeStyle=dark;ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(cx,cy-size*1.22,size*0.34,size*0.47,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    if(!fl){ctx.strokeStyle=glow;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cx-size*0.22,cy-size*1.52);ctx.lineTo(cx-size*0.22,cy-size*0.9);ctx.stroke();ctx.beginPath();ctx.moveTo(cx+size*0.22,cy-size*1.52);ctx.lineTo(cx+size*0.22,cy-size*0.9);ctx.stroke();}
    ctx.strokeStyle=dark;ctx.lineWidth=size*0.17;ctx.beginPath();ctx.moveTo(cx-size*0.28,cy-size*1.52);ctx.lineTo(cx-dir*size*0.5,cy-size*0.9);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx+size*0.28,cy-size*1.52);ctx.lineTo(cx+dir*size*0.5,cy-size*0.9);ctx.stroke();ctx.lineCap='butt';
    ctx.fillStyle=skin;ctx.strokeStyle=dark;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,cy-size*1.7,size*0.11,size*0.17,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,cy-size*2.05,size*0.38,size*0.45,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(cx+s*size*0.18,cy-size*2.38);ctx.lineTo(cx+s*size*0.4,cy-size*2.65);ctx.lineTo(cx+s*size*0.36,cy-size*2.28);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.shadowBlur=0;ctx.fillStyle=fl?'#666':glow;ctx.shadowBlur=fl?0:8;ctx.shadowColor=glow;
    ctx.beginPath();ctx.ellipse(cx-size*0.14,cy-size*2.08,size*0.12,size*0.09,0,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(cx+size*0.14,cy-size*2.08,size*0.12,size*0.09,0,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;
    ctx.restore();
  }

  // ── Row 4: Dark cats ──────────────────────────────────────────

  _drawDarkDragonCat(unit, size) {
    const { ctx } = this;
    const cx=unit.x, cy=unit.y-size, r=size, fl=unit.isKnockedBack;
    const bc=fl?'#444':'#1a237e', oc='#0d0d40', glow='#2979ff';
    ctx.save();
    if(!fl){ctx.shadowBlur=12;ctx.shadowColor=glow;}
    // Horns
    ctx.fillStyle=fl?'#555':'#283593';ctx.strokeStyle=oc;ctx.lineWidth=2;
    for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(cx+s*r*0.28,cy-r*0.78);ctx.lineTo(cx+s*r*0.45,cy-r*1.55);ctx.lineTo(cx+s*r*0.6,cy-r*0.72);ctx.closePath();ctx.fill();ctx.stroke();}
    // Wings
    if(!fl){ctx.fillStyle='rgba(26,35,126,0.5)';for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(cx+s*r*0.8,cy-r*0.4);ctx.quadraticCurveTo(cx+s*r*1.8,cy-r*1.2,cx+s*r*1.4,cy+r*0.2);ctx.quadraticCurveTo(cx+s*r*1.0,cy+r*0.3,cx+s*r*0.8,cy-r*0.4);ctx.closePath();ctx.fill();}}
    // Body
    ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.lineWidth=2.5;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    // Scales
    if(!fl){ctx.fillStyle='rgba(41,121,255,0.2)';for(let row=0;row<3;row++)for(let col=0;col<4;col++){const sx=cx-r*0.5+col*r*0.35+(row%2)*r*0.17,sy=cy-r*0.3+row*r*0.3;ctx.beginPath();ctx.arc(sx,sy,r*0.14,Math.PI,Math.PI*2);ctx.fill();}}
    ctx.shadowBlur=0;ctx.fillStyle=fl?'#555':glow;ctx.shadowBlur=fl?0:10;ctx.shadowColor=glow;
    ctx.beginPath();ctx.ellipse(cx-r*0.27,cy-r*0.08,r*0.14,r*0.1,0,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(cx+r*0.27,cy-r*0.08,r*0.14,r*0.1,0,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;ctx.strokeStyle=oc;ctx.lineWidth=2;ctx.beginPath();ctx.arc(cx,cy+r*0.2,r*0.2,0,Math.PI);ctx.stroke();
    const sy=cy+r*0.9;ctx.fillStyle=bc;ctx.strokeStyle=oc;ctx.lineWidth=1.8;for(let i=0;i<4;i++){const sx=cx-r*0.5+(r/3)*i;ctx.beginPath();ctx.moveTo(sx-5,sy);ctx.lineTo(sx,sy+11);ctx.lineTo(sx+5,sy);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.restore();
  }

  _drawStormCat(unit, size) {
    const { ctx } = this;
    const cx=unit.x, cy=unit.y, fl=unit.isKnockedBack;
    const skin=fl?'#555':'#263238', dark='#0d1b2a', glow='#00b0ff';
    const dir=unit.side==='player'?1:-1;
    ctx.save();
    if(!fl){ctx.shadowBlur=14;ctx.shadowColor=glow;}
    ctx.strokeStyle=skin;ctx.lineWidth=size*0.2;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(cx-size*0.14,cy-size*0.82);ctx.lineTo(cx-size*0.18,cy-size*0.08);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx+size*0.14,cy-size*0.82);ctx.lineTo(cx+size*0.18,cy-size*0.08);ctx.stroke();
    ctx.fillStyle=fl?'#444':'#1c313a';ctx.strokeStyle=dark;ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(cx,cy-size*1.22,size*0.3,size*0.44,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    // Lightning streaks on body
    if(!fl){ctx.strokeStyle=glow;ctx.lineWidth=2;ctx.shadowColor=glow;ctx.shadowBlur=8;ctx.beginPath();ctx.moveTo(cx+size*0.1,cy-size*1.55);ctx.lineTo(cx-size*0.08,cy-size*1.2);ctx.lineTo(cx+size*0.05,cy-size*1.2);ctx.lineTo(cx-size*0.1,cy-size*0.85);ctx.stroke();ctx.shadowBlur=0;}
    ctx.strokeStyle=skin;ctx.lineWidth=size*0.17;ctx.beginPath();ctx.moveTo(cx-size*0.24,cy-size*1.52);ctx.lineTo(cx-size*0.52,cy-size*0.95);ctx.stroke();ctx.beginPath();ctx.moveTo(cx+size*0.24,cy-size*1.52);ctx.lineTo(cx+size*0.52,cy-size*0.95);ctx.stroke();ctx.lineCap='butt';
    ctx.fillStyle=fl?'#555':'#37474f';ctx.strokeStyle=dark;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,cy-size*1.7,size*0.11,size*0.16,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,cy-size*2.06,size*0.38,size*0.44,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(cx+s*size*0.18,cy-size*2.38);ctx.lineTo(cx+s*size*0.42,cy-size*2.64);ctx.lineTo(cx+s*size*0.36,cy-size*2.28);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.shadowBlur=0;ctx.fillStyle=fl?'#555':glow;ctx.shadowBlur=fl?0:8;ctx.shadowColor=glow;
    ctx.beginPath();ctx.ellipse(cx-size*0.15,cy-size*2.08,size*0.13,size*0.09,0,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(cx+size*0.15,cy-size*2.08,size*0.13,size*0.09,0,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;ctx.strokeStyle=dark;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(cx-size*0.1,cy-size*1.78);ctx.quadraticCurveTo(cx,cy-size*1.73,cx+size*0.1,cy-size*1.78);ctx.stroke();
    ctx.restore();
  }

  _drawGothicCat(unit, size) {
    const { ctx } = this;
    const cx=unit.x, cy=unit.y, fl=unit.isKnockedBack;
    const skin=fl?'#888':'#fce4ec', dark=fl?'#666':'#212121', glow='#ad1457';
    ctx.save();
    if(!fl){ctx.shadowBlur=8;ctx.shadowColor=glow;}
    ctx.strokeStyle=dark;ctx.lineWidth=size*0.2;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(cx-size*0.14,cy-size*0.82);ctx.lineTo(cx-size*0.2,cy-size*0.08);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx+size*0.14,cy-size*0.82);ctx.lineTo(cx+size*0.2,cy-size*0.08);ctx.stroke();
    ctx.fillStyle=fl?'#777':'#311b1b';ctx.strokeStyle=dark;ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(cx,cy-size*1.22,size*0.3,size*0.43,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    if(!fl){ctx.strokeStyle='#4a148c';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,cy-size*1.22,size*0.3,size*0.43,0,0,Math.PI*2);ctx.stroke();}
    ctx.strokeStyle=dark;ctx.lineWidth=size*0.17;ctx.beginPath();ctx.moveTo(cx-size*0.24,cy-size*1.5);ctx.lineTo(cx-size*0.5,cy-size*0.95);ctx.stroke();ctx.beginPath();ctx.moveTo(cx+size*0.24,cy-size*1.5);ctx.lineTo(cx+size*0.5,cy-size*0.95);ctx.stroke();ctx.lineCap='butt';
    ctx.fillStyle=skin;ctx.strokeStyle=dark;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,cy-size*1.7,size*0.11,size*0.16,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,cy-size*2.05,size*0.38,size*0.44,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    // Gothic bow/ribbon on head
    if(!fl){ctx.fillStyle='#212121';ctx.beginPath();ctx.moveTo(cx-size*0.1,cy-size*2.48);ctx.quadraticCurveTo(cx-size*0.35,cy-size*2.6,cx-size*0.28,cy-size*2.42);ctx.quadraticCurveTo(cx-size*0.35,cy-size*2.3,cx-size*0.1,cy-size*2.48);ctx.fill();ctx.beginPath();ctx.moveTo(cx+size*0.1,cy-size*2.48);ctx.quadraticCurveTo(cx+size*0.35,cy-size*2.6,cx+size*0.28,cy-size*2.42);ctx.quadraticCurveTo(cx+size*0.35,cy-size*2.3,cx+size*0.1,cy-size*2.48);ctx.fill();ctx.beginPath();ctx.arc(cx,cy-size*2.46,size*0.06,0,Math.PI*2);ctx.fill();}
    for(const s of[-1,1]){ctx.fillStyle=skin;ctx.strokeStyle=dark;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx+s*size*0.18,cy-size*2.36);ctx.lineTo(cx+s*size*0.42,cy-size*2.62);ctx.lineTo(cx+s*size*0.36,cy-size*2.26);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.shadowBlur=0;ctx.fillStyle=fl?'#888':glow;ctx.shadowBlur=fl?0:6;ctx.shadowColor=glow;
    ctx.beginPath();ctx.ellipse(cx-size*0.15,cy-size*2.07,size*0.12,size*0.09,0,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(cx+size*0.15,cy-size*2.07,size*0.12,size*0.09,0,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;ctx.strokeStyle=dark;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(cx-size*0.09,cy-size*1.86);ctx.quadraticCurveTo(cx,cy-size*1.81,cx+size*0.09,cy-size*1.86);ctx.stroke();
    ctx.restore();
  }

  _drawAbyssCat(unit, size) { this._drawStyledCat(unit, size, {body:'#1a0035',outline:'#0a001a',glow:'#7c4dff',ears:'bat',eye:'glowing',eyeCol:'#7c4dff',mark:(ctx,cx,cy,r)=>{ctx.fillStyle='rgba(124,77,255,0.2)';ctx.beginPath();ctx.arc(cx,cy,r*0.65,0,Math.PI*2);ctx.fill();}}); }
  _drawShadowCat(unit, size) { this._drawStyledCat(unit, size, {body:'#111',outline:'#000',glow:'rgba(255,255,255,0.3)',eye:'glowing',eyeCol:'#fff',mark:(ctx,cx,cy,r)=>{ctx.fillStyle='rgba(255,255,255,0.08)';ctx.beginPath();ctx.arc(cx,cy,r*0.5,0,Math.PI*2);ctx.fill();}}); }
  _drawNightCat(unit, size) {
    const { ctx } = this;
    const cx=unit.x, cy=unit.y, fl=unit.isKnockedBack;
    const skin=fl?'#555':'#e8eaf6', dark=fl?'#333':'#1a1a3a', glow='#536dfe';
    ctx.save();
    if(!fl){ctx.shadowBlur=12;ctx.shadowColor=glow;}
    ctx.strokeStyle=dark;ctx.lineWidth=size*0.2;ctx.lineCap='round';
    ctx.beginPath();ctx.moveTo(cx-size*0.14,cy-size*0.82);ctx.lineTo(cx-size*0.2,cy-size*0.08);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cx+size*0.14,cy-size*0.82);ctx.lineTo(cx+size*0.2,cy-size*0.08);ctx.stroke();
    ctx.fillStyle=fl?'#444':'#283593';ctx.strokeStyle=dark;ctx.lineWidth=1.8;ctx.beginPath();ctx.ellipse(cx,cy-size*1.22,size*0.3,size*0.43,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.strokeStyle=dark;ctx.lineWidth=size*0.17;ctx.beginPath();ctx.moveTo(cx-size*0.24,cy-size*1.5);ctx.lineTo(cx-size*0.5,cy-size*0.95);ctx.stroke();ctx.beginPath();ctx.moveTo(cx+size*0.24,cy-size*1.5);ctx.lineTo(cx+size*0.5,cy-size*0.95);ctx.stroke();ctx.lineCap='butt';
    ctx.fillStyle=skin;ctx.strokeStyle=dark;ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,cy-size*1.7,size*0.11,size*0.16,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(cx,cy-size*2.05,size*0.38,size*0.44,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    for(const s of[-1,1]){ctx.beginPath();ctx.moveTo(cx+s*size*0.18,cy-size*2.36);ctx.lineTo(cx+s*size*0.42,cy-size*2.62);ctx.lineTo(cx+s*size*0.36,cy-size*2.26);ctx.closePath();ctx.fill();ctx.stroke();}
    ctx.shadowBlur=0;ctx.fillStyle=fl?'#555':glow;ctx.shadowBlur=fl?0:8;ctx.shadowColor=glow;
    ctx.beginPath();ctx.ellipse(cx-size*0.15,cy-size*2.07,size*0.13,size*0.09,0,0,Math.PI*2);ctx.fill();
    ctx.beginPath();ctx.ellipse(cx+size*0.15,cy-size*2.07,size*0.13,size*0.09,0,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;ctx.strokeStyle=dark;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(cx-size*0.09,cy-size*1.86);ctx.quadraticCurveTo(cx,cy-size*1.81,cx+size*0.09,cy-size*1.86);ctx.stroke();
    ctx.restore();
  }

  // ── Axe Cat ──────────────────────────────────────────────────

  _drawAxeCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const rw = size * 1.1, rh = size * 0.88;
    const flash = unit.isKnockedBack;
    const dir   = unit.side === 'player' ? 1 : -1;
    ctx.save();

    // Ears
    ctx.fillStyle = flash ? '#ccc' : '#fff'; ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * rw * 0.45, cy - rh * 0.72);
      ctx.lineTo(cx + s * (rw * 0.45 + rw * 0.22), cy - rh * 0.72 - rh * 0.38);
      ctx.lineTo(cx + s * rw * 0.14, cy - rh * 0.86);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Body
    ctx.fillStyle = flash ? '#eee' : '#fff'; ctx.strokeStyle = '#333'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Axe handle
    const axX = cx + dir * rw * 0.75, axY = cy + rh * 0.1;
    ctx.strokeStyle = '#7a4a10'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(axX, axY + rh * 0.5); ctx.lineTo(axX, axY - rh * 0.85); ctx.stroke();
    // Axe head
    ctx.fillStyle = flash ? '#aaa' : '#b0c4de'; ctx.strokeStyle = '#555'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(axX, axY - rh * 0.85);
    ctx.lineTo(axX + dir * rw * 0.38, axY - rh * 0.62);
    ctx.lineTo(axX + dir * rw * 0.3, axY - rh * 0.2);
    ctx.lineTo(axX, axY - rh * 0.35);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineCap = 'butt';

    // Face
    ctx.fillStyle = '#222';
    const eyeY = cy - rh * 0.12, er = size * 0.1;
    ctx.beginPath(); ctx.arc(cx - rw * 0.26, eyeY, er, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + rw * 0.26, eyeY, er, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#222'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, eyeY + er * 1.5, rw * 0.15, 0.2, Math.PI - 0.2); ctx.stroke();
    const ny = eyeY + er * 0.8;
    for (const ox of [-3, 3, 0]) { ctx.beginPath(); ctx.arc(cx + ox, ny + (ox === 0 ? 4 : 0), 2.2, 0, Math.PI * 2); ctx.fill(); }

    // Paw spikes
    const sy = cy + rh * 0.88;
    ctx.fillStyle = flash ? '#eee' : '#fff'; ctx.strokeStyle = '#333'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      const sx = cx - rw * 0.9 + (rw * 1.8 / 4) * i;
      ctx.beginPath(); ctx.moveTo(sx - 6, sy); ctx.lineTo(sx, sy + 13); ctx.lineTo(sx + 6, sy); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    if (unit.side === 'player' && !flash) {
      ctx.strokeStyle = 'rgba(127,219,255,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rw + 4, rh + 4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // ── Bird Cat ─────────────────────────────────────────────────

  _drawBirdCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 0.8;
    const flash = unit.isKnockedBack;
    const dir   = unit.side === 'player' ? 1 : -1;
    const body  = flash ? '#ddd' : '#fff';
    ctx.save();

    // Wings (behind body)
    ctx.fillStyle = flash ? '#bbb' : '#e8f4ff'; ctx.strokeStyle = '#aac'; ctx.lineWidth = 1.8;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.bezierCurveTo(cx + s * size * 1.4, cy - size * 0.4, cx + s * size * 1.6, cy + size * 0.6, cx + s * size * 0.6, cy + size * 0.5);
      ctx.quadraticCurveTo(cx + s * size * 0.3, cy + size * 0.7, cx, cy + size * 0.4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Body
    ctx.fillStyle = body; ctx.strokeStyle = '#555'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(cx, cy, size * 0.72, size * 0.9, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Ears (small cat ears on top)
    ctx.fillStyle = body; ctx.strokeStyle = '#555'; ctx.lineWidth = 1.8;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.28, cy - size * 0.78);
      ctx.lineTo(cx + s * size * 0.48, cy - size * 1.08);
      ctx.lineTo(cx + s * size * 0.1,  cy - size * 0.9);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Beak
    ctx.fillStyle = '#f5a623';
    ctx.beginPath();
    ctx.moveTo(cx + dir * size * 0.1, cy - size * 0.08);
    ctx.lineTo(cx + dir * size * 0.5, cy);
    ctx.lineTo(cx + dir * size * 0.1, cy + size * 0.1);
    ctx.closePath(); ctx.fill();

    // Eyes
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(cx - size * 0.2, cy - size * 0.2, size * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.2, cy - size * 0.2, size * 0.1, 0, Math.PI * 2); ctx.fill();

    // Feet
    ctx.strokeStyle = '#f5a623'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.moveTo(cx + s * size * 0.22, cy + size * 0.9); ctx.lineTo(cx + s * size * 0.22, cy + size * 1.18); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + s * size * 0.22, cy + size * 1.18); ctx.lineTo(cx + s * (size * 0.22 + 10), cy + size * 1.18 - 4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + s * size * 0.22, cy + size * 1.18); ctx.lineTo(cx + s * (size * 0.22 - 6), cy + size * 1.18 - 5); ctx.stroke();
    }
    ctx.lineCap = 'butt';

    if (unit.side === 'player' && !flash) {
      ctx.strokeStyle = 'rgba(127,219,255,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, size * 0.76, size * 0.94, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // ── Fish Cat ─────────────────────────────────────────────────

  _drawFishCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    const dir   = unit.side === 'player' ? 1 : -1;
    const body  = flash ? '#cce' : '#d0e8ff';
    ctx.save();

    // Tail fin
    ctx.fillStyle = flash ? '#aac' : '#a0c8f0'; ctx.strokeStyle = '#336'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(cx - dir * size * 0.9, cy);
    ctx.lineTo(cx - dir * size * 1.6, cy - size * 0.5);
    ctx.lineTo(cx - dir * size * 1.55, cy + size * 0.5);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Body
    ctx.fillStyle = body; ctx.strokeStyle = '#336'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, size * 1.15, size * 0.82, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Dorsal fin
    ctx.fillStyle = flash ? '#aac' : '#a0c8f0'; ctx.strokeStyle = '#336'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.3, cy - size * 0.8);
    ctx.lineTo(cx, cy - size * 1.4);
    ctx.lineTo(cx + size * 0.3, cy - size * 0.8);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Mouth (open, facing direction of travel)
    ctx.fillStyle = '#ffaaaa'; ctx.strokeStyle = '#336'; ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(cx + dir * size * 0.85, cy + size * 0.05, size * 0.28, -Math.PI * 0.2, Math.PI * 0.4);
    ctx.lineTo(cx + dir * size * 0.85, cy + size * 0.05);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Teeth
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 3; i++) {
      const tx = cx + dir * (size * 0.72 + i * 8);
      ctx.beginPath(); ctx.moveTo(tx, cy - size * 0.06); ctx.lineTo(tx + 4, cy + size * 0.1); ctx.lineTo(tx + 8, cy - size * 0.06); ctx.closePath(); ctx.fill();
    }

    // Eyes
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(cx + dir * size * 0.55, cy - size * 0.25, size * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + dir * size * 0.59, cy - size * 0.29, size * 0.04, 0, Math.PI * 2); ctx.fill();

    if (unit.side === 'player' && !flash) {
      ctx.strokeStyle = 'rgba(127,219,255,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, size * 1.19, size * 0.86, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // ── Lion Cat ─────────────────────────────────────────────────

  _drawLionCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();

    // Mane (large golden halo behind head)
    const maneR = size * 1.25;
    if (!flash) { ctx.shadowBlur = 12; ctx.shadowColor = '#f5a623'; }
    const mg = ctx.createRadialGradient(cx, cy - size * 0.1, maneR * 0.3, cx, cy - size * 0.1, maneR);
    mg.addColorStop(0, '#ffd700'); mg.addColorStop(1, '#b8860b');
    ctx.fillStyle = flash ? '#aa8800' : mg;
    ctx.beginPath(); ctx.arc(cx, cy - size * 0.1, maneR, 0, Math.PI * 2); ctx.fill();
    ctx.shadowBlur = 0;

    // Mane texture (rays)
    if (!flash) {
      ctx.strokeStyle = 'rgba(180,120,0,0.4)'; ctx.lineWidth = 3;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * maneR * 0.5, cy - size * 0.1 + Math.sin(a) * maneR * 0.5);
        ctx.lineTo(cx + Math.cos(a) * maneR * 0.9, cy - size * 0.1 + Math.sin(a) * maneR * 0.9);
        ctx.stroke();
      }
    }

    // Body
    const rw = size * 1.0, rh = size * 0.85;
    ctx.fillStyle = flash ? '#eee' : '#fff'; ctx.strokeStyle = '#555'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Ears (poking above mane)
    ctx.fillStyle = flash ? '#ccc' : '#fff'; ctx.strokeStyle = '#555'; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * rw * 0.4, cy - rh * 0.72);
      ctx.lineTo(cx + s * (rw * 0.4 + 16), cy - rh * 0.72 - 20);
      ctx.lineTo(cx + s * rw * 0.12, cy - rh * 0.88);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Face
    ctx.fillStyle = '#333';
    const eyeY = cy - rh * 0.12, er = size * 0.11;
    ctx.beginPath(); ctx.arc(cx - rw * 0.25, eyeY, er, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + rw * 0.25, eyeY, er, 0, Math.PI * 2); ctx.fill();
    const ny = eyeY + er;
    for (const ox of [-4, 4, 0]) { ctx.beginPath(); ctx.arc(cx + ox, ny + (ox === 0 ? 5 : 0), 2.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, ny + 2, rw * 0.18, 0.15, Math.PI - 0.15); ctx.stroke();

    // Paw spikes
    const spY = cy + rh * 0.88;
    ctx.fillStyle = flash ? '#eee' : '#fff'; ctx.strokeStyle = '#555'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      const sx = cx - rw * 0.9 + (rw * 1.8 / 4) * i;
      ctx.beginPath(); ctx.moveTo(sx - 6, spY); ctx.lineTo(sx, spY + 13); ctx.lineTo(sx + 6, spY); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    if (unit.side === 'player' && !flash) {
      ctx.strokeStyle = 'rgba(255,215,0,0.5)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rw + 5, rh + 5, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // ── Titan Kitty Cat ──────────────────────────────────────────

  _drawTitanKittyCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y;  // feet anchor
    const flash = unit.isKnockedBack;
    const body  = flash ? '#ccc' : '#f0f0f0';
    const dark  = '#444';
    ctx.save();

    // Legs — thick pillars
    ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.rect(cx + s * size * 0.1, cy - size * 0.7, size * 0.4, size * 0.7);
      ctx.fill(); ctx.stroke();
    }

    // Body — wide rectangle
    const bx = cx - size * 0.85, by = cy - size * 2.1, bw = size * 1.7, bh = size * 1.4;
    ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(bx, by, bw, bh, 8); ctx.fill(); ctx.stroke();

    // Arms
    ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.rect(cx + s * size * 0.85, cy - size * 2.0, size * 0.42, size * 1.1);
      ctx.fill(); ctx.stroke();
      // Paw
      ctx.beginPath();
      ctx.ellipse(cx + s * (size * 0.85 + size * 0.21), cy - size * 0.88, size * 0.28, size * 0.22, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Head — big square-ish
    const hcx = cx, hcy = cy - size * 2.5, hr = size * 0.7;
    ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(hcx - hr, hcy - hr * 0.9, hr * 2, hr * 1.8, 10); ctx.fill(); ctx.stroke();

    // Ears
    ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(hcx + s * hr * 0.38, hcy - hr * 0.9);
      ctx.lineTo(hcx + s * (hr * 0.38 + 18), hcy - hr * 0.9 - 22);
      ctx.lineTo(hcx + s * hr * 0.72, hcy - hr * 0.9);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Face
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(hcx - hr * 0.3, hcy - hr * 0.1, size * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(hcx + hr * 0.3, hcy - hr * 0.1, size * 0.1, 0, Math.PI * 2); ctx.fill();
    // Stern mouth
    ctx.strokeStyle = '#222'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(hcx - hr * 0.28, hcy + hr * 0.25); ctx.lineTo(hcx + hr * 0.28, hcy + hr * 0.25); ctx.stroke();

    // Belly stripe
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 1.4, size * 0.4, size * 0.55, 0, 0, Math.PI * 2); ctx.fill();

    // Paw spikes on feet
    ctx.fillStyle = body; ctx.strokeStyle = dark; ctx.lineWidth = 1.8;
    for (let i = 0; i < 6; i++) {
      const sx = cx - size * 0.9 + (size * 1.8 / 5) * i;
      ctx.beginPath(); ctx.moveTo(sx - 6, cy); ctx.lineTo(sx, cy + 14); ctx.lineTo(sx + 6, cy); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    if (unit.side === 'player' && !flash) {
      ctx.strokeStyle = 'rgba(127,219,255,0.4)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.roundRect(cx - size, cy - size * 3.4, size * 2, size * 3.4, 12); ctx.stroke();
    }
    ctx.restore();
  }

  // ── Shield Cat (Meatshield) ──────────────────────────────────

  _drawShieldCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const rw = size * 1.0, rh = size * 0.85;
    const flash = unit.isKnockedBack;
    const dir   = unit.side === 'player' ? 1 : -1;
    ctx.save();

    // Shield (drawn in front)
    const sx = cx + dir * rw * 0.55, sy = cy + rh * 0.1;
    ctx.fillStyle   = flash ? '#aaa' : '#5c7a9e';
    ctx.strokeStyle = '#222'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(sx, sy - rh * 0.85);
    ctx.lineTo(sx + dir * rw * 0.55, sy - rh * 0.55);
    ctx.lineTo(sx + dir * rw * 0.55, sy + rh * 0.45);
    ctx.lineTo(sx, sy + rh * 0.75);
    ctx.lineTo(sx - dir * rw * 0.0, sy + rh * 0.75);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Shield emblem
    ctx.strokeStyle = flash ? '#888' : '#7fb3d3'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx + dir * rw * 0.28, sy - rh * 0.3); ctx.lineTo(sx + dir * rw * 0.28, sy + rh * 0.45); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx + dir * rw * 0.06, sy + rh * 0.08); ctx.lineTo(sx + dir * rw * 0.5, sy + rh * 0.08); ctx.stroke();

    // Ears
    ctx.fillStyle = flash ? '#ccc' : '#fff'; ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * rw * 0.45, cy - rh * 0.7);
      ctx.lineTo(cx + s * (rw * 0.45 + rw * 0.2), cy - rh * 0.7 - rh * 0.36);
      ctx.lineTo(cx + s * rw * 0.14, cy - rh * 0.84);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // Body
    ctx.fillStyle = flash ? '#eee' : '#fff'; ctx.strokeStyle = '#333'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Face — determined look
    ctx.fillStyle = '#222';
    const eyeY = cy - rh * 0.12, er = size * 0.09;
    // Slanted eyebrows
    ctx.lineWidth = 2; ctx.strokeStyle = '#222';
    ctx.beginPath(); ctx.moveTo(cx - rw * 0.35, eyeY - er * 2.2); ctx.lineTo(cx - rw * 0.14, eyeY - er * 1.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + rw * 0.14, eyeY - er * 1.4); ctx.lineTo(cx + rw * 0.35, eyeY - er * 2.2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx - rw * 0.26, eyeY, er, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + rw * 0.26, eyeY, er, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cx - rw * 0.12, eyeY + er * 2.5); ctx.lineTo(cx + rw * 0.12, eyeY + er * 2.5); ctx.stroke();

    // Paw spikes
    const sy2 = cy + rh * 0.88;
    ctx.fillStyle = flash ? '#eee' : '#fff'; ctx.strokeStyle = '#333'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      const px = cx - rw * 0.9 + (rw * 1.8 / 4) * i;
      ctx.beginPath(); ctx.moveTo(px - 6, sy2); ctx.lineTo(px, sy2 + 12); ctx.lineTo(px + 6, sy2); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    if (unit.side === 'player' && !flash) {
      ctx.strokeStyle = 'rgba(127,219,255,0.4)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rw + 4, rh + 4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // ── Ninja Cat (Rusher) ────────────────────────────────────────

  _drawNinjaCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const rw = size * 1.05, rh = size * 0.88;
    const flash = unit.isKnockedBack;
    const dir   = unit.side === 'player' ? 1 : -1;
    const body  = flash ? '#555' : '#1c2833';
    ctx.save();

    // Speed lines behind body
    if (!flash) {
      ctx.strokeStyle = 'rgba(255,255,255,0.15)'; ctx.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const ly = cy - rh * 0.5 + i * rh * 0.35;
        ctx.beginPath(); ctx.moveTo(cx - dir * rw * 1.2, ly); ctx.lineTo(cx - dir * rw * 2.4, ly); ctx.stroke();
      }
    }

    // Headband over ears — drawn before body
    ctx.fillStyle = flash ? '#555' : '#c0392b';
    ctx.beginPath(); ctx.ellipse(cx, cy - rh * 0.55, rw * 1.05, rh * 0.28, 0, 0, Math.PI * 2); ctx.fill();

    // Ears (dark)
    ctx.fillStyle = body; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.8;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * rw * 0.45, cy - rh * 0.7);
      ctx.lineTo(cx + s * (rw * 0.45 + rw * 0.2), cy - rh * 0.7 - rh * 0.36);
      ctx.lineTo(cx + s * rw * 0.14, cy - rh * 0.84);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Body
    ctx.fillStyle = body; ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Mask covering lower face
    ctx.fillStyle = flash ? '#444' : '#2c3e50';
    ctx.beginPath(); ctx.ellipse(cx, cy + rh * 0.1, rw * 0.7, rh * 0.48, 0, 0, Math.PI * 2); ctx.fill();

    // Eyes — glowing white slits
    ctx.fillStyle = flash ? '#888' : '#fff';
    ctx.beginPath(); ctx.ellipse(cx - rw * 0.24, cy - rh * 0.12, size * 0.12, size * 0.06, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + rw * 0.24, cy - rh * 0.12, size * 0.12, size * 0.06, 0, 0, Math.PI * 2); ctx.fill();

    // Shuriken in forward hand
    const shrX = cx + dir * rw * 1.1, shrY = cy - rh * 0.05;
    ctx.fillStyle = flash ? '#888' : '#bdc3c7'; ctx.strokeStyle = '#555'; ctx.lineWidth = 1;
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(shrX, shrY);
      ctx.lineTo(shrX + Math.cos(a) * size * 0.45, shrY + Math.sin(a) * size * 0.45);
      ctx.lineTo(shrX + Math.cos(a + 0.5) * size * 0.2, shrY + Math.sin(a + 0.5) * size * 0.2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Paw spikes
    const spY = cy + rh * 0.88;
    ctx.fillStyle = body; ctx.strokeStyle = '#000'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      const px = cx - rw * 0.9 + (rw * 1.8 / 4) * i;
      ctx.beginPath(); ctx.moveTo(px - 5, spY); ctx.lineTo(px, spY + 12); ctx.lineTo(px + 5, spY); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    if (unit.side === 'player' && !flash) {
      ctx.strokeStyle = 'rgba(200,0,0,0.4)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rw + 4, rh + 4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // ── Dragon Cat ───────────────────────────────────────────────

  _drawDragonCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const rw = size * 1.1, rh = size * 0.9;
    const flash = unit.isKnockedBack;
    const dir   = unit.side === 'player' ? 1 : -1;
    ctx.save();

    if (!flash) { ctx.shadowBlur = 10; ctx.shadowColor = '#ff4400'; }

    // Wings (behind body)
    ctx.fillStyle = flash ? '#884444' : '#c62828';
    ctx.strokeStyle = '#7b0000'; ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * rw * 0.6, cy - rh * 0.3);
      ctx.bezierCurveTo(cx + s * rw * 1.8, cy - rh * 1.2, cx + s * rw * 2.0, cy + rh * 0.2, cx + s * rw * 0.8, cy + rh * 0.3);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Wing ribs
      ctx.strokeStyle = '#7b0000'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(cx + s * rw * 0.65, cy - rh * 0.25); ctx.lineTo(cx + s * rw * 1.5, cy - rh * 0.7); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + s * rw * 0.7, cy);              ctx.lineTo(cx + s * rw * 1.6, cy - rh * 0.1); ctx.stroke();
      ctx.strokeStyle = '#222';
    }
    ctx.shadowBlur = 0;

    // Horns
    ctx.fillStyle = flash ? '#888' : '#ff6f00'; ctx.strokeStyle = '#444'; ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * rw * 0.28, cy - rh * 0.8);
      ctx.lineTo(cx + s * rw * 0.42, cy - rh * 1.25);
      ctx.lineTo(cx + s * rw * 0.5,  cy - rh * 0.82);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Body
    ctx.fillStyle = flash ? '#aa4444' : '#e53935'; ctx.strokeStyle = '#7b0000'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Belly scales
    ctx.fillStyle = flash ? '#cc6666' : '#ff7043';
    ctx.beginPath(); ctx.ellipse(cx, cy + rh * 0.15, rw * 0.52, rh * 0.6, 0, 0, Math.PI * 2); ctx.fill();

    // Eyes — reptilian vertical slits
    ctx.fillStyle = flash ? '#aa0' : '#ffd700';
    ctx.beginPath(); ctx.ellipse(cx - rw * 0.26, cy - rh * 0.12, size * 0.13, size * 0.13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + rw * 0.26, cy - rh * 0.12, size * 0.13, size * 0.13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath(); ctx.ellipse(cx - rw * 0.26, cy - rh * 0.12, size * 0.04, size * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + rw * 0.26, cy - rh * 0.12, size * 0.04, size * 0.1, 0, 0, Math.PI * 2); ctx.fill();

    // Fangs
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#aaa'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx + dir * rw * 0.18, cy + rh * 0.2); ctx.lineTo(cx + dir * rw * 0.28, cy + rh * 0.42); ctx.lineTo(cx + dir * rw * 0.1, cy + rh * 0.2); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + dir * rw * 0.34, cy + rh * 0.18); ctx.lineTo(cx + dir * rw * 0.44, cy + rh * 0.38); ctx.lineTo(cx + dir * rw * 0.28, cy + rh * 0.18); ctx.closePath(); ctx.fill(); ctx.stroke();

    // Paw spikes
    const spY = cy + rh * 0.9;
    ctx.fillStyle = flash ? '#aa4444' : '#e53935'; ctx.strokeStyle = '#7b0000'; ctx.lineWidth = 1.8;
    for (let i = 0; i < 5; i++) {
      const px = cx - rw * 0.9 + (rw * 1.8 / 4) * i;
      ctx.beginPath(); ctx.moveTo(px - 6, spY); ctx.lineTo(px, spY + 14); ctx.lineTo(px + 6, spY); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    if (unit.side === 'player' && !flash) {
      ctx.shadowBlur = 8; ctx.shadowColor = '#ff4400';
      ctx.strokeStyle = 'rgba(255,68,0,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rw + 4, rh + 4, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  // ── Valkyrie Cat (Sniper / Angel) ─────────────────────────────

  _drawValkyrieCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const rw = size * 1.0, rh = size * 0.86;
    const flash = unit.isKnockedBack;
    const dir   = unit.side === 'player' ? 1 : -1;
    ctx.save();

    if (!flash) { ctx.shadowBlur = 14; ctx.shadowColor = '#fff9c4'; }

    // Halo
    ctx.strokeStyle = flash ? '#aaa' : '#ffd700'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy - rh * 1.08, rw * 0.44, rh * 0.12, 0, 0, Math.PI * 2); ctx.stroke();

    // Wings
    ctx.fillStyle = flash ? '#ddd' : '#fffde7'; ctx.strokeStyle = '#bca040'; ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * rw * 0.5, cy - rh * 0.5);
      ctx.bezierCurveTo(cx + s * rw * 1.9, cy - rh * 1.1, cx + s * rw * 2.1, cy + rh * 0.3, cx + s * rw * 0.7, cy + rh * 0.2);
      ctx.quadraticCurveTo(cx + s * rw * 0.9, cy - rh * 0.1, cx + s * rw * 0.5, cy - rh * 0.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Feather lines
      ctx.strokeStyle = '#bca040'; ctx.lineWidth = 1;
      for (let f = 0; f < 3; f++) {
        const fx = cx + s * (rw * 0.8 + f * rw * 0.3), fy = cy - rh * 0.4 + f * rh * 0.25;
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + s * rw * 0.4, fy - rh * 0.22); ctx.stroke();
      }
    }
    ctx.shadowBlur = 0;

    // Spear
    const spX = cx + dir * rw * 0.6;
    ctx.strokeStyle = '#bca040'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(spX, cy + rh * 0.8); ctx.lineTo(spX + dir * rw * 0.3, cy - rh * 1.5); ctx.stroke();
    ctx.fillStyle = flash ? '#ccc' : '#ffd700'; ctx.strokeStyle = '#8a6800'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(spX + dir * rw * 0.3, cy - rh * 1.5);
    ctx.lineTo(spX + dir * rw * 0.48, cy - rh * 1.15);
    ctx.lineTo(spX + dir * rw * 0.24, cy - rh * 1.1);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineCap = 'butt';

    // Ears
    ctx.fillStyle = flash ? '#ddd' : '#fffde7'; ctx.strokeStyle = '#888'; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * rw * 0.42, cy - rh * 0.72);
      ctx.lineTo(cx + s * (rw * 0.42 + rw * 0.2), cy - rh * 0.72 - rh * 0.34);
      ctx.lineTo(cx + s * rw * 0.14, cy - rh * 0.86);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Body
    ctx.fillStyle = flash ? '#ddd' : '#fffde7'; ctx.strokeStyle = '#aaa'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Face — serene
    ctx.fillStyle = '#555';
    const eyeY = cy - rh * 0.12, er = size * 0.09;
    ctx.beginPath(); ctx.arc(cx - rw * 0.25, eyeY, er, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + rw * 0.25, eyeY, er, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#555'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, eyeY + er * 1.8, rw * 0.16, 0.2, Math.PI - 0.2); ctx.stroke();

    // Paw spikes (golden)
    const spkY = cy + rh * 0.88;
    ctx.fillStyle = flash ? '#ddd' : '#fffde7'; ctx.strokeStyle = '#aaa'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 5; i++) {
      const px = cx - rw * 0.9 + (rw * 1.8 / 4) * i;
      ctx.beginPath(); ctx.moveTo(px - 6, spkY); ctx.lineTo(px, spkY + 12); ctx.lineTo(px + 6, spkY); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    if (unit.side === 'player' && !flash) {
      ctx.shadowBlur = 10; ctx.shadowColor = '#ffd700';
      ctx.strokeStyle = 'rgba(255,215,0,0.4)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rw + 5, rh + 5, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.shadowBlur = 0;
    }
    ctx.restore();
  }

  // ── Bomber Cat (Kamikaze Nuker) ───────────────────────────────

  _drawBomberCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const rw = size * 1.1, rh = size * 0.9;
    const flash = unit.isKnockedBack;
    const dir   = unit.side === 'player' ? 1 : -1;
    ctx.save();

    // Ears
    ctx.fillStyle = flash ? '#cc6622' : '#ff6f00'; ctx.strokeStyle = '#333'; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * rw * 0.45, cy - rh * 0.7);
      ctx.lineTo(cx + s * (rw * 0.45 + rw * 0.2), cy - rh * 0.7 - rh * 0.36);
      ctx.lineTo(cx + s * rw * 0.14, cy - rh * 0.84);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Body — orange
    const bodyGrad = ctx.createRadialGradient(cx - rw * 0.2, cy - rh * 0.2, 4, cx, cy, rw);
    bodyGrad.addColorStop(0, flash ? '#dd7733' : '#ff8f00');
    bodyGrad.addColorStop(1, flash ? '#aa4400' : '#e65100');
    ctx.fillStyle = flash ? '#cc6622' : bodyGrad; ctx.strokeStyle = '#333'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Bomb held out front
    const bx = cx + dir * rw * 1.1, by = cy + rh * 0.05;
    // Bomb body
    ctx.fillStyle = flash ? '#555' : '#1a1a1a'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(bx, by, size * 0.32, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Shine
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.arc(bx - size * 0.1, by - size * 0.1, size * 0.1, 0, Math.PI * 2); ctx.fill();
    // Fuse
    ctx.strokeStyle = '#8B4513'; ctx.lineWidth = 2.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(bx, by - size * 0.32); ctx.quadraticCurveTo(bx + dir * 10, by - size * 0.52, bx + dir * 5, by - size * 0.68); ctx.stroke();
    // Spark
    if (!flash) {
      ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 2;
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(bx + dir * 5, by - size * 0.68);
        ctx.lineTo(bx + dir * 5 + Math.cos(a) * 8, by - size * 0.68 + Math.sin(a) * 8);
        ctx.stroke();
      }
    }
    ctx.lineCap = 'butt';

    // Eyes — maniacal
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(cx - rw * 0.26, cy - rh * 0.12, size * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + rw * 0.26, cy - rh * 0.12, size * 0.1, 0, Math.PI * 2); ctx.fill();
    // Mad grin
    ctx.strokeStyle = '#222'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy + rh * 0.08, rw * 0.28, 0, Math.PI); ctx.stroke();

    // Paw spikes
    const spY = cy + rh * 0.88;
    ctx.fillStyle = flash ? '#cc6622' : '#ff8f00'; ctx.strokeStyle = '#333'; ctx.lineWidth = 1.8;
    for (let i = 0; i < 5; i++) {
      const px = cx - rw * 0.9 + (rw * 1.8 / 4) * i;
      ctx.beginPath(); ctx.moveTo(px - 6, spY); ctx.lineTo(px, spY + 13); ctx.lineTo(px + 6, spY); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }

    if (unit.side === 'player' && !flash) {
      ctx.strokeStyle = 'rgba(255,87,0,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rw + 4, rh + 4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // ── Crazy Legs Cat (Rusher) ───────────────────────────────────

  _drawCrazyLegsCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, groundY = unit.y;
    const flash = unit.isKnockedBack;
    const dir   = unit.side === 'player' ? 1 : -1;
    ctx.save();

    // Very long thin legs
    const legTopY  = groundY - size * 2.0;
    const legBotY  = groundY;
    ctx.strokeStyle = flash ? '#bbb' : '#f9a825'; ctx.lineWidth = size * 0.18; ctx.lineCap = 'round';
    // Back leg
    ctx.beginPath(); ctx.moveTo(cx - size * 0.18, legTopY); ctx.lineTo(cx - size * 0.28, legBotY); ctx.stroke();
    // Front leg
    ctx.beginPath(); ctx.moveTo(cx + size * 0.18, legTopY); ctx.lineTo(cx + size * 0.28, legBotY); ctx.stroke();
    // Feet
    ctx.lineWidth = size * 0.14;
    ctx.beginPath(); ctx.moveTo(cx - size * 0.28, groundY); ctx.lineTo(cx - size * 0.55, groundY - size * 0.08); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.28, groundY); ctx.lineTo(cx + size * 0.55, groundY - size * 0.08); ctx.stroke();
    ctx.lineCap = 'butt';

    // Small round body at the top
    const cy = legTopY - size * 0.6;
    const rw = size * 0.8, rh = size * 0.72;

    // Ears
    ctx.fillStyle = flash ? '#ccc' : '#fff'; ctx.strokeStyle = '#333'; ctx.lineWidth = 1.8;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * rw * 0.42, cy - rh * 0.68);
      ctx.lineTo(cx + s * (rw * 0.42 + rw * 0.2), cy - rh * 0.68 - rh * 0.35);
      ctx.lineTo(cx + s * rw * 0.12, cy - rh * 0.82);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    ctx.fillStyle = flash ? '#eee' : '#fff'; ctx.strokeStyle = '#333'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.ellipse(cx, cy, rw, rh, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Excited face
    ctx.fillStyle = '#222';
    const er = size * 0.09, eyeY = cy - rh * 0.1;
    ctx.beginPath(); ctx.arc(cx - rw * 0.26, eyeY, er, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + rw * 0.26, eyeY, er, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#222'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, eyeY + er * 2, rw * 0.2, 0, Math.PI); ctx.stroke();
    // Nose dots
    const ny = eyeY + er;
    for (const ox of [-3.5, 3.5, 0]) { ctx.beginPath(); ctx.arc(cx + ox, ny + (ox === 0 ? 4.5 : 0), 2.2, 0, Math.PI * 2); ctx.fill(); }

    if (unit.side === 'player' && !flash) {
      ctx.strokeStyle = 'rgba(249,168,37,0.45)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(cx, cy, rw + 4, rh + 4, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
  }

  // ── Knight Cat (armored tank) ────────────────────────────────

  _drawKnightCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Armored body
    ctx.fillStyle = flash ? '#fff' : '#78909c';
    ctx.strokeStyle = '#37474f'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.1, size * 0.7, size * 0.75, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Chest diamond gem
    ctx.fillStyle = flash ? '#aaa' : '#4fc3f7';
    ctx.strokeStyle = '#0277bd'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy - size * 0.2);
    ctx.lineTo(cx + size * 0.18, cy);
    ctx.lineTo(cx, cy + size * 0.22);
    ctx.lineTo(cx - size * 0.18, cy);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Helmet
    ctx.fillStyle = flash ? '#ccc' : '#607d8b';
    ctx.strokeStyle = '#37474f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.55, size * 0.52, size * 0.38, 0, Math.PI, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Visor slit
    ctx.fillStyle = '#1a237e';
    ctx.beginPath(); ctx.rect(cx - size * 0.32, cy - size * 0.58, size * 0.64, size * 0.12);
    ctx.fill();

    // Legs (armored boots)
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#ccc' : '#546e7a';
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.28, cy + size * 0.75, size * 0.18, size * 0.22, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // ── Whale Cat (massive slow bruiser) ─────────────────────────

  _drawWhaleCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 1.4;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Giant round body
    ctx.fillStyle = flash ? '#cce8ff' : '#5c9bd6';
    ctx.strokeStyle = '#1565c0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.3, size * 1.1, size * 0.95, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // White belly
    ctx.fillStyle = flash ? '#fff' : '#e3f2fd';
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.5, size * 0.72, size * 0.62, 0, 0, Math.PI * 2);
    ctx.fill();

    // Cat ears on top of whale
    ctx.fillStyle = flash ? '#9ec5e8' : '#4a86c0';
    ctx.strokeStyle = '#1565c0'; ctx.lineWidth = 1.8;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.48, cy - size * 0.55);
      ctx.lineTo(cx + s * (size * 0.48 + size * 0.22), cy - size * 0.55 - size * 0.3);
      ctx.lineTo(cx + s * size * 0.22, cy - size * 0.68);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Eyes
    ctx.fillStyle = '#1a237e';
    ctx.beginPath(); ctx.arc(cx - size * 0.32, cy - size * 0.05, size * 0.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.32, cy - size * 0.05, size * 0.1, 0, Math.PI * 2); ctx.fill();

    // Blowhole spray
    ctx.strokeStyle = '#90caf9'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(cx + i * size * 0.12, cy - size * 0.95);
      ctx.lineTo(cx + i * size * 0.18, cy - size * 1.3); ctx.stroke();
    }

    // Tail fin
    ctx.fillStyle = flash ? '#9ec5e8' : '#4a86c0';
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.9, cy + size * 0.4);
    ctx.quadraticCurveTo(cx + size * 1.4, cy, cx + size * 1.2, cy - size * 0.3);
    ctx.quadraticCurveTo(cx + size * 1.4, cy + size * 0.6, cx + size * 0.9, cy + size * 0.4);
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  // ── Pirate Cat (X eye patch, melee axe) ──────────────────────

  _drawPirateCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Body
    ctx.fillStyle = flash ? '#fff' : '#5d4037';
    ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.12, size * 0.6, size * 0.68, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Striped shirt
    ctx.strokeStyle = '#e53935'; ctx.lineWidth = 3.5;
    for (const dy of [-0.1, 0.05, 0.2]) {
      ctx.beginPath(); ctx.ellipse(cx, cy + size * dy, size * 0.6, size * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Head
    ctx.fillStyle = flash ? '#ffe0b2' : '#8d6e63';
    ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.52, size * 0.44, size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Cat ears
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.3, cy - size * 0.88);
      ctx.lineTo(cx + s * (size * 0.3 + size * 0.16), cy - size * 0.88 - size * 0.28);
      ctx.lineTo(cx + s * size * 0.12, cy - size * 0.95);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Pirate hat
    ctx.fillStyle = flash ? '#555' : '#212121';
    ctx.beginPath(); ctx.rect(cx - size * 0.42, cy - size * 0.88, size * 0.84, size * 0.1);
    ctx.fill();
    ctx.beginPath(); ctx.rect(cx - size * 0.28, cy - size * 1.25, size * 0.56, size * 0.4);
    ctx.fill(); ctx.stroke();
    // Skull on hat
    ctx.fillStyle = '#fff';
    ctx.font = `${size * 0.28}px serif`; ctx.textAlign = 'center';
    ctx.fillText('☠', cx, cy - size * 0.96);

    // Eye patch (X)
    ctx.strokeStyle = '#111'; ctx.lineWidth = 2.2;
    const ex = cx + size * 0.18, ey = cy - size * 0.52;
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.ellipse(ex, ey, size * 0.15, size * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#e53935'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(ex - size * 0.1, ey - size * 0.08); ctx.lineTo(ex + size * 0.1, ey + size * 0.08); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ex + size * 0.1, ey - size * 0.08); ctx.lineTo(ex - size * 0.1, ey + size * 0.08); ctx.stroke();

    // Open eye
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(cx - size * 0.18, cy - size * 0.52, size * 0.08, 0, Math.PI * 2); ctx.fill();

    // Axe weapon
    ctx.strokeStyle = '#616161'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx + size * 0.55, cy - size * 0.1); ctx.lineTo(cx + size * 0.55, cy + size * 0.5); ctx.stroke();
    ctx.fillStyle = '#9e9e9e';
    ctx.beginPath();
    ctx.arc(cx + size * 0.55, cy - size * 0.12, size * 0.22, -Math.PI * 0.7, Math.PI * 0.3);
    ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  // ── Afro Cat (tiny body, massive afro) ───────────────────────

  _drawAfroCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Tiny white body
    ctx.fillStyle = flash ? '#eee' : '#f5f5f5';
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.22, size * 0.32, size * 0.44, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Tiny legs
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#eee' : '#f0f0f0';
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.18, cy + size * 0.62, size * 0.1, size * 0.16, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Tiny head
    ctx.fillStyle = flash ? '#ffe0b2' : '#ffcc80';
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.15, size * 0.28, size * 0.26, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // HUGE afro
    ctx.fillStyle = flash ? '#333' : '#111111';
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.62, size * 0.72, size * 0.6, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Afro highlight
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.2, cy - size * 0.82, size * 0.28, size * 0.2, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Tiny face
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(cx - size * 0.1, cy - size * 0.16, size * 0.055, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.1, cy - size * 0.16, size * 0.055, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(cx, cy - size * 0.06, size * 0.1, 0, Math.PI); ctx.stroke();

    ctx.restore();
  }

  // ── Void Cat (pitch black, glowing red eyes) ─────────────────

  _drawVoidCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Shadow aura
    const aura = ctx.createRadialGradient(cx, cy, size * 0.3, cx, cy, size * 1.1);
    aura.addColorStop(0, 'rgba(150,0,0,0.25)');
    aura.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aura;
    ctx.beginPath(); ctx.ellipse(cx, cy, size * 1.1, size * 1.1, 0, 0, Math.PI * 2); ctx.fill();

    // Pitch black body
    ctx.fillStyle = flash ? '#2a2a2a' : '#090909';
    ctx.strokeStyle = '#300'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.1, size * 0.62, size * 0.7, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Ears
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#333' : '#0a0a0a';
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.38, cy - size * 0.62);
      ctx.lineTo(cx + s * (size * 0.38 + size * 0.2), cy - size * 0.62 - size * 0.3);
      ctx.lineTo(cx + s * size * 0.14, cy - size * 0.76);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Glowing red eyes
    const eyeY = cy - size * 0.1;
    for (const ox of [-size * 0.22, size * 0.22]) {
      const eg = ctx.createRadialGradient(cx + ox, eyeY, 0, cx + ox, eyeY, size * 0.16);
      eg.addColorStop(0, '#ff1111');
      eg.addColorStop(0.5, '#cc0000');
      eg.addColorStop(1, 'rgba(150,0,0,0)');
      ctx.fillStyle = eg;
      ctx.beginPath(); ctx.arc(cx + ox, eyeY, size * 0.16, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff4444';
      ctx.beginPath(); ctx.arc(cx + ox, eyeY, size * 0.07, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  // ── Pillar Cat (extremely tall oval) ─────────────────────────

  _drawPillarCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, groundY = unit.y;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    const pillarH = size * 2.8, pillarW = size * 0.55;
    const topY = groundY - pillarH;

    // Tall pillar body
    ctx.fillStyle = flash ? '#eee' : '#bdbdbd';
    ctx.strokeStyle = '#757575'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx - pillarW, topY, pillarW * 2, pillarH, pillarW * 0.5);
    ctx.fill(); ctx.stroke();

    // Subtle column lines
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 1;
    for (const dx of [-pillarW * 0.4, 0, pillarW * 0.4]) {
      ctx.beginPath(); ctx.moveTo(cx + dx, topY + pillarH * 0.1); ctx.lineTo(cx + dx, topY + pillarH * 0.85); ctx.stroke();
    }

    // Tiny cat face near the very top
    const faceY = topY + size * 0.35;
    ctx.fillStyle = flash ? '#f5f5f5' : '#e0e0e0';
    ctx.strokeStyle = '#757575'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx, faceY, pillarW * 0.75, pillarW * 0.7, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Ears
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * pillarW * 0.55, faceY - pillarW * 0.6);
      ctx.lineTo(cx + s * (pillarW * 0.55 + pillarW * 0.22), faceY - pillarW * 0.6 - pillarW * 0.35);
      ctx.lineTo(cx + s * pillarW * 0.22, faceY - pillarW * 0.75);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Dot eyes
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(cx - pillarW * 0.3, faceY, pillarW * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + pillarW * 0.3, faceY, pillarW * 0.14, 0, Math.PI * 2); ctx.fill();

    // Tiny feet at base
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#ccc' : '#9e9e9e';
      ctx.beginPath(); ctx.ellipse(cx + s * pillarW * 0.55, groundY - size * 0.12, size * 0.18, size * 0.14, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  // ── Cactus Cat (round body in flower pot, spiky) ──────────────

  _drawCactusCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, groundY = unit.y;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Flower pot
    ctx.fillStyle = flash ? '#e8a080' : '#bf6840';
    ctx.strokeStyle = '#7b3e1c'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.42, groundY - size * 0.5);
    ctx.lineTo(cx - size * 0.32, groundY);
    ctx.lineTo(cx + size * 0.32, groundY);
    ctx.lineTo(cx + size * 0.42, groundY - size * 0.5);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Pot rim
    ctx.beginPath(); ctx.rect(cx - size * 0.44, groundY - size * 0.54, size * 0.88, size * 0.1);
    ctx.fill(); ctx.stroke();

    // Green round cactus body
    ctx.fillStyle = flash ? '#aad4a0' : '#4caf50';
    ctx.strokeStyle = '#2e7d32'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, groundY - size * 1.0, size * 0.52, size * 0.62, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Spikes
    ctx.strokeStyle = flash ? '#8bc34a' : '#1b5e20'; ctx.lineWidth = 2;
    const spikes = [[-0.45, -0.9], [0.45, -0.9], [-0.5, -0.65], [0.5, -0.65],
                    [-0.3, -1.5], [0.3, -1.5], [0, -1.65]];
    for (const [sx, sy] of spikes) {
      ctx.beginPath();
      ctx.moveTo(cx + sx * size * 0.9, groundY + sy * size);
      ctx.lineTo(cx + sx * size * 0.9 + (sx < 0 ? -1 : sx > 0 ? 1 : 0) * size * 0.18,
                 groundY + sy * size - size * 0.22);
      ctx.stroke();
    }

    // Cat face
    const faceY = groundY - size * 1.0;
    ctx.fillStyle = '#1b5e20';
    ctx.beginPath(); ctx.arc(cx - size * 0.18, faceY - size * 0.06, size * 0.075, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.18, faceY - size * 0.06, size * 0.075, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, faceY + size * 0.08, size * 0.14, 0, Math.PI); ctx.stroke();

    // Cat ears (spiky)
    ctx.fillStyle = flash ? '#aad4a0' : '#388e3c';
    ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 1.8;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.35, faceY - size * 0.52);
      ctx.lineTo(cx + s * (size * 0.35 + size * 0.18), faceY - size * 0.52 - size * 0.32);
      ctx.lineTo(cx + s * size * 0.12, faceY - size * 0.65);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  // ── Nessie Cat (long-necked sea monster) ─────────────────────

  _drawNessieCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 0.5;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Big oval body
    ctx.fillStyle = flash ? '#80cbc4' : '#00897b';
    ctx.strokeStyle = '#004d40'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.5, size * 0.9, size * 0.62, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Humps
    for (const [hx, hy] of [[-0.55, 0.15], [0.55, 0.05]]) {
      ctx.fillStyle = flash ? '#80cbc4' : '#00796b';
      ctx.beginPath(); ctx.ellipse(cx + hx * size, cy + hy * size, size * 0.28, size * 0.22, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Long neck
    ctx.fillStyle = flash ? '#80cbc4' : '#00897b';
    ctx.strokeStyle = '#004d40'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.18, cy);
    ctx.quadraticCurveTo(cx - size * 0.5, cy - size * 0.8, cx - size * 0.28, cy - size * 1.4);
    ctx.quadraticCurveTo(cx - size * 0.1, cy - size * 1.6, cx + size * 0.1, cy - size * 1.4);
    ctx.quadraticCurveTo(cx + size * 0.3, cy - size * 0.8, cx + size * 0.18, cy);
    ctx.fill(); ctx.stroke();

    // Head
    ctx.fillStyle = flash ? '#80cbc4' : '#00897b';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.12, cy - size * 1.55, size * 0.32, size * 0.26, -0.4, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Cat ears on head
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#80cbc4' : '#00796b';
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.12 + s * size * 0.22, cy - size * 1.72);
      ctx.lineTo(cx - size * 0.12 + s * (size * 0.22 + size * 0.14), cy - size * 1.72 - size * 0.22);
      ctx.lineTo(cx - size * 0.12 + s * size * 0.08, cy - size * 1.82);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Eyes
    ctx.fillStyle = '#004d40';
    ctx.beginPath(); ctx.arc(cx - size * 0.24, cy - size * 1.58, size * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.01, cy - size * 1.56, size * 0.07, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // ── Unicorn Cat (cat on horse body with star wand) ────────────

  _drawUnicornCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 0.8;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Horse/unicorn body
    ctx.fillStyle = flash ? '#f8d7e8' : '#f8bbd0';
    ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.3, size * 0.75, size * 0.5, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Legs (4 horse legs)
    ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 4;
    for (const lx of [-0.42, -0.18, 0.18, 0.42]) {
      ctx.beginPath(); ctx.moveTo(cx + lx * size, cy + size * 0.72);
      ctx.lineTo(cx + lx * size, cy + size * 1.1); ctx.stroke();
    }

    // Horse tail (rainbow)
    const tailColors = ['#e91e63', '#ff9800', '#ffeb3b', '#4caf50', '#2196f3', '#9c27b0'];
    for (let i = 0; i < tailColors.length; i++) {
      ctx.strokeStyle = tailColors[i]; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + size * (0.68 + i * 0.02), cy + size * 0.1);
      ctx.quadraticCurveTo(cx + size * (1.05 + i * 0.02), cy + size * 0.45, cx + size * (0.9 + i * 0.02), cy + size * 0.75);
      ctx.stroke();
    }

    // Cat upper body on horse
    ctx.fillStyle = flash ? '#f8d7e8' : '#fce4ec';
    ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx + size * 0.1, cy - size * 0.25, size * 0.38, size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Cat head
    ctx.beginPath(); ctx.ellipse(cx + size * 0.12, cy - size * 0.78, size * 0.33, size * 0.31, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Horn
    ctx.fillStyle = '#ffd54f'; ctx.strokeStyle = '#f9a825'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.12, cy - size * 1.08);
    ctx.lineTo(cx + size * 0.24, cy - size * 0.85);
    ctx.lineTo(cx, cy - size * 0.85);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Ears
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#f8d7e8' : '#f48fb1';
      ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + size * 0.12 + s * size * 0.24, cy - size * 1.0);
      ctx.lineTo(cx + size * 0.12 + s * (size * 0.24 + size * 0.14), cy - size * 1.0 - size * 0.24);
      ctx.lineTo(cx + size * 0.12 + s * size * 0.08, cy - size * 1.1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Eyes
    ctx.fillStyle = '#880e4f';
    ctx.beginPath(); ctx.arc(cx + size * 0.02, cy - size * 0.8, size * 0.065, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.24, cy - size * 0.8, size * 0.065, 0, Math.PI * 2); ctx.fill();

    // Star wand
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - size * 0.2, cy - size * 0.55); ctx.lineTo(cx - size * 0.55, cy - size * 0.95); ctx.stroke();
    ctx.fillStyle = '#ffeb3b';
    ctx.font = `${size * 0.35}px serif`; ctx.textAlign = 'center';
    ctx.fillText('⭐', cx - size * 0.58, cy - size * 0.88);

    ctx.restore();
  }

  // ── Dark Horse Cat (dark spotted steed) ──────────────────────

  _drawDarkHorseCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 0.8;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Dark horse body
    ctx.fillStyle = flash ? '#555' : '#3e2723';
    ctx.strokeStyle = '#1a0a06'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.35, size * 0.72, size * 0.52, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Spots
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    for (const [sx, sy, sr] of [[-0.35, 0.15, 0.2], [0.28, 0.38, 0.16], [-0.02, 0.5, 0.13]]) {
      ctx.beginPath(); ctx.ellipse(cx + sx * size, cy + sy * size, sr * size, sr * size * 0.7, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Legs
    ctx.strokeStyle = '#1a0a06'; ctx.lineWidth = 4.5;
    for (const lx of [-0.4, -0.16, 0.16, 0.4]) {
      ctx.beginPath(); ctx.moveTo(cx + lx * size, cy + size * 0.76);
      ctx.lineTo(cx + lx * size, cy + size * 1.15); ctx.stroke();
    }

    // Mane
    ctx.fillStyle = flash ? '#333' : '#1a0a06';
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.35, cy - size * 0.12);
    ctx.quadraticCurveTo(cx - size * 0.7, cy - size * 0.5, cx - size * 0.5, cy - size * 0.8);
    ctx.quadraticCurveTo(cx - size * 0.3, cy - size * 1.0, cx - size * 0.12, cy - size * 0.85);
    ctx.quadraticCurveTo(cx - size * 0.35, cy - size * 0.55, cx - size * 0.2, cy - size * 0.2);
    ctx.closePath(); ctx.fill();

    // Neck + head
    ctx.fillStyle = flash ? '#555' : '#3e2723';
    ctx.strokeStyle = '#1a0a06'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx - size * 0.28, cy - size * 0.6, size * 0.24, size * 0.42, -0.4, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx - size * 0.45, cy - size * 0.92, size * 0.3, size * 0.22, 0.5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Cat ears on horse head
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.45 + s * size * 0.18, cy - size * 1.06);
      ctx.lineTo(cx - size * 0.45 + s * (size * 0.18 + size * 0.12), cy - size * 1.06 - size * 0.2);
      ctx.lineTo(cx - size * 0.45 + s * size * 0.05, cy - size * 1.14);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Glowing eyes
    ctx.fillStyle = '#ff6f00';
    ctx.beginPath(); ctx.arc(cx - size * 0.32, cy - size * 0.94, size * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx - size * 0.58, cy - size * 0.92, size * 0.06, 0, Math.PI * 2); ctx.fill();

    // Tail
    ctx.strokeStyle = '#1a0a06'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.65, cy + size * 0.22);
    ctx.quadraticCurveTo(cx + size * 1.0, cy + size * 0.5, cx + size * 0.88, cy + size * 0.9);
    ctx.stroke();

    ctx.restore();
  }

  // ── Mega Muscle Cat (enormous muscular body) ──────────────────

  _drawMegaMuscleCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 1.2;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Huge torso
    ctx.fillStyle = flash ? '#ffcc80' : '#ff6f00';
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.35, size * 1.0, size * 0.9, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Pec muscle definition
    ctx.fillStyle = flash ? '#ffa040' : '#e65100';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.35, cy + size * 0.08, size * 0.38, size * 0.28, 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + size * 0.35, cy + size * 0.08, size * 0.38, size * 0.28, -0.4, 0, Math.PI * 2);
    ctx.fill();

    // Abs
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy + size * 0.3); ctx.lineTo(cx, cy + size * 0.9); ctx.stroke();
    for (const ay of [0.42, 0.6, 0.78]) {
      ctx.beginPath(); ctx.moveTo(cx - size * 0.52, cy + ay * size); ctx.lineTo(cx + size * 0.52, cy + ay * size); ctx.stroke();
    }

    // Massive arms
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#ffcc80' : '#ff6f00';
      ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2.5;
      // Upper arm
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.95, cy + size * 0.1, size * 0.38, size * 0.52, s * 0.3, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Fist
      ctx.beginPath(); ctx.ellipse(cx + s * size * 1.25, cy + size * 0.55, size * 0.3, size * 0.28, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Bicep bulge
      ctx.fillStyle = flash ? '#ffa040' : '#e65100';
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.92, cy + size * 0.02, size * 0.28, size * 0.2, s * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Legs
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#ffcc80' : '#ff6f00';
      ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.45, cy + size * 1.1, size * 0.36, size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.45, cy + size * 1.52, size * 0.28, size * 0.24, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Head (relatively small)
    ctx.fillStyle = flash ? '#ffcc80' : '#ffa726';
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.55, size * 0.48, size * 0.44, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Ears
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.34, cy - size * 0.92);
      ctx.lineTo(cx + s * (size * 0.34 + size * 0.18), cy - size * 0.92 - size * 0.28);
      ctx.lineTo(cx + s * size * 0.14, cy - size * 1.02);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Fierce face
    ctx.fillStyle = '#bf360c';
    ctx.beginPath(); ctx.arc(cx - size * 0.18, cy - size * 0.58, size * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.18, cy - size * 0.58, size * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy - size * 0.44, size * 0.14, Math.PI, Math.PI * 2); ctx.stroke(); // angry mouth

    ctx.restore();
  }

  // ── Wyrm Cat (white/grey dragon) ─────────────────────────────

  _drawWyrmCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 0.9;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Serpentine body (3 segments)
    const bodyColor = flash ? '#e0e0e0' : '#eceff1';
    const strokeCol = '#78909c';
    ctx.strokeStyle = strokeCol; ctx.lineWidth = 2;

    const segments = [[cx + size * 0.5, cy + size * 0.9], [cx, cy + size * 0.6], [cx - size * 0.4, cy + size * 0.2]];
    for (const [sx, sy] of segments) {
      ctx.fillStyle = bodyColor;
      ctx.beginPath(); ctx.ellipse(sx, sy, size * 0.42, size * 0.38, sx > cx ? 0.4 : -0.4, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Scale pattern on body
    ctx.fillStyle = 'rgba(120,144,156,0.25)';
    for (const [sx, sy] of segments) {
      for (let r = 0; r < 3; r++) {
        ctx.beginPath(); ctx.arc(sx + (r - 1) * size * 0.14, sy + size * 0.05, size * 0.1, 0, Math.PI);
        ctx.fill();
      }
    }

    // Head
    ctx.fillStyle = bodyColor;
    ctx.strokeStyle = strokeCol; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx - size * 0.62, cy - size * 0.18, size * 0.48, size * 0.36, 0.5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Cat ears with horns
    for (const s of [-1, 1]) {
      ctx.fillStyle = bodyColor;
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.62 + s * size * 0.28, cy - size * 0.46);
      ctx.lineTo(cx - size * 0.62 + s * (size * 0.28 + size * 0.1), cy - size * 0.46 - size * 0.22);
      ctx.lineTo(cx - size * 0.62 + s * size * 0.1, cy - size * 0.52);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Dragon snout
    ctx.fillStyle = bodyColor;
    ctx.beginPath(); ctx.ellipse(cx - size * 0.98, cy - size * 0.14, size * 0.22, size * 0.16, 0.5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Nostrils
    ctx.fillStyle = '#607d8b';
    ctx.beginPath(); ctx.arc(cx - size * 1.06, cy - size * 0.2, size * 0.045, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx - size * 1.08, cy - size * 0.08, size * 0.045, 0, Math.PI * 2); ctx.fill();

    // Dragon eye (slit pupil)
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.5, cy - size * 0.22, size * 0.1, size * 0.09, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#263238';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.5, cy - size * 0.22, size * 0.04, size * 0.09, 0.5, 0, Math.PI * 2); ctx.fill();

    // Wing
    ctx.fillStyle = 'rgba(200,210,215,0.7)';
    ctx.strokeStyle = '#78909c'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.12, cy - size * 0.02);
    ctx.quadraticCurveTo(cx + size * 0.3, cy - size * 0.8, cx + size * 0.65, cy - size * 0.55);
    ctx.quadraticCurveTo(cx + size * 0.35, cy - size * 0.15, cx - size * 0.12, cy - size * 0.02);
    ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  // ── Koi Cat (white cat with koi pattern) ─────────────────────

  _drawKoiCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Tail fins (fan)
    ctx.fillStyle = flash ? '#ff9090' : '#ef5350';
    ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 1.5;
    for (const angle of [-0.6, 0, 0.6]) {
      ctx.beginPath();
      ctx.moveTo(cx + size * 0.52, cy + size * 0.4);
      ctx.quadraticCurveTo(cx + size * (0.9 + Math.sin(angle) * 0.2), cy + size * (0.4 + Math.cos(angle) * 0.45),
                            cx + size * (0.85 + Math.sin(angle) * 0.35), cy + size * (0.4 + Math.cos(angle) * 0.55));
      ctx.quadraticCurveTo(cx + size * (0.75 + Math.sin(angle) * 0.15), cy + size * (0.4 + Math.cos(angle) * 0.25), cx + size * 0.52, cy + size * 0.4);
      ctx.fill(); ctx.stroke();
    }

    // Lower body (koi pattern — orange/white)
    ctx.fillStyle = flash ? '#ffe0b2' : '#ff8a65';
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx + size * 0.1, cy + size * 0.42, size * 0.52, size * 0.36, 0.4, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Koi spots on lower body
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (const [sx, sy] of [[-0.1, 0.35], [0.22, 0.48], [0.05, 0.58]]) {
      ctx.beginPath(); ctx.ellipse(cx + sx * size, cy + sy * size, size * 0.14, size * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Upper cat body
    ctx.fillStyle = flash ? '#fff' : '#ffffff';
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx - size * 0.05, cy - size * 0.08, size * 0.55, size * 0.52, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Head
    ctx.beginPath(); ctx.ellipse(cx - size * 0.06, cy - size * 0.72, size * 0.42, size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Ears
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.06 + s * size * 0.3, cy - size * 1.06);
      ctx.lineTo(cx - size * 0.06 + s * (size * 0.3 + size * 0.16), cy - size * 1.06 - size * 0.26);
      ctx.lineTo(cx - size * 0.06 + s * size * 0.1, cy - size * 1.16);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Face
    ctx.fillStyle = '#bf360c';
    ctx.beginPath(); ctx.arc(cx - size * 0.18, cy - size * 0.74, size * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.08, cy - size * 0.74, size * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx - size * 0.05, cy - size * 0.62, size * 0.12, 0, Math.PI); ctx.stroke();

    ctx.restore();
  }

  // ── Unicycle Cat (tiny cat on wheel) ─────────────────────────

  _drawUnicycleCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, groundY = unit.y;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Wheel
    const wr = size * 0.46;
    const wy = groundY - wr;
    ctx.fillStyle = flash ? '#eee' : '#e91e63';
    ctx.strokeStyle = '#880e4f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, wy, wr, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Spokes
    ctx.strokeStyle = '#880e4f'; ctx.lineWidth = 1.5;
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
      ctx.beginPath(); ctx.moveTo(cx, wy);
      ctx.lineTo(cx + Math.cos(a) * wr, wy + Math.sin(a) * wr); ctx.stroke();
    }
    // Hub
    ctx.fillStyle = '#880e4f';
    ctx.beginPath(); ctx.arc(cx, wy, size * 0.08, 0, Math.PI * 2); ctx.fill();

    // Unicycle pole
    const poleTop = groundY - wr * 2 - size * 0.7;
    ctx.strokeStyle = '#616161'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, wy - wr * 0.1); ctx.lineTo(cx, poleTop + size * 0.2); ctx.stroke();

    // Seat
    ctx.fillStyle = '#757575'; ctx.strokeStyle = '#424242'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx, poleTop + size * 0.15, size * 0.3, size * 0.1, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Small cat body balanced on seat
    const catCy = poleTop - size * 0.28;
    ctx.fillStyle = flash ? '#eee' : '#f8f8f8';
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(cx, catCy, size * 0.32, size * 0.38, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Arms out for balance
    ctx.strokeStyle = '#333'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx - size * 0.32, catCy - size * 0.05);
    ctx.lineTo(cx - size * 0.7, catCy + size * 0.18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.32, catCy - size * 0.05);
    ctx.lineTo(cx + size * 0.7, catCy + size * 0.18); ctx.stroke();

    // Head
    ctx.fillStyle = flash ? '#eee' : '#f8f8f8';
    ctx.beginPath(); ctx.ellipse(cx, catCy - size * 0.58, size * 0.28, size * 0.26, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Ears
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.2, catCy - size * 0.78);
      ctx.lineTo(cx + s * (size * 0.2 + size * 0.12), catCy - size * 0.78 - size * 0.2);
      ctx.lineTo(cx + s * size * 0.07, catCy - size * 0.88);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Dizzy eyes
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(cx - size * 0.1, catCy - size * 0.59, size * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.1, catCy - size * 0.59, size * 0.06, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // ── Ballet Cat (pink tutu dancer) ────────────────────────────

  _drawBalletCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, groundY = unit.y;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Tutu (multiple overlapping petals)
    const tutuY = groundY - size * 0.88;
    for (let i = 0; i < 7; i++) {
      const angle = (i / 7) * Math.PI * 2;
      ctx.fillStyle = flash ? 'rgba(230,180,200,0.6)' : `rgba(244,143,177,${0.55 + (i % 2) * 0.2})`;
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(angle) * size * 0.42, tutuY + Math.sin(angle) * size * 0.18,
                  size * 0.35, size * 0.22, angle, 0, Math.PI * 2);
      ctx.fill();
    }
    // Tutu center
    ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(cx, tutuY, size * 0.55, size * 0.22, 0, 0, Math.PI * 2); ctx.stroke();

    // Body (leotard)
    ctx.fillStyle = flash ? '#f8d7e8' : '#f48fb1';
    ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, tutuY - size * 0.32, size * 0.32, size * 0.44, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Legs in ballet pose
    ctx.strokeStyle = '#f48fb1'; ctx.lineWidth = 4.5;
    // Standing leg
    ctx.beginPath(); ctx.moveTo(cx, tutuY + size * 0.1);
    ctx.lineTo(cx - size * 0.08, groundY); ctx.stroke();
    // Extended leg
    ctx.beginPath(); ctx.moveTo(cx, tutuY + size * 0.1);
    ctx.lineTo(cx + size * 0.6, tutuY + size * 0.22); ctx.stroke();
    // Pointe shoes
    ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - size * 0.08, groundY);
    ctx.lineTo(cx + size * 0.06, groundY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.6, tutuY + size * 0.22);
    ctx.lineTo(cx + size * 0.74, tutuY + size * 0.28); ctx.stroke();

    // Arms gracefully raised
    ctx.strokeStyle = '#f48fb1'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cx - size * 0.3, tutuY - size * 0.42);
    ctx.quadraticCurveTo(cx - size * 0.62, tutuY - size * 0.8, cx - size * 0.38, tutuY - size * 0.98); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.3, tutuY - size * 0.42);
    ctx.quadraticCurveTo(cx + size * 0.55, tutuY - size * 0.75, cx + size * 0.22, tutuY - size * 0.95); ctx.stroke();

    // Head
    ctx.fillStyle = flash ? '#ffe0c8' : '#ffccbc';
    ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, tutuY - size * 0.95, size * 0.3, size * 0.28, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Bun hairstyle
    ctx.fillStyle = flash ? '#d4a060' : '#a0522d';
    ctx.beginPath(); ctx.arc(cx, tutuY - size * 1.2, size * 0.2, 0, Math.PI * 2); ctx.fill();

    // Cat ears on bun
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#ffe0c8' : '#ffccbc';
      ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.22, tutuY - size * 1.32);
      ctx.lineTo(cx + s * (size * 0.22 + size * 0.1), tutuY - size * 1.32 - size * 0.18);
      ctx.lineTo(cx + s * size * 0.08, tutuY - size * 1.4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Face
    ctx.fillStyle = '#c2185b';
    ctx.beginPath(); ctx.arc(cx - size * 0.1, tutuY - size * 0.96, size * 0.055, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.1, tutuY - size * 0.96, size * 0.055, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c2185b'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(cx, tutuY - size * 0.86, size * 0.1, 0, Math.PI); ctx.stroke();

    ctx.restore();
  }

  // ── Duck Cat (white cat with yellow duck float) ───────────────

  _drawDuckCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 0.6;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Duck float ring
    ctx.fillStyle = flash ? '#ffe880' : '#fff176';
    ctx.strokeStyle = '#f57f17'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.55, size * 0.72, size * 0.38, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Ring inner hole
    ctx.fillStyle = flash ? '#e0f0ff' : '#bbdefb';
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.55, size * 0.4, size * 0.2, 0, 0, Math.PI * 2); ctx.fill();

    // Duck bill at front of ring
    ctx.fillStyle = '#ff8f00';
    ctx.beginPath();
    ctx.ellipse(cx + size * 0.62, cy + size * 0.42, size * 0.18, size * 0.1, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Duck eyes on ring (beady)
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(cx + size * 0.5, cy + size * 0.34, size * 0.045, 0, Math.PI * 2); ctx.fill();

    // Cat sitting inside float
    ctx.fillStyle = flash ? '#fff' : '#fafafa';
    ctx.strokeStyle = '#555'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.15, size * 0.48, size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Head
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.48, size * 0.38, size * 0.36, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Ears
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.28, cy - size * 0.78);
      ctx.lineTo(cx + s * (size * 0.28 + size * 0.14), cy - size * 0.78 - size * 0.24);
      ctx.lineTo(cx + s * size * 0.1, cy - size * 0.88);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Cat face (happy)
    ctx.fillStyle = '#333';
    ctx.beginPath(); ctx.arc(cx - size * 0.14, cy - size * 0.5, size * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.14, cy - size * 0.5, size * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy - size * 0.4, size * 0.14, 0, Math.PI); ctx.stroke();
    // Whiskers
    for (const s of [-1, 1]) {
      for (const wy of [-0.02, 0.04]) {
        ctx.beginPath(); ctx.moveTo(cx + s * size * 0.05, cy - size * 0.42 + wy * size);
        ctx.lineTo(cx + s * size * 0.38, cy - size * 0.42 + wy * size - s * size * 0.03); ctx.stroke();
      }
    }

    ctx.restore();
  }

  // ── Crab Cat (red crab body with cat face) ────────────────────

  _drawCrabCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, groundY = unit.y;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Crab legs (4 pairs)
    ctx.strokeStyle = flash ? '#ff8a80' : '#c62828'; ctx.lineWidth = 3.5;
    const legData = [[-0.62, -0.35], [-0.72, -0.12], [0.62, -0.35], [0.72, -0.12]];
    for (const [lx, ly] of legData) {
      ctx.beginPath();
      ctx.moveTo(cx + lx * size * 0.7, groundY + ly * size);
      ctx.lineTo(cx + lx * size, groundY);
      ctx.stroke();
    }

    // Main crab body (wide oval)
    ctx.fillStyle = flash ? '#ff8a80' : '#e53935';
    ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, groundY - size * 0.52, size * 0.78, size * 0.52, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Body segments
    ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 1.5;
    for (const dx of [-0.28, 0, 0.28]) {
      ctx.beginPath(); ctx.moveTo(cx + dx * size, groundY - size * 0.06);
      ctx.lineTo(cx + dx * size, groundY - size * 0.95); ctx.stroke();
    }

    // Big claws
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#ff8a80' : '#ef5350';
      ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 2.5;
      // Claw arm
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.95, groundY - size * 0.6, size * 0.28, size * 0.2, s * 0.4, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Claw pincer 1
      ctx.beginPath(); ctx.ellipse(cx + s * size * 1.22, groundY - size * 0.78, size * 0.2, size * 0.13, s * 0.6, 0, Math.PI);
      ctx.fill(); ctx.stroke();
      // Claw pincer 2
      ctx.beginPath(); ctx.ellipse(cx + s * size * 1.22, groundY - size * 0.44, size * 0.2, size * 0.13, s * (-0.6), 0, Math.PI);
      ctx.fill(); ctx.stroke();
    }

    // Cat face on crab body
    const faceY = groundY - size * 0.62;
    // Cat eyes (stalked — on top)
    for (const s of [-1, 1]) {
      ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx + s * size * 0.26, faceY - size * 0.35);
      ctx.lineTo(cx + s * size * 0.28, faceY - size * 0.62); ctx.stroke();
      ctx.fillStyle = flash ? '#ff9090' : '#ef9a9a';
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.28, faceY - size * 0.68, size * 0.1, size * 0.09, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath(); ctx.arc(cx + s * size * 0.28, faceY - size * 0.68, size * 0.05, 0, Math.PI * 2); ctx.fill();
    }

    // Cat mouth/whiskers
    ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, faceY, size * 0.12, 0, Math.PI); ctx.stroke();
    for (const s of [-1, 1]) {
      for (const wy of [-0.04, 0.04]) {
        ctx.beginPath();
        ctx.moveTo(cx + s * size * 0.05, faceY + wy * size);
        ctx.lineTo(cx + s * size * 0.35, faceY + wy * size - s * size * 0.04); ctx.stroke();
      }
    }

    ctx.restore();
  }

  // ── Gecko Cat (green lounging lizard-cat) ────────────────────

  _drawGeckoCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, groundY = unit.y;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Long curling tail
    ctx.strokeStyle = flash ? '#80e090' : '#2e7d32'; ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.65, groundY - size * 0.38);
    ctx.quadraticCurveTo(cx + size * 1.1, groundY - size * 0.5, cx + size * 1.2, groundY - size * 0.22);
    ctx.quadraticCurveTo(cx + size * 1.18, groundY + size * 0.05, cx + size * 0.95, groundY + size * 0.05);
    ctx.stroke();

    // Body (lounging - low to ground)
    ctx.fillStyle = flash ? '#a5d6a7' : '#4caf50';
    ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, groundY - size * 0.38, size * 0.72, size * 0.36, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Belly (lighter)
    ctx.fillStyle = flash ? '#e0f2e0' : '#c8e6c9';
    ctx.beginPath(); ctx.ellipse(cx, groundY - size * 0.32, size * 0.52, size * 0.22, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs (splayed out gecko-style)
    ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 4;
    for (const [lx, la] of [[-0.55, -0.5], [0.55, -0.5]]) {
      // Front leg
      ctx.beginPath(); ctx.moveTo(cx + lx * size * 0.5, groundY - size * 0.42);
      ctx.lineTo(cx + lx * size * 0.92, groundY - size * (0.42 + la * 0.35));
      ctx.lineTo(cx + lx * size * 0.92, groundY); ctx.stroke();
      // Back leg
      ctx.beginPath(); ctx.moveTo(cx + lx * size * 0.5, groundY - size * 0.28);
      ctx.lineTo(cx + lx * size * 0.88, groundY - size * (0.28 + la * 0.3));
      ctx.lineTo(cx + lx * size * 0.88, groundY); ctx.stroke();
    }

    // Scale dots on body
    ctx.fillStyle = 'rgba(27,94,32,0.3)';
    for (const [sx, sy] of [[-0.3, -0.45], [0, -0.52], [0.3, -0.45], [-0.18, -0.28], [0.18, -0.28]]) {
      ctx.beginPath(); ctx.arc(cx + sx * size, groundY + sy * size, size * 0.07, 0, Math.PI * 2); ctx.fill();
    }

    // Head (triangular-ish)
    ctx.fillStyle = flash ? '#a5d6a7' : '#43a047';
    ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx - size * 0.58, groundY - size * 0.52, size * 0.38, size * 0.28, 0.3, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Cat ears (tiny, on top of head)
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#a5d6a7' : '#388e3c';
      ctx.beginPath();
      ctx.moveTo(cx - size * 0.58 + s * size * 0.2, groundY - size * 0.72);
      ctx.lineTo(cx - size * 0.58 + s * (size * 0.2 + size * 0.1), groundY - size * 0.72 - size * 0.18);
      ctx.lineTo(cx - size * 0.58 + s * size * 0.06, groundY - size * 0.8);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Lidded gecko eyes
    ctx.fillStyle = '#ffd54f';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.46, groundY - size * 0.56, size * 0.09, size * 0.08, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - size * 0.7, groundY - size * 0.54, size * 0.09, size * 0.08, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1b5e20';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.46, groundY - size * 0.56, size * 0.04, size * 0.08, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx - size * 0.7, groundY - size * 0.54, size * 0.04, size * 0.08, 0, 0, Math.PI * 2); ctx.fill();

    // Tongue flick
    ctx.strokeStyle = '#e91e63'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - size * 0.88, groundY - size * 0.46);
    ctx.lineTo(cx - size * 1.05, groundY - size * 0.44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - size * 1.05, groundY - size * 0.44);
    ctx.lineTo(cx - size * 1.12, groundY - size * 0.52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - size * 1.05, groundY - size * 0.44);
    ctx.lineTo(cx - size * 1.12, groundY - size * 0.38); ctx.stroke();

    ctx.restore();
  }

  // ── Ghost Cat (white teardrop, big round eyes) ────────────────

  _drawGhostCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x;
    const baseY = unit.y - size * 0.2;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Ethereal glow
    const glow = ctx.createRadialGradient(cx, baseY - size, 0, cx, baseY - size, size * 1.15);
    glow.addColorStop(0, 'rgba(200,220,255,0.22)');
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.ellipse(cx, baseY - size, size * 1.15, size * 1.15, 0, 0, Math.PI * 2); ctx.fill();

    // Ghost teardrop body
    ctx.fillStyle = flash ? '#f0f0f0' : '#eeeeee';
    ctx.strokeStyle = 'rgba(150,150,200,0.5)'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.5, baseY - size * 0.9);
    ctx.quadraticCurveTo(cx - size * 0.6, baseY - size * 1.8, cx, baseY - size * 2.0);
    ctx.quadraticCurveTo(cx + size * 0.6, baseY - size * 1.8, cx + size * 0.5, baseY - size * 0.9);
    // Wiggly bottom
    ctx.quadraticCurveTo(cx + size * 0.35, baseY - size * 0.72, cx + size * 0.15, baseY - size * 0.88);
    ctx.quadraticCurveTo(cx, baseY - size * 0.72, cx - size * 0.15, baseY - size * 0.88);
    ctx.quadraticCurveTo(cx - size * 0.35, baseY - size * 0.72, cx - size * 0.5, baseY - size * 0.9);
    ctx.fill(); ctx.stroke();

    // Big round eyes
    const eyeY = baseY - size * 1.45;
    for (const ox of [-size * 0.22, size * 0.22]) {
      // White of eye
      ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.ellipse(cx + ox, eyeY, size * 0.17, size * 0.2, 0, 0, Math.PI * 2); ctx.fill();
      // Iris
      ctx.fillStyle = '#5c6bc0';
      ctx.beginPath(); ctx.ellipse(cx + ox, eyeY, size * 0.1, size * 0.14, 0, 0, Math.PI * 2); ctx.fill();
      // Pupil
      ctx.fillStyle = '#1a237e';
      ctx.beginPath(); ctx.ellipse(cx + ox, eyeY, size * 0.055, size * 0.09, 0, 0, Math.PI * 2); ctx.fill();
      // Shine
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.beginPath(); ctx.arc(cx + ox + size * 0.05, eyeY - size * 0.06, size * 0.04, 0, Math.PI * 2); ctx.fill();
    }

    // Subtle smile
    ctx.strokeStyle = 'rgba(100,100,150,0.5)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, eyeY + size * 0.32, size * 0.15, 0.15, Math.PI - 0.15); ctx.stroke();

    // Cat ears (ghost-faded)
    ctx.fillStyle = 'rgba(200,200,220,0.55)';
    ctx.strokeStyle = 'rgba(150,150,200,0.4)'; ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.38, baseY - size * 1.82);
      ctx.lineTo(cx + s * (size * 0.38 + size * 0.18), baseY - size * 1.82 - size * 0.28);
      ctx.lineTo(cx + s * size * 0.14, baseY - size * 1.9);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Floating shadow
    ctx.fillStyle = 'rgba(0,0,0,0.08)';
    ctx.beginPath(); ctx.ellipse(cx, unit.y, size * 0.5, size * 0.1, 0, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // ── Strong Cat (muscular cat lifting barbell) ─────────────────

  _drawStrongCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Barbell (held overhead)
    const barY = cy - size * 1.15;
    ctx.strokeStyle = '#616161'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - size * 0.85, barY); ctx.lineTo(cx + size * 0.85, barY); ctx.stroke();
    // Weights
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#aaa' : '#424242';
      ctx.strokeStyle = '#212121'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.78, barY, size * 0.14, size * 0.32, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.9, barY, size * 0.1, size * 0.26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }

    // Arms raised to hold barbell
    ctx.fillStyle = flash ? '#ffc080' : '#ff7043';
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2.5;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.55, cy - size * 0.52, size * 0.28, size * 0.44, s * 0.2, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Forearm
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.62, cy - size * 0.98, size * 0.2, size * 0.32, s * 0.1, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Body (muscular)
    ctx.fillStyle = flash ? '#ffc080' : '#ff7043';
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.12, size * 0.62, size * 0.7, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Muscle lines
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(cx, cy - size * 0.2); ctx.lineTo(cx, cy + size * 0.6); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx - size * 0.28, cy - size * 0.05, size * 0.25, size * 0.2, 0.3, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx + size * 0.28, cy - size * 0.05, size * 0.25, size * 0.2, -0.3, 0, Math.PI * 2); ctx.stroke();

    // Legs
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#ffc080' : '#ff7043';
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.28, cy + size * 0.76, size * 0.24, size * 0.32, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Head
    ctx.fillStyle = flash ? '#ffc080' : '#ffab76';
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.65, size * 0.44, size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Ears
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.32, cy - size * 1.0);
      ctx.lineTo(cx + s * (size * 0.32 + size * 0.16), cy - size * 1.0 - size * 0.28);
      ctx.lineTo(cx + s * size * 0.12, cy - size * 1.1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Determined face
    ctx.fillStyle = '#bf360c';
    // Angry eyebrows
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx - size * 0.28, cy - size * 0.78); ctx.lineTo(cx - size * 0.08, cy - size * 0.72); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.28, cy - size * 0.78); ctx.lineTo(cx + size * 0.08, cy - size * 0.72); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx - size * 0.18, cy - size * 0.66, size * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.18, cy - size * 0.66, size * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy - size * 0.54, size * 0.12, 0, Math.PI); ctx.stroke();

    ctx.restore();
  }

  // ── Samurai Cat ───────────────────────────────────────────────

  _drawSamuraiCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Hakama (wide bottom)
    ctx.fillStyle = flash ? '#888' : '#b71c1c';
    ctx.strokeStyle = '#7f0000'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.55, cy + size * 0.35);
    ctx.lineTo(cx - size * 0.62, cy + size * 0.95);
    ctx.lineTo(cx + size * 0.62, cy + size * 0.95);
    ctx.lineTo(cx + size * 0.55, cy + size * 0.35);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Hakama fold lines
    ctx.strokeStyle = '#7f0000'; ctx.lineWidth = 1.5;
    for (const dx of [-0.22, 0, 0.22]) {
      ctx.beginPath(); ctx.moveTo(cx + dx * size, cy + size * 0.38);
      ctx.lineTo(cx + dx * size, cy + size * 0.9); ctx.stroke();
    }

    // Kimono body
    ctx.fillStyle = flash ? '#ccc' : '#eceff1';
    ctx.strokeStyle = '#607d8b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.02, size * 0.52, size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Kimono lapel (V-neck)
    ctx.fillStyle = flash ? '#aaa' : '#b71c1c';
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.18, cy - size * 0.45);
    ctx.lineTo(cx, cy + size * 0.1);
    ctx.lineTo(cx + size * 0.18, cy - size * 0.45);
    ctx.closePath(); ctx.fill();

    // Arms + hands
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#ccc' : '#eceff1';
      ctx.strokeStyle = '#607d8b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.6, cy - size * 0.05, size * 0.22, size * 0.38, s * 0.3, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Katana (right hand, angled up)
    ctx.save();
    ctx.translate(cx + size * 0.68, cy - size * 0.15);
    ctx.rotate(-Math.PI * 0.35);
    // Blade
    ctx.strokeStyle = flash ? '#ddd' : '#e0e0e0'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, size * 0.1); ctx.lineTo(0, -size * 0.95); ctx.stroke();
    // Edge gleam
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(size * 0.04, size * 0.05); ctx.lineTo(size * 0.04, -size * 0.85); ctx.stroke();
    // Tsuba (guard)
    ctx.fillStyle = '#ffd54f'; ctx.strokeStyle = '#f57f17'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, size * 0.12, size * 0.2, size * 0.08, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Handle
    ctx.fillStyle = '#5d4037'; ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.rect(-size * 0.07, size * 0.14, size * 0.14, size * 0.38); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Head
    ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
    ctx.strokeStyle = '#7f0000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.65, size * 0.42, size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Samurai helmet (kabuto)
    ctx.fillStyle = flash ? '#888' : '#b71c1c';
    ctx.strokeStyle = '#7f0000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.85, size * 0.46, size * 0.28, 0, Math.PI, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Helmet crest
    ctx.fillStyle = flash ? '#aaa' : '#ffd54f';
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.1, cy - size * 1.1);
    ctx.lineTo(cx, cy - size * 1.38);
    ctx.lineTo(cx + size * 0.1, cy - size * 1.1);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Menpo (face mask — lower face)
    ctx.fillStyle = flash ? '#777' : '#c62828';
    ctx.beginPath(); ctx.rect(cx - size * 0.34, cy - size * 0.62, size * 0.68, size * 0.25);
    ctx.fill();

    // Eyes (fierce)
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(cx - size * 0.16, cy - size * 0.7, size * 0.075, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.16, cy - size * 0.7, size * 0.075, 0, Math.PI * 2); ctx.fill();
    // Angry brows
    ctx.strokeStyle = '#7f0000'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(cx - size * 0.3, cy - size * 0.82); ctx.lineTo(cx - size * 0.05, cy - size * 0.77); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.3, cy - size * 0.82); ctx.lineTo(cx + size * 0.05, cy - size * 0.77); ctx.stroke();

    ctx.restore();
  }

  // ── Archer Cat ────────────────────────────────────────────────

  _drawArcherCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Cloak/hood
    ctx.fillStyle = flash ? '#6d4c41' : '#4e342e';
    ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.6, cy + size * 0.9);
    ctx.quadraticCurveTo(cx - size * 0.7, cy - size * 0.2, cx, cy - size * 0.5);
    ctx.quadraticCurveTo(cx + size * 0.7, cy - size * 0.2, cx + size * 0.6, cy + size * 0.9);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Body under cloak
    ctx.fillStyle = flash ? '#a0876e' : '#6d4c41';
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.22, size * 0.42, size * 0.52, 0, 0, Math.PI * 2);
    ctx.fill();

    // Bow (left arm extended)
    ctx.save();
    ctx.strokeStyle = flash ? '#c9a55a' : '#795548'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx - size * 0.62, cy - size * 0.22, size * 0.55, -Math.PI * 0.55, Math.PI * 0.55);
    ctx.stroke();
    // Bowstring
    ctx.strokeStyle = '#e0e0e0'; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.62 + size * 0.55 * Math.cos(-Math.PI * 0.55), cy - size * 0.22 + size * 0.55 * Math.sin(-Math.PI * 0.55));
    ctx.lineTo(cx - size * 0.62 + size * 0.55 * Math.cos(Math.PI * 0.55), cy - size * 0.22 + size * 0.55 * Math.sin(Math.PI * 0.55));
    ctx.stroke();
    ctx.restore();

    // Arrow (nocked)
    ctx.save();
    ctx.translate(cx - size * 0.1, cy - size * 0.22);
    ctx.rotate(-Math.PI * 0.08);
    ctx.strokeStyle = '#a1887f'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-size * 0.55, 0); ctx.lineTo(size * 0.35, 0); ctx.stroke();
    // Arrowhead
    ctx.fillStyle = '#9e9e9e';
    ctx.beginPath(); ctx.moveTo(size * 0.35, 0); ctx.lineTo(size * 0.22, -size * 0.07); ctx.lineTo(size * 0.22, size * 0.07); ctx.closePath(); ctx.fill();
    // Fletching
    ctx.fillStyle = '#ef5350';
    ctx.beginPath(); ctx.moveTo(-size * 0.45, 0); ctx.lineTo(-size * 0.58, -size * 0.1); ctx.lineTo(-size * 0.52, 0); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-size * 0.45, 0); ctx.lineTo(-size * 0.58, size * 0.1); ctx.lineTo(-size * 0.52, 0); ctx.closePath(); ctx.fill();
    ctx.restore();

    // Head with hood
    ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
    ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx + size * 0.08, cy - size * 0.62, size * 0.36, size * 0.34, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Hood over head
    ctx.fillStyle = flash ? '#6d4c41' : '#4e342e';
    ctx.beginPath(); ctx.ellipse(cx + size * 0.08, cy - size * 0.78, size * 0.42, size * 0.28, 0, Math.PI, Math.PI * 2);
    ctx.fill();
    // Cat ears inside hood
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
      ctx.beginPath();
      ctx.moveTo(cx + size * 0.08 + s * size * 0.25, cy - size * 0.94);
      ctx.lineTo(cx + size * 0.08 + s * (size * 0.25 + size * 0.12), cy - size * 0.94 - size * 0.2);
      ctx.lineTo(cx + size * 0.08 + s * size * 0.1, cy - size * 1.02);
      ctx.closePath(); ctx.fill();
    }

    // Focused eyes
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(cx - size * 0.02, cy - size * 0.64, size * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.2, cy - size * 0.64, size * 0.07, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // ── Wizard Cat ────────────────────────────────────────────────

  _drawWizardCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Robe
    ctx.fillStyle = flash ? '#7c5cbf' : '#4a148c';
    ctx.strokeStyle = '#311b92'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.55, cy + size * 0.95);
    ctx.lineTo(cx - size * 0.48, cy - size * 0.28);
    ctx.quadraticCurveTo(cx, cy - size * 0.4, cx + size * 0.48, cy - size * 0.28);
    ctx.lineTo(cx + size * 0.55, cy + size * 0.95);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Robe star pattern
    ctx.fillStyle = 'rgba(255,215,0,0.35)';
    for (const [sx, sy] of [[-0.25, 0.1], [0.2, 0.35], [-0.08, 0.62], [0.3, 0.7]]) {
      ctx.font = `${size * 0.22}px serif`; ctx.textAlign = 'center';
      ctx.fillText('✦', cx + sx * size, cy + sy * size);
    }

    // Staff (left hand)
    ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - size * 0.55, cy + size * 0.85); ctx.lineTo(cx - size * 0.62, cy - size * 1.2); ctx.stroke();
    // Orb on staff
    const orbGrad = ctx.createRadialGradient(cx - size * 0.65, cy - size * 1.28, 0, cx - size * 0.65, cy - size * 1.28, size * 0.22);
    orbGrad.addColorStop(0, '#ce93d8');
    orbGrad.addColorStop(0.5, '#7b1fa2');
    orbGrad.addColorStop(1, '#4a0072');
    ctx.fillStyle = orbGrad;
    ctx.strokeStyle = '#ce93d8'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx - size * 0.65, cy - size * 1.3, size * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Orb shimmer
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(cx - size * 0.72, cy - size * 1.38, size * 0.07, 0, Math.PI * 2); ctx.fill();

    // Magic sparkles around orb
    ctx.fillStyle = '#ffd54f';
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const d = size * 0.32;
      ctx.beginPath(); ctx.arc(cx - size * 0.65 + Math.cos(a) * d, cy - size * 1.3 + Math.sin(a) * d, size * 0.04, 0, Math.PI * 2); ctx.fill();
    }

    // Head
    ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
    ctx.strokeStyle = '#311b92'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.62, size * 0.4, size * 0.38, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Pointy wizard hat
    ctx.fillStyle = flash ? '#7c5cbf' : '#4a148c';
    ctx.strokeStyle = '#311b92'; ctx.lineWidth = 2;
    // Brim
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.94, size * 0.52, size * 0.12, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Cone
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.52, cy - size * 0.94);
    ctx.lineTo(cx, cy - size * 1.7);
    ctx.lineTo(cx + size * 0.52, cy - size * 0.94);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Hat star
    ctx.fillStyle = '#ffd54f';
    ctx.font = `${size * 0.28}px serif`; ctx.textAlign = 'center';
    ctx.fillText('★', cx + size * 0.08, cy - size * 1.18);

    // Glowing eyes
    ctx.fillStyle = '#ce93d8';
    ctx.beginPath(); ctx.arc(cx - size * 0.16, cy - size * 0.65, size * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.16, cy - size * 0.65, size * 0.09, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx - size * 0.16, cy - size * 0.65, size * 0.04, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.16, cy - size * 0.65, size * 0.04, 0, Math.PI * 2); ctx.fill();

    // Long beard (wise wizard)
    ctx.fillStyle = '#eceff1'; ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.22, cy - size * 0.4);
    ctx.quadraticCurveTo(cx - size * 0.28, cy + size * 0.22, cx - size * 0.08, cy + size * 0.38);
    ctx.quadraticCurveTo(cx + size * 0.04, cy + size * 0.42, cx + size * 0.22, cy + size * 0.2);
    ctx.lineTo(cx + size * 0.18, cy - size * 0.4);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    ctx.restore();
  }

  // ── Angel Cat ─────────────────────────────────────────────────

  _drawAngelCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Wings (large feathered)
    for (const s of [-1, 1]) {
      const wingGrad = ctx.createLinearGradient(cx + s * size * 0.3, cy - size * 0.4, cx + s * size * 1.2, cy + size * 0.4);
      wingGrad.addColorStop(0, flash ? '#fff' : '#fffde7');
      wingGrad.addColorStop(1, flash ? '#ddd' : '#fff9c4');
      ctx.fillStyle = wingGrad;
      ctx.strokeStyle = '#f9a825'; ctx.lineWidth = 1.5;
      // Primary feathers
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.35, cy - size * 0.2);
      ctx.quadraticCurveTo(cx + s * size * 1.0, cy - size * 0.6, cx + s * size * 1.15, cy - size * 0.05);
      ctx.quadraticCurveTo(cx + s * size * 0.85, cy + size * 0.5, cx + s * size * 0.35, cy + size * 0.35);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Feather lines
      ctx.strokeStyle = 'rgba(249,168,37,0.4)'; ctx.lineWidth = 1;
      for (let i = 0; i < 5; i++) {
        const t = i / 4;
        const fx = cx + s * (size * 0.35 + t * size * 0.65);
        const fy = cy - size * 0.2 + t * size * 0.42;
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + s * size * 0.12, fy + size * 0.22); ctx.stroke();
      }
    }

    // White robe
    ctx.fillStyle = flash ? '#f0f0f0' : '#fff9c4';
    ctx.strokeStyle = '#f9a825'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.48, cy + size * 0.95);
    ctx.lineTo(cx - size * 0.4, cy - size * 0.28);
    ctx.quadraticCurveTo(cx, cy - size * 0.38, cx + size * 0.4, cy - size * 0.28);
    ctx.lineTo(cx + size * 0.48, cy + size * 0.95);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Divine light glow on body
    ctx.fillStyle = 'rgba(255,249,196,0.3)';
    ctx.beginPath(); ctx.ellipse(cx, cy, size * 0.7, size * 0.85, 0, 0, Math.PI * 2); ctx.fill();

    // Head
    ctx.fillStyle = flash ? '#fff' : '#fff9e6';
    ctx.strokeStyle = '#f9a825'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.65, size * 0.42, size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Halo
    const haloGrad = ctx.createRadialGradient(cx, cy - size * 1.1, size * 0.25, cx, cy - size * 1.1, size * 0.45);
    haloGrad.addColorStop(0, 'rgba(255,215,0,0.9)');
    haloGrad.addColorStop(0.4, 'rgba(255,215,0,0.5)');
    haloGrad.addColorStop(1, 'rgba(255,215,0,0)');
    ctx.fillStyle = haloGrad;
    ctx.beginPath(); ctx.arc(cx, cy - size * 1.1, size * 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 1.1, size * 0.36, size * 0.1, 0, 0, Math.PI * 2); ctx.stroke();

    // Cat ears (soft, white)
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#fff' : '#fff9e6';
      ctx.strokeStyle = '#f9a825'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.3, cy - size * 0.98);
      ctx.lineTo(cx + s * (size * 0.3 + size * 0.15), cy - size * 0.98 - size * 0.25);
      ctx.lineTo(cx + s * size * 0.1, cy - size * 1.07);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Inner ear pink
      ctx.fillStyle = '#fce4ec';
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.3, cy - size * 0.98);
      ctx.lineTo(cx + s * (size * 0.3 + size * 0.1), cy - size * 0.98 - size * 0.17);
      ctx.lineTo(cx + s * size * 0.13, cy - size * 1.04);
      ctx.closePath(); ctx.fill();
    }

    // Serene eyes
    ctx.fillStyle = '#81d4fa';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.16, cy - size * 0.68, size * 0.1, size * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + size * 0.16, cy - size * 0.68, size * 0.1, size * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0277bd';
    ctx.beginPath(); ctx.arc(cx - size * 0.16, cy - size * 0.68, size * 0.05, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.16, cy - size * 0.68, size * 0.05, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // ── Demon Cat ─────────────────────────────────────────────────

  _drawDemonCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Dark wings (bat-like)
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#555' : '#4a0000';
      ctx.strokeStyle = '#880e4f'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.38, cy - size * 0.15);
      ctx.lineTo(cx + s * size * 1.1, cy - size * 0.75);
      ctx.lineTo(cx + s * size * 1.05, cy - size * 0.25);
      ctx.lineTo(cx + s * size * 1.18, cy + size * 0.15);
      ctx.lineTo(cx + s * size * 0.9, cy + size * 0.05);
      ctx.lineTo(cx + s * size * 0.88, cy + size * 0.35);
      ctx.lineTo(cx + s * size * 0.38, cy + size * 0.3);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Wing membrane lines
      ctx.strokeStyle = 'rgba(136,14,79,0.5)'; ctx.lineWidth = 1;
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + s * size * 0.38, cy);
        ctx.lineTo(cx + s * (size * 0.38 + i * size * 0.22 + size * 0.22), cy - size * (0.2 + i * 0.12));
        ctx.stroke();
      }
    }

    // Dark body
    ctx.fillStyle = flash ? '#5a0020' : '#880e4f';
    ctx.strokeStyle = '#4a0000'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.12, size * 0.58, size * 0.65, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Dark armor markings
    ctx.strokeStyle = '#ad1457'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx, cy - size * 0.25); ctx.lineTo(cx, cy + size * 0.55); ctx.stroke();
    for (const dy of [0.05, 0.28]) {
      ctx.beginPath(); ctx.moveTo(cx - size * 0.45, cy + dy * size); ctx.lineTo(cx + size * 0.45, cy + dy * size); ctx.stroke();
    }

    // Clawed arms
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#5a0020' : '#7b0030';
      ctx.strokeStyle = '#4a0000'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.65, cy - size * 0.05, size * 0.24, size * 0.4, s * 0.3, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Claws
      ctx.strokeStyle = '#ffcdd2'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + s * size * (0.65 + i * 0.1), cy + size * 0.35);
        ctx.lineTo(cx + s * size * (0.72 + i * 0.1), cy + size * 0.52);
        ctx.stroke();
      }
    }

    // Tail (spaded)
    ctx.strokeStyle = '#880e4f'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(cx, cy + size * 0.72);
    ctx.quadraticCurveTo(cx + size * 0.7, cy + size * 1.0, cx + size * 0.55, cy + size * 1.3);
    ctx.stroke();
    ctx.fillStyle = '#880e4f'; ctx.strokeStyle = '#4a0000'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.55, cy + size * 1.3);
    ctx.lineTo(cx + size * 0.72, cy + size * 1.42);
    ctx.lineTo(cx + size * 0.42, cy + size * 1.42);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Head
    ctx.fillStyle = flash ? '#6a0020' : '#880e4f';
    ctx.strokeStyle = '#4a0000'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.62, size * 0.44, size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Horns
    ctx.fillStyle = flash ? '#555' : '#1a1a1a';
    ctx.strokeStyle = '#4a0000'; ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.3, cy - size * 0.98);
      ctx.lineTo(cx + s * (size * 0.3 + size * 0.08), cy - size * 1.3);
      ctx.lineTo(cx + s * size * 0.16, cy - size * 0.98);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Cat ears (pointed, devilish)
    ctx.fillStyle = flash ? '#6a0020' : '#880e4f';
    ctx.strokeStyle = '#4a0000'; ctx.lineWidth = 1.8;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.22, cy - size * 0.98);
      ctx.lineTo(cx + s * (size * 0.22 + size * 0.18), cy - size * 0.98 - size * 0.3);
      ctx.lineTo(cx + s * size * 0.06, cy - size * 1.06);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Glowing red eyes
    for (const ox of [-size * 0.18, size * 0.18]) {
      const eg = ctx.createRadialGradient(cx + ox, cy - size * 0.65, 0, cx + ox, cy - size * 0.65, size * 0.14);
      eg.addColorStop(0, '#ff1744'); eg.addColorStop(1, 'rgba(255,23,68,0)');
      ctx.fillStyle = eg;
      ctx.beginPath(); ctx.arc(cx + ox, cy - size * 0.65, size * 0.14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff1744';
      ctx.beginPath(); ctx.arc(cx + ox, cy - size * 0.65, size * 0.06, 0, Math.PI * 2); ctx.fill();
    }

    ctx.restore();
  }

  // ── Cowboy Cat ────────────────────────────────────────────────

  _drawCowboyCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Jeans/boots
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#9badc0' : '#1565c0';
      ctx.strokeStyle = '#0d47a1'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.22, cy + size * 0.68, size * 0.22, size * 0.35, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Boot
      ctx.fillStyle = flash ? '#8d6e63' : '#5d4037';
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.22, cy + size * 0.98, size * 0.25, size * 0.16, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Spur
      ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx + s * size * 0.42, cy + size * 0.98, size * 0.08, 0, Math.PI * 2); ctx.stroke();
    }

    // Shirt
    ctx.fillStyle = flash ? '#e57373' : '#c62828';
    ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.05, size * 0.52, size * 0.58, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Vest
    ctx.fillStyle = flash ? '#a0836a' : '#6d4c41';
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.3, cy - size * 0.45);
    ctx.lineTo(cx - size * 0.35, cy + size * 0.5);
    ctx.lineTo(cx, cy + size * 0.55);
    ctx.lineTo(cx + size * 0.35, cy + size * 0.5);
    ctx.lineTo(cx + size * 0.3, cy - size * 0.45);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Badge
    ctx.fillStyle = '#ffd54f'; ctx.strokeStyle = '#f57f17'; ctx.lineWidth = 1;
    ctx.font = `${size * 0.2}px serif`; ctx.textAlign = 'center';
    ctx.fillText('★', cx + size * 0.15, cy + size * 0.05);

    // Arms
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#e57373' : '#c62828';
      ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.6, cy - size * 0.05, size * 0.2, size * 0.38, s * 0.2, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Lasso (right hand)
    ctx.strokeStyle = '#a1887f'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx + size * 0.85, cy - size * 0.28, size * 0.2, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.65, cy - size * 0.28); ctx.lineTo(cx + size * 0.58, cy - size * 0.18); ctx.stroke();

    // Head
    ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.65, size * 0.42, size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Cat ears
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
      ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.3, cy - size * 0.98);
      ctx.lineTo(cx + s * (size * 0.3 + size * 0.15), cy - size * 0.98 - size * 0.25);
      ctx.lineTo(cx + s * size * 0.1, cy - size * 1.08);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Cowboy hat (10-gallon)
    ctx.fillStyle = flash ? '#8d6e63' : '#5d4037';
    ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 2;
    // Wide brim
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.98, size * 0.62, size * 0.14, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Crown
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.38, cy - size * 0.98);
    ctx.quadraticCurveTo(cx - size * 0.38, cy - size * 1.42, cx, cy - size * 1.45);
    ctx.quadraticCurveTo(cx + size * 0.38, cy - size * 1.42, cx + size * 0.38, cy - size * 0.98);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Hat band
    ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - size * 0.38, cy - size * 1.06); ctx.lineTo(cx + size * 0.38, cy - size * 1.06); ctx.stroke();

    // Eyes + smile
    ctx.fillStyle = '#5d4037';
    ctx.beginPath(); ctx.arc(cx - size * 0.16, cy - size * 0.68, size * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.16, cy - size * 0.68, size * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, cy - size * 0.57, size * 0.14, 0, Math.PI); ctx.stroke();

    ctx.restore();
  }

  // ── Robot Cat ─────────────────────────────────────────────────

  _drawRobotCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 1.1;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Legs (hydraulic pistons)
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#90a4ae' : '#546e7a';
      ctx.strokeStyle = '#263238'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.rect(cx + s * size * 0.22, cy + size * 0.92, s > 0 ? size * 0.32 : -size * 0.32, size * 0.42);
      ctx.fill(); ctx.stroke();
      // Piston detail
      ctx.strokeStyle = '#37474f'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(cx + s * size * 0.34, cy + size * 0.96); ctx.lineTo(cx + s * size * 0.34, cy + size * 1.28); ctx.stroke();
      // Foot
      ctx.fillStyle = flash ? '#78909c' : '#37474f';
      ctx.beginPath(); ctx.rect(cx + s * size * 0.16, cy + size * 1.32, s > 0 ? size * 0.5 : -size * 0.5, size * 0.14);
      ctx.fill(); ctx.stroke();
    }

    // Torso (big boxy)
    ctx.fillStyle = flash ? '#90a4ae' : '#37474f';
    ctx.strokeStyle = '#263238'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(cx - size * 0.72, cy - size * 0.05, size * 1.44, size * 1.02, size * 0.1);
    ctx.fill(); ctx.stroke();
    // Chest panel
    ctx.fillStyle = flash ? '#78909c' : '#263238';
    ctx.beginPath(); ctx.roundRect(cx - size * 0.52, cy + size * 0.1, size * 1.04, size * 0.65, size * 0.08);
    ctx.fill(); ctx.stroke();
    // Chest lights
    for (const [lx, lc] of [[-0.28, '#ef5350'], [0, '#ffd54f'], [0.28, '#4caf50']]) {
      ctx.fillStyle = flash ? '#ccc' : lc;
      ctx.beginPath(); ctx.arc(cx + lx * size, cy + size * 0.45, size * 0.09, 0, Math.PI * 2); ctx.fill();
    }

    // Arms (mechanical)
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#90a4ae' : '#546e7a';
      ctx.strokeStyle = '#263238'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.88, cy + size * 0.38, size * 0.22, size * 0.48, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Claw hand
      ctx.fillStyle = flash ? '#78909c' : '#37474f';
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.95, cy + size * 0.82, size * 0.2, size * 0.18, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Claw fingers
      ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(cx + s * size * (0.95 + i * 0.08), cy + size * 0.98);
        ctx.lineTo(cx + s * size * (0.95 + i * 0.1), cy + size * 1.14);
        ctx.stroke();
      }
    }

    // Neck joint
    ctx.fillStyle = flash ? '#90a4ae' : '#546e7a';
    ctx.strokeStyle = '#263238'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.rect(cx - size * 0.18, cy - size * 0.22, size * 0.36, size * 0.2); ctx.fill(); ctx.stroke();

    // Head (boxy)
    ctx.fillStyle = flash ? '#90a4ae' : '#37474f';
    ctx.strokeStyle = '#263238'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(cx - size * 0.55, cy - size * 0.92, size * 1.1, size * 0.75, size * 0.1);
    ctx.fill(); ctx.stroke();

    // Robot cat ears (antenna)
    for (const s of [-1, 1]) {
      ctx.strokeStyle = '#263238'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(cx + s * size * 0.35, cy - size * 0.92); ctx.lineTo(cx + s * size * 0.38, cy - size * 1.28); ctx.stroke();
      ctx.fillStyle = flash ? '#ef5350' : '#f44336';
      ctx.beginPath(); ctx.arc(cx + s * size * 0.38, cy - size * 1.32, size * 0.08, 0, Math.PI * 2); ctx.fill();
    }

    // Visor eyes (screen)
    ctx.fillStyle = flash ? '#80cbc4' : '#00bcd4';
    ctx.strokeStyle = '#006064'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(cx - size * 0.42, cy - size * 0.76, size * 0.84, size * 0.3, size * 0.06);
    ctx.fill(); ctx.stroke();
    // Eye pixels
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.rect(cx - size * 0.3, cy - size * 0.72, size * 0.2, size * 0.22); ctx.fill();
    ctx.beginPath(); ctx.rect(cx + size * 0.1, cy - size * 0.72, size * 0.2, size * 0.22); ctx.fill();
    ctx.fillStyle = flash ? '#80cbc4' : '#006064';
    ctx.beginPath(); ctx.rect(cx - size * 0.23, cy - size * 0.67, size * 0.1, size * 0.12); ctx.fill();
    ctx.beginPath(); ctx.rect(cx + size * 0.13, cy - size * 0.67, size * 0.1, size * 0.12); ctx.fill();

    // Speaker mouth grill
    ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 1.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(cx + i * size * 0.12, cy - size * 0.32); ctx.lineTo(cx + i * size * 0.12, cy - size * 0.2); ctx.stroke();
    }

    ctx.restore();
  }

  // ── Scythe Cat (grim reaper style) ───────────────────────────

  _drawScytheCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Dark reaper cloak
    ctx.fillStyle = flash ? '#333' : '#212121';
    ctx.strokeStyle = '#111'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.65, cy + size * 0.95);
    ctx.quadraticCurveTo(cx - size * 0.72, cy - size * 0.4, cx, cy - size * 0.55);
    ctx.quadraticCurveTo(cx + size * 0.72, cy - size * 0.4, cx + size * 0.65, cy + size * 0.95);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Cloak folds
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 1.5;
    for (const dx of [-0.32, 0, 0.32]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * size, cy - size * 0.35);
      ctx.quadraticCurveTo(cx + dx * size * 0.8, cy + size * 0.3, cx + dx * size, cy + size * 0.9);
      ctx.stroke();
    }

    // Scythe (large, dramatic)
    // Handle
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + size * 0.35, cy + size * 0.8); ctx.lineTo(cx - size * 0.42, cy - size * 1.5); ctx.stroke();
    // Blade
    ctx.save();
    ctx.translate(cx - size * 0.42, cy - size * 1.5);
    ctx.rotate(Math.PI * 0.15);
    const bladeGrad = ctx.createLinearGradient(0, 0, size * 0.9, 0);
    bladeGrad.addColorStop(0, '#e0e0e0');
    bladeGrad.addColorStop(0.5, '#9e9e9e');
    bladeGrad.addColorStop(1, '#212121');
    ctx.fillStyle = flash ? '#ccc' : bladeGrad;
    ctx.strokeStyle = '#757575'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(size * 0.65, -size * 0.2, size * 0.88, size * 0.18);
    ctx.quadraticCurveTo(size * 0.5, size * 0.1, size * 0.05, size * 0.32);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Blade gleam
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(size * 0.1, -size * 0.02); ctx.quadraticCurveTo(size * 0.55, -size * 0.15, size * 0.82, size * 0.12); ctx.stroke();
    ctx.restore();

    // Skull face inside hood
    ctx.fillStyle = flash ? '#ccc' : '#f5f5f5';
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.62, size * 0.36, size * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();
    // Skull eyes (dark hollows)
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.15, cy - size * 0.66, size * 0.1, size * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + size * 0.15, cy - size * 0.66, size * 0.1, size * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    // Nose cavity
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.54, size * 0.05, size * 0.06, 0, 0, Math.PI * 2); ctx.fill();
    // Teeth
    ctx.fillStyle = '#111';
    ctx.strokeStyle = '#ccc'; ctx.lineWidth = 1;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.rect(cx + i * size * 0.09 - size * 0.03, cy - size * 0.44, size * 0.06, size * 0.09); ctx.fill(); ctx.stroke();
    }

    // Cat ears (barely visible under hood)
    ctx.fillStyle = flash ? '#333' : '#1a1a1a';
    ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.28, cy - size * 0.9);
      ctx.lineTo(cx + s * (size * 0.28 + size * 0.15), cy - size * 0.9 - size * 0.22);
      ctx.lineTo(cx + s * size * 0.1, cy - size * 0.98);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  // ── Berserker Cat ─────────────────────────────────────────────

  _drawBerserkerCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Rage aura
    for (let i = 3; i >= 1; i--) {
      ctx.fillStyle = `rgba(255,${100 - i * 20},0,${0.08 * i})`;
      ctx.beginPath(); ctx.ellipse(cx, cy, size * (0.8 + i * 0.22), size * (0.9 + i * 0.22), 0, 0, Math.PI * 2); ctx.fill();
    }

    // Torn pants
    ctx.fillStyle = flash ? '#7e6a50' : '#4e342e';
    ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.62, size * 0.58, size * 0.44, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Torn edges
    ctx.strokeStyle = '#3e2723'; ctx.lineWidth = 1.5;
    for (const dx of [-0.42, -0.14, 0.18, 0.46]) {
      ctx.beginPath();
      ctx.moveTo(cx + dx * size, cy + size * 0.95);
      ctx.lineTo(cx + dx * size + (Math.random() > 0.5 ? size * 0.06 : -size * 0.06), cy + size * 1.1);
      ctx.stroke();
    }

    // Muscular torso (shirtless)
    ctx.fillStyle = flash ? '#ffab80' : '#e8956d';
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.05, size * 0.62, size * 0.68, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Battle scars
    ctx.strokeStyle = '#c62828'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - size * 0.3, cy - size * 0.3); ctx.lineTo(cx + size * 0.1, cy + size * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.2, cy - size * 0.18); ctx.lineTo(cx + size * 0.42, cy + size * 0.15); ctx.stroke();

    // Large swinging arms
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#ffab80' : '#e8956d';
      ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2;
      // Upper arm (raised)
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.72, cy - size * 0.3, size * 0.28, size * 0.44, s * -0.5, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Forearm (forward)
      ctx.beginPath(); ctx.ellipse(cx + s * size * 1.05, cy + size * 0.08, size * 0.22, size * 0.38, s * 0.5, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Axe weapon
    ctx.save();
    ctx.translate(cx + size * 1.18, cy - size * 0.15);
    ctx.rotate(-Math.PI * 0.25);
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, -size * 0.6); ctx.lineTo(0, size * 0.5); ctx.stroke();
    ctx.fillStyle = flash ? '#bbb' : '#78909c';
    ctx.strokeStyle = '#37474f'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-size * 0.08, -size * 0.6);
    ctx.quadraticCurveTo(-size * 0.5, -size * 0.4, -size * 0.38, -size * 0.1);
    ctx.lineTo(size * 0.08, -size * 0.6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Head
    ctx.fillStyle = flash ? '#ffab80' : '#ef7c4e';
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.65, size * 0.44, size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Wild hair (spiky)
    ctx.fillStyle = flash ? '#888' : '#3e2723';
    for (const [hx, hy, hr] of [[-0.38, -1.0, 0.12], [0, -1.12, 0.14], [0.38, -1.0, 0.12],
                                  [-0.25, -1.18, 0.1], [0.25, -1.18, 0.1]]) {
      ctx.beginPath(); ctx.arc(cx + hx * size, cy + hy * size, hr * size, 0, Math.PI * 2); ctx.fill();
    }

    // Cat ears (wild)
    ctx.fillStyle = flash ? '#ffab80' : '#ef7c4e';
    ctx.strokeStyle = '#bf360c'; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.3, cy - size * 0.98);
      ctx.lineTo(cx + s * (size * 0.3 + size * 0.22), cy - size * 0.98 - size * 0.35);
      ctx.lineTo(cx + s * size * 0.08, cy - size * 1.08);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Bloodshot rage eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.18, cy - size * 0.68, size * 0.12, size * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + size * 0.18, cy - size * 0.68, size * 0.12, size * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff1744';
    ctx.beginPath(); ctx.arc(cx - size * 0.18, cy - size * 0.68, size * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.18, cy - size * 0.68, size * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(cx - size * 0.18, cy - size * 0.68, size * 0.03, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.18, cy - size * 0.68, size * 0.03, 0, Math.PI * 2); ctx.fill();
    // Red veins in eyes
    ctx.strokeStyle = 'rgba(255,0,0,0.6)'; ctx.lineWidth = 0.8;
    for (const ox of [-size * 0.18, size * 0.18]) {
      ctx.beginPath(); ctx.moveTo(cx + ox - size * 0.1, cy - size * 0.66); ctx.lineTo(cx + ox, cy - size * 0.68); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx + ox + size * 0.1, cy - size * 0.7); ctx.lineTo(cx + ox, cy - size * 0.68); ctx.stroke();
    }

    // Screaming mouth
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(cx, cy - size * 0.54, size * 0.14, 0, Math.PI); ctx.fill();

    ctx.restore();
  }

  // ── Ice Cat ───────────────────────────────────────────────────

  _drawIceCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Ice crystal aura
    const iceAura = ctx.createRadialGradient(cx, cy, size * 0.2, cx, cy, size * 1.0);
    iceAura.addColorStop(0, 'rgba(179,229,252,0.3)');
    iceAura.addColorStop(1, 'rgba(179,229,252,0)');
    ctx.fillStyle = iceAura;
    ctx.beginPath(); ctx.ellipse(cx, cy, size * 1.0, size * 1.0, 0, 0, Math.PI * 2); ctx.fill();

    // Body (crystalline, faceted)
    const bodyGrad = ctx.createLinearGradient(cx - size * 0.6, cy - size * 0.6, cx + size * 0.6, cy + size * 0.6);
    bodyGrad.addColorStop(0, flash ? '#e3f2fd' : '#e1f5fe');
    bodyGrad.addColorStop(0.5, flash ? '#90caf9' : '#81d4fa');
    bodyGrad.addColorStop(1, flash ? '#42a5f5' : '#29b6f6');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#0277bd'; ctx.lineWidth = 2;
    // Hexagonal/crystal body shape
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI / 6;
      pts.push([cx + Math.cos(a) * size * 0.62, cy + Math.sin(a) * size * 0.65 + size * 0.1]);
    }
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    for (const [px, py] of pts.slice(1)) ctx.lineTo(px, py);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Crystal facets
    ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx, cy - size * 0.55); ctx.lineTo(cx, cy + size * 0.75); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - size * 0.55, cy + size * 0.1); ctx.lineTo(cx + size * 0.55, cy + size * 0.1); ctx.stroke();

    // Ice shard arms
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#b3e5fc' : '#81d4fa';
      ctx.strokeStyle = '#0277bd'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.58, cy - size * 0.22);
      ctx.lineTo(cx + s * size * 0.95, cy - size * 0.48);
      ctx.lineTo(cx + s * size * 1.05, cy - size * 0.28);
      ctx.lineTo(cx + s * size * 0.72, cy + size * 0.05);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Snowflake on chest
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
    for (let a = 0; a < Math.PI; a += Math.PI / 3) {
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * size * 0.32, cy + Math.sin(a) * size * 0.32 + size * 0.1);
      ctx.lineTo(cx - Math.cos(a) * size * 0.32, cy - Math.sin(a) * size * 0.32 + size * 0.1); ctx.stroke();
    }

    // Head (icy)
    const headGrad = ctx.createLinearGradient(cx, cy - size * 1.05, cx, cy - size * 0.28);
    headGrad.addColorStop(0, flash ? '#e3f2fd' : '#e1f5fe');
    headGrad.addColorStop(1, flash ? '#90caf9' : '#4fc3f7');
    ctx.fillStyle = headGrad;
    ctx.strokeStyle = '#0277bd'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.65, size * 0.44, size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Ice spike ears
    ctx.fillStyle = flash ? '#b3e5fc' : '#81d4fa';
    ctx.strokeStyle = '#0277bd'; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.3, cy - size * 0.98);
      ctx.lineTo(cx + s * (size * 0.3 + size * 0.2), cy - size * 0.98 - size * 0.38);
      ctx.lineTo(cx + s * size * 0.08, cy - size * 1.06);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Crystal eyes
    ctx.fillStyle = '#e1f5fe';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.18, cy - size * 0.68, size * 0.11, size * 0.13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + size * 0.18, cy - size * 0.68, size * 0.11, size * 0.13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0288d1';
    ctx.beginPath(); ctx.arc(cx - size * 0.18, cy - size * 0.68, size * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.18, cy - size * 0.68, size * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx - size * 0.14, cy - size * 0.72, size * 0.03, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.22, cy - size * 0.72, size * 0.03, 0, Math.PI * 2); ctx.fill();

    // Frost breath
    ctx.strokeStyle = 'rgba(179,229,252,0.6)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + size * 0.35, cy - size * 0.58); ctx.lineTo(cx + size * 0.58, cy - size * 0.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.35, cy - size * 0.64); ctx.lineTo(cx + size * 0.62, cy - size * 0.64); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.35, cy - size * 0.7); ctx.lineTo(cx + size * 0.56, cy - size * 0.78); ctx.stroke();

    ctx.restore();
  }

  // ── Lightning Cat ─────────────────────────────────────────────

  _drawLightningCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Electric aura
    for (let i = 3; i >= 1; i--) {
      ctx.strokeStyle = `rgba(255,235,59,${0.15 * i})`;
      ctx.lineWidth = i * 4;
      ctx.beginPath(); ctx.ellipse(cx, cy, size * (0.7 + i * 0.18), size * (0.75 + i * 0.18), 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Body (electric yellow)
    const bodyGrad = ctx.createRadialGradient(cx - size * 0.2, cy - size * 0.2, 0, cx, cy, size * 0.72);
    bodyGrad.addColorStop(0, flash ? '#fff9c4' : '#fff176');
    bodyGrad.addColorStop(1, flash ? '#f9a825' : '#f57f17');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#f57f17'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.1, size * 0.6, size * 0.68, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Lightning bolt markings on body
    ctx.fillStyle = flash ? '#f57f17' : '#fff176';
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.12, cy - size * 0.28);
    ctx.lineTo(cx + size * 0.08, cy + size * 0.05);
    ctx.lineTo(cx - size * 0.04, cy + size * 0.05);
    ctx.lineTo(cx + size * 0.16, cy + size * 0.42);
    ctx.lineTo(cx - size * 0.04, cy + size * 0.1);
    ctx.lineTo(cx + size * 0.1, cy + size * 0.1);
    ctx.closePath(); ctx.fill();

    // Arms with electric sparks
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#fff9c4' : '#fdd835';
      ctx.strokeStyle = '#f57f17'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.65, cy - size * 0.05, size * 0.22, size * 0.38, s * 0.25, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Electric sparks at hand
      ctx.strokeStyle = '#fff9c4'; ctx.lineWidth = 1.5; ctx.lineCap = 'round';
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(cx + s * size * 0.65, cy + size * 0.35);
        ctx.lineTo(cx + s * size * 0.65 + Math.cos(a) * size * 0.18, cy + size * 0.35 + Math.sin(a) * size * 0.18);
        ctx.stroke();
      }
    }

    // Head
    ctx.fillStyle = flash ? '#fff9c4' : '#fdd835';
    ctx.strokeStyle = '#f57f17'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.65, size * 0.44, size * 0.42, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Lightning bolt ears
    ctx.fillStyle = flash ? '#fdd835' : '#f9a825';
    ctx.strokeStyle = '#f57f17'; ctx.lineWidth = 1.8;
    for (const s of [-1, 1]) {
      // Zigzag ear shape
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.28, cy - size * 0.98);
      ctx.lineTo(cx + s * (size * 0.28 + size * 0.12), cy - size * 1.16);
      ctx.lineTo(cx + s * (size * 0.28 + size * 0.05), cy - size * 1.08);
      ctx.lineTo(cx + s * (size * 0.28 + size * 0.2), cy - size * 1.3);
      ctx.lineTo(cx + s * size * 0.1, cy - size * 1.1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Glowing electric eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.17, cy - size * 0.68, size * 0.13, size * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + size * 0.17, cy - size * 0.68, size * 0.13, size * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    const eyeG = ctx.createRadialGradient(cx - size * 0.17, cy - size * 0.68, 0, cx - size * 0.17, cy - size * 0.68, size * 0.13);
    eyeG.addColorStop(0, '#fff'); eyeG.addColorStop(0.5, '#ffeb3b'); eyeG.addColorStop(1, '#f57f17');
    ctx.fillStyle = eyeG;
    ctx.beginPath(); ctx.ellipse(cx - size * 0.17, cy - size * 0.68, size * 0.13, size * 0.12, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e65100';
    ctx.beginPath(); ctx.arc(cx - size * 0.17, cy - size * 0.68, size * 0.06, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.17, cy - size * 0.68, size * 0.06, 0, Math.PI * 2); ctx.fill();

    // Ambient lightning bolts
    ctx.strokeStyle = '#fff9c4'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    const drawBolt = (x, y, scale) => {
      ctx.beginPath(); ctx.moveTo(x, y);
      ctx.lineTo(x + scale * 0.3, y + scale * 0.4);
      ctx.lineTo(x + scale * 0.1, y + scale * 0.4);
      ctx.lineTo(x + scale * 0.4, y + scale * 0.8);
      ctx.stroke();
    };
    drawBolt(cx - size * 0.85, cy - size * 0.6, size * 0.42);
    drawBolt(cx + size * 0.68, cy - size * 0.55, size * 0.35);

    ctx.restore();
  }

  // ── Priest Cat ────────────────────────────────────────────────

  _drawPriestCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Holy glow
    const holyGlow = ctx.createRadialGradient(cx, cy - size * 0.5, 0, cx, cy - size * 0.5, size * 1.1);
    holyGlow.addColorStop(0, 'rgba(255,249,196,0.25)');
    holyGlow.addColorStop(1, 'rgba(255,249,196,0)');
    ctx.fillStyle = holyGlow;
    ctx.beginPath(); ctx.ellipse(cx, cy, size * 1.1, size * 1.1, 0, 0, Math.PI * 2); ctx.fill();

    // White/gold vestments
    ctx.fillStyle = flash ? '#f5f5f5' : '#fafafa';
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.52, cy + size * 0.95);
    ctx.lineTo(cx - size * 0.42, cy - size * 0.32);
    ctx.quadraticCurveTo(cx, cy - size * 0.42, cx + size * 0.42, cy - size * 0.32);
    ctx.lineTo(cx + size * 0.52, cy + size * 0.95);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Gold cross on vestment
    ctx.fillStyle = flash ? '#f9a825' : '#fdd835';
    ctx.beginPath(); ctx.rect(cx - size * 0.04, cy - size * 0.15, size * 0.08, size * 0.52); ctx.fill();
    ctx.beginPath(); ctx.rect(cx - size * 0.2, cy + size * 0.06, size * 0.4, size * 0.08); ctx.fill();
    // Gold trim
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx - size * 0.52, cy + size * 0.95); ctx.lineTo(cx, cy + size * 0.55); ctx.lineTo(cx + size * 0.52, cy + size * 0.95); ctx.stroke();

    // Arms holding staff
    ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 2;
    for (const s of [-1, 1]) {
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.52, cy - size * 0.1, size * 0.2, size * 0.36, s * 0.2, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Holy staff (right hand)
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + size * 0.52, cy + size * 0.6); ctx.lineTo(cx + size * 0.6, cy - size * 1.35); ctx.stroke();
    // Cross at top of staff
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 4;
    ctx.lineCap = 'square';
    ctx.beginPath(); ctx.moveTo(cx + size * 0.6, cy - size * 1.35); ctx.lineTo(cx + size * 0.6, cy - size * 0.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.4, cy - size * 1.18); ctx.lineTo(cx + size * 0.8, cy - size * 1.18); ctx.stroke();
    // Staff orb
    const staffOrb = ctx.createRadialGradient(cx + size * 0.6, cy - size * 1.38, 0, cx + size * 0.6, cy - size * 1.38, size * 0.16);
    staffOrb.addColorStop(0, '#fff9c4'); staffOrb.addColorStop(1, '#fdd835');
    ctx.fillStyle = staffOrb;
    ctx.strokeStyle = '#f9a825'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx + size * 0.6, cy - size * 1.4, size * 0.16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    // Head
    ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.65, size * 0.42, size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Mitre (bishop hat)
    ctx.fillStyle = flash ? '#f5f5f5' : '#fafafa';
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.34, cy - size * 0.96);
    ctx.quadraticCurveTo(cx - size * 0.28, cy - size * 1.4, cx, cy - size * 1.55);
    ctx.quadraticCurveTo(cx + size * 0.28, cy - size * 1.4, cx + size * 0.34, cy - size * 0.96);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Hat band
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx - size * 0.34, cy - size * 0.96); ctx.lineTo(cx + size * 0.34, cy - size * 0.96); ctx.stroke();
    // Cross on hat
    ctx.fillStyle = '#fdd835';
    ctx.beginPath(); ctx.rect(cx - size * 0.03, cy - size * 1.42, size * 0.06, size * 0.32); ctx.fill();
    ctx.beginPath(); ctx.rect(cx - size * 0.14, cy - size * 1.28, size * 0.28, size * 0.06); ctx.fill();

    // Cat ears tucked under hat
    ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 1.5;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.28, cy - size * 0.96);
      ctx.lineTo(cx + s * (size * 0.28 + size * 0.12), cy - size * 0.96 - size * 0.18);
      ctx.lineTo(cx + s * size * 0.1, cy - size * 1.02);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Gentle eyes
    ctx.fillStyle = '#4a148c';
    ctx.beginPath(); ctx.ellipse(cx - size * 0.16, cy - size * 0.68, size * 0.09, size * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + size * 0.16, cy - size * 0.68, size * 0.09, size * 0.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, cy - size * 0.56, size * 0.12, 0, Math.PI); ctx.stroke();

    ctx.restore();
  }

  // ── Gladiator Cat ─────────────────────────────────────────────

  _drawGladiatorCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Sandal boots
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#d4a470' : '#a0522d';
      ctx.strokeStyle = '#6d3410'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.24, cy + size * 0.88, size * 0.22, size * 0.18, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      // Sandal straps
      ctx.strokeStyle = '#6d3410'; ctx.lineWidth = 1.5;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath(); ctx.moveTo(cx + s * size * (0.24 - 0.14 + i * 0.14), cy + size * 0.75);
        ctx.lineTo(cx + s * size * (0.24 - 0.14 + i * 0.14), cy + size * 0.88); ctx.stroke();
      }
    }

    // Leg greaves
    for (const s of [-1, 1]) {
      ctx.fillStyle = flash ? '#c0c0c0' : '#bdbdbd';
      ctx.strokeStyle = '#757575'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx + s * size * 0.24, cy + size * 0.62, size * 0.2, size * 0.3, 0, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Loin cloth / pteruges (skirt strips)
    ctx.fillStyle = flash ? '#eeeeee' : '#f5f5f5';
    ctx.strokeStyle = '#9e9e9e'; ctx.lineWidth = 1.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * size * 0.14 - size * 0.04, cy + size * 0.26);
      ctx.lineTo(cx + i * size * 0.14 - size * 0.04, cy + size * 0.58);
      ctx.lineTo(cx + i * size * 0.14 + size * 0.04, cy + size * 0.58);
      ctx.lineTo(cx + i * size * 0.14 + size * 0.04, cy + size * 0.26);
      ctx.fill(); ctx.stroke();
    }

    // Cuirass (chest armor)
    ctx.fillStyle = flash ? '#c0c0c0' : '#bdbdbd';
    ctx.strokeStyle = '#757575'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.05, size * 0.55, size * 0.55, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Muscle lines on cuirass
    ctx.strokeStyle = '#9e9e9e'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(cx - size * 0.2, cy - size * 0.1, size * 0.22, size * 0.18, 0.3, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(cx + size * 0.2, cy - size * 0.1, size * 0.22, size * 0.18, -0.3, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy - size * 0.28); ctx.lineTo(cx, cy + size * 0.22); ctx.stroke();

    // Large shield (left arm)
    ctx.fillStyle = flash ? '#c62828' : '#c62828';
    ctx.strokeStyle = '#7f0000'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.92, cy - size * 0.6);
    ctx.lineTo(cx - size * 1.05, cy + size * 0.08);
    ctx.quadraticCurveTo(cx - size * 1.02, cy + size * 0.52, cx - size * 0.82, cy + size * 0.6);
    ctx.lineTo(cx - size * 0.7, cy + size * 0.08);
    ctx.lineTo(cx - size * 0.78, cy - size * 0.6);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Shield boss
    ctx.fillStyle = '#fdd835'; ctx.strokeStyle = '#f57f17'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx - size * 0.88, cy + size * 0.05, size * 0.12, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Shield eagle emblem
    ctx.fillStyle = '#fdd835';
    ctx.font = `${size * 0.22}px serif`; ctx.textAlign = 'center';
    ctx.fillText('🦅', cx - size * 0.88, cy - size * 0.2);

    // Gladius sword (right arm)
    ctx.save();
    ctx.translate(cx + size * 0.62, cy - size * 0.32);
    ctx.rotate(Math.PI * 0.12);
    ctx.strokeStyle = '#e0e0e0'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, size * 0.2); ctx.lineTo(0, -size * 0.65); ctx.stroke();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(size * 0.04, size * 0.15); ctx.lineTo(size * 0.04, -size * 0.58); ctx.stroke();
    ctx.fillStyle = '#8d6e63'; ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(0, size * 0.22, size * 0.16, size * 0.07, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(-size * 0.07, size * 0.22, size * 0.14, size * 0.3); ctx.fill(); ctx.stroke();
    ctx.restore();

    // Head
    ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
    ctx.strokeStyle = '#757575'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.62, size * 0.42, size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Gladiator helmet (galea with crest)
    ctx.fillStyle = flash ? '#bdbdbd' : '#9e9e9e';
    ctx.strokeStyle = '#616161'; ctx.lineWidth = 2;
    // Bowl
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.82, size * 0.46, size * 0.3, 0, Math.PI, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Neck guard
    ctx.beginPath(); ctx.rect(cx - size * 0.42, cy - size * 0.58, size * 0.84, size * 0.1); ctx.fill(); ctx.stroke();
    // Cheek guards
    ctx.beginPath(); ctx.rect(cx - size * 0.42, cy - size * 0.78, size * 0.12, size * 0.2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(cx + size * 0.3, cy - size * 0.78, size * 0.12, size * 0.2); ctx.fill(); ctx.stroke();
    // Crest (plume)
    ctx.fillStyle = '#c62828';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.ellipse(cx + i * size * 0.14, cy - size * 1.08, size * 0.08, size * 0.22, i * 0.3, 0, Math.PI * 2); ctx.fill();
    }

    // Cat ears tucked in helmet
    ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.35, cy - size * 0.96);
      ctx.lineTo(cx + s * (size * 0.35 + size * 0.1), cy - size * 0.96 - size * 0.16);
      ctx.lineTo(cx + s * size * 0.12, cy - size * 1.02);
      ctx.closePath(); ctx.fill();
    }

    // Fierce eyes through visor
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(cx - size * 0.16, cy - size * 0.7, size * 0.07, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.16, cy - size * 0.7, size * 0.07, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // ── Shaman Cat ────────────────────────────────────────────────

  _drawShamanCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Nature aura (green swirls)
    ctx.strokeStyle = 'rgba(76,175,80,0.3)'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      const d = size * 0.85;
      ctx.beginPath();
      ctx.arc(cx + Math.cos(a) * d * 0.4, cy + Math.sin(a) * d * 0.4 - size * 0.1, size * 0.18, a, a + Math.PI * 1.5);
      ctx.stroke();
    }

    // Robes (earthy green)
    ctx.fillStyle = flash ? '#558b2f' : '#33691e';
    ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.55, cy + size * 0.95);
    ctx.lineTo(cx - size * 0.46, cy - size * 0.3);
    ctx.quadraticCurveTo(cx, cy - size * 0.42, cx + size * 0.46, cy - size * 0.3);
    ctx.lineTo(cx + size * 0.55, cy + size * 0.95);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Robe bone/tooth trim
    ctx.fillStyle = '#f5f5f5'; ctx.strokeStyle = '#bdbdbd'; ctx.lineWidth = 1;
    for (let i = -3; i <= 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx + i * size * 0.15, cy + size * 0.95);
      ctx.lineTo(cx + i * size * 0.15 - size * 0.06, cy + size * 0.82);
      ctx.lineTo(cx + i * size * 0.15 + size * 0.06, cy + size * 0.82);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Totem staff (left hand)
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - size * 0.5, cy + size * 0.85); ctx.lineTo(cx - size * 0.6, cy - size * 1.4); ctx.stroke();
    // Totem top — stacked faces
    for (const [ty, tcol] of [[cy - size * 1.4, '#ef9a9a'], [cy - size * 1.1, '#a5d6a7'], [cy - size * 0.8, '#81d4fa']]) {
      ctx.fillStyle = tcol; ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.rect(cx - size * 0.72, ty - size * 0.15, size * 0.24, size * 0.28); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath(); ctx.arc(cx - size * 0.68, ty - size * 0.04, size * 0.04, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx - size * 0.55, ty - size * 0.04, size * 0.04, 0, Math.PI * 2); ctx.fill();
    }
    // Feathers on totem
    ctx.fillStyle = '#ff8f00';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(cx - size * 0.72 + i * size * 0.1, cy - size * 1.55, size * 0.05, size * 0.2, i * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bone necklace
    ctx.strokeStyle = '#f5f5f5'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy - size * 0.45, size * 0.32, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
    ctx.fillStyle = '#f5f5f5'; ctx.strokeStyle = '#9e9e9e'; ctx.lineWidth = 1;
    for (let i = 0; i < 5; i++) {
      const a = Math.PI * 0.15 + (i / 4) * Math.PI * 0.7;
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * size * 0.32, cy - size * 0.45 + Math.sin(a) * size * 0.32, size * 0.04, size * 0.06, a, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
    }

    // Head
    ctx.fillStyle = flash ? '#c8a470' : '#a0804a';
    ctx.strokeStyle = '#6d4c20'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.65, size * 0.42, size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Headdress (elaborate)
    ctx.fillStyle = flash ? '#558b2f' : '#2e7d32';
    ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.94, size * 0.48, size * 0.2, 0, Math.PI, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    // Headdress feathers
    const featherColors = ['#ef5350', '#ff9800', '#fdd835', '#4caf50', '#29b6f6', '#7c4dff'];
    for (let i = 0; i < 6; i++) {
      const a = Math.PI * (0.2 + i * 0.12);
      ctx.fillStyle = featherColors[i];
      ctx.beginPath();
      ctx.ellipse(cx + Math.cos(a) * size * 0.48, cy - size * 0.94 + Math.sin(a) * size * 0.2 - size * 0.32, size * 0.06, size * 0.3, a - Math.PI * 0.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Cat ears under headdress
    ctx.fillStyle = flash ? '#c8a470' : '#a0804a';
    ctx.strokeStyle = '#6d4c20'; ctx.lineWidth = 1.8;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.3, cy - size * 0.98);
      ctx.lineTo(cx + s * (size * 0.3 + size * 0.15), cy - size * 0.98 - size * 0.24);
      ctx.lineTo(cx + s * size * 0.1, cy - size * 1.07);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Tribal face paint
    ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(cx - size * 0.3, cy - size * 0.7); ctx.lineTo(cx - size * 0.12, cy - size * 0.68); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + size * 0.12, cy - size * 0.68); ctx.lineTo(cx + size * 0.3, cy - size * 0.7); ctx.stroke();

    // Eyes (amber)
    ctx.fillStyle = '#ff8f00';
    ctx.beginPath(); ctx.arc(cx - size * 0.15, cy - size * 0.68, size * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.15, cy - size * 0.68, size * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(cx - size * 0.15, cy - size * 0.68, size * 0.04, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + size * 0.15, cy - size * 0.68, size * 0.04, 0, Math.PI * 2); ctx.fill();

    ctx.restore();
  }

  // ── Dark Mage Cat ─────────────────────────────────────────────

  _drawDarkMageCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Dark void aura (rotating)
    for (let i = 4; i >= 1; i--) {
      const auraGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, size * (0.6 + i * 0.2));
      auraGrad.addColorStop(0, `rgba(63,0,120,${0.12 * i})`);
      auraGrad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath(); ctx.ellipse(cx, cy, size * (0.6 + i * 0.2), size * (0.6 + i * 0.2), 0, 0, Math.PI * 2); ctx.fill();
    }

    // Dark flowing robes
    ctx.fillStyle = flash ? '#283593' : '#1a237e';
    ctx.strokeStyle = '#0d0d3d'; ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.6, cy + size * 0.95);
    ctx.lineTo(cx - size * 0.5, cy - size * 0.3);
    ctx.quadraticCurveTo(cx, cy - size * 0.44, cx + size * 0.5, cy - size * 0.3);
    ctx.lineTo(cx + size * 0.6, cy + size * 0.95);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Silver rune markings
    ctx.strokeStyle = 'rgba(180,180,220,0.5)'; ctx.lineWidth = 1.2;
    const runes = [[cx - size * 0.28, cy + size * 0.1], [cx + size * 0.1, cy + size * 0.4], [cx - size * 0.1, cy + size * 0.72]];
    for (const [rx, ry] of runes) {
      ctx.beginPath(); ctx.arc(rx, ry, size * 0.1, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx - size * 0.1, ry); ctx.lineTo(rx + size * 0.1, ry); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(rx, ry - size * 0.1); ctx.lineTo(rx, ry + size * 0.1); ctx.stroke();
    }

    // Shadow tendrils from cloak
    ctx.strokeStyle = 'rgba(63,0,120,0.6)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (const [tx, ty, tc] of [[-0.7, 0.85, -0.3], [0.7, 0.85, 0.3], [-0.3, 0.95, -0.5], [0.3, 0.95, 0.5]]) {
      ctx.beginPath(); ctx.moveTo(cx + tx * size, cy + ty * size);
      ctx.quadraticCurveTo(cx + tx * size + tc * size * 0.4, cy + size * 1.2, cx + tx * size + tc * size * 0.2, cy + size * 1.4);
      ctx.stroke();
    }

    // Dark orb floating at left hand
    const orbX = cx - size * 0.72, orbY = cy - size * 0.2;
    const darkOrb = ctx.createRadialGradient(orbX, orbY, 0, orbX, orbY, size * 0.28);
    darkOrb.addColorStop(0, '#9c27b0'); darkOrb.addColorStop(0.5, '#4a148c'); darkOrb.addColorStop(1, '#0d0d3d');
    ctx.fillStyle = darkOrb;
    ctx.strokeStyle = '#ce93d8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(orbX, orbY, size * 0.28, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Orb crack pattern
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(orbX - size * 0.15, orbY - size * 0.12); ctx.lineTo(orbX, orbY + size * 0.08); ctx.lineTo(orbX + size * 0.12, orbY - size * 0.06); ctx.stroke();
    // Orb glow
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(orbX - size * 0.1, orbY - size * 0.1, size * 0.06, 0, Math.PI * 2); ctx.fill();
    // Dark stars orbiting orb
    ctx.fillStyle = '#e1bee7';
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      ctx.beginPath(); ctx.arc(orbX + Math.cos(a) * size * 0.36, orbY + Math.sin(a) * size * 0.36, size * 0.04, 0, Math.PI * 2); ctx.fill();
    }

    // Dark staff (right hand, elegant)
    ctx.strokeStyle = '#0d0d3d'; ctx.lineWidth = 4.5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx + size * 0.5, cy + size * 0.85); ctx.lineTo(cx + size * 0.62, cy - size * 1.35); ctx.stroke();
    ctx.strokeStyle = '#9c27b0'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cx + size * 0.5, cy + size * 0.85); ctx.lineTo(cx + size * 0.62, cy - size * 1.35); ctx.stroke();
    // Moon crescent at top
    ctx.fillStyle = flash ? '#9c27b0' : '#1a237e'; ctx.strokeStyle = '#ce93d8'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx + size * 0.62, cy - size * 1.42, size * 0.22, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = flash ? '#333' : '#0d0d3d';
    ctx.beginPath(); ctx.arc(cx + size * 0.72, cy - size * 1.48, size * 0.18, 0, Math.PI * 2); ctx.fill();

    // Head
    ctx.fillStyle = flash ? '#c5cae9' : '#b0bec5';
    ctx.strokeStyle = '#0d0d3d'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy - size * 0.62, size * 0.42, size * 0.4, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Long dark hair
    ctx.fillStyle = flash ? '#283593' : '#090920';
    ctx.strokeStyle = '#0d0d3d'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - size * 0.4, cy - size * 0.72);
    ctx.quadraticCurveTo(cx - size * 0.55, cy, cx - size * 0.48, cy + size * 0.5);
    ctx.quadraticCurveTo(cx - size * 0.35, cy + size * 0.3, cx - size * 0.32, cy - size * 0.72);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + size * 0.1, cy - size * 0.98);
    ctx.quadraticCurveTo(cx + size * 0.5, cy - size * 0.6, cx + size * 0.45, cy + size * 0.1);
    ctx.quadraticCurveTo(cx + size * 0.32, cy - size * 0.1, cx + size * 0.28, cy - size * 0.98);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Dark wizard crown
    ctx.fillStyle = flash ? '#4a148c' : '#1a237e';
    ctx.strokeStyle = '#ce93d8'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.rect(cx - size * 0.44, cy - size * 0.98, size * 0.88, size * 0.12); ctx.fill(); ctx.stroke();
    // Crown points with dark gems
    for (const [px, gc] of [[-0.28, '#9c27b0'], [0, '#7b1fa2'], [0.28, '#9c27b0']]) {
      ctx.fillStyle = flash ? '#4a148c' : '#1a237e';
      ctx.beginPath();
      ctx.moveTo(cx + px * size - size * 0.1, cy - size * 0.98);
      ctx.lineTo(cx + px * size, cy - size * 1.22);
      ctx.lineTo(cx + px * size + size * 0.1, cy - size * 0.98);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = gc;
      ctx.beginPath(); ctx.arc(cx + px * size, cy - size * 1.12, size * 0.06, 0, Math.PI * 2); ctx.fill();
    }

    // Cat ears framed by hair
    ctx.fillStyle = flash ? '#c5cae9' : '#9fa8da';
    ctx.strokeStyle = '#0d0d3d'; ctx.lineWidth = 1.8;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + s * size * 0.25, cy - size * 0.94);
      ctx.lineTo(cx + s * (size * 0.25 + size * 0.15), cy - size * 0.94 - size * 0.26);
      ctx.lineTo(cx + s * size * 0.08, cy - size * 1.02);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Glowing violet eyes
    for (const ox of [-size * 0.17, size * 0.17]) {
      const eg = ctx.createRadialGradient(cx + ox, cy - size * 0.65, 0, cx + ox, cy - size * 0.65, size * 0.14);
      eg.addColorStop(0, '#ffffff'); eg.addColorStop(0.4, '#ce93d8'); eg.addColorStop(1, 'rgba(103,0,180,0)');
      ctx.fillStyle = eg;
      ctx.beginPath(); ctx.arc(cx + ox, cy - size * 0.65, size * 0.14, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#7b1fa2';
      ctx.beginPath(); ctx.arc(cx + ox, cy - size * 0.65, size * 0.06, 0, Math.PI * 2); ctx.fill();
    }

    // Thin cold mouth
    ctx.strokeStyle = '#9c27b0'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(cx - size * 0.14, cy - size * 0.52); ctx.lineTo(cx + size * 0.14, cy - size * 0.52); ctx.stroke();

    ctx.restore();
  }

  // ── Colossus Cat (massive war beast with riders) ─────────────

  _drawColossusCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 1.6;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Massive armored beast body
    ctx.fillStyle = flash ? '#333' : '#1a1a1a';
    ctx.strokeStyle = '#000'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(cx, cy + size * 0.8, size * 1.5, size * 1.0, 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    // Armor plates on body
    ctx.fillStyle = flash ? '#555' : '#b71c1c';
    ctx.strokeStyle = '#7f0000'; ctx.lineWidth = 2;
    for (const [px, py, pw, ph] of [[-0.8,-0.1,0.5,0.4],[0.3,-0.1,0.5,0.4],[-0.3,0.4,0.6,0.35]]) {
      ctx.beginPath(); ctx.ellipse(cx+px*size, cy+py*size+size*0.8, pw*size, ph*size, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // 4 massive legs
    ctx.fillStyle = flash ? '#333' : '#212121';
    ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
    for (const [lx, la] of [[-1.0,0.1],[-0.4,0.05],[0.4,0.05],[1.0,0.1]]) {
      ctx.beginPath(); ctx.ellipse(cx+lx*size, cy+size*1.65+la*size, size*0.28, size*0.5, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      // Clawed foot
      ctx.fillStyle = flash ? '#444' : '#37474f';
      ctx.beginPath(); ctx.ellipse(cx+lx*size, cy+size*2.12, size*0.38, size*0.2, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = flash ? '#333' : '#212121';
    }

    // Beast head
    ctx.fillStyle = flash ? '#333' : '#1a1a1a';
    ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx - size*0.85, cy + size*0.1, size*0.65, size*0.52, -0.3, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Beast teeth
    ctx.fillStyle = '#f5f5f5';
    for (const ty of [0.22, 0.34]) {
      for (const tx of [-1.3,-1.15,-1.0,-0.85]) {
        ctx.beginPath(); ctx.moveTo(cx+tx*size, cy+ty*size);
        ctx.lineTo(cx+tx*size-size*0.04, cy+(ty+0.12)*size);
        ctx.lineTo(cx+tx*size+size*0.04, cy+(ty+0.12)*size);
        ctx.closePath(); ctx.fill();
      }
    }

    // Beast glowing eyes
    for (const [ex, ey] of [[-1.08,-0.08],[-0.72,-0.06]]) {
      const eg = ctx.createRadialGradient(cx+ex*size, cy+ey*size, 0, cx+ex*size, cy+ey*size, size*0.12);
      eg.addColorStop(0,'#ff1744'); eg.addColorStop(1,'rgba(255,23,68,0)');
      ctx.fillStyle = eg;
      ctx.beginPath(); ctx.arc(cx+ex*size, cy+ey*size, size*0.12, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle='#ff1744';
      ctx.beginPath(); ctx.arc(cx+ex*size, cy+ey*size, size*0.06, 0, Math.PI*2); ctx.fill();
    }

    // Riders on back — Warrior
    const rx = cx + size*0.1, ry = cy - size*0.28;
    ctx.fillStyle = flash ? '#555' : '#37474f';
    ctx.strokeStyle = '#263238'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(rx, ry, size*0.28, size*0.35, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(rx, ry-size*0.5, size*0.22, size*0.2, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Rider axe
    ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.moveTo(rx+size*0.28, ry-size*0.4); ctx.lineTo(rx+size*0.28, ry+size*0.1); ctx.stroke();
    ctx.fillStyle='#9e9e9e';
    ctx.beginPath(); ctx.arc(rx+size*0.28, ry-size*0.44, size*0.14, -0.8, 0.5); ctx.fill();

    // Rider — Archer (back)
    const ax = cx - size*0.45, ay = cy - size*0.32;
    ctx.fillStyle = flash ? '#4a148c' : '#1a237e';
    ctx.strokeStyle = '#0d0d3d'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(ax, ay, size*0.22, size*0.3, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(ax, ay-size*0.42, size*0.18, size*0.17, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Bow
    ctx.strokeStyle='#795548'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(ax-size*0.32, ay-size*0.2, size*0.3, -0.6, 0.6); ctx.stroke();
    ctx.strokeStyle='#ddd'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(ax-size*0.32+size*0.3*Math.cos(-0.6), ay-size*0.2+size*0.3*Math.sin(-0.6));
    ctx.lineTo(ax-size*0.32+size*0.3*Math.cos(0.6), ay-size*0.2+size*0.3*Math.sin(0.6)); ctx.stroke();

    // Rider — Mage (top)
    const mx = cx + size*0.55, my = cy - size*0.2;
    ctx.fillStyle = flash ? '#4a148c' : '#7b1fa2';
    ctx.strokeStyle='#4a148c'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.ellipse(mx, my, size*0.2, size*0.28, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(mx, my-size*0.4, size*0.17, size*0.16, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Magic orb
    const mg = ctx.createRadialGradient(mx-size*0.3, my-size*0.3, 0, mx-size*0.3, my-size*0.3, size*0.15);
    mg.addColorStop(0,'#e040fb'); mg.addColorStop(1,'#4a148c');
    ctx.fillStyle=mg;
    ctx.beginPath(); ctx.arc(mx-size*0.32, my-size*0.28, size*0.15, 0, Math.PI*2); ctx.fill();

    // Chains on beast
    ctx.strokeStyle='#ffd54f'; ctx.lineWidth=2; ctx.setLineDash([size*0.05, size*0.05]);
    ctx.beginPath(); ctx.moveTo(cx-size*1.4, cy+size*0.3); ctx.lineTo(cx-size*0.6, cy-size*0.15); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx+size*1.4, cy+size*0.3); ctx.lineTo(cx+size*0.6, cy-size*0.12); ctx.stroke();
    ctx.setLineDash([]);

    // Fire under feet
    for (const [fx, fy] of [[-1.0,2.1],[-0.35,2.1],[0.35,2.1],[1.0,2.1]]) {
      const fg = ctx.createRadialGradient(cx+fx*size, cy+fy*size, 0, cx+fx*size, cy+fy*size, size*0.3);
      fg.addColorStop(0,'rgba(255,200,0,0.9)'); fg.addColorStop(0.5,'rgba(255,80,0,0.6)'); fg.addColorStop(1,'rgba(255,0,0,0)');
      ctx.fillStyle=fg;
      ctx.beginPath(); ctx.ellipse(cx+fx*size, cy+fy*size, size*0.3, size*0.22, 0, 0, Math.PI*2); ctx.fill();
    }

    ctx.restore();
  }

  // ── Mushroom Cat ──────────────────────────────────────────────

  _drawMushroomCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, groundY = unit.y;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Stalk/body
    ctx.fillStyle = flash ? '#f0e0d0' : '#ffccbc';
    ctx.strokeStyle = '#8d6e63'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, groundY - size*0.55, size*0.35, size*0.52, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Stubby legs
    for (const s of [-1,1]) {
      ctx.fillStyle = flash ? '#f0e0d0' : '#ffccbc';
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.2, groundY-size*0.1, size*0.14, size*0.18, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // Mushroom cap (big red with spots)
    ctx.fillStyle = flash ? '#ef9a9a' : '#e53935';
    ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, groundY-size*1.05, size*0.72, size*0.52, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // Cap underside
    ctx.fillStyle = flash ? '#f5f5f5' : '#fafafa';
    ctx.beginPath(); ctx.ellipse(cx, groundY-size*0.92, size*0.68, size*0.18, 0, 0, Math.PI*2);
    ctx.fill();
    // White spots
    ctx.fillStyle = flash ? '#eee' : '#ffffff';
    for (const [sx,sy,sr] of [[-0.28,-1.18,0.1],[0.22,-1.22,0.12],[0,-1.38,0.09],[-0.5,-1.05,0.08],[0.48,-1.08,0.08]]) {
      ctx.beginPath(); ctx.arc(cx+sx*size, groundY+sy*size, sr*size, 0, Math.PI*2); ctx.fill();
    }

    // Cat face on stalk
    const fy = groundY - size*0.58;
    ctx.fillStyle = '#5d4037';
    ctx.beginPath(); ctx.arc(cx-size*0.12, fy, size*0.07, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.12, fy, size*0.07, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle='#5d4037'; ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.arc(cx, fy+size*0.1, size*0.12, 0, Math.PI); ctx.stroke();

    // Tiny cat ears on cap edge
    ctx.fillStyle = flash ? '#ef9a9a' : '#e53935';
    ctx.strokeStyle='#b71c1c'; ctx.lineWidth=1.5;
    for (const s of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.58, groundY-size*1.05);
      ctx.lineTo(cx+s*(size*0.58+size*0.14), groundY-size*1.05-size*0.22);
      ctx.lineTo(cx+s*size*0.4, groundY-size*1.08);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // Spores floating up
    ctx.fillStyle = 'rgba(229,57,53,0.4)';
    for (const [sx,sy] of [[-0.5,-1.5],[0.4,-1.6],[0.1,-1.75],[-0.25,-1.8]]) {
      ctx.beginPath(); ctx.arc(cx+sx*size, groundY+sy*size, size*0.05, 0, Math.PI*2); ctx.fill();
    }
    ctx.restore();
  }

  // ── Detective Cat ─────────────────────────────────────────────

  _drawDetectiveCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Trench coat
    ctx.fillStyle = flash ? '#a0896e' : '#6d4c20';
    ctx.strokeStyle = '#4e342e'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx-size*0.58, cy+size*0.95);
    ctx.lineTo(cx-size*0.46, cy-size*0.28);
    ctx.quadraticCurveTo(cx, cy-size*0.4, cx+size*0.46, cy-size*0.28);
    ctx.lineTo(cx+size*0.58, cy+size*0.95);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Belt
    ctx.fillStyle='#3e2723'; ctx.strokeStyle='#212121'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.rect(cx-size*0.5, cy+size*0.22, size*1.0, size*0.1); ctx.fill(); ctx.stroke();
    // Coat lapels
    ctx.fillStyle = flash ? '#8d6e4a' : '#5d4037';
    ctx.beginPath();
    ctx.moveTo(cx-size*0.2, cy-size*0.38);
    ctx.lineTo(cx-size*0.4, cy+size*0.18);
    ctx.lineTo(cx, cy+size*0.1);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx+size*0.2, cy-size*0.38);
    ctx.lineTo(cx+size*0.4, cy+size*0.18);
    ctx.lineTo(cx, cy+size*0.1);
    ctx.closePath(); ctx.fill();

    // Magnifying glass (right hand)
    ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=3; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(cx+size*0.55, cy+size*0.15); ctx.lineTo(cx+size*0.82, cy+size*0.48); ctx.stroke();
    ctx.strokeStyle='#616161'; ctx.lineWidth=3.5;
    ctx.beginPath(); ctx.arc(cx+size*0.45, cy+size*0.04, size*0.24, 0, Math.PI*2); ctx.stroke();
    ctx.fillStyle='rgba(144,202,249,0.3)';
    ctx.beginPath(); ctx.arc(cx+size*0.45, cy+size*0.04, size*0.22, 0, Math.PI*2); ctx.fill();

    // Head
    ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
    ctx.strokeStyle='#4e342e'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.65, size*0.42, size*0.4, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Cat ears
    for (const s of [-1,1]) {
      ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
      ctx.strokeStyle='#4e342e'; ctx.lineWidth=1.8;
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.3, cy-size*0.98);
      ctx.lineTo(cx+s*(size*0.3+size*0.15), cy-size*0.98-size*0.25);
      ctx.lineTo(cx+s*size*0.1, cy-size*1.08);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Deerstalker hat
    ctx.fillStyle = flash ? '#a0896e' : '#795548';
    ctx.strokeStyle='#4e342e'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.88, size*0.48, size*0.24, 0, Math.PI, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // Front brim
    ctx.beginPath(); ctx.ellipse(cx+size*0.36, cy-size*0.82, size*0.22, size*0.1, 0.5, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Back brim
    ctx.beginPath(); ctx.ellipse(cx-size*0.36, cy-size*0.82, size*0.22, size*0.1, -0.5, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Hat dome
    ctx.beginPath();
    ctx.moveTo(cx-size*0.42, cy-size*0.9);
    ctx.quadraticCurveTo(cx-size*0.3, cy-size*1.25, cx, cy-size*1.28);
    ctx.quadraticCurveTo(cx+size*0.3, cy-size*1.25, cx+size*0.42, cy-size*0.9);
    ctx.fill(); ctx.stroke();

    // Shrewd eyes with monocle
    ctx.fillStyle='#1a1a1a';
    ctx.beginPath(); ctx.arc(cx-size*0.16, cy-size*0.68, size*0.08, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.16, cy-size*0.68, size*0.07, 0, Math.PI*2); ctx.fill();
    // Monocle
    ctx.strokeStyle='#ffd54f'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(cx+size*0.16, cy-size*0.68, size*0.14, 0, Math.PI*2); ctx.stroke();
    // Chain
    ctx.strokeStyle='#fdd835'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(cx+size*0.28, cy-size*0.62); ctx.lineTo(cx+size*0.38, cy-size*0.5); ctx.stroke();

    ctx.restore();
  }

  // ── Business Cat ──────────────────────────────────────────────

  _drawBusinessCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Suit trousers
    for (const s of [-1,1]) {
      ctx.fillStyle = flash ? '#78909c' : '#37474f';
      ctx.strokeStyle='#263238'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.22, cy+size*0.72, size*0.22, size*0.35, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      // Shoes
      ctx.fillStyle='#212121';
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.22, cy+size*0.98, size*0.25, size*0.14, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // Suit jacket body
    ctx.fillStyle = flash ? '#78909c' : '#37474f';
    ctx.strokeStyle='#263238'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.05, size*0.55, size*0.62, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // White shirt underneath
    ctx.fillStyle='#fafafa';
    ctx.beginPath();
    ctx.moveTo(cx-size*0.12, cy-size*0.45);
    ctx.lineTo(cx-size*0.12, cy+size*0.52);
    ctx.lineTo(cx+size*0.12, cy+size*0.52);
    ctx.lineTo(cx+size*0.12, cy-size*0.45);
    ctx.closePath(); ctx.fill();
    // Tie
    ctx.fillStyle='#c62828';
    ctx.beginPath();
    ctx.moveTo(cx-size*0.06, cy-size*0.42);
    ctx.lineTo(cx+size*0.06, cy-size*0.42);
    ctx.lineTo(cx+size*0.1, cy+size*0.28);
    ctx.lineTo(cx, cy+size*0.4);
    ctx.lineTo(cx-size*0.1, cy+size*0.28);
    ctx.closePath(); ctx.fill();
    // Suit lapels
    ctx.fillStyle = flash ? '#78909c' : '#37474f';
    ctx.strokeStyle='#263238'; ctx.lineWidth=1.5;
    for (const s of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.12, cy-size*0.44);
      ctx.lineTo(cx+s*size*0.44, cy-size*0.1);
      ctx.lineTo(cx+s*size*0.22, cy+size*0.12);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // Pocket square
    ctx.fillStyle='#fafafa';
    ctx.beginPath(); ctx.rect(cx+size*0.28, cy-size*0.28, size*0.14, size*0.1); ctx.fill();

    // Briefcase (left hand)
    ctx.fillStyle='#5d4037'; ctx.strokeStyle='#3e2723'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.roundRect(cx-size*0.85, cy+size*0.18, size*0.42, size*0.32, size*0.04);
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle='#8d6e63'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(cx-size*0.64, cy+size*0.18, size*0.12, Math.PI, Math.PI*2); ctx.stroke();
    ctx.strokeStyle='#3e2723'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.moveTo(cx-size*0.85, cy+size*0.32); ctx.lineTo(cx-size*0.43, cy+size*0.32); ctx.stroke();

    // Head
    ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
    ctx.strokeStyle='#263238'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.65, size*0.42, size*0.4, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Cat ears
    for (const s of [-1,1]) {
      ctx.fillStyle = flash ? '#ffe0b2' : '#ffccbc';
      ctx.strokeStyle='#263238'; ctx.lineWidth=1.8;
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.3, cy-size*0.98);
      ctx.lineTo(cx+s*(size*0.3+size*0.14), cy-size*0.98-size*0.24);
      ctx.lineTo(cx+s*size*0.1, cy-size*1.07);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Slicked hair
    ctx.fillStyle = flash ? '#555' : '#212121';
    ctx.beginPath();
    ctx.moveTo(cx-size*0.4, cy-size*0.94);
    ctx.quadraticCurveTo(cx-size*0.2, cy-size*1.1, cx+size*0.3, cy-size*1.04);
    ctx.quadraticCurveTo(cx+size*0.42, cy-size*0.98, cx+size*0.4, cy-size*0.92);
    ctx.lineTo(cx-size*0.4, cy-size*0.94); ctx.fill();

    // Serious professional face
    ctx.fillStyle='#37474f';
    ctx.beginPath(); ctx.arc(cx-size*0.16, cy-size*0.68, size*0.08, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.16, cy-size*0.68, size*0.08, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle='#37474f'; ctx.lineWidth=1.8;
    ctx.beginPath(); ctx.moveTo(cx-size*0.14, cy-size*0.54); ctx.lineTo(cx+size*0.14, cy-size*0.54); ctx.stroke();

    ctx.restore();
  }

  // ── Biker Cat ─────────────────────────────────────────────────

  _drawBikerCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, groundY = unit.y;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Motorcycle wheels
    for (const wx of [-size*0.65, size*0.65]) {
      ctx.fillStyle = flash ? '#555' : '#212121';
      ctx.strokeStyle='#424242'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(cx+wx, groundY-size*0.38, size*0.38, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=1.5;
      for (let a=0; a<Math.PI*2; a+=Math.PI/4) {
        ctx.beginPath(); ctx.moveTo(cx+wx, groundY-size*0.38);
        ctx.lineTo(cx+wx+Math.cos(a)*size*0.32, groundY-size*0.38+Math.sin(a)*size*0.32); ctx.stroke();
      }
      ctx.fillStyle='#757575';
      ctx.beginPath(); ctx.arc(cx+wx, groundY-size*0.38, size*0.1, 0, Math.PI*2); ctx.fill();
    }

    // Bike frame
    ctx.strokeStyle=flash?'#888':'#b71c1c'; ctx.lineWidth=6; ctx.lineCap='round';
    ctx.beginPath();
    ctx.moveTo(cx-size*0.65, groundY-size*0.38);
    ctx.lineTo(cx-size*0.15, groundY-size*0.72);
    ctx.lineTo(cx+size*0.28, groundY-size*0.72);
    ctx.lineTo(cx+size*0.65, groundY-size*0.38);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx-size*0.15, groundY-size*0.72);
    ctx.lineTo(cx, groundY-size*0.38);
    ctx.stroke();

    // Engine block
    ctx.fillStyle=flash?'#888':'#424242'; ctx.strokeStyle='#212121'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.rect(cx-size*0.28, groundY-size*0.82, size*0.56, size*0.32); ctx.fill(); ctx.stroke();
    // Exhaust pipes
    ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(cx-size*0.22, groundY-size*0.55); ctx.lineTo(cx-size*0.7, groundY-size*0.48); ctx.stroke();
    // Exhaust smoke
    ctx.fillStyle='rgba(150,150,150,0.35)';
    for (const [sx,sy,sr] of [[-0.82,-0.52,0.06],[-0.92,-0.56,0.08],[-1.0,-0.62,0.1]]) {
      ctx.beginPath(); ctx.arc(cx+sx*size, groundY+sy*size, sr*size, 0, Math.PI*2); ctx.fill();
    }

    // Handlebar
    ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(cx+size*0.2, groundY-size*0.88); ctx.lineTo(cx+size*0.55, groundY-size*0.88); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx+size*0.38, groundY-size*0.72); ctx.lineTo(cx+size*0.38, groundY-size*0.92); ctx.stroke();

    // Rider body (leather jacket)
    ctx.fillStyle=flash?'#333':'#212121'; ctx.strokeStyle='#111'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx+size*0.05, groundY-size*1.1, size*0.38, size*0.45, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // Jacket patches
    ctx.fillStyle='#b71c1c';
    ctx.font=`${size*0.18}px serif`; ctx.textAlign='center';
    ctx.fillText('★', cx+size*0.05, groundY-size*1.18);

    // Rider arms on bars
    ctx.strokeStyle=flash?'#333':'#212121'; ctx.lineWidth=5; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(cx+size*0.35, groundY-size*1.0); ctx.lineTo(cx+size*0.55, groundY-size*0.9); ctx.stroke();

    // Head with helmet
    ctx.fillStyle=flash?'#ef5350':'#b71c1c'; ctx.strokeStyle='#7f0000'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx+size*0.06, groundY-size*1.62, size*0.38, size*0.36, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // Visor
    ctx.fillStyle='rgba(100,200,255,0.45)';
    ctx.beginPath(); ctx.rect(cx-size*0.18, groundY-size*1.72, size*0.5, size*0.2); ctx.fill();
    ctx.strokeStyle='#7f0000'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.rect(cx-size*0.18, groundY-size*1.72, size*0.5, size*0.2); ctx.stroke();

    // Cat ears on helmet
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#ef5350':'#c62828';
      ctx.strokeStyle='#7f0000'; ctx.lineWidth=1.8;
      ctx.beginPath();
      ctx.moveTo(cx+size*0.06+s*size*0.28, groundY-size*1.9);
      ctx.lineTo(cx+size*0.06+s*(size*0.28+size*0.14), groundY-size*1.9-size*0.22);
      ctx.lineTo(cx+size*0.06+s*size*0.1, groundY-size*1.97);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Speed lines behind
    ctx.strokeStyle='rgba(180,180,180,0.4)'; ctx.lineWidth=1.5;
    for (const [ly, llen] of [[-0.4,0.8],[-0.55,0.6],[-0.7,0.5],[-0.25,0.7]]) {
      ctx.beginPath();
      ctx.moveTo(cx-size*0.75, groundY+ly*size);
      ctx.lineTo(cx-size*(0.75+llen), groundY+ly*size);
      ctx.stroke();
    }

    ctx.restore();
  }

  // ── Mermaid Cat ───────────────────────────────────────────────

  _drawMermaidCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 0.9;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Fish tail
    const tailGrad = ctx.createLinearGradient(cx, cy+size*0.3, cx, cy+size*1.2);
    tailGrad.addColorStop(0, flash?'#80deea':'#00acc1');
    tailGrad.addColorStop(1, flash?'#4dd0e1':'#00838f');
    ctx.fillStyle = tailGrad;
    ctx.strokeStyle='#006064'; ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(cx-size*0.38, cy+size*0.38);
    ctx.quadraticCurveTo(cx-size*0.22, cy+size*0.85, cx-size*0.55, cy+size*1.1);
    ctx.quadraticCurveTo(cx, cy+size*0.95, cx+size*0.55, cy+size*1.1);
    ctx.quadraticCurveTo(cx+size*0.22, cy+size*0.85, cx+size*0.38, cy+size*0.38);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Tail fin
    ctx.fillStyle=flash?'#4dd0e1':'#00838f';
    ctx.beginPath();
    ctx.moveTo(cx-size*0.55, cy+size*1.1);
    ctx.lineTo(cx-size*0.82, cy+size*1.38);
    ctx.lineTo(cx, cy+size*1.15);
    ctx.lineTo(cx+size*0.82, cy+size*1.38);
    ctx.lineTo(cx+size*0.55, cy+size*1.1);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Scale pattern
    ctx.fillStyle='rgba(0,100,100,0.2)';
    for (let row=0; row<4; row++) for (let col=-2; col<=2; col++) {
      ctx.beginPath();
      ctx.arc(cx+col*size*0.18+(row%2)*size*0.09, cy+size*(0.5+row*0.15), size*0.09, Math.PI, Math.PI*2);
      ctx.fill();
    }

    // Upper body (shell bra top)
    ctx.fillStyle=flash?'#80deea':'#00acc1';
    ctx.strokeStyle='#006064'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.05, size*0.44, size*0.52, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // Shell details
    ctx.strokeStyle='#006064'; ctx.lineWidth=1.5;
    for (const [sx, sc] of [[-0.2, -1], [0.2, 1]]) {
      ctx.beginPath(); ctx.arc(cx+sx*size, cy-size*0.1, size*0.2, 0, Math.PI*2); ctx.stroke();
      for (let i=0; i<4; i++) {
        const a = sc*Math.PI*(0.1+i*0.22);
        ctx.beginPath(); ctx.moveTo(cx+sx*size, cy-size*0.1);
        ctx.lineTo(cx+sx*size+Math.cos(a)*size*0.18, cy-size*0.1+Math.sin(a)*size*0.18); ctx.stroke();
      }
    }

    // Arms with webbed hands
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#80deea':'#00bcd4';
      ctx.strokeStyle='#006064'; ctx.lineWidth=1.8;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.58, cy-size*0.12, size*0.2, size*0.38, s*0.3, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      // Webbed fingers
      ctx.fillStyle='rgba(0,172,193,0.5)';
      for (let i=-1; i<=1; i++) {
        ctx.beginPath();
        ctx.moveTo(cx+s*size*(0.58+i*0.06), cy+size*0.28);
        ctx.lineTo(cx+s*size*(0.65+i*0.06), cy+size*0.44);
        ctx.lineTo(cx+s*size*(0.52+i*0.06), cy+size*0.44);
        ctx.closePath(); ctx.fill();
      }
    }

    // Head
    ctx.fillStyle=flash?'#e0f7fa':'#b2ebf2';
    ctx.strokeStyle='#006064'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.6, size*0.42, size*0.4, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Long flowing hair
    ctx.fillStyle=flash?'#4dd0e1':'#006064';
    ctx.beginPath();
    ctx.moveTo(cx-size*0.4, cy-size*0.72);
    ctx.quadraticCurveTo(cx-size*0.62, cy-size*0.1, cx-size*0.52, cy+size*0.3);
    ctx.quadraticCurveTo(cx-size*0.38, cy+size*0.1, cx-size*0.35, cy-size*0.72);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx+size*0.12, cy-size*0.98);
    ctx.quadraticCurveTo(cx+size*0.52, cy-size*0.5, cx+size*0.48, cy+size*0.18);
    ctx.quadraticCurveTo(cx+size*0.32, cy-size*0.1, cx+size*0.28, cy-size*0.98);
    ctx.closePath(); ctx.fill();

    // Cat ears (fin-shaped)
    ctx.fillStyle=flash?'#80deea':'#00acc1';
    ctx.strokeStyle='#006064'; ctx.lineWidth=1.8;
    for (const s of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.3, cy-size*0.92);
      ctx.lineTo(cx+s*(size*0.3+size*0.2), cy-size*0.92-size*0.32);
      ctx.lineTo(cx+s*size*0.08, cy-size*1.02);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Blue-green eyes
    ctx.fillStyle='#006064';
    ctx.beginPath(); ctx.ellipse(cx-size*0.16, cy-size*0.63, size*0.1, size*0.12, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+size*0.16, cy-size*0.63, size*0.1, size*0.12, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle='#fff';
    ctx.beginPath(); ctx.arc(cx-size*0.12, cy-size*0.67, size*0.04, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.2, cy-size*0.67, size*0.04, 0, Math.PI*2); ctx.fill();

    // Bubbles
    ctx.strokeStyle='rgba(0,172,193,0.5)'; ctx.lineWidth=1.5;
    for (const [bx,by,br] of [[0.7,-0.5,0.06],[0.85,-0.75,0.04],[0.78,-0.95,0.05]]) {
      ctx.beginPath(); ctx.arc(cx+bx*size, cy+by*size, br*size, 0, Math.PI*2); ctx.stroke();
    }

    ctx.restore();
  }

  // ── Chef Cat ──────────────────────────────────────────────────

  _drawChefCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // White apron / chef uniform
    ctx.fillStyle = flash?'#f5f5f5':'#fafafa';
    ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(cx-size*0.52, cy+size*0.95);
    ctx.lineTo(cx-size*0.42, cy-size*0.28);
    ctx.quadraticCurveTo(cx, cy-size*0.4, cx+size*0.42, cy-size*0.28);
    ctx.lineTo(cx+size*0.52, cy+size*0.95);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Apron pocket
    ctx.fillStyle='#eeeeee'; ctx.strokeStyle='#bdbdbd'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.rect(cx-size*0.22, cy+size*0.35, size*0.44, size*0.3); ctx.fill(); ctx.stroke();
    // Buttons
    ctx.fillStyle='#9e9e9e';
    for (const by of [0.05, 0.22]) {
      ctx.beginPath(); ctx.arc(cx, cy+by*size, size*0.04, 0, Math.PI*2); ctx.fill();
    }

    // Arms
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#f5f5f5':'#fafafa';
      ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.58, cy, size*0.2, size*0.38, s*0.2, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // Ladle (right hand)
    ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=3; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(cx+size*0.58, cy+size*0.35); ctx.lineTo(cx+size*0.75, cy-size*0.28); ctx.stroke();
    ctx.fillStyle=flash?'#bbb':'#e0e0e0'; ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(cx+size*0.78, cy-size*0.38, size*0.18, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Steam from ladle
    ctx.strokeStyle='rgba(200,200,200,0.6)'; ctx.lineWidth=1.5; ctx.lineCap='round';
    for (const [sx,sy] of [[0.72,-0.58],[0.8,-0.55],[0.88,-0.58]]) {
      ctx.beginPath(); ctx.moveTo(cx+sx*size, cy+sy*size);
      ctx.quadraticCurveTo(cx+(sx-0.06)*size, cy+(sy-0.12)*size, cx+sx*size, cy+(sy-0.24)*size);
      ctx.stroke();
    }

    // Head
    ctx.fillStyle=flash?'#ffe0b2':'#ffccbc';
    ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.65, size*0.42, size*0.4, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Cat ears
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#ffe0b2':'#ffccbc';
      ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=1.8;
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.3, cy-size*0.98);
      ctx.lineTo(cx+s*(size*0.3+size*0.14), cy-size*0.98-size*0.24);
      ctx.lineTo(cx+s*size*0.1, cy-size*1.07);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Chef's toque (tall white hat)
    ctx.fillStyle=flash?'#f5f5f5':'#ffffff';
    ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=2;
    // Brim band
    ctx.beginPath(); ctx.rect(cx-size*0.42, cy-size*0.95, size*0.84, size*0.12); ctx.fill(); ctx.stroke();
    // Puffed top
    ctx.beginPath(); ctx.ellipse(cx, cy-size*1.28, size*0.38, size*0.42, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Hat creases
    ctx.strokeStyle='rgba(158,158,158,0.4)'; ctx.lineWidth=1;
    for (const dx of [-0.15, 0, 0.15]) {
      ctx.beginPath(); ctx.moveTo(cx+dx*size, cy-size*0.95); ctx.lineTo(cx+dx*size, cy-size*1.58); ctx.stroke();
    }

    // Happy cook face
    ctx.fillStyle='#5d4037';
    ctx.beginPath(); ctx.arc(cx-size*0.16, cy-size*0.68, size*0.08, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.16, cy-size*0.68, size*0.08, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle='#5d4037'; ctx.lineWidth=1.8;
    ctx.beginPath(); ctx.arc(cx, cy-size*0.56, size*0.14, 0, Math.PI); ctx.stroke();
    // Rosy cheeks
    ctx.fillStyle='rgba(255,100,100,0.25)';
    ctx.beginPath(); ctx.ellipse(cx-size*0.28, cy-size*0.6, size*0.12, size*0.08, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+size*0.28, cy-size*0.6, size*0.12, size*0.08, 0, 0, Math.PI*2); ctx.fill();

    ctx.restore();
  }

  // ── Nurse Cat ─────────────────────────────────────────────────

  _drawNurseCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // White uniform
    ctx.fillStyle=flash?'#f5f5f5':'#fafafa';
    ctx.strokeStyle='#f48fb1'; ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(cx-size*0.5, cy+size*0.95);
    ctx.lineTo(cx-size*0.42, cy-size*0.28);
    ctx.quadraticCurveTo(cx, cy-size*0.4, cx+size*0.42, cy-size*0.28);
    ctx.lineTo(cx+size*0.5, cy+size*0.95);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Pink trim on uniform
    ctx.strokeStyle='#f48fb1'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(cx-size*0.5, cy+size*0.95); ctx.lineTo(cx, cy+size*0.55); ctx.lineTo(cx+size*0.5, cy+size*0.95); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx-size*0.42, cy-size*0.28); ctx.lineTo(cx-size*0.5, cy+size*0.42); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx+size*0.42, cy-size*0.28); ctx.lineTo(cx+size*0.5, cy+size*0.42); ctx.stroke();
    // Red cross on chest
    ctx.fillStyle='#e53935';
    ctx.beginPath(); ctx.rect(cx-size*0.04, cy-size*0.25, size*0.08, size*0.3); ctx.fill();
    ctx.beginPath(); ctx.rect(cx-size*0.14, cy-size*0.15, size*0.28, size*0.08); ctx.fill();

    // Syringe (right hand)
    ctx.save();
    ctx.translate(cx+size*0.6, cy+size*0.1);
    ctx.rotate(-0.4);
    ctx.fillStyle='#e3f2fd'; ctx.strokeStyle='#90caf9'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.rect(-size*0.06, -size*0.28, size*0.12, size*0.44); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#ef9a9a';
    ctx.beginPath(); ctx.rect(-size*0.04, -size*0.08, size*0.08, size*0.2); ctx.fill();
    ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(0, size*0.16); ctx.lineTo(0, size*0.38); ctx.stroke();
    ctx.restore();

    // Clipboard (left hand)
    ctx.fillStyle='#ffe0b2'; ctx.strokeStyle='#ff8f00'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.roundRect(cx-size*0.85, cy-size*0.05, size*0.3, size*0.4, size*0.03); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#fff'; ctx.strokeStyle='#bbb'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.roundRect(cx-size*0.82, cy-size*0.02, size*0.24, size*0.34, size*0.02); ctx.fill(); ctx.stroke();
    ctx.strokeStyle='#bbb'; ctx.lineWidth=1;
    for (const ly of [0.05, 0.12, 0.19, 0.26]) {
      ctx.beginPath(); ctx.moveTo(cx-size*0.8, cy+ly*size); ctx.lineTo(cx-size*0.62, cy+ly*size); ctx.stroke();
    }

    // Head
    ctx.fillStyle=flash?'#ffe0b2':'#ffccbc';
    ctx.strokeStyle='#f48fb1'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.65, size*0.42, size*0.4, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Cat ears
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#ffe0b2':'#ffccbc';
      ctx.strokeStyle='#f48fb1'; ctx.lineWidth=1.8;
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.3, cy-size*0.98);
      ctx.lineTo(cx+s*(size*0.3+size*0.14), cy-size*0.98-size*0.24);
      ctx.lineTo(cx+s*size*0.1, cy-size*1.07);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Inner ear
      ctx.fillStyle='#fce4ec';
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.3, cy-size*0.98);
      ctx.lineTo(cx+s*(size*0.3+size*0.09), cy-size*0.98-size*0.16);
      ctx.lineTo(cx+s*size*0.13, cy-size*1.04);
      ctx.closePath(); ctx.fill();
    }

    // Nurse cap
    ctx.fillStyle=flash?'#f5f5f5':'#fff';
    ctx.strokeStyle='#f48fb1'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.rect(cx-size*0.38, cy-size*0.96, size*0.76, size*0.12); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx-size*0.3, cy-size*0.96);
    ctx.quadraticCurveTo(cx-size*0.22, cy-size*1.18, cx, cy-size*1.2);
    ctx.quadraticCurveTo(cx+size*0.22, cy-size*1.18, cx+size*0.3, cy-size*0.96);
    ctx.fill(); ctx.stroke();
    // Red cross on cap
    ctx.fillStyle='#e53935';
    ctx.beginPath(); ctx.rect(cx-size*0.025, cy-size*1.15, size*0.05, size*0.16); ctx.fill();
    ctx.beginPath(); ctx.rect(cx-size*0.08, cy-size*1.1, size*0.16, size*0.05); ctx.fill();

    // Kind eyes
    ctx.fillStyle='#c2185b';
    ctx.beginPath(); ctx.ellipse(cx-size*0.16, cy-size*0.68, size*0.09, size*0.1, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+size*0.16, cy-size*0.68, size*0.09, size*0.1, 0, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle='#c2185b'; ctx.lineWidth=1.8;
    ctx.beginPath(); ctx.arc(cx, cy-size*0.56, size*0.12, 0, Math.PI); ctx.stroke();

    ctx.restore();
  }

  // ── Rockstar Cat ──────────────────────────────────────────────

  _drawRockstarCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Tight jeans
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#5c6bc0':'#1a237e';
      ctx.strokeStyle='#0d0d3d'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.22, cy+size*0.72, size*0.22, size*0.35, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      // Boot
      ctx.fillStyle='#212121';
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.22, cy+size*0.98, size*0.26, size*0.15, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      // Platform sole
      ctx.fillStyle='#9c27b0';
      ctx.beginPath(); ctx.rect(cx+s*size*(0.22-0.26), cy+size*1.04, s>0?size*0.52:-size*0.52, size*0.08);
      ctx.fill();
    }

    // Band t-shirt / jacket
    ctx.fillStyle=flash?'#4a148c':'#1a237e';
    ctx.strokeStyle='#0d0d3d'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.05, size*0.5, size*0.58, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // Studded jacket
    ctx.fillStyle='#7c4dff';
    for (let i=0; i<4; i++) {
      ctx.beginPath(); ctx.arc(cx-size*0.42+i*size*0.06, cy-size*0.08, size*0.04, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx+size*0.42-i*size*0.06, cy-size*0.08, size*0.04, 0, Math.PI*2); ctx.fill();
    }
    // Band logo on shirt
    ctx.fillStyle='#e040fb'; ctx.font=`bold ${size*0.22}px sans-serif`; ctx.textAlign='center';
    ctx.fillText('★', cx, cy+size*0.12);

    // Electric guitar (hero pose)
    ctx.save();
    ctx.translate(cx-size*0.15, cy+size*0.2);
    ctx.rotate(0.25);
    // Guitar body
    const gCol = flash?'#f48fb1':'#e91e63';
    ctx.fillStyle=gCol; ctx.strokeStyle='#880e4f'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(0, 0, size*0.32, size*0.24, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -size*0.32, size*0.24, size*0.2, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Guitar neck
    ctx.fillStyle='#5d4037'; ctx.strokeStyle='#3e2723'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.rect(-size*0.06, -size*0.52, size*0.12, size*0.9); ctx.fill(); ctx.stroke();
    // Frets
    ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=1;
    for (let i=1; i<5; i++) {
      ctx.beginPath(); ctx.moveTo(-size*0.06, -size*0.52+i*size*0.17); ctx.lineTo(size*0.06, -size*0.52+i*size*0.17); ctx.stroke();
    }
    // Strings
    ctx.strokeStyle='#eeeeee'; ctx.lineWidth=0.8;
    for (const sx of [-0.03,-0.01,0.01,0.03]) {
      ctx.beginPath(); ctx.moveTo(sx*size, -size*0.52); ctx.lineTo(sx*size, size*0.15); ctx.stroke();
    }
    // Sound hole
    ctx.fillStyle='#880e4f';
    ctx.beginPath(); ctx.arc(0, 0, size*0.1, 0, Math.PI*2); ctx.fill();
    // Pick guard
    ctx.fillStyle='rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(size*0.1, -size*0.08, size*0.1, size*0.08, 0.4, 0, Math.PI*2); ctx.fill();
    ctx.restore();

    // Head
    ctx.fillStyle=flash?'#ffe0b2':'#ffccbc';
    ctx.strokeStyle='#0d0d3d'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.65, size*0.42, size*0.4, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Wild rocker hair (spiky, multicolor)
    const hairColors=['#e040fb','#ff4081','#7c4dff','#e91e63'];
    for (let i=0; i<8; i++) {
      const a = -Math.PI*0.7 + i*(Math.PI*0.55/7);
      const len = size*(0.28+Math.sin(i*1.3)*0.1);
      ctx.fillStyle=hairColors[i%4];
      ctx.strokeStyle='#1a237e'; ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(cx+Math.cos(a)*size*0.38, cy-size*0.65+Math.sin(a)*size*0.38);
      const mid = a + (Math.random()-0.5)*0.3;
      ctx.lineTo(cx+Math.cos(a)*size*0.38+Math.cos(mid)*len, cy-size*0.65+Math.sin(a)*size*0.38+Math.sin(mid)*len);
      ctx.lineTo(cx+Math.cos(a+0.15)*size*0.36, cy-size*0.65+Math.sin(a+0.15)*size*0.36);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Cat ears (pierced)
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#ffe0b2':'#ffccbc';
      ctx.strokeStyle='#0d0d3d'; ctx.lineWidth=1.8;
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.3, cy-size*0.95);
      ctx.lineTo(cx+s*(size*0.3+size*0.15), cy-size*0.95-size*0.25);
      ctx.lineTo(cx+s*size*0.1, cy-size*1.04);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Earring
      ctx.fillStyle='#e040fb';
      ctx.beginPath(); ctx.arc(cx+s*size*0.32, cy-size*0.95, size*0.05, 0, Math.PI*2); ctx.fill();
    }

    // Cool eyes (half-lidded)
    ctx.fillStyle='#7c4dff';
    ctx.beginPath(); ctx.ellipse(cx-size*0.16, cy-size*0.67, size*0.1, size*0.1, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+size*0.16, cy-size*0.67, size*0.1, size*0.1, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle='#1a237e';
    ctx.beginPath(); ctx.arc(cx-size*0.16, cy-size*0.67, size*0.05, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.16, cy-size*0.67, size*0.05, 0, Math.PI*2); ctx.fill();
    // Heavy eyeliner
    ctx.strokeStyle='#1a237e'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(cx-size*0.28, cy-size*0.68); ctx.lineTo(cx-size*0.06, cy-size*0.65); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx+size*0.06, cy-size*0.65); ctx.lineTo(cx+size*0.28, cy-size*0.68); ctx.stroke();

    // Music notes floating up
    ctx.fillStyle='rgba(224,64,251,0.6)';
    ctx.font=`${size*0.28}px serif`; ctx.textAlign='center';
    ctx.fillText('♪', cx+size*0.82, cy-size*0.52);
    ctx.fillText('♫', cx+size*0.7, cy-size*0.82);

    ctx.restore();
  }

  // ── Sumo Cat ──────────────────────────────────────────────────

  _drawSumoCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 1.1;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Enormous round body
    ctx.fillStyle=flash?'#ffe0b2':'#ffcc02';
    ctx.strokeStyle='#e65100'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.35, size*1.1, size*1.0, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Mawashi belt (sumo loincloth)
    ctx.fillStyle=flash?'#e65100':'#b71c1c';
    ctx.strokeStyle='#7f0000'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.78, size*0.92, size*0.28, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // Belt knot at back
    ctx.fillStyle=flash?'#c62828':'#7f0000';
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.55, size*0.22, size*0.18, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Belt decorative lines
    ctx.strokeStyle='#ffcc02'; ctx.lineWidth=1.5;
    for (const dx of [-0.45, -0.18, 0.18, 0.45]) {
      ctx.beginPath(); ctx.moveTo(cx+dx*size, cy+size*0.54); ctx.lineTo(cx+dx*size, cy+size*0.94); ctx.stroke();
    }

    // Fat arms (raised intimidatingly)
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#ffe0b2':'#ffcc02';
      ctx.strokeStyle='#e65100'; ctx.lineWidth=2.5;
      ctx.beginPath(); ctx.ellipse(cx+s*size*1.05, cy-size*0.12, size*0.38, size*0.55, s*0.4, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      // Fist clap effect
      ctx.fillStyle=flash?'#ffd54f':'#ff9800';
      ctx.beginPath(); ctx.ellipse(cx+s*size*1.28, cy-size*0.52, size*0.28, size*0.25, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      // Impact lines
      ctx.strokeStyle='rgba(255,200,0,0.6)'; ctx.lineWidth=1.5;
      for (let i=0; i<4; i++) {
        const a = (i/4)*Math.PI*2;
        ctx.beginPath();
        ctx.moveTo(cx+s*size*1.28+Math.cos(a)*size*0.28, cy-size*0.52+Math.sin(a)*size*0.25);
        ctx.lineTo(cx+s*size*1.28+Math.cos(a)*size*0.42, cy-size*0.52+Math.sin(a)*size*0.38);
        ctx.stroke();
      }
    }

    // Legs (wide stance)
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#ffe0b2':'#ffcc02';
      ctx.strokeStyle='#e65100'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.55, cy+size*1.18, size*0.38, size*0.44, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.55, cy+size*1.55, size*0.44, size*0.26, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // Head (small relative to body)
    ctx.fillStyle=flash?'#ffe0b2':'#ffd54f';
    ctx.strokeStyle='#e65100'; ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.75, size*0.52, size*0.48, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Topknot (chonmage)
    ctx.fillStyle=flash?'#555':'#1a1a1a';
    ctx.beginPath(); ctx.ellipse(cx, cy-size*1.2, size*0.16, size*0.28, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Topknot base
    ctx.fillStyle=flash?'#777':'#37474f';
    ctx.beginPath(); ctx.ellipse(cx, cy-size*1.02, size*0.3, size*0.12, 0, 0, Math.PI*2); ctx.fill();

    // Cat ears
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#ffe0b2':'#ffd54f';
      ctx.strokeStyle='#e65100'; ctx.lineWidth=2;
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.38, cy-size*1.14);
      ctx.lineTo(cx+s*(size*0.38+size*0.2), cy-size*1.14-size*0.3);
      ctx.lineTo(cx+s*size*0.14, cy-size*1.24);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Fierce face (wide nose, squinting eyes)
    ctx.fillStyle='#e65100';
    ctx.beginPath(); ctx.ellipse(cx-size*0.18, cy-size*0.78, size*0.1, size*0.09, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+size*0.18, cy-size*0.78, size*0.1, size*0.09, 0, 0, Math.PI*2); ctx.fill();
    // Squint lines
    ctx.strokeStyle='#e65100'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(cx-size*0.28, cy-size*0.82); ctx.lineTo(cx-size*0.08, cy-size*0.79); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx+size*0.08, cy-size*0.79); ctx.lineTo(cx+size*0.28, cy-size*0.82); ctx.stroke();
    // Wide nose
    ctx.fillStyle='#e65100';
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.68, size*0.14, size*0.1, 0, 0, Math.PI*2); ctx.fill();
    // Grimace
    ctx.strokeStyle='#e65100'; ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.arc(cx, cy-size*0.56, size*0.18, Math.PI*0.15, Math.PI*0.85); ctx.stroke();

    // Ground stomp dust
    ctx.fillStyle='rgba(220,190,130,0.35)';
    for (const [dx,dr] of [[-0.55,0.2],[0.55,0.2],[0,0.15]]) {
      ctx.beginPath(); ctx.ellipse(cx+dx*size, cy+size*1.8, dr*size, dr*size*0.4, 0, 0, Math.PI*2); ctx.fill();
    }

    ctx.restore();
  }

  // ── Bunny Cat ─────────────────────────────────────────────────

  _drawBunnyCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Body
    ctx.fillStyle=flash?'#fce4ec':'#f8bbd0';
    ctx.strokeStyle='#f48fb1'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.12, size*0.55, size*0.65, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // Fluffy belly
    ctx.fillStyle=flash?'#fff':'#fce4ec';
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.18, size*0.35, size*0.44, 0, 0, Math.PI*2); ctx.fill();

    // Fluffy tail
    ctx.fillStyle=flash?'#fff':'#fce4ec';
    ctx.strokeStyle='#f48fb1'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(cx+size*0.5, cy+size*0.55, size*0.2, 0, Math.PI*2); ctx.fill(); ctx.stroke();

    // Feet (big bunny feet)
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#fce4ec':'#f8bbd0';
      ctx.strokeStyle='#f48fb1'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.22, cy+size*0.78, size*0.3, size*0.18, s*0.3, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // Arms
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#fce4ec':'#f8bbd0';
      ctx.strokeStyle='#f48fb1'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.6, cy-size*0.05, size*0.18, size*0.35, s*0.3, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // Head
    ctx.fillStyle=flash?'#fce4ec':'#f8bbd0';
    ctx.strokeStyle='#f48fb1'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.65, size*0.42, size*0.4, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Long bunny ears (main feature)
    for (const s of [-1,1]) {
      // Outer ear
      ctx.fillStyle=flash?'#fce4ec':'#f8bbd0';
      ctx.strokeStyle='#f48fb1'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.25, cy-size*1.35, size*0.14, size*0.56, s*0.15, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      // Inner ear (pink)
      ctx.fillStyle='#f48fb1';
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.25, cy-size*1.35, size*0.07, size*0.44, s*0.15, 0, Math.PI*2); ctx.fill();
    }

    // Cat ears (tiny, secondary)
    ctx.fillStyle=flash?'#fce4ec':'#f8bbd0';
    ctx.strokeStyle='#f48fb1'; ctx.lineWidth=1.5;
    for (const s of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.15, cy-size*0.98);
      ctx.lineTo(cx+s*(size*0.15+size*0.1), cy-size*0.98-size*0.15);
      ctx.lineTo(cx+s*size*0.05, cy-size*1.05);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Wide innocent eyes
    ctx.fillStyle='#ec407a';
    ctx.beginPath(); ctx.ellipse(cx-size*0.16, cy-size*0.68, size*0.12, size*0.14, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+size*0.16, cy-size*0.68, size*0.12, size*0.14, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle='#1a1a1a';
    ctx.beginPath(); ctx.arc(cx-size*0.16, cy-size*0.68, size*0.07, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.16, cy-size*0.68, size*0.07, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle='#fff';
    ctx.beginPath(); ctx.arc(cx-size*0.11, cy-size*0.73, size*0.03, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.21, cy-size*0.73, size*0.03, 0, Math.PI*2); ctx.fill();

    // Button nose
    ctx.fillStyle='#ec407a';
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.57, size*0.07, size*0.05, 0, 0, Math.PI*2); ctx.fill();
    // Smile
    ctx.strokeStyle='#ec407a'; ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.arc(cx, cy-size*0.48, size*0.12, 0, Math.PI); ctx.stroke();
    // Whiskers
    for (const s of [-1,1]) {
      for (const wy of [-0.02, 0.04]) {
        ctx.beginPath(); ctx.moveTo(cx+s*size*0.06, cy-size*0.52+wy*size);
        ctx.lineTo(cx+s*size*0.38, cy-size*0.52+wy*size-s*size*0.03); ctx.stroke();
      }
    }

    ctx.restore();
  }

  // ── Scientist Cat ─────────────────────────────────────────────

  _drawScientistCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Lab coat
    ctx.fillStyle=flash?'#e3f2fd':'#e3f2fd';
    ctx.strokeStyle='#90caf9'; ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(cx-size*0.55, cy+size*0.95);
    ctx.lineTo(cx-size*0.44, cy-size*0.28);
    ctx.quadraticCurveTo(cx, cy-size*0.4, cx+size*0.44, cy-size*0.28);
    ctx.lineTo(cx+size*0.55, cy+size*0.95);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Coat lapels
    ctx.fillStyle=flash?'#bbdefb':'#bbdefb';
    for (const s of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.12, cy-size*0.38);
      ctx.lineTo(cx+s*size*0.44, cy+size*0.08);
      ctx.lineTo(cx+s*size*0.22, cy+size*0.25);
      ctx.closePath(); ctx.fill();
    }
    // Pocket with pens
    ctx.fillStyle='#90caf9'; ctx.strokeStyle='#64b5f6'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.rect(cx+size*0.2, cy-size*0.28, size*0.2, size*0.22); ctx.fill(); ctx.stroke();
    for (const [pc, px] of [['#e53935', 0.24],['#1976d2', 0.3],['#43a047', 0.36]]) {
      ctx.fillStyle=pc;
      ctx.beginPath(); ctx.rect(cx+px*size, cy-size*0.28, size*0.04, size*0.18); ctx.fill();
    }

    // Bubbling test tube (left hand)
    ctx.save();
    ctx.translate(cx-size*0.65, cy+size*0.05);
    ctx.rotate(0.3);
    ctx.strokeStyle='#90caf9'; ctx.lineWidth=2; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(0, -size*0.45); ctx.lineTo(0, size*0.28); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, size*0.28, size*0.1, 0, Math.PI); ctx.stroke();
    // Green liquid inside
    ctx.fillStyle='rgba(76,175,80,0.7)';
    ctx.beginPath(); ctx.arc(0, size*0.28, size*0.09, 0, Math.PI); ctx.fill();
    ctx.beginPath(); ctx.rect(-size*0.06, size*0.05, size*0.12, size*0.22); ctx.fill();
    // Bubbles
    ctx.fillStyle='rgba(165,214,167,0.7)';
    for (const [bx,by] of [[-0.04,-0.1],[0.03,-0.22],[0,-0.35]]) {
      ctx.beginPath(); ctx.arc(bx*size, by*size, size*0.035, 0, Math.PI*2); ctx.fill();
    }
    ctx.restore();

    // Tablet/clipboard (right hand)
    ctx.fillStyle='#37474f'; ctx.strokeStyle='#263238'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.roundRect(cx+size*0.48, cy-size*0.2, size*0.32, size*0.44, size*0.04); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#e3f2fd';
    ctx.beginPath(); ctx.roundRect(cx+size*0.5, cy-size*0.18, size*0.28, size*0.4, size*0.03); ctx.fill();
    // Chart lines on tablet
    ctx.strokeStyle='#1976d2'; ctx.lineWidth=1;
    ctx.beginPath();
    ctx.moveTo(cx+size*0.52, cy+size*0.1);
    ctx.lineTo(cx+size*0.58, cy+size*0.02);
    ctx.lineTo(cx+size*0.64, cy+size*0.07);
    ctx.lineTo(cx+size*0.72, cy-size*0.1);
    ctx.stroke();

    // Head
    ctx.fillStyle=flash?'#e3f2fd':'#e8f5e9';
    ctx.strokeStyle='#90caf9'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.65, size*0.42, size*0.4, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Cat ears
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#e3f2fd':'#e8f5e9';
      ctx.strokeStyle='#90caf9'; ctx.lineWidth=1.8;
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.3, cy-size*0.98);
      ctx.lineTo(cx+s*(size*0.3+size*0.14), cy-size*0.98-size*0.24);
      ctx.lineTo(cx+s*size*0.1, cy-size*1.07);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Wild Einstein hair
    ctx.fillStyle=flash?'#eee':'#eceff1';
    for (const [hx, hy, hr, rot] of [[-0.35,-0.94,0.14,0.4],[0,-1.1,0.16,0],[0.32,-0.95,0.13,-0.3],
                                       [-0.2,-1.18,0.12,0.5],[0.22,-1.18,0.12,-0.5]]) {
      ctx.save();
      ctx.translate(cx+hx*size, cy+hy*size);
      ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 0, hr*size, hr*size*0.7, 0, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }

    // Goggles/glasses
    for (const [gx, gy] of [[cx-size*0.18, cy-size*0.68],[cx+size*0.18, cy-size*0.68]]) {
      ctx.strokeStyle='#37474f'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(gx, gy, size*0.14, 0, Math.PI*2); ctx.stroke();
      ctx.fillStyle='rgba(100,180,255,0.25)';
      ctx.beginPath(); ctx.arc(gx, gy, size*0.13, 0, Math.PI*2); ctx.fill();
    }
    ctx.strokeStyle='#37474f'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(cx-size*0.04, cy-size*0.68); ctx.lineTo(cx+size*0.04, cy-size*0.68); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx-size*0.32, cy-size*0.7); ctx.lineTo(cx-size*0.42, cy-size*0.72); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx+size*0.32, cy-size*0.7); ctx.lineTo(cx+size*0.42, cy-size*0.72); ctx.stroke();
    // Eyes through glasses
    ctx.fillStyle='#1565c0';
    ctx.beginPath(); ctx.arc(cx-size*0.18, cy-size*0.68, size*0.06, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.18, cy-size*0.68, size*0.06, 0, Math.PI*2); ctx.fill();

    // Excited open mouth
    ctx.strokeStyle='#37474f'; ctx.lineWidth=1.8;
    ctx.beginPath(); ctx.arc(cx, cy-size*0.54, size*0.12, 0, Math.PI); ctx.stroke();

    ctx.restore();
  }

  // ── Flower Cat ────────────────────────────────────────────────

  _drawFlowerCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Petal dress
    const petalColors=['#f48fb1','#f06292','#ec407a','#e91e63','#f48fb1'];
    for (let i=0; i<8; i++) {
      const a = (i/8)*Math.PI*2;
      ctx.fillStyle=petalColors[i%petalColors.length];
      ctx.strokeStyle='#c2185b'; ctx.lineWidth=1.5;
      ctx.beginPath();
      ctx.ellipse(cx+Math.cos(a)*size*0.58, cy+size*0.28+Math.sin(a)*size*0.32, size*0.28, size*0.2, a, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // Green leaf accents
    ctx.fillStyle=flash?'#81c784':'#4caf50';
    ctx.strokeStyle='#2e7d32'; ctx.lineWidth=1.5;
    for (const [la] of [[Math.PI*0.25],[Math.PI*0.75],[Math.PI*1.25],[Math.PI*1.75]]) {
      ctx.beginPath();
      ctx.ellipse(cx+Math.cos(la)*size*0.72, cy+size*0.28+Math.sin(la)*size*0.4, size*0.2, size*0.1, la, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // Body center
    ctx.fillStyle=flash?'#fce4ec':'#fff9c4';
    ctx.strokeStyle='#f9a825'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.18, size*0.42, size*0.52, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Vine arms
    ctx.strokeStyle=flash?'#81c784':'#4caf50'; ctx.lineWidth=3; ctx.lineCap='round';
    ctx.beginPath();
    ctx.moveTo(cx-size*0.4, cy-size*0.05);
    ctx.quadraticCurveTo(cx-size*0.75, cy-size*0.22, cx-size*0.72, cy-size*0.52);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx+size*0.4, cy-size*0.05);
    ctx.quadraticCurveTo(cx+size*0.75, cy-size*0.22, cx+size*0.72, cy-size*0.52);
    ctx.stroke();
    // Small flower hands
    for (const [hx,hy] of [[-0.72,-0.52],[0.72,-0.52]]) {
      ctx.fillStyle='#fdd835'; ctx.strokeStyle='#f9a825'; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.arc(cx+hx*size, cy+hy*size, size*0.15, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      ctx.fillStyle='#ff8f00';
      ctx.beginPath(); ctx.arc(cx+hx*size, cy+hy*size, size*0.07, 0, Math.PI*2); ctx.fill();
    }

    // Head
    ctx.fillStyle=flash?'#fce4ec':'#fff9c4';
    ctx.strokeStyle='#f9a825'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.65, size*0.42, size*0.4, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Flower crown
    const crownPetals=['#f48fb1','#fdd835','#ef5350','#7c4dff','#29b6f6'];
    for (let i=0; i<8; i++) {
      const a = (i/8)*Math.PI*2 - Math.PI*0.5;
      ctx.fillStyle=crownPetals[i%crownPetals.length];
      ctx.strokeStyle='rgba(0,0,0,0.15)'; ctx.lineWidth=1;
      ctx.beginPath();
      ctx.ellipse(cx+Math.cos(a)*size*0.44, cy-size*1.04+Math.sin(a)*size*0.18, size*0.14, size*0.1, a, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }
    // Crown center
    ctx.fillStyle='#fdd835'; ctx.strokeStyle='#f9a825'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(cx, cy-size*1.04, size*0.18, 0, Math.PI*2); ctx.fill(); ctx.stroke();

    // Cat ears (leaf-shaped)
    ctx.fillStyle=flash?'#81c784':'#4caf50';
    ctx.strokeStyle='#2e7d32'; ctx.lineWidth=1.8;
    for (const s of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.3, cy-size*0.96);
      ctx.lineTo(cx+s*(size*0.3+size*0.18), cy-size*0.96-size*0.3);
      ctx.lineTo(cx+s*size*0.1, cy-size*1.06);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Sparkling eyes
    ctx.fillStyle='#e91e63';
    ctx.beginPath(); ctx.ellipse(cx-size*0.16, cy-size*0.68, size*0.1, size*0.12, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+size*0.16, cy-size*0.68, size*0.1, size*0.12, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle='#fff';
    ctx.beginPath(); ctx.arc(cx-size*0.12, cy-size*0.72, size*0.04, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.2, cy-size*0.72, size*0.04, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle='#c2185b'; ctx.lineWidth=1.6;
    ctx.beginPath(); ctx.arc(cx, cy-size*0.56, size*0.12, 0, Math.PI); ctx.stroke();

    // Floating petals
    ctx.fillStyle='rgba(244,143,177,0.5)';
    for (const [px,py,pr] of [[0.85,-0.55,0.06],[1.0,-0.8,0.05],[0.75,-0.95,0.07]]) {
      ctx.beginPath(); ctx.ellipse(cx+px*size, cy+py*size, pr*size, pr*size*0.6, 0.5, 0, Math.PI*2); ctx.fill();
    }

    ctx.restore();
  }

  // ── Punk Cat ──────────────────────────────────────────────────

  _drawPunkCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Ripped jeans / leggings
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#333':'#1a1a1a';
      ctx.strokeStyle='#111'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.22, cy+size*0.72, size*0.22, size*0.35, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      // Rips
      ctx.strokeStyle='#311b92'; ctx.lineWidth=1.5;
      for (const ry of [0.54, 0.65, 0.76]) {
        ctx.beginPath(); ctx.moveTo(cx+s*size*0.1, cy+ry*size); ctx.lineTo(cx+s*size*0.34, cy+ry*size); ctx.stroke();
      }
      // Boots
      ctx.fillStyle='#111';
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.22, cy+size*0.98, size*0.26, size*0.15, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      // Boot buckles
      ctx.fillStyle='#9e9e9e';
      ctx.beginPath(); ctx.rect(cx+s*size*0.1, cy+size*0.9, size*0.12, size*0.05); ctx.fill();
    }

    // Studded leather jacket
    ctx.fillStyle=flash?'#1a1a1a':'#0a0a0a';
    ctx.strokeStyle='#111'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.05, size*0.52, size*0.6, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // Jacket panels
    ctx.fillStyle='#311b92';
    for (const s of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.18, cy-size*0.38);
      ctx.lineTo(cx+s*size*0.46, cy+size*0.0);
      ctx.lineTo(cx+s*size*0.26, cy+size*0.2);
      ctx.closePath(); ctx.fill();
    }
    // Metal studs
    ctx.fillStyle='#9e9e9e';
    for (const [sx,sy] of [[-0.4,-0.15],[-0.44,0.0],[-0.4,0.15],[0.4,-0.15],[0.44,0.0],[0.4,0.15]]) {
      ctx.beginPath(); ctx.arc(cx+sx*size, cy+sy*size, size*0.04, 0, Math.PI*2); ctx.fill();
    }
    // Band patch
    ctx.fillStyle='#e53935';
    ctx.font=`bold ${size*0.18}px sans-serif`; ctx.textAlign='center';
    ctx.fillText('MEOW', cx, cy+size*0.12);

    // Arms
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#1a1a1a':'#0a0a0a';
      ctx.strokeStyle='#111'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.6, cy-size*0.02, size*0.2, size*0.38, s*0.2, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      // Spiked wristband
      ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.arc(cx+s*size*0.62, cy+size*0.32, size*0.18, 0, Math.PI*2); ctx.stroke();
      for (let i=0; i<6; i++) {
        const a = (i/6)*Math.PI*2;
        ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=1.5;
        ctx.beginPath();
        ctx.moveTo(cx+s*size*0.62+Math.cos(a)*size*0.18, cy+size*0.32+Math.sin(a)*size*0.18);
        ctx.lineTo(cx+s*size*0.62+Math.cos(a)*size*0.26, cy+size*0.32+Math.sin(a)*size*0.26);
        ctx.stroke();
      }
    }

    // Head
    ctx.fillStyle=flash?'#ffe0b2':'#ffccbc';
    ctx.strokeStyle='#111'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.65, size*0.42, size*0.4, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Mohawk (tall spiked hair)
    const moColors=['#e53935','#e91e63','#9c27b0'];
    for (let i=0; i<5; i++) {
      const t = i/4;
      const hx = cx - size*0.2 + t*size*0.4;
      const hy = cy - size*0.92 - (1 - Math.abs(t-0.5)*2) * size*0.45;
      ctx.fillStyle=moColors[i%3];
      ctx.strokeStyle='#111'; ctx.lineWidth=1;
      ctx.beginPath();
      ctx.moveTo(hx-size*0.08, cy-size*0.94);
      ctx.lineTo(hx, hy);
      ctx.lineTo(hx+size*0.08, cy-size*0.94);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    // Shaved sides
    ctx.fillStyle='#111';
    for (const s of [-1,1]) {
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.32, cy-size*0.88, size*0.12, size*0.18, 0, 0, Math.PI*2); ctx.fill();
    }

    // Cat ears (under mohawk base)
    ctx.fillStyle=flash?'#ffe0b2':'#ffccbc';
    ctx.strokeStyle='#111'; ctx.lineWidth=1.8;
    for (const s of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.25, cy-size*0.95);
      ctx.lineTo(cx+s*(size*0.25+size*0.12), cy-size*0.95-size*0.18);
      ctx.lineTo(cx+s*size*0.1, cy-size*1.02);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Rebellious eyes (heavy kohl)
    ctx.fillStyle='#9c27b0';
    ctx.beginPath(); ctx.ellipse(cx-size*0.17, cy-size*0.68, size*0.1, size*0.1, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+size*0.17, cy-size*0.68, size*0.1, size*0.1, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle='#1a1a1a';
    ctx.beginPath(); ctx.arc(cx-size*0.17, cy-size*0.68, size*0.05, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.17, cy-size*0.68, size*0.05, 0, Math.PI*2); ctx.fill();
    // Kohl smudge
    ctx.strokeStyle='#111'; ctx.lineWidth=2.5;
    ctx.beginPath(); ctx.moveTo(cx-size*0.3, cy-size*0.7); ctx.lineTo(cx-size*0.06, cy-size*0.66); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx+size*0.06, cy-size*0.66); ctx.lineTo(cx+size*0.3, cy-size*0.7); ctx.stroke();
    // Smirk
    ctx.strokeStyle='#111'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(cx-size*0.12, cy-size*0.54); ctx.lineTo(cx+size*0.14, cy-size*0.52); ctx.stroke();
    // Nose ring
    ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=1.8;
    ctx.beginPath(); ctx.arc(cx, cy-size*0.58, size*0.05, Math.PI*0.1, Math.PI*0.9); ctx.stroke();

    ctx.restore();
  }

  // ── Grand Sumo Cat ────────────────────────────────────────────

  _drawGrandSumoCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 1.3;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Grand entrance light rays
    ctx.strokeStyle='rgba(255,200,0,0.15)'; ctx.lineWidth=12;
    for (let i=0; i<6; i++) {
      const a = -Math.PI*0.5 + (i/6)*Math.PI*2;
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx+Math.cos(a)*size*2.5, cy+Math.sin(a)*size*2.5); ctx.stroke();
    }

    // Massive body
    ctx.fillStyle=flash?'#ffe0b2':'#e65100';
    ctx.strokeStyle='#bf360c'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.42, size*1.28, size*1.1, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // Skin texture folds
    ctx.strokeStyle='rgba(191,54,12,0.3)'; ctx.lineWidth=2;
    for (const [fx,fy,fr] of [[-0.5,0.2,0.35],[0.5,0.25,0.32],[0,0.6,0.38],[0,0.0,0.28]]) {
      ctx.beginPath(); ctx.arc(cx+fx*size, cy+fy*size, fr*size, 0, Math.PI*2); ctx.stroke();
    }

    // Gold champion mawashi
    const gBelt = ctx.createLinearGradient(cx-size, cy+size*0.82, cx+size, cy+size*0.82);
    gBelt.addColorStop(0,'#f57f17'); gBelt.addColorStop(0.5,'#fdd835'); gBelt.addColorStop(1,'#f57f17');
    ctx.fillStyle=gBelt; ctx.strokeStyle='#e65100'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.88, size*1.12, size*0.32, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // Belt ornaments
    ctx.fillStyle='#fff176';
    for (const ox of [-0.65,-0.32,0,0.32,0.65]) {
      ctx.beginPath(); ctx.arc(cx+ox*size, cy+size*0.88, size*0.07, 0, Math.PI*2); ctx.fill();
    }

    // Thick legs wide stance
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#ffe0b2':'#e65100';
      ctx.strokeStyle='#bf360c'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.65, cy+size*1.32, size*0.44, size*0.5, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.65, cy+size*1.75, size*0.52, size*0.3, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // Huge arms raised (salt throw pose)
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#ffe0b2':'#e65100';
      ctx.strokeStyle='#bf360c'; ctx.lineWidth=3;
      ctx.beginPath(); ctx.ellipse(cx+s*size*1.2, cy-size*0.18, size*0.44, size*0.62, s*0.5, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(cx+s*size*1.52, cy-size*0.62, size*0.32, size*0.3, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // Salt flying from hands
    ctx.fillStyle='rgba(255,255,255,0.7)';
    for (const [sx,sy,sr] of [[1.72,-0.82,0.07],[1.88,-0.7,0.05],[1.78,-0.55,0.06],
                               [-1.72,-0.82,0.07],[-1.88,-0.7,0.05],[-1.78,-0.55,0.06]]) {
      ctx.beginPath(); ctx.arc(cx+sx*size, cy+sy*size, sr*size, 0, Math.PI*2); ctx.fill();
    }

    // Head
    ctx.fillStyle=flash?'#ffe0b2':'#ff8f00';
    ctx.strokeStyle='#bf360c'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.82, size*0.58, size*0.55, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Legendary topknot
    ctx.fillStyle=flash?'#555':'#1a1a1a';
    ctx.strokeStyle='#111'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*1.32, size*0.22, size*0.36, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#fdd835';
    ctx.beginPath(); ctx.ellipse(cx, cy-size*1.12, size*0.38, size*0.14, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Gold hairpin
    ctx.strokeStyle='#fdd835'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(cx-size*0.25, cy-size*1.22); ctx.lineTo(cx+size*0.25, cy-size*1.22); ctx.stroke();

    // Cat ears
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#ffe0b2':'#ff8f00';
      ctx.strokeStyle='#bf360c'; ctx.lineWidth=2.5;
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.42, cy-size*1.28);
      ctx.lineTo(cx+s*(size*0.42+size*0.24), cy-size*1.28-size*0.36);
      ctx.lineTo(cx+s*size*0.16, cy-size*1.4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Legendary face — fierce wide eyes
    ctx.fillStyle='#bf360c';
    ctx.beginPath(); ctx.ellipse(cx-size*0.22, cy-size*0.86, size*0.12, size*0.1, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+size*0.22, cy-size*0.86, size*0.12, size*0.1, 0, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle='#bf360c'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.moveTo(cx-size*0.38, cy-size*0.96); ctx.lineTo(cx-size*0.1, cy-size*0.9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx+size*0.1, cy-size*0.9); ctx.lineTo(cx+size*0.38, cy-size*0.96); ctx.stroke();
    // Wide nose
    ctx.fillStyle='#bf360c';
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.75, size*0.18, size*0.12, 0, 0, Math.PI*2); ctx.fill();
    // War cry mouth
    ctx.fillStyle='#1a1a1a';
    ctx.beginPath(); ctx.arc(cx, cy-size*0.62, size*0.18, 0, Math.PI); ctx.fill();
    ctx.fillStyle='#fff';
    for (let i=-1; i<=1; i++) {
      ctx.beginPath(); ctx.rect(cx+i*size*0.1-size*0.04, cy-size*0.62, size*0.08, size*0.1); ctx.fill();
    }

    // Championship belt on display
    ctx.fillStyle='#fdd835'; ctx.strokeStyle='#f57f17'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.roundRect(cx-size*0.42, cy-size*0.1, size*0.84, size*0.2, size*0.04); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#fff';
    ctx.font=`bold ${size*0.14}px sans-serif`; ctx.textAlign='center';
    ctx.fillText('GRAND CHAMPION', cx, cy+size*0.05);

    ctx.restore();
  }

  // ── Super Cat (white round cat, blue collar, red cape charge) ─

  _drawSuperCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 0.7;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Motion blur / speed lines
    ctx.strokeStyle = 'rgba(200,220,255,0.35)'; ctx.lineWidth = 2;
    for (const [ly, ll] of [[-0.1,0.7],[-0.3,0.55],[0.1,0.6],[0.3,0.45],[-0.5,0.4]]) {
      ctx.beginPath();
      ctx.moveTo(cx - size*0.8, cy + ly*size);
      ctx.lineTo(cx - size*(0.8+ll), cy + ly*size);
      ctx.stroke();
    }

    // Red cape (streaming behind in charge pose)
    ctx.fillStyle = flash ? '#ef9a9a' : '#e53935';
    ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx - size*0.1, cy - size*0.18);
    ctx.quadraticCurveTo(cx - size*0.55, cy - size*0.05, cx - size*0.95, cy + size*0.05);
    ctx.quadraticCurveTo(cx - size*0.65, cy + size*0.32, cx - size*0.1, cy + size*0.22);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Round white body (tilted forward = charging)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.25);
    ctx.fillStyle = flash ? '#e0e0e0' : '#ffffff';
    ctx.strokeStyle = '#bdbdbd'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(0, 0, size*0.62, size*0.58, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Blue collar
    ctx.fillStyle = flash ? '#5c8fcc' : '#1565c0';
    ctx.strokeStyle = '#0d47a1'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.rect(-size*0.4, size*0.25, size*0.8, size*0.2);
    ctx.fill(); ctx.stroke();
    // Red gem/medal on collar
    ctx.fillStyle = '#e53935'; ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(0, size*0.35, size*0.1, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.arc(-size*0.04, size*0.31, size*0.04, 0, Math.PI*2); ctx.fill();

    // Cat ears
    for (const s of [-1,1]) {
      ctx.fillStyle = flash ? '#e0e0e0' : '#ffffff';
      ctx.strokeStyle = '#bdbdbd'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s*size*0.3, -size*0.52);
      ctx.lineTo(s*(size*0.3+size*0.18), -size*0.52-size*0.28);
      ctx.lineTo(s*size*0.1, -size*0.62);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Inner ear
      ctx.fillStyle = '#f8bbd0';
      ctx.beginPath();
      ctx.moveTo(s*size*0.3, -size*0.52);
      ctx.lineTo(s*(size*0.3+size*0.11), -size*0.52-size*0.18);
      ctx.lineTo(s*size*0.13, -size*0.58);
      ctx.closePath(); ctx.fill();
    }

    // Eyes (determined, looking forward)
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(-size*0.2, -size*0.08, size*0.08, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(size*0.12, -size*0.1, size*0.08, 0, Math.PI*2); ctx.fill();
    // Heroic shine in eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-size*0.17, -size*0.12, size*0.03, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(size*0.15, -size*0.14, size*0.03, 0, Math.PI*2); ctx.fill();

    // Nose
    ctx.fillStyle = '#f48fb1';
    ctx.beginPath(); ctx.ellipse(0, size*0.04, size*0.07, size*0.05, 0, 0, Math.PI*2); ctx.fill();
    // Determined mouth
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-size*0.14, size*0.12); ctx.lineTo(size*0.14, size*0.1); ctx.stroke();
    // Whiskers (streaming back)
    ctx.strokeStyle = 'rgba(100,100,100,0.5)'; ctx.lineWidth = 1.2;
    for (const wy of [-0.02, 0.04]) {
      ctx.beginPath(); ctx.moveTo(size*0.06, wy*size); ctx.lineTo(-size*0.38, wy*size - size*0.04); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-size*0.06, wy*size); ctx.lineTo(-size*0.42, wy*size - size*0.04); ctx.stroke();
    }

    ctx.restore();

    // Tiny legs tucked underneath (running pose)
    ctx.fillStyle = flash ? '#e0e0e0' : '#ffffff';
    ctx.strokeStyle = '#bdbdbd'; ctx.lineWidth = 2;
    for (const [lx, la] of [[-0.18, -0.15],[0.18, 0.15]]) {
      ctx.beginPath(); ctx.ellipse(cx+lx*size, cy+size*0.48, size*0.15, size*0.12, la, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  // ── Seraph Cat (divine angel warrior with flame phoenix) ──────

  _drawSeraphCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size * 1.2;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Divine light background
    for (let i = 5; i >= 1; i--) {
      const lg = ctx.createRadialGradient(cx, cy-size*0.5, 0, cx, cy, size*(1.5+i*0.3));
      lg.addColorStop(0, `rgba(255,249,196,${0.06*i})`);
      lg.addColorStop(1, 'rgba(255,249,196,0)');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.arc(cx, cy, size*(1.5+i*0.3), 0, Math.PI*2); ctx.fill();
    }

    // Giant white feathered wings (3 layers each)
    for (const s of [-1,1]) {
      // Back wing layer (largest)
      const wg1 = ctx.createLinearGradient(cx+s*size*0.3, cy-size*0.5, cx+s*size*1.8, cy+size*0.5);
      wg1.addColorStop(0, flash?'#fffde7':'#fffde7');
      wg1.addColorStop(1, flash?'#f5f5f5':'#e8eaf6');
      ctx.fillStyle = wg1; ctx.strokeStyle = '#c5cae9'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.35, cy-size*0.38);
      ctx.quadraticCurveTo(cx+s*size*1.4, cy-size*1.2, cx+s*size*1.7, cy-size*0.55);
      ctx.quadraticCurveTo(cx+s*size*1.45, cy+size*0.42, cx+s*size*1.1, cy+size*0.68);
      ctx.quadraticCurveTo(cx+s*size*0.65, cy+size*0.55, cx+s*size*0.35, cy+size*0.35);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Mid wing layer
      ctx.fillStyle = flash?'#e8eaf6':'#c5cae9';
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.38, cy-size*0.28);
      ctx.quadraticCurveTo(cx+s*size*1.1, cy-size*0.85, cx+s*size*1.35, cy-size*0.35);
      ctx.quadraticCurveTo(cx+s*size*1.15, cy+size*0.3, cx+s*size*0.75, cy+size*0.52);
      ctx.quadraticCurveTo(cx+s*size*0.5, cy+size*0.42, cx+s*size*0.38, cy+size*0.22);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Feather tip details
      ctx.strokeStyle = 'rgba(197,202,233,0.6)'; ctx.lineWidth = 1;
      for (let i=0; i<7; i++) {
        const t = i/6;
        ctx.beginPath();
        ctx.moveTo(cx+s*(size*0.38+t*size*0.9), cy-size*0.28+t*size*0.55);
        ctx.lineTo(cx+s*(size*0.38+t*size*0.9+s*size*0.14), cy-size*0.28+t*size*0.55+size*0.28);
        ctx.stroke();
      }
    }

    // Elegant white armor body
    ctx.fillStyle = flash?'#eceff1':'#ffffff';
    ctx.strokeStyle = '#c5cae9'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.12, size*0.38, size*0.52, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // Gold armor trim
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.12, size*0.38, size*0.52, 0, 0, Math.PI*2); ctx.stroke();
    // Breastplate gem
    const gemG = ctx.createRadialGradient(cx, cy-size*0.08, 0, cx, cy-size*0.08, size*0.14);
    gemG.addColorStop(0, '#ffffff'); gemG.addColorStop(0.5, '#90caf9'); gemG.addColorStop(1, '#1565c0');
    ctx.fillStyle = gemG; ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy-size*0.2);
    ctx.lineTo(cx+size*0.1, cy-size*0.08);
    ctx.lineTo(cx, cy+size*0.06);
    ctx.lineTo(cx-size*0.1, cy-size*0.08);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Armored skirt/greaves
    ctx.fillStyle = flash?'#eceff1':'#ffffff';
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 2;
    for (let i=-2; i<=2; i++) {
      ctx.beginPath();
      ctx.moveTo(cx+i*size*0.14-size*0.05, cy+size*0.56);
      ctx.lineTo(cx+i*size*0.14-size*0.05, cy+size*0.9);
      ctx.lineTo(cx+i*size*0.14+size*0.05, cy+size*0.9);
      ctx.lineTo(cx+i*size*0.14+size*0.05, cy+size*0.56);
      ctx.fill(); ctx.stroke();
    }

    // Divine staff (tall, left hand)
    ctx.strokeStyle = flash?'#c5cae9':'#eceff1'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx-size*0.42, cy+size*0.75); ctx.lineTo(cx-size*0.62, cy-size*1.55); ctx.stroke();
    // Staff gold bands
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 3;
    for (const sy of [-0.3, 0.1, 0.5]) {
      ctx.beginPath(); ctx.arc(cx-size*0.62+size*0.12*sy, cy+sy*size*0.5-size*0.8, size*0.06, 0, Math.PI*2); ctx.stroke();
    }

    // Phoenix flame on staff top
    const pfX = cx-size*0.65, pfY = cy-size*1.62;
    // Flame body
    const flameG = ctx.createRadialGradient(pfX, pfY, 0, pfX, pfY, size*0.45);
    flameG.addColorStop(0, '#fff9c4'); flameG.addColorStop(0.3, '#fff176'); flameG.addColorStop(0.7, '#ff9800'); flameG.addColorStop(1, 'rgba(255,100,0,0)');
    ctx.fillStyle = flameG;
    ctx.beginPath(); ctx.ellipse(pfX, pfY, size*0.45, size*0.55, 0, 0, Math.PI*2); ctx.fill();
    // Phoenix bird shape
    ctx.fillStyle = flash?'#fff9c4':'#ffffff';
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 1.5;
    // Body
    ctx.beginPath(); ctx.ellipse(pfX, pfY+size*0.05, size*0.16, size*0.14, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Wings spread
    ctx.beginPath();
    ctx.moveTo(pfX, pfY);
    ctx.quadraticCurveTo(pfX-size*0.38, pfY-size*0.12, pfX-size*0.42, pfY+size*0.18);
    ctx.quadraticCurveTo(pfX-size*0.18, pfY+size*0.1, pfX, pfY+size*0.12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(pfX, pfY);
    ctx.quadraticCurveTo(pfX+size*0.38, pfY-size*0.12, pfX+size*0.42, pfY+size*0.18);
    ctx.quadraticCurveTo(pfX+size*0.18, pfY+size*0.1, pfX, pfY+size*0.12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Tail feathers
    for (const ta of [-0.4, 0, 0.4]) {
      ctx.beginPath();
      ctx.moveTo(pfX+ta*size*0.2, pfY+size*0.18);
      ctx.quadraticCurveTo(pfX+ta*size*0.4, pfY+size*0.45, pfX+ta*size*0.35, pfY+size*0.62);
      ctx.stroke();
    }

    // Head
    ctx.fillStyle = flash?'#fff9e6':'#fffde7';
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.68, size*0.38, size*0.36, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Golden crown
    ctx.fillStyle = flash?'#fdd835':'#ffd54f'; ctx.strokeStyle = '#f57f17'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.rect(cx-size*0.38, cy-size*0.99, size*0.76, size*0.1); ctx.fill(); ctx.stroke();
    for (const [pc, ph] of [[-0.26,0.26],[0,0.32],[0.26,0.26]]) {
      ctx.beginPath();
      ctx.moveTo(cx+pc*size-size*0.08, cy-size*0.99);
      ctx.lineTo(cx+pc*size, cy-size*(0.99+ph));
      ctx.lineTo(cx+pc*size+size*0.08, cy-size*0.99);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Crown gem
      ctx.fillStyle = '#e1f5fe';
      ctx.beginPath(); ctx.arc(cx+pc*size, cy-size*(0.99+ph*0.6), size*0.06, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = flash?'#fdd835':'#ffd54f';
    }

    // Flowing silver hair
    ctx.fillStyle = flash?'#eceff1':'#cfd8dc';
    ctx.strokeStyle = '#b0bec5'; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx-size*0.36, cy-size*0.78);
    ctx.quadraticCurveTo(cx-size*0.6, cy-size*0.3, cx-size*0.52, cy+size*0.25);
    ctx.quadraticCurveTo(cx-size*0.35, cy, cx-size*0.32, cy-size*0.78);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx+size*0.12, cy-size*1.02);
    ctx.quadraticCurveTo(cx+size*0.48, cy-size*0.65, cx+size*0.44, cy+size*0.12);
    ctx.quadraticCurveTo(cx+size*0.3, cy-size*0.1, cx+size*0.26, cy-size*1.02);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Cat ears (elegant white)
    for (const s of [-1,1]) {
      ctx.fillStyle = flash?'#fffde7':'#fff9c4';
      ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.26, cy-size*0.97);
      ctx.lineTo(cx+s*(size*0.26+size*0.16), cy-size*0.97-size*0.28);
      ctx.lineTo(cx+s*size*0.08, cy-size*1.06);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Divine eyes (glowing gold)
    for (const ox of [-size*0.16, size*0.16]) {
      const eg = ctx.createRadialGradient(cx+ox, cy-size*0.72, 0, cx+ox, cy-size*0.72, size*0.13);
      eg.addColorStop(0,'#ffffff'); eg.addColorStop(0.4,'#fdd835'); eg.addColorStop(1,'rgba(253,216,53,0)');
      ctx.fillStyle = eg;
      ctx.beginPath(); ctx.arc(cx+ox, cy-size*0.72, size*0.13, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#f57f17';
      ctx.beginPath(); ctx.arc(cx+ox, cy-size*0.72, size*0.055, 0, Math.PI*2); ctx.fill();
    }
    ctx.strokeStyle = '#fdd835'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(cx, cy-size*0.59, size*0.1, 0, Math.PI); ctx.stroke();

    // Divine sparkles
    ctx.fillStyle = 'rgba(255,249,196,0.8)';
    for (const [sx,sy] of [[0.9,-0.8],[1.2,-0.4],[0.7,0.2],[-0.85,-0.9],[-1.15,-0.3]]) {
      ctx.font = `${size*0.2}px serif`; ctx.textAlign = 'center';
      ctx.fillText('✦', cx+sx*size, cy+sy*size);
    }

    ctx.restore();
  }

  // ── Battery Cat (tall rectangular body) ──────────────────────

  _drawBatteryCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, groundY = unit.y;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    const bW = size*0.52, bH = size*1.85;
    const bX = cx-bW, bY = groundY-bH;

    // Battery body (tall rectangle)
    const bGrad = ctx.createLinearGradient(bX, bY, bX+bW*2, bY);
    bGrad.addColorStop(0, flash?'#81c784':'#66bb6a');
    bGrad.addColorStop(0.5, flash?'#a5d6a7':'#43a047');
    bGrad.addColorStop(1, flash?'#81c784':'#2e7d32');
    ctx.fillStyle = bGrad;
    ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(bX, bY, bW*2, bH, size*0.08); ctx.fill(); ctx.stroke();

    // Battery positive terminal (nub on top)
    ctx.fillStyle = flash?'#bdbdbd':'#9e9e9e';
    ctx.strokeStyle = '#616161'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(cx-bW*0.35, bY-size*0.14, bW*0.7, size*0.16, size*0.04); ctx.fill(); ctx.stroke();

    // Charge level indicator bars
    ctx.fillStyle = '#1b5e20';
    ctx.beginPath(); ctx.rect(cx-bW*0.72, bY+size*0.1, bW*1.44, size*0.05); ctx.fill();
    // Green charge bars (full charge)
    for (let i=0; i<4; i++) {
      const barH = (bH - size*0.28) * 0.22;
      const barY = bY + size*0.18 + i*(barH + size*0.06);
      ctx.fillStyle = flash?'rgba(255,255,255,0.4)':`rgba(0,100,0,${0.2+i*0.1})`;
      ctx.beginPath(); ctx.roundRect(cx-bW*0.72, barY, bW*1.44, barH, size*0.04); ctx.fill();
    }
    // FULL text
    ctx.fillStyle = '#fff'; ctx.font = `bold ${size*0.2}px sans-serif`; ctx.textAlign = 'center';
    ctx.fillText('FULL', cx, bY+bH*0.42);

    // Lightning bolt symbol
    ctx.fillStyle = '#ffd54f';
    const ly = bY+bH*0.55;
    ctx.beginPath();
    ctx.moveTo(cx+size*0.08, ly-size*0.22);
    ctx.lineTo(cx-size*0.1, ly+size*0.02);
    ctx.lineTo(cx, ly+size*0.02);
    ctx.lineTo(cx-size*0.08, ly+size*0.26);
    ctx.lineTo(cx+size*0.1, ly);
    ctx.lineTo(cx, ly);
    ctx.closePath(); ctx.fill();

    // Cat face (lower third of battery)
    const faceY = bY + bH*0.78;
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(cx-size*0.15, faceY, size*0.07, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.15, faceY, size*0.07, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(cx, faceY+size*0.12, size*0.12, 0, Math.PI); ctx.stroke();
    // Whiskers
    for (const s of [-1,1]) {
      ctx.beginPath(); ctx.moveTo(cx+s*size*0.08, faceY+size*0.04); ctx.lineTo(cx+s*size*0.4, faceY+size*0.04-s*size*0.04); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx+s*size*0.08, faceY+size*0.1); ctx.lineTo(cx+s*size*0.38, faceY+size*0.1+s*size*0.02); ctx.stroke();
    }

    // Small cat ears on top corners of battery
    ctx.fillStyle = flash?'#81c784':'#43a047';
    ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 1.8;
    for (const s of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(cx+s*(bW-size*0.12), bY);
      ctx.lineTo(cx+s*(bW-size*0.12+size*0.14), bY-size*0.22);
      ctx.lineTo(cx+s*(bW-size*0.28), bY);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Stubby feet
    for (const s of [-1,1]) {
      ctx.fillStyle = flash?'#81c784':'#388e3c';
      ctx.strokeStyle = '#1b5e20'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.28, groundY-size*0.1, size*0.18, size*0.14, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  // ── Can Cat (round tin can, evolved from battery) ─────────────

  _drawCanCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, groundY = unit.y;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    const r = size * 0.62;
    const cy = groundY - r - size*0.18;

    // Can shadow
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.beginPath(); ctx.ellipse(cx, groundY, r*0.85, size*0.12, 0, 0, Math.PI*2); ctx.fill();

    // Round tin can body
    const canGrad = ctx.createLinearGradient(cx-r, cy, cx+r, cy);
    canGrad.addColorStop(0, flash?'#90a4ae':'#607d8b');
    canGrad.addColorStop(0.3, flash?'#cfd8dc':'#90a4ae');
    canGrad.addColorStop(0.7, flash?'#cfd8dc':'#78909c');
    canGrad.addColorStop(1, flash?'#78909c':'#37474f');
    ctx.fillStyle = canGrad;
    ctx.strokeStyle = '#37474f'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill(); ctx.stroke();

    // Can lid top
    ctx.fillStyle = flash?'#bdbdbd':'#9e9e9e';
    ctx.strokeStyle = '#616161'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy-r+size*0.1, r*0.92, r*0.18, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Pull tab
    ctx.fillStyle = '#ffd54f'; ctx.strokeStyle = '#f57f17'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(cx-size*0.1, cy-r-size*0.04, size*0.22, size*0.12, size*0.04); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#f57f17'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx+size*0.08, cy-r+size*0.02, size*0.06, 0, Math.PI*2); ctx.stroke();

    // Label band
    ctx.fillStyle = flash?'#ef5350':'#c62828';
    ctx.beginPath(); ctx.rect(cx-r*0.96, cy-r*0.35, r*1.92, r*0.7); ctx.fill();
    ctx.strokeStyle = '#b71c1c'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx-r*0.96, cy-r*0.35); ctx.lineTo(cx+r*0.96, cy-r*0.35); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx-r*0.96, cy+r*0.35); ctx.lineTo(cx+r*0.96, cy+r*0.35); ctx.stroke();

    // Label text
    ctx.fillStyle = '#fff'; ctx.font = `bold ${size*0.2}px sans-serif`; ctx.textAlign = 'center';
    ctx.fillText('CAT', cx, cy+size*0.08);
    ctx.font = `${size*0.12}px sans-serif`;
    ctx.fillText('PREMIUM', cx, cy-size*0.1);

    // Can bottom seam
    ctx.fillStyle = flash?'#bdbdbd':'#9e9e9e';
    ctx.strokeStyle = '#616161'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(cx, cy+r-size*0.1, r*0.92, r*0.18, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();

    // Cat face (peeking out from label)
    const fy = cy-size*0.02;
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.arc(cx-size*0.15, fy, size*0.06, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.15, fy, size*0.06, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#1a1a1a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(cx, fy+size*0.1, size*0.1, 0, Math.PI); ctx.stroke();

    // Cat ears on top of lid
    ctx.fillStyle = flash?'#9e9e9e':'#607d8b';
    ctx.strokeStyle = '#37474f'; ctx.lineWidth = 1.8;
    for (const s of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.28, cy-r+size*0.05);
      ctx.lineTo(cx+s*(size*0.28+size*0.14), cy-r+size*0.05-size*0.22);
      ctx.lineTo(cx+s*size*0.1, cy-r-size*0.05);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Stubby feet
    for (const s of [-1,1]) {
      ctx.fillStyle = flash?'#90a4ae':'#546e7a';
      ctx.strokeStyle = '#37474f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx+s*r*0.5, groundY-size*0.1, size*0.18, size*0.13, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    ctx.restore();
  }

  // ── Crazed Cat (dark evolved basic cat) ───────────────────────

  _drawCrazedCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Dark energy aura
    for (let i=3; i>=1; i--) {
      ctx.strokeStyle = `rgba(80,0,120,${0.12*i})`;
      ctx.lineWidth = i*5;
      ctx.beginPath(); ctx.ellipse(cx, cy, size*(0.68+i*0.22), size*(0.72+i*0.22), 0, 0, Math.PI*2); ctx.stroke();
    }

    // Dark body (distorted, slightly asymmetric)
    const bodyGrad = ctx.createRadialGradient(cx-size*0.15, cy-size*0.15, 0, cx, cy, size*0.75);
    bodyGrad.addColorStop(0, flash?'#424242':'#2a0030');
    bodyGrad.addColorStop(0.6, flash?'#1a1a1a':'#1a001a');
    bodyGrad.addColorStop(1, '#0a0010');
    ctx.fillStyle = bodyGrad;
    ctx.strokeStyle = '#4a0060'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.08, size*0.66, size*0.72, 0.08, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Distorted cat ears (jagged/uneven)
    ctx.fillStyle = flash?'#333':'#1a001a';
    ctx.strokeStyle = '#4a0060'; ctx.lineWidth = 2;
    // Left ear (normal-ish)
    ctx.beginPath();
    ctx.moveTo(cx-size*0.35, cy-size*0.65);
    ctx.lineTo(cx-size*0.52, cy-size*0.65-size*0.35);
    ctx.lineTo(cx-size*0.15, cy-size*0.74);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Right ear (bigger and jagged = crazed)
    ctx.beginPath();
    ctx.moveTo(cx+size*0.28, cy-size*0.62);
    ctx.lineTo(cx+size*0.58, cy-size*0.62-size*0.48);
    ctx.lineTo(cx+size*0.52, cy-size*0.62-size*0.22);
    ctx.lineTo(cx+size*0.7, cy-size*0.62-size*0.32);
    ctx.lineTo(cx+size*0.12, cy-size*0.72);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Manic eyes — one huge, one normal (asymmetric craziness)
    // Big crazy eye (right)
    const bigEyeX = cx+size*0.2, bigEyeY = cy-size*0.12;
    const bigEyeG = ctx.createRadialGradient(bigEyeX, bigEyeY, 0, bigEyeX, bigEyeY, size*0.22);
    bigEyeG.addColorStop(0,'#ff1744'); bigEyeG.addColorStop(0.4,'#880e4f'); bigEyeG.addColorStop(1,'rgba(100,0,60,0)');
    ctx.fillStyle = bigEyeG;
    ctx.beginPath(); ctx.arc(bigEyeX, bigEyeY, size*0.22, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#ff4081';
    ctx.beginPath(); ctx.arc(bigEyeX, bigEyeY, size*0.14, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.ellipse(bigEyeX+size*0.02, bigEyeY, size*0.06, size*0.12, 0.3, 0, Math.PI*2); ctx.fill();
    // Bloodshot veins
    ctx.strokeStyle = 'rgba(255,23,68,0.5)'; ctx.lineWidth = 0.8;
    for (let i=0; i<5; i++) {
      const a = (i/5)*Math.PI*2;
      ctx.beginPath(); ctx.moveTo(bigEyeX+Math.cos(a)*size*0.14, bigEyeY+Math.sin(a)*size*0.14);
      ctx.lineTo(bigEyeX+Math.cos(a)*size*0.22, bigEyeY+Math.sin(a)*size*0.22); ctx.stroke();
    }
    // Small squinting eye (left)
    ctx.fillStyle = '#ff1744';
    ctx.beginPath(); ctx.ellipse(cx-size*0.2, cy-size*0.12, size*0.08, size*0.05, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath(); ctx.ellipse(cx-size*0.2, cy-size*0.12, size*0.05, size*0.03, 0, 0, Math.PI*2); ctx.fill();

    // Manic grin with sharp teeth
    ctx.fillStyle = '#111';
    ctx.beginPath(); ctx.arc(cx, cy+size*0.25, size*0.28, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#f5f5f5';
    for (let i=-3; i<=3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx+i*size*0.09-size*0.04, cy+size*0.24);
      ctx.lineTo(cx+i*size*0.09, cy+size*0.4+Math.abs(i)*size*0.02);
      ctx.lineTo(cx+i*size*0.09+size*0.04, cy+size*0.24);
      ctx.closePath(); ctx.fill();
    }

    // Dark energy particles
    ctx.fillStyle = '#ce93d8';
    for (const [px,py,pr] of [[-0.8,-0.5,0.05],[0.85,-0.6,0.04],[-0.7,-0.9,0.06],[0.65,-0.85,0.05]]) {
      ctx.beginPath(); ctx.arc(cx+px*size, cy+py*size, pr*size, 0, Math.PI*2); ctx.fill();
    }

    ctx.restore();
  }

  // ── Space Cat ─────────────────────────────────────────────────

  _drawSpaceCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Rocket exhaust
    const exG = ctx.createRadialGradient(cx, cy+size*1.05, 0, cx, cy+size*1.05, size*0.55);
    exG.addColorStop(0,'rgba(255,200,0,0.9)'); exG.addColorStop(0.4,'rgba(255,100,0,0.7)'); exG.addColorStop(1,'rgba(255,0,0,0)');
    ctx.fillStyle = exG;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*1.05, size*0.3, size*0.55, 0, 0, Math.PI*2); ctx.fill();

    // Space suit body
    ctx.fillStyle = flash?'#cfd8dc':'#eceff1';
    ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.12, size*0.62, size*0.7, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // Life support pack (back)
    ctx.fillStyle = flash?'#78909c':'#546e7a';
    ctx.strokeStyle = '#37474f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(cx+size*0.5, cy-size*0.2, size*0.3, size*0.55, size*0.06); ctx.fill(); ctx.stroke();
    // Oxygen tube
    ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx+size*0.5, cy-size*0.1); ctx.quadraticCurveTo(cx+size*0.7, cy-size*0.4, cx+size*0.42, cy-size*0.5); ctx.stroke();

    // Suit joints/segments
    ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 2;
    for (const [sx,sy] of [[-0.52,-0.1],[-0.52,0.2],[0.52,-0.1],[0.52,0.2]]) {
      ctx.beginPath(); ctx.arc(cx+sx*size, cy+sy*size, size*0.12, 0, Math.PI*2); ctx.stroke();
    }

    // Gloved arms
    for (const s of [-1,1]) {
      ctx.fillStyle = flash?'#cfd8dc':'#eceff1';
      ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.68, cy-size*0.05, size*0.22, size*0.4, s*0.35, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // Rocket leg boots
    for (const s of [-1,1]) {
      ctx.fillStyle = flash?'#78909c':'#546e7a';
      ctx.strokeStyle = '#37474f'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.28, cy+size*0.75, size*0.24, size*0.32, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      // Thruster
      ctx.fillStyle = flash?'#9e9e9e':'#37474f';
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.28, cy+size*1.02, size*0.2, size*0.14, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // Helmet (fishbowl visor)
    ctx.fillStyle = flash?'#cfd8dc':'#eceff1';
    ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(cx, cy-size*0.65, size*0.5, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Visor glass
    const visG = ctx.createRadialGradient(cx-size*0.12, cy-size*0.78, 0, cx, cy-size*0.65, size*0.42);
    visG.addColorStop(0,'rgba(100,180,255,0.25)'); visG.addColorStop(1,'rgba(30,80,160,0.18)');
    ctx.fillStyle = visG;
    ctx.strokeStyle = '#90caf9'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(cx, cy-size*0.65, size*0.42, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Visor reflection
    ctx.fillStyle = 'rgba(255,255,255,0.28)';
    ctx.beginPath(); ctx.ellipse(cx-size*0.18, cy-size*0.82, size*0.18, size*0.12, -0.5, 0, Math.PI*2); ctx.fill();

    // Cat ears on helmet
    ctx.fillStyle = flash?'#cfd8dc':'#eceff1';
    ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 2;
    for (const s of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.36, cy-size*1.08);
      ctx.lineTo(cx+s*(size*0.36+size*0.18), cy-size*1.08-size*0.3);
      ctx.lineTo(cx+s*size*0.14, cy-size*1.18);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // NASA patch on suit
    ctx.fillStyle = '#1565c0'; ctx.strokeStyle = '#0d47a1'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(cx-size*0.38, cy-size*0.18, size*0.14, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.font=`${size*0.1}px sans-serif`; ctx.textAlign='center';
    ctx.fillText('CAT', cx-size*0.38, cy-size*0.22);
    ctx.fillText('NASA', cx-size*0.38, cy-size*0.12);

    // Eyes through visor
    ctx.fillStyle = '#1565c0';
    ctx.beginPath(); ctx.arc(cx-size*0.16, cy-size*0.68, size*0.08, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.16, cy-size*0.68, size*0.08, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx-size*0.12, cy-size*0.72, size*0.03, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.2, cy-size*0.72, size*0.03, 0, Math.PI*2); ctx.fill();

    // Stars around
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (const [sx,sy] of [[-0.95,-0.7],[-1.1,-0.3],[0.95,-0.65],[1.08,-0.25],[-0.82,-1.1]]) {
      ctx.beginPath(); ctx.arc(cx+sx*size, cy+sy*size, size*0.04, 0, Math.PI*2); ctx.fill();
    }

    ctx.restore();
  }

  // ── Fisherman Cat ─────────────────────────────────────────────

  _drawFishermanCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Waterproof waders / overalls
    ctx.fillStyle = flash?'#6d9bca':'#1565c0';
    ctx.strokeStyle='#0d47a1'; ctx.lineWidth=2;
    ctx.beginPath();
    ctx.moveTo(cx-size*0.52, cy+size*0.95);
    ctx.lineTo(cx-size*0.44, cy-size*0.28);
    ctx.quadraticCurveTo(cx, cy-size*0.4, cx+size*0.44, cy-size*0.28);
    ctx.lineTo(cx+size*0.52, cy+size*0.95);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Wader bib
    ctx.fillStyle=flash?'#7fa8d6':'#1976d2';
    ctx.beginPath();
    ctx.moveTo(cx-size*0.32, cy-size*0.38);
    ctx.lineTo(cx-size*0.28, cy+size*0.28);
    ctx.lineTo(cx+size*0.28, cy+size*0.28);
    ctx.lineTo(cx+size*0.32, cy-size*0.38);
    ctx.closePath(); ctx.fill();
    // Buckle straps
    ctx.fillStyle='#fdd835'; ctx.strokeStyle='#f57f17'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.rect(cx-size*0.32, cy-size*0.4, size*0.08, size*0.08); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.rect(cx+size*0.24, cy-size*0.4, size*0.08, size*0.08); ctx.fill(); ctx.stroke();

    // Fishing rod (right arm raised)
    ctx.strokeStyle='#8d6e63'; ctx.lineWidth=3; ctx.lineCap='round';
    ctx.beginPath(); ctx.moveTo(cx+size*0.48, cy+size*0.2); ctx.lineTo(cx+size*0.62, cy-size*1.25); ctx.stroke();
    // Rod guide rings
    ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=1.5;
    for (const ry of [-0.05, -0.45, -0.88]) {
      ctx.beginPath(); ctx.arc(cx+size*(0.48+(-ry)*0.1), cy+ry*size, size*0.06, 0, Math.PI*2); ctx.stroke();
    }
    // Fishing line
    ctx.strokeStyle='rgba(200,200,200,0.7)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(cx+size*0.62, cy-size*1.25);
    ctx.quadraticCurveTo(cx+size*1.05, cy-size*0.85, cx+size*0.95, cy+size*0.55); ctx.stroke();
    // Float (bobber)
    ctx.fillStyle='#e53935'; ctx.strokeStyle='#fff'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(cx+size*0.95, cy+size*0.55, size*0.1, Math.PI, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#fff';
    ctx.beginPath(); ctx.arc(cx+size*0.95, cy+size*0.55, size*0.1, 0, Math.PI); ctx.fill(); ctx.stroke();
    // Hook
    ctx.strokeStyle='#9e9e9e'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.arc(cx+size*0.92, cy+size*0.72, size*0.08, -0.2, Math.PI+0.2); ctx.stroke();

    // Caught fish dangling
    ctx.fillStyle='#29b6f6'; ctx.strokeStyle='#0277bd'; ctx.lineWidth=1.5;
    ctx.beginPath(); ctx.ellipse(cx+size*0.88, cy+size*0.85, size*0.16, size*0.09, 0.3, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#81d4fa';
    ctx.beginPath();
    ctx.moveTo(cx+size*0.96, cy+size*0.82);
    ctx.lineTo(cx+size*1.04, cy+size*0.78);
    ctx.lineTo(cx+size*1.04, cy+size*0.88);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle='#0d47a1';
    ctx.beginPath(); ctx.arc(cx+size*0.8, cy+size*0.83, size*0.035, 0, Math.PI*2); ctx.fill();

    // Head
    ctx.fillStyle=flash?'#ffe0b2':'#ffccbc';
    ctx.strokeStyle='#0d47a1'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.65, size*0.42, size*0.4, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Cat ears
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#ffe0b2':'#ffccbc';
      ctx.strokeStyle='#0d47a1'; ctx.lineWidth=1.8;
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.3, cy-size*0.98);
      ctx.lineTo(cx+s*(size*0.3+size*0.14), cy-size*0.98-size*0.24);
      ctx.lineTo(cx+s*size*0.1, cy-size*1.07);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Rain hat / sou'wester
    ctx.fillStyle=flash?'#ffe082':'#fdd835'; ctx.strokeStyle='#f57f17'; ctx.lineWidth=2;
    // Wide brim
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.96, size*0.58, size*0.14, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Crown
    ctx.beginPath();
    ctx.moveTo(cx-size*0.44, cy-size*0.96);
    ctx.quadraticCurveTo(cx-size*0.36, cy-size*1.32, cx, cy-size*1.38);
    ctx.quadraticCurveTo(cx+size*0.36, cy-size*1.32, cx+size*0.44, cy-size*0.96);
    ctx.fill(); ctx.stroke();

    // Patient face (waiting for a bite)
    ctx.fillStyle='#0d47a1';
    ctx.beginPath(); ctx.arc(cx-size*0.15, cy-size*0.68, size*0.07, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.15, cy-size*0.68, size*0.07, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle='#0d47a1'; ctx.lineWidth=1.8;
    ctx.beginPath(); ctx.moveTo(cx-size*0.12, cy-size*0.54); ctx.lineTo(cx+size*0.12, cy-size*0.54); ctx.stroke();

    ctx.restore();
  }

  // ── Tropical Cat ──────────────────────────────────────────────

  _drawTropicalCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Beach shorts
    ctx.fillStyle=flash?'#ff8a65':'#ff5722';
    ctx.strokeStyle='#d84315'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.55, size*0.55, size*0.48, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Hibiscus pattern on shorts
    ctx.fillStyle='#ffd54f';
    for (const [px,py] of [[-0.28,0.5],[0.25,0.6],[0,0.42]]) {
      ctx.font=`${size*0.18}px serif`; ctx.textAlign='center';
      ctx.fillText('✿', cx+px*size, cy+py*size);
    }

    // Lei necklace
    const leiColors=['#f48fb1','#fff176','#ff8a65','#a5d6a7','#90caf9'];
    ctx.strokeStyle='#388e3c'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(cx, cy-size*0.42, size*0.35, Math.PI*0.12, Math.PI*0.88); ctx.stroke();
    for (let i=0; i<8; i++) {
      const a = Math.PI*0.12 + (i/7)*Math.PI*0.76;
      ctx.fillStyle=leiColors[i%leiColors.length];
      ctx.strokeStyle='rgba(0,0,0,0.2)'; ctx.lineWidth=1;
      ctx.beginPath(); ctx.arc(cx+Math.cos(a)*size*0.35, cy-size*0.42+Math.sin(a)*size*0.35, size*0.06, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // Pineapple drink (left hand)
    ctx.save();
    ctx.translate(cx-size*0.72, cy+size*0.05);
    // Cup
    ctx.fillStyle='#ffd54f'; ctx.strokeStyle='#f57f17'; ctx.lineWidth=1.5;
    ctx.beginPath();
    ctx.moveTo(-size*0.12, size*0.12);
    ctx.lineTo(-size*0.08, size*0.35);
    ctx.lineTo(size*0.08, size*0.35);
    ctx.lineTo(size*0.12, size*0.12);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Straw
    ctx.strokeStyle='#e91e63'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(0, size*0.12); ctx.lineTo(size*0.12, -size*0.22); ctx.stroke();
    // Umbrella
    ctx.fillStyle='#ff5722';
    ctx.beginPath(); ctx.arc(size*0.12, -size*0.22, size*0.14, Math.PI, Math.PI*2); ctx.fill();
    ctx.strokeStyle='#d84315'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(size*0.12, -size*0.22); ctx.lineTo(size*0.12, -size*0.08); ctx.stroke();
    ctx.restore();

    // Body (tanned, relaxed)
    ctx.fillStyle=flash?'#d4a470':'#a0784a';
    ctx.strokeStyle='#795548'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.05, size*0.46, size*0.52, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // Sunburn lines / tan marks
    ctx.strokeStyle='rgba(255,100,0,0.2)'; ctx.lineWidth=2;
    for (const dy of [-0.2, 0.0, 0.22]) {
      ctx.beginPath(); ctx.arc(cx, cy+dy*size, size*0.45, -Math.PI*0.55, -Math.PI*0.1); ctx.stroke();
    }

    // Head
    ctx.fillStyle=flash?'#d4a470':'#a0784a';
    ctx.strokeStyle='#795548'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.65, size*0.42, size*0.4, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Cat ears
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#d4a470':'#a0784a';
      ctx.strokeStyle='#795548'; ctx.lineWidth=1.8;
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.3, cy-size*0.98);
      ctx.lineTo(cx+s*(size*0.3+size*0.14), cy-size*0.98-size*0.24);
      ctx.lineTo(cx+s*size*0.1, cy-size*1.07);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Sunglasses
    ctx.fillStyle='rgba(0,0,0,0.75)';
    ctx.strokeStyle='#ffd54f'; ctx.lineWidth=2;
    for (const ox of [-size*0.18, size*0.18]) {
      ctx.beginPath(); ctx.ellipse(cx+ox, cy-size*0.68, size*0.14, size*0.1, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    }
    // Bridge
    ctx.strokeStyle='#ffd54f'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.moveTo(cx-size*0.04, cy-size*0.68); ctx.lineTo(cx+size*0.04, cy-size*0.68); ctx.stroke();
    // Arms of glasses
    ctx.beginPath(); ctx.moveTo(cx-size*0.32, cy-size*0.68); ctx.lineTo(cx-size*0.44, cy-size*0.62); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx+size*0.32, cy-size*0.68); ctx.lineTo(cx+size*0.44, cy-size*0.62); ctx.stroke();

    // Big beach sun hat
    ctx.fillStyle=flash?'#ffe082':'#fdd835'; ctx.strokeStyle='#f57f17'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.96, size*0.62, size*0.15, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx-size*0.5, cy-size*0.98);
    ctx.quadraticCurveTo(cx-size*0.32, cy-size*1.3, cx, cy-size*1.32);
    ctx.quadraticCurveTo(cx+size*0.32, cy-size*1.3, cx+size*0.5, cy-size*0.98);
    ctx.fill(); ctx.stroke();
    // Hat band (floral)
    ctx.strokeStyle='#e91e63'; ctx.lineWidth=3;
    ctx.beginPath(); ctx.arc(cx, cy-size*0.98, size*0.45, Math.PI*0.7, Math.PI*2.3); ctx.stroke();

    // Big smile
    ctx.strokeStyle='#795548'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(cx, cy-size*0.56, size*0.16, 0, Math.PI); ctx.stroke();

    ctx.restore();
  }

  // ── Soccer Cat ────────────────────────────────────────────────

  _drawSoccerCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, cy = unit.y - size;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // Soccer kit shorts
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#1b5e20':'#1b5e20';
      ctx.strokeStyle='#0a3d0a'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.22, cy+size*0.72, size*0.22, size*0.35, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
      // Knee socks
      ctx.fillStyle=flash?'#e8f5e9':'#f5f5f5';
      ctx.strokeStyle='#1b5e20'; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.rect(cx+s*size*(0.22-0.18), cy+size*0.86, size*0.36, size*0.22); ctx.fill(); ctx.stroke();
      // Cleats
      ctx.fillStyle='#212121';
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.22, cy+size*1.05, size*0.24, size*0.13, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
      // Cleat studs
      ctx.fillStyle='#9e9e9e';
      for (const sy of [-0.04, 0.04]) {
        ctx.beginPath(); ctx.arc(cx+s*size*0.22+(s>0?-1:1)*size*0.1, cy+size*1.05+sy*size, size*0.03, 0, Math.PI*2); ctx.fill();
      }
    }

    // Jersey
    ctx.fillStyle=flash?'#43a047':'#2e7d32';
    ctx.strokeStyle='#1b5e20'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy+size*0.05, size*0.52, size*0.58, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
    // White stripe on jersey
    ctx.strokeStyle='#f5f5f5'; ctx.lineWidth=4;
    ctx.beginPath(); ctx.moveTo(cx-size*0.5, cy-size*0.15); ctx.lineTo(cx+size*0.5, cy-size*0.15); ctx.stroke();
    // Jersey number
    ctx.fillStyle='#f5f5f5'; ctx.font=`bold ${size*0.3}px sans-serif`; ctx.textAlign='center';
    ctx.fillText('10', cx, cy+size*0.18);

    // Arms
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#43a047':'#2e7d32';
      ctx.strokeStyle='#1b5e20'; ctx.lineWidth=2;
      ctx.beginPath(); ctx.ellipse(cx+s*size*0.6, cy-size*0.05, size*0.2, size*0.38, s*0.2, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    }

    // Soccer ball (at feet, being kicked)
    const bx = cx+size*0.65, by = cy+size*0.92;
    ctx.fillStyle='#fff'; ctx.strokeStyle='#212121'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.arc(bx, by, size*0.25, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Ball pentagons
    ctx.fillStyle='#212121';
    ctx.beginPath(); ctx.arc(bx, by, size*0.1, 0, Math.PI*2); ctx.fill();
    for (let i=0; i<5; i++) {
      const a = (i/5)*Math.PI*2;
      ctx.beginPath(); ctx.arc(bx+Math.cos(a)*size*0.17, by+Math.sin(a)*size*0.17, size*0.06, 0, Math.PI*2); ctx.fill();
    }
    // Motion lines on ball
    ctx.strokeStyle='rgba(100,100,100,0.35)'; ctx.lineWidth=1.5;
    for (const [lx,ly,ll] of [[0.22,0.04,0.2],[0.2,-0.06,0.18],[0.24,0.14,0.15]]) {
      ctx.beginPath(); ctx.moveTo(bx+lx*size, by+ly*size); ctx.lineTo(bx+(lx+ll)*size, by+ly*size); ctx.stroke();
    }

    // Head
    ctx.fillStyle=flash?'#ffe0b2':'#ffccbc';
    ctx.strokeStyle='#1b5e20'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.ellipse(cx, cy-size*0.65, size*0.42, size*0.4, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Cat ears
    for (const s of [-1,1]) {
      ctx.fillStyle=flash?'#ffe0b2':'#ffccbc';
      ctx.strokeStyle='#1b5e20'; ctx.lineWidth=1.8;
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.3, cy-size*0.98);
      ctx.lineTo(cx+s*(size*0.3+size*0.14), cy-size*0.98-size*0.24);
      ctx.lineTo(cx+s*size*0.1, cy-size*1.07);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Sports headband
    ctx.fillStyle='#fff'; ctx.strokeStyle='#2e7d32'; ctx.lineWidth=2;
    ctx.beginPath(); ctx.rect(cx-size*0.42, cy-size*0.96, size*0.84, size*0.14); ctx.fill(); ctx.stroke();
    // Headband stripe
    ctx.fillStyle='#2e7d32';
    ctx.beginPath(); ctx.rect(cx-size*0.42, cy-size*0.94, size*0.84, size*0.05); ctx.fill();

    // Focused eyes
    ctx.fillStyle='#1b5e20';
    ctx.beginPath(); ctx.arc(cx-size*0.16, cy-size*0.68, size*0.08, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.16, cy-size*0.68, size*0.08, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle='#1b5e20'; ctx.lineWidth=1.8;
    ctx.beginPath(); ctx.arc(cx, cy-size*0.56, size*0.14, 0, Math.PI); ctx.stroke();

    ctx.restore();
  }

  // ── Octopus Cat ───────────────────────────────────────────────

  _drawOctopusCat(unit, size) {
    const { ctx } = this;
    const cx = unit.x, groundY = unit.y;
    const flash = unit.isKnockedBack;
    ctx.save();
    if (unit.side === 'enemy') { ctx.scale(-1, 1); ctx.translate(-2 * unit.x, 0); }

    // 8 tentacles spreading out
    const tentColors = flash ? ['#f06292','#ec407a'] : ['#e91e63','#c2185b'];
    for (let i=0; i<8; i++) {
      const angle = (i/8)*Math.PI*2 - Math.PI*0.5;
      const spread = Math.PI*0.18;
      const tAngle = angle + (i%2===0?-1:1)*spread;
      ctx.strokeStyle = tentColors[i%2]; ctx.lineWidth = size*0.16; ctx.lineCap='round';
      ctx.beginPath();
      ctx.moveTo(cx+Math.cos(angle)*size*0.55, groundY-size*0.7+Math.sin(angle)*size*0.55);
      // Curling tip
      const cp1x = cx+Math.cos(tAngle)*size*1.0;
      const cp1y = groundY-size*0.7+Math.sin(tAngle)*size*1.0;
      const endX = cx+Math.cos(tAngle+0.5)*size*1.35;
      const endY = groundY-size*0.7+Math.sin(tAngle+0.5)*size*0.9;
      ctx.quadraticCurveTo(cp1x, cp1y, endX, endY);
      ctx.stroke();
      // Suction cups on tentacle
      ctx.fillStyle = flash?'#fce4ec':'#fce4ec';
      const midX = (cx+Math.cos(angle)*size*0.55+cp1x)/2;
      const midY = (groundY-size*0.7+Math.sin(angle)*size*0.55+cp1y)/2;
      ctx.beginPath(); ctx.arc(midX, midY, size*0.055, 0, Math.PI*2); ctx.fill();
    }

    // Round mantle body
    const mantleG = ctx.createRadialGradient(cx-size*0.15, groundY-size*1.1, 0, cx, groundY-size*0.7, size*0.68);
    mantleG.addColorStop(0, flash?'#f48fb1':'#f06292');
    mantleG.addColorStop(1, flash?'#e91e63':'#c2185b');
    ctx.fillStyle = mantleG;
    ctx.strokeStyle = '#880e4f'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(cx, groundY-size*0.7, size*0.65, size*0.72, 0, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();

    // Spots on body
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    for (const [sx,sy,sr] of [[-0.28,-0.9,0.1],[0.22,-1.0,0.12],[0,-1.25,0.09],[0.38,-0.72,0.07],[-0.35,-0.65,0.08]]) {
      ctx.beginPath(); ctx.arc(cx+sx*size, groundY+sy*size, sr*size, 0, Math.PI*2); ctx.fill();
    }

    // Cat face on mantle
    const fy = groundY - size*0.68;
    ctx.fillStyle = '#880e4f';
    ctx.beginPath(); ctx.ellipse(cx-size*0.2, fy, size*0.12, size*0.13, 0, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+size*0.2, fy, size*0.12, size*0.13, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx-size*0.17, fy-size*0.04, size*0.05, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.23, fy-size*0.04, size*0.05, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#880e4f';
    ctx.beginPath(); ctx.arc(cx-size*0.17, fy-size*0.04, size*0.025, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx+size*0.23, fy-size*0.04, size*0.025, 0, Math.PI*2); ctx.fill();
    // Beak mouth
    ctx.fillStyle = '#ffd54f'; ctx.strokeStyle='#f57f17'; ctx.lineWidth=1.5;
    ctx.beginPath();
    ctx.moveTo(cx-size*0.09, fy+size*0.1);
    ctx.lineTo(cx, fy+size*0.24);
    ctx.lineTo(cx+size*0.09, fy+size*0.1);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Whiskers
    ctx.strokeStyle='rgba(136,14,79,0.5)'; ctx.lineWidth=1.2;
    for (const s of [-1,1]) {
      ctx.beginPath(); ctx.moveTo(cx+s*size*0.08, fy+size*0.06); ctx.lineTo(cx+s*size*0.42, fy+size*0.06-s*size*0.04); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(cx+s*size*0.08, fy+size*0.14); ctx.lineTo(cx+s*size*0.4, fy+size*0.14+s*size*0.04); ctx.stroke();
    }

    // Cat ears on mantle top
    ctx.fillStyle = flash?'#f48fb1':'#e91e63';
    ctx.strokeStyle='#880e4f'; ctx.lineWidth=2;
    for (const s of [-1,1]) {
      ctx.beginPath();
      ctx.moveTo(cx+s*size*0.42, groundY-size*1.3);
      ctx.lineTo(cx+s*(size*0.42+size*0.2), groundY-size*1.3-size*0.32);
      ctx.lineTo(cx+s*size*0.18, groundY-size*1.38);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }

    // Ink spray effect (attack pose)
    ctx.fillStyle = 'rgba(80,0,80,0.25)';
    for (const [sx,sy,sr] of [[0.8,-0.3,0.08],[0.95,-0.18,0.06],[1.05,-0.4,0.07]]) {
      ctx.beginPath(); ctx.arc(cx+sx*size, groundY+sy*size, sr*size, 0, Math.PI*2); ctx.fill();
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
