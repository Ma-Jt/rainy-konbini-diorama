import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  return { canvas, ctx };
}

function finalizeTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Main Convenience Store Illuminated Fascia Sign ("星夜マート HOSHIYA MART 24H")
 * Crisp Japanese tri-stripe konbini design with clean anime lettering.
 */
export function createFasciaSignTexture(showTitle = true) {
  const { canvas, ctx } = makeCanvas(1024, 256);

  // Clean backlit milk-white acrylic base
  ctx.fillStyle = '#f8fcff';
  ctx.fillRect(0, 0, 1024, 256);

  // Top vibrant mint-teal konbini band
  const mintGrad = ctx.createLinearGradient(0, 0, 0, 62);
  mintGrad.addColorStop(0, '#27c7a0');
  mintGrad.addColorStop(1, '#4df0c6');
  ctx.fillStyle = mintGrad;
  ctx.fillRect(0, 0, 1024, 60);

  // Thin crisp sky-blue accent pinstripe
  ctx.fillStyle = '#47b2ff';
  ctx.fillRect(0, 60, 1024, 12);

  // Bottom warm coral-orange konbini band
  const coralGrad = ctx.createLinearGradient(0, 200, 0, 256);
  coralGrad.addColorStop(0, '#ff875e');
  coralGrad.addColorStop(1, '#f06244');
  ctx.fillStyle = coralGrad;
  ctx.fillRect(0, 202, 1024, 54);

  // Subtle dark acrylic frame hairline
  ctx.strokeStyle = '#1b2742';
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 1020, 252);

  if (showTitle) {
    // Cute moon-and-star konbini logo emblem on left
    ctx.save();
    ctx.translate(115, 136);
    ctx.fillStyle = '#253963';
    ctx.beginPath();
    ctx.arc(0, 0, 44, 0, Math.PI * 2);
    ctx.fill();

    // Crescent moon
    ctx.fillStyle = '#ffe580';
    ctx.beginPath();
    ctx.arc(-4, 0, 25, 0.35, Math.PI * 2 - 0.35);
    ctx.arc(8, -4, 19, Math.PI * 2 - 0.6, 0.6, true);
    ctx.closePath();
    ctx.fill();

    // Small 4-point star
    ctx.fillStyle = '#4df0c6';
    ctx.beginPath();
    ctx.moveTo(16, -20);
    ctx.lineTo(20, -10);
    ctx.lineTo(30, -6);
    ctx.lineTo(20, -2);
    ctx.lineTo(16, 8);
    ctx.lineTo(12, -2);
    ctx.lineTo(2, -6);
    ctx.lineTo(12, -10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Japanese Store Name
    ctx.fillStyle = '#1c2b4d';
    ctx.font = 'bold 64px "Hiragino Sans", "Yu Gothic", "Meiryo", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillText('星夜マート', 184, 128);

    // Subtitle English
    ctx.fillStyle = '#3b648f';
    ctx.font = '700 22px "Helvetica Neue", Arial, sans-serif';
    ctx.fillText('HOSHIYA MART  •  OPEN 24 HOURS', 188, 178);

    // Right-side "24H" rounded badge
    ctx.fillStyle = '#24b590';
    ctx.beginPath();
    ctx.roundRect(810, 92, 162, 86, 16);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 48px "Helvetica Neue", Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('24H', 891, 130);
    ctx.font = 'bold 17px "Hiragino Sans", sans-serif';
    ctx.fillText('酒・たばこ・ATM', 891, 164);
    ctx.textAlign = 'left';
  }

  return finalizeTexture(canvas);
}

/**
 * Protruding Vertical Corner Lightbox Sign ("24H 星夜マート 酒・ATM")
 */
export function createVerticalSignTexture() {
  const { canvas, ctx } = makeCanvas(256, 512);

  ctx.fillStyle = '#f8fcff';
  ctx.fillRect(0, 0, 256, 512);

  // Top mint header
  ctx.fillStyle = '#34d8ae';
  ctx.fillRect(0, 0, 256, 108);

  // Blue stripe
  ctx.fillStyle = '#47b2ff';
  ctx.fillRect(0, 108, 256, 18);

  // Bottom coral strip
  ctx.fillStyle = '#ff7b57';
  ctx.fillRect(0, 428, 256, 84);

  // 24H at top
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 66px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('24H', 128, 56);

  // Vertical Japanese characters
  ctx.fillStyle = '#1b2b4d';
  ctx.font = 'bold 54px "Hiragino Sans", "Yu Gothic", sans-serif';
  const chars = ['星', '夜', 'マ', 'ー', 'ト'];
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, 128, 166 + idx * 54);
  });

  // Bottom label
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Hiragino Sans", sans-serif';
  ctx.fillText('酒・ATM', 128, 472);

  ctx.strokeStyle = '#1b2742';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 506);

  return finalizeTexture(canvas);
}

/**
 * Clean Japanese Ceramic Architectural Tile Wall Texture
 */
export function createTileWallTexture(baseHex = '#e6eaf4', lineHex = '#bec7db', cols = 8, rows = 8) {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  const cw = 512 / cols;
  const ch = 512 / rows;

  // Subtle hand-painted anime variation per tile
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const shade = ((r * 7 + c * 13) % 5) - 2;
      ctx.fillStyle = shade > 0 ? 'rgba(255,255,255,0.06)' : 'rgba(25,35,65,0.04)';
      ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
    }
  }

  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 3;
  for (let c = 0; c <= cols; c++) {
    ctx.beginPath();
    ctx.moveTo(c * cw, 0);
    ctx.lineTo(c * cw, 512);
    ctx.stroke();
  }
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * ch);
    ctx.lineTo(512, r * ch);
    ctx.stroke();
  }

  return finalizeTexture(canvas);
}

/**
 * Corrugated Steel / Residential Apartment Siding Texture
 */
export function createCorrugatedSidingTexture(baseHex = '#5d6e8a', stripeHex = '#485770') {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = stripeHex;
    ctx.fillRect(x, 0, 6, 256);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(x + 6, 0, 3, 256);
  }
  // Horizontal seam
  ctx.fillStyle = '#2d374c';
  ctx.fillRect(0, 126, 256, 4);

  return finalizeTexture(canvas, { repeatX: 2, repeatY: 3 });
}

/**
 * Sidewalk Paving Concrete Tiles Texture
 */
export function createSidewalkTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#6f788f';
  ctx.fillRect(0, 0, 512, 512);

  const n = 4;
  const step = 512 / n;
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const alt = (x + y) % 2 === 0;
      ctx.fillStyle = alt ? '#747e96' : '#69728a';
      ctx.fillRect(x * step + 3, y * step + 3, step - 6, step - 6);
    }
  }
  // Crisp anime grout seams
  ctx.strokeStyle = '#40485e';
  ctx.lineWidth = 4;
  for (let i = 0; i <= n; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(512, i * step);
    ctx.stroke();
  }
  return finalizeTexture(canvas, { repeatX: 6, repeatY: 6 });
}

/**
 * Convenience Store Entrance Mat ("WELCOME / 星夜マート")
 */
export function createEntranceMatTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  // Rubber border
  ctx.fillStyle = '#1b2236';
  ctx.fillRect(0, 0, 512, 256);
  // Inner woven navy-teal carpet
  ctx.fillStyle = '#28405c';
  ctx.fillRect(18, 18, 476, 220);

  // Decorative mint & coral frame
  ctx.strokeStyle = '#43dcb4';
  ctx.lineWidth = 6;
  ctx.strokeRect(32, 32, 448, 192);

  ctx.fillStyle = '#edf7ff';
  ctx.font = 'bold 46px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('WELCOME', 256, 108);

  ctx.fillStyle = '#8cefd5';
  ctx.font = 'bold 28px "Hiragino Sans", sans-serif';
  ctx.fillText('いらっしゃいませ', 256, 166);

  return finalizeTexture(canvas);
}

/**
 * Promotional Posters for Storefront Windows & A-Frame Sign
 */
export function createPosterTexture(variant = 'oden') {
  const { canvas, ctx } = makeCanvas(256, 360);

  if (variant === 'oden') {
    ctx.fillStyle = '#fff5e4';
    ctx.fillRect(0, 0, 256, 360);
    ctx.fillStyle = '#e85a47';
    ctx.fillRect(0, 0, 256, 86);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px "Hiragino Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('あったか', 128, 38);
    ctx.fillText('おでん', 128, 76);

    // Stylized anime oden bowl graphic
    ctx.fillStyle = '#33425e';
    ctx.beginPath();
    ctx.arc(128, 200, 74, 0, Math.PI, false);
    ctx.fill();
    ctx.fillStyle = '#f2c166';
    ctx.beginPath();
    ctx.ellipse(128, 198, 70, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    // Daikon, egg, konnyaku shapes
    ctx.fillStyle = '#fff8dc';
    ctx.beginPath();
    ctx.arc(102, 186, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d49a52';
    ctx.beginPath();
    ctx.ellipse(146, 182, 16, 22, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#7e8699';
    ctx.beginPath();
    ctx.moveTo(116, 155);
    ctx.lineTo(145, 194);
    ctx.lineTo(95, 194);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#d64538';
    ctx.font = '900 42px "Helvetica Neue", sans-serif';
    ctx.fillText('¥110~', 128, 322);
  } else if (variant === 'coffee') {
    ctx.fillStyle = '#2a2224';
    ctx.fillRect(0, 0, 256, 360);
    ctx.fillStyle = '#f5d293';
    ctx.font = 'bold 28px "Hiragino Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('挽きたて珈琲', 128, 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 22px "Helvetica Neue", sans-serif';
    ctx.fillText('HOT & ICED COFFEE', 128, 86);

    // Stylized coffee cup
    ctx.fillStyle = '#f2f5fa';
    ctx.beginPath();
    ctx.moveTo(76, 130);
    ctx.lineTo(180, 130);
    ctx.lineTo(164, 258);
    ctx.lineTo(92, 258);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#c98850';
    ctx.fillRect(83, 170, 90, 46);
    ctx.fillStyle = '#38d8ae';
    ctx.fillRect(72, 118, 112, 16);

    ctx.fillStyle = '#ff9768';
    ctx.font = '900 44px "Helvetica Neue", sans-serif';
    ctx.fillText('¥120', 128, 318);
  } else {
    // New Sweets / Matcha Parfait poster
    ctx.fillStyle = '#e8fff7';
    ctx.fillRect(0, 0, 256, 360);
    ctx.fillStyle = '#2cc49c';
    ctx.fillRect(0, 0, 256, 82);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px "Hiragino Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('新作スイーツ', 128, 52);

    // Pastel pudding/strawberry dessert illustration
    ctx.fillStyle = '#ff88a2';
    ctx.beginPath();
    ctx.arc(128, 185, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff9ea';
    ctx.beginPath();
    ctx.arc(128, 175, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff4f6d';
    ctx.beginPath();
    ctx.arc(128, 146, 16, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#1f3654';
    ctx.font = 'bold 28px "Hiragino Sans", sans-serif';
    ctx.fillText('いちごロール', 128, 282);
    ctx.fillStyle = '#f25774';
    ctx.font = '900 38px "Helvetica Neue", sans-serif';
    ctx.fillText('¥240', 128, 328);
  }

  ctx.strokeStyle = '#192238';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 250, 354);
  return finalizeTexture(canvas);
}

/**
 * Automatic Sliding Glass Door Stripe Decal Texture
 */
export function createDoorDecalTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.clearRect(0, 0, 512, 512);

  // Subtle diagonal anime glass highlight streaks
  ctx.fillStyle = 'rgba(210, 240, 255, 0.14)';
  ctx.beginPath();
  ctx.moveTo(40, 0);
  ctx.lineTo(130, 0);
  ctx.lineTo(0, 220);
  ctx.lineTo(0, 120);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(290, 0);
  ctx.lineTo(340, 0);
  ctx.lineTo(110, 390);
  ctx.lineTo(65, 390);
  ctx.closePath();
  ctx.fill();

  // Horizontal safety band across mid-height
  ctx.fillStyle = 'rgba(58, 226, 183, 0.88)';
  ctx.fillRect(0, 248, 512, 18);
  ctx.fillStyle = 'rgba(255, 123, 87, 0.85)';
  ctx.fillRect(0, 268, 512, 10);

  // "自動ドア" sticker badge
  ctx.fillStyle = 'rgba(248, 252, 255, 0.92)';
  ctx.beginPath();
  ctx.roundRect(172, 206, 168, 36, 8);
  ctx.fill();
  ctx.fillStyle = '#1b2b4d';
  ctx.font = 'bold 21px "Hiragino Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('自動ドア  OPEN', 256, 225);

  return finalizeTexture(canvas);
}

/**
 * Japanese Vending Machine Backlit Display Window Texture
 */
export function createVendingDisplayTexture(theme = 'blue') {
  const { canvas, ctx } = makeCanvas(512, 512);

  // Bright backlit showcase panel with rich contrast for crisp anime readability
  ctx.fillStyle = theme === 'blue' ? '#dff3ff' : '#fff0df';
  ctx.fillRect(0, 0, 512, 512);

  // Top header logo strip
  ctx.fillStyle = theme === 'blue' ? '#1e76cc' : '#d14338';
  ctx.fillRect(0, 0, 512, 66);
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 32px "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(theme === 'blue' ? 'COLD & REFRESH' : 'HOT COFFEE & TEA', 256, 34);

  const rowColors =
    theme === 'blue'
      ? [
          ['#2894eb', '#2894eb', '#1ec292', '#1ec292', '#f2782e', '#f2bd24', '#4a72e6'],
          ['#e03e52', '#e03e52', '#d4e2f2', '#39b8f5', '#39b8f5', '#2eb560', '#2eb560'],
          ['#2b437a', '#2b437a', '#c98034', '#c98034', '#69bd3c', '#e6608c', '#e6608c'],
        ]
      : [
          ['#5c311e', '#5c311e', '#b8722c', '#d4bc94', '#d4bc94', '#338a49', '#338a49'],
          ['#c93838', '#e6842c', '#e6bd37', '#4a96d6', '#4a96d6', '#334d82', '#334d82'],
          ['#2c1b18', '#2c1b18', '#784225', '#2d7548', '#2d7548', '#db5c42', '#e6a845'],
        ];

  for (let row = 0; row < 3; row++) {
    const shelfY = 82 + row * 140;

    // Darker recessed shelf back so vibrant bottles pop crisply
    ctx.fillStyle = 'rgba(22, 36, 68, 0.16)';
    ctx.fillRect(14, shelfY + 6, 484, 88);

    // Draw 7 neat drink cans / PET bottles
    const colors = rowColors[row];
    for (let i = 0; i < 7; i++) {
      const bx = 28 + i * 67;
      const isBottle = row === 0 || (row === 1 && i % 2 === 0);
      ctx.fillStyle = colors[i];
      if (isBottle) {
        // PET bottle silhouette
        ctx.fillRect(bx + 15, shelfY + 12, 16, 12);
        ctx.beginPath();
        ctx.roundRect(bx + 8, shelfY + 22, 30, 68, 7);
        ctx.fill();
        // Label wrap
        ctx.fillStyle = 'rgba(255,255,255,0.62)';
        ctx.fillRect(bx + 9, shelfY + 42, 28, 22);
      } else {
        // Can silhouette
        ctx.beginPath();
        ctx.roundRect(bx + 9, shelfY + 34, 28, 56, 4);
        ctx.fill();
        ctx.fillStyle = '#dce3ee';
        ctx.fillRect(bx + 11, shelfY + 31, 24, 5);
        ctx.fillStyle = 'rgba(255,255,255,0.45)';
        ctx.fillRect(bx + 14, shelfY + 40, 5, 42);
      }
      // Crisp dark ink outline around drink
      ctx.strokeStyle = '#1b2640';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 9, isBottle ? shelfY + 24 : shelfY + 34, 28, isBottle ? 65 : 55);
    }

    // Glowing Blue (つめたい) or Red (あったか〜い) temperature bar + buttons
    const isHot = theme === 'coral' && row === 2;
    ctx.fillStyle = isHot ? '#ff5447' : '#2ea8ff';
    ctx.fillRect(14, shelfY + 95, 484, 18);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px "Hiragino Sans", sans-serif';
    ctx.textAlign = 'center';
    for (let i = 0; i < 7; i++) {
      const bx = 28 + i * 67;
      ctx.fillText(isHot ? 'あったか' : 'つめたい', bx + 23, shelfY + 105);
      // Glowing selection button underneath
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(bx + 10, shelfY + 116, 26, 12);
      ctx.strokeStyle = '#314266';
      ctx.lineWidth = 2;
      ctx.strokeRect(bx + 10, shelfY + 116, 26, 12);
      ctx.fillStyle = '#ffffff';
    }
  }

  return finalizeTexture(canvas);
}

/**
 * Japanese Road Signs ("止まれ" red triangle & blue pedestrian/one-way sign)
 */
export function createStopSignTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);

  // Inverted red triangle with white border
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(20, 28);
  ctx.lineTo(236, 28);
  ctx.lineTo(128, 228);
  ctx.closePath();
  ctx.fillStyle = '#e63e4d';
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#ffffff';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#161c2e';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 48px "Hiragino Sans", "Yu Gothic", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('止まれ', 128, 86);
  ctx.font = 'bold 26px "Helvetica Neue", Arial, sans-serif';
  ctx.fillText('STOP', 128, 134);
  ctx.restore();

  return finalizeTexture(canvas);
}

export function createBlueSignTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);

  ctx.beginPath();
  ctx.arc(128, 128, 112, 0, Math.PI * 2);
  ctx.fillStyle = '#2572db';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.strokeStyle = '#161c2e';
  ctx.stroke();

  // Crisp white right-turn / forward-left arrow
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(128, 48);
  ctx.lineTo(186, 114);
  ctx.lineTo(150, 114);
  ctx.lineTo(150, 200);
  ctx.lineTo(106, 200);
  ctx.lineTo(106, 114);
  ctx.lineTo(70, 114);
  ctx.closePath();
  ctx.fill();

  return finalizeTexture(canvas);
}

/**
 * Community Notice Board ("町内会掲示板") filled with colorful Japanese flyers
 */
export function createNoticeBoardTexture() {
  const { canvas, ctx } = makeCanvas(512, 320);

  // Dark green-slate felt backing
  ctx.fillStyle = '#2c4a47';
  ctx.fillRect(0, 0, 512, 320);

  // Header strip
  ctx.fillStyle = '#f2efe6';
  ctx.fillRect(0, 0, 512, 46);
  ctx.fillStyle = '#1f2d47';
  ctx.font = 'bold 26px "Hiragino Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('星見町内会  掲示板', 256, 24);

  // Poster 1: Summer Festival / Autumn Market
  ctx.save();
  ctx.translate(22, 64);
  ctx.rotate(-0.03);
  ctx.fillStyle = '#fff5d9';
  ctx.fillRect(0, 0, 134, 182);
  ctx.fillStyle = '#e85a5a';
  ctx.fillRect(0, 0, 134, 42);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 21px "Hiragino Sans", sans-serif';
  ctx.fillText('星見夜市', 67, 23);
  ctx.fillStyle = '#2e3e63';
  ctx.beginPath();
  ctx.arc(67, 98, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd966';
  ctx.beginPath();
  ctx.arc(67, 98, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#33425c';
  ctx.fillRect(18, 146, 98, 6);
  ctx.fillRect(28, 160, 78, 6);
  ctx.strokeStyle = '#1a2033';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 134, 182);
  ctx.restore();

  // Poster 2: Recycling / Neighborhood Schedule
  ctx.save();
  ctx.translate(182, 68);
  ctx.rotate(0.02);
  ctx.fillStyle = '#e6f7ff';
  ctx.fillRect(0, 0, 148, 198);
  ctx.fillStyle = '#2f82db';
  ctx.fillRect(0, 0, 148, 36);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 18px "Hiragino Sans", sans-serif';
  ctx.fillText('ごみ収集日程', 74, 19);
  ctx.fillStyle = '#47c99f';
  ctx.fillRect(16, 52, 116, 30);
  ctx.fillStyle = '#ff8c66';
  ctx.fillRect(16, 94, 116, 30);
  ctx.fillStyle = '#6da7f2';
  ctx.fillRect(16, 136, 116, 30);
  ctx.strokeStyle = '#1a2033';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 148, 198);
  ctx.restore();

  // Poster 3: Lost Cat / Neighborhood Watch flyer
  ctx.save();
  ctx.translate(352, 62);
  ctx.rotate(-0.025);
  ctx.fillStyle = '#fff0f3';
  ctx.fillRect(0, 0, 136, 170);
  ctx.fillStyle = '#f28a4b';
  ctx.fillRect(0, 0, 136, 34);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 17px "Hiragino Sans", sans-serif';
  ctx.fillText('お知らせ', 68, 18);
  // Cute little cat silhouette
  ctx.fillStyle = '#444c63';
  ctx.beginPath();
  ctx.arc(68, 92, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(48, 78); ctx.lineTo(54, 54); ctx.lineTo(66, 72); ctx.fill();
  ctx.beginPath();
  ctx.moveTo(88, 78); ctx.lineTo(82, 54); ctx.lineTo(70, 72); ctx.fill();
  ctx.fillStyle = '#5c6680';
  ctx.fillRect(20, 132, 96, 6);
  ctx.fillRect(30, 146, 76, 6);
  ctx.strokeStyle = '#1a2033';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 136, 170);
  ctx.restore();

  // Small yellow notice slip at bottom left
  ctx.fillStyle = '#fff39e';
  ctx.fillRect(38, 256, 112, 46);
  ctx.strokeStyle = '#1a2033';
  ctx.lineWidth = 2;
  ctx.strokeRect(38, 256, 112, 46);

  // Cute colored thumbtacks
  const tacks = [[88, 68, '#ff5964'], [254, 72, '#ffd152'], [418, 66, '#48d6a8'], [92, 260, '#59a6ff']];
  tacks.forEach(([x, y, col]) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#121826';
    ctx.lineWidth = 2;
    ctx.stroke();
  });

  return finalizeTexture(canvas);
}

/**
 * Konbini 3-Slot Recycling Trash Station Labels
 */
export function createTrashLabelTexture() {
  const { canvas, ctx } = makeCanvas(512, 256);
  ctx.fillStyle = '#e5e9f2';
  ctx.fillRect(0, 0, 512, 256);

  const bins = [
    { x: 14, color: '#ee6a59', title: '燃えるゴミ', sub: 'BURNABLE' },
    { x: 178, color: '#3ea3eb', title: 'ペットボトル', sub: 'PET BOTTLE' },
    { x: 342, color: '#39c292', title: '缶・びん', sub: 'CAN / GLASS' },
  ];

  bins.forEach((b) => {
    ctx.fillStyle = b.color;
    ctx.beginPath();
    ctx.roundRect(b.x, 18, 154, 76, 10);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px "Hiragino Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(b.title, b.x + 77, 46);
    ctx.font = '700 14px "Helvetica Neue", sans-serif';
    ctx.fillText(b.sub, b.x + 77, 74);

    // Dark recessed trash drop hole
    ctx.fillStyle = '#1e263b';
    ctx.beginPath();
    ctx.roundRect(b.x + 22, 114, 110, 62, 12);
    ctx.fill();
  });

  return finalizeTexture(canvas);
}

/**
 * Utility Pole Yellow-Black Safety Wrap & Japanese Pole Address Plate
 */
export function createHazardStripeTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.fillStyle = '#f2c844';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#1b2030';
  for (let i = -256; i < 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 32, 0);
    ctx.lineTo(i + 32 + 256, 256);
    ctx.lineTo(i + 256, 256);
    ctx.closePath();
    ctx.fill();
  }
  return finalizeTexture(canvas);
}

export function createPoleSignTexture(text = 'ほしや薬局', sub = 'この先50m →', bg = '#f5f8ff', accent = '#35a6e6') {
  const { canvas, ctx } = makeCanvas(160, 384);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 160, 384);
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, 160, 56);
  ctx.fillRect(0, 326, 160, 58);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px "Hiragino Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('星見町', 80, 28);
  ctx.font = 'bold 20px "Hiragino Sans", sans-serif';
  ctx.fillText(sub, 80, 355);

  ctx.fillStyle = '#1d2b4a';
  ctx.font = 'bold 40px "Hiragino Sans", sans-serif';
  const chars = [...text];
  chars.forEach((ch, idx) => {
    ctx.fillText(ch, 80, 96 + idx * 46);
  });

  ctx.strokeStyle = '#1a2338';
  ctx.lineWidth = 6;
  ctx.strokeRect(3, 3, 154, 378);
  return finalizeTexture(canvas);
}

/**
 * Parking Space Ground Stencil ("P" & "軽")
 */
export function createParkingStencilTexture(char = '軽') {
  const { canvas, ctx } = makeCanvas(256, 256);
  ctx.clearRect(0, 0, 256, 256);
  ctx.strokeStyle = 'rgba(235, 242, 255, 0.85)';
  ctx.lineWidth = 10;
  ctx.strokeRect(26, 26, 204, 204);
  ctx.fillStyle = 'rgba(235, 242, 255, 0.85)';
  ctx.font = 'bold 138px "Hiragino Sans", "Helvetica Neue", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(char, 128, 134);
  return finalizeTexture(canvas);
}

/**
 * Parking Pole Sign ("P お客様専用")
 */
export function createParkingSignTexture() {
  const { canvas, ctx } = makeCanvas(256, 320);
  ctx.fillStyle = '#f7fbff';
  ctx.fillRect(0, 0, 256, 320);
  ctx.fillStyle = '#2b7be0';
  ctx.beginPath();
  ctx.roundRect(22, 22, 212, 180, 22);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.font = '900 132px "Helvetica Neue", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('P', 128, 114);
  ctx.fillStyle = '#1c2b4a';
  ctx.font = 'bold 30px "Hiragino Sans", sans-serif';
  ctx.fillText('お客様専用', 128, 244);
  ctx.fillStyle = '#36b894';
  ctx.font = 'bold 22px "Hiragino Sans", sans-serif';
  ctx.fillText('星夜マート', 128, 286);
  ctx.strokeStyle = '#182138';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 312);
  return finalizeTexture(canvas);
}

/**
 * Magazine Rack Covers Texture (visible right through the konbini window!)
 */
export function createMagazineRowTexture() {
  const { canvas, ctx } = makeCanvas(512, 160);
  ctx.fillStyle = '#2c354c';
  ctx.fillRect(0, 0, 512, 160);

  const mags = [
    ['#ff6b8b', '#fff5f7', '#ffd166'],
    ['#48b5ff', '#eef9ff', '#ff7b57'],
    ['#40d4a4', '#f0fff9', '#253963'],
    ['#ffd154', '#fffdf0', '#e84855'],
    ['#a37bfa', '#f7f2ff', '#4ce0c0'],
    ['#ff8c52', '#fff7f0', '#2d4a8a'],
    ['#63d2ff', '#ffffff', '#ff5983'],
    ['#f55c7a', '#fff0f4', '#ffe169'],
  ];

  mags.forEach(([bg, accent, bar], i) => {
    const x = 6 + i * 63;
    ctx.fillStyle = bg;
    ctx.fillRect(x, 12, 56, 138);
    ctx.fillStyle = accent;
    ctx.fillRect(x + 6, 42, 44, 62);
    ctx.fillStyle = bar;
    ctx.fillRect(x + 4, 18, 48, 16);
    ctx.fillRect(x + 8, 114, 40, 12);
    ctx.strokeStyle = '#161c2e';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, 12, 56, 138);
  });

  return finalizeTexture(canvas);
}

/**
 * Warm Glowing Frosted Apartment Window Texture with Curtains
 */
export function createAptWindowTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#ffe3a3');
  grad.addColorStop(0.55, '#ffc670');
  grad.addColorStop(1, '#e89854');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Soft curtain drape silhouettes on left & right
  ctx.fillStyle = 'rgba(130, 78, 56, 0.35)';
  ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(68, 0); ctx.quadraticCurveTo(44, 130, 62, 256); ctx.lineTo(0, 256); ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(256, 0); ctx.lineTo(188, 0); ctx.quadraticCurveTo(212, 130, 194, 256); ctx.lineTo(256, 256); ctx.closePath();
  ctx.fill();

  // Subtle horizontal venetian / sash shadow & mullions
  ctx.fillStyle = '#29334d';
  ctx.fillRect(123, 0, 10, 256);
  ctx.fillRect(0, 124, 256, 8);
  ctx.strokeStyle = '#1c2438';
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 246, 246);

  return finalizeTexture(canvas);
}

/**
 * Stylized Anime Convex Traffic Mirror Reflection Lens Texture
 */
export function createConvexMirrorTexture() {
  const { canvas, ctx } = makeCanvas(256, 256);
  const rad = ctx.createRadialGradient(110, 96, 16, 128, 128, 128);
  rad.addColorStop(0, '#c8e4ff');
  rad.addColorStop(0.35, '#5982bd');
  rad.addColorStop(0.7, '#273a63');
  rad.addColorStop(1, '#141d36');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 256, 256);

  // Reflected glowing konbini mint/coral streak & warm streetlight bokeh dot
  ctx.fillStyle = 'rgba(72, 232, 190, 0.55)';
  ctx.beginPath();
  ctx.ellipse(158, 146, 44, 14, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = 'rgba(255, 190, 110, 0.65)';
  ctx.beginPath();
  ctx.arc(178, 112, 18, 0, Math.PI * 2);
  ctx.fill();

  // Crisp anime diagonal glass specular sheen
  ctx.fillStyle = 'rgba(255, 255, 255, 0.52)';
  ctx.beginPath();
  ctx.ellipse(86, 82, 46, 16, -0.65, 0, Math.PI * 2);
  ctx.fill();

  return finalizeTexture(canvas);
}
