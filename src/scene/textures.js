import * as THREE from 'three';

function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  return { canvas, ctx: canvas.getContext('2d') };
}

function toTexture(canvas) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createPosterTexture(title, subtitle, accent = '#e8a598') {
  const { canvas, ctx } = makeCanvas(512, 340);
  ctx.fillStyle = '#fff9f1';
  ctx.fillRect(0, 0, 512, 340);

  ctx.strokeStyle = '#432c24';
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, 488, 316);

  ctx.fillStyle = accent;
  ctx.fillRect(28, 28, 456, 72);

  ctx.fillStyle = '#432c24';
  ctx.font = 'bold 40px "Caveat", cursive, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(title, 256, 76);

  ctx.font = '600 24px "Quicksand", sans-serif';
  ctx.fillStyle = '#6b4d42';
  const words = subtitle.split(' ');
  let line = '';
  let y = 160;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 420) {
      ctx.fillText(line, 256, y);
      line = w;
      y += 38;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 256, y);

  // Cute doodle stars
  ctx.fillStyle = '#e6b35c';
  ctx.font = '28px sans-serif';
  ctx.fillText('✦   ♡   ✦', 256, 292);

  return toTexture(canvas);
}

export function createProjectArtTexture(name, tagline, bg, iconType) {
  const { canvas, ctx } = makeCanvas(420, 480);
  ctx.fillStyle = '#fffaf3';
  ctx.fillRect(0, 0, 420, 480);

  ctx.strokeStyle = '#432c24';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 400, 460);

  // Artwork window
  ctx.fillStyle = bg;
  ctx.fillRect(32, 32, 356, 230);
  ctx.strokeStyle = '#432c24';
  ctx.lineWidth = 5;
  ctx.strokeRect(32, 32, 356, 230);

  // Simple cute illustration per project
  ctx.save();
  if (iconType === 'nexus') {
    const nodes = [
      [140, 120],
      [280, 115],
      [210, 200],
      [210, 90],
    ];
    ctx.strokeStyle = '#432c24';
    ctx.lineWidth = 4;
    nodes.forEach(([x1, y1], idx) => {
      const [x2, y2] = nodes[(idx + 1) % nodes.length];
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    nodes.forEach(([nx, ny], idx) => {
      ctx.fillStyle = idx % 2 === 0 ? '#df8272' : '#7f9a71';
      ctx.beginPath();
      ctx.arc(nx, ny, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else if (iconType === 'tictactoe') {
    ctx.strokeStyle = '#432c24';
    ctx.lineWidth = 6;
    [168, 252].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, 64);
      ctx.lineTo(x, 232);
      ctx.stroke();
    });
    [120, 176].forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(100, y);
      ctx.lineTo(320, y);
      ctx.stroke();
    });
    ctx.strokeStyle = '#df8272';
    ctx.beginPath();
    ctx.arc(210, 148, 18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#5c7a99';
    ctx.beginPath();
    ctx.moveTo(118, 76);
    ctx.lineTo(148, 106);
    ctx.moveTo(148, 76);
    ctx.lineTo(118, 106);
    ctx.stroke();
  } else if (iconType === 'todolist') {
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.roundRect(120, 56, 180, 184, 14);
    ctx.fill();
    ctx.stroke();
    [100, 145, 190].forEach((y, i) => {
      ctx.fillStyle = i < 2 ? '#7f9a71' : '#f2cfc7';
      ctx.fillRect(142, y - 12, 22, 22);
      ctx.strokeRect(142, y - 12, 22, 22);
      ctx.fillStyle = '#432c24';
      ctx.fillRect(178, y - 4, 96, 8);
    });
  } else {
    // LifeRPG shield & star
    ctx.fillStyle = '#e6b35c';
    ctx.beginPath();
    ctx.moveTo(210, 62);
    ctx.lineTo(278, 92);
    ctx.lineTo(266, 176);
    ctx.lineTo(210, 226);
    ctx.lineTo(154, 176);
    ctx.lineTo(142, 92);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#fffaf3';
    ctx.font = 'bold 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('XP', 210, 160);
  }
  ctx.restore();

  ctx.fillStyle = '#432c24';
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px "Quicksand", sans-serif';
  ctx.fillText(name, 210, 322);

  ctx.fillStyle = '#75584d';
  ctx.font = '600 19px "Quicksand", sans-serif';
  const words = tagline.split(' ');
  let line = '';
  let y = 358;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 336) {
      ctx.fillText(line, 210, y);
      line = w;
      y += 26;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, 210, y);

  // Live Demo & GitHub Repo button pills on frame
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#432c24';

  ctx.fillStyle = '#f4d8cf';
  ctx.beginPath();
  ctx.roundRect(34, 412, 166, 42, 21);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fffaf4';
  ctx.beginPath();
  ctx.roundRect(220, 412, 166, 42, 21);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#432c24';
  ctx.font = 'bold 18px "Quicksand", sans-serif';
  ctx.fillText('Live Demo ↗', 117, 439);
  ctx.fillText('GitHub Repo', 303, 439);

  return toTexture(canvas);
}

export function createPolaroidTexture(caption, tint = '#a9c4d9', hasTrophy = false) {
  const { canvas, ctx } = makeCanvas(280, 330);
  ctx.fillStyle = '#fffdf8';
  ctx.fillRect(0, 0, 280, 330);
  ctx.strokeStyle = '#432c24';
  ctx.lineWidth = 5;
  ctx.strokeRect(4, 4, 272, 322);

  ctx.fillStyle = tint;
  ctx.fillRect(22, 22, 236, 220);
  ctx.strokeRect(22, 22, 236, 220);

  if (hasTrophy) {
    ctx.fillStyle = '#e6b35c';
    ctx.beginPath();
    ctx.arc(140, 122, 36, 0, Math.PI);
    ctx.fill();
    ctx.fillRect(130, 158, 20, 28);
    ctx.fillRect(110, 186, 60, 12);
    ctx.fillStyle = '#432c24';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TOP 100', 140, 74);
  } else {
    // Cozy silhouettes
    ctx.fillStyle = '#432c24';
    for (let i = 0; i < 3; i++) {
      const cx = 82 + i * 58;
      ctx.beginPath();
      ctx.arc(cx, 126, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(cx - 22, 148, 44, 65, 16);
      ctx.fill();
    }
  }

  ctx.fillStyle = '#432c24';
  ctx.font = 'bold 26px "Caveat", cursive, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(caption, 140, 292);

  return toTexture(canvas);
}

export function createRugTexture() {
  const { canvas, ctx } = makeCanvas(512, 512);
  ctx.fillStyle = '#f2cfc7';
  ctx.fillRect(0, 0, 512, 512);

  const rings = [
    { r: 230, color: '#e6b35c' },
    { r: 195, color: '#fff7ec' },
    { r: 155, color: '#8ca37d' },
    { r: 110, color: '#f2cfc7' },
    { r: 60, color: '#df8272' },
  ];
  rings.forEach((ring) => {
    ctx.beginPath();
    ctx.arc(256, 256, ring.r, 0, Math.PI * 2);
    ctx.fillStyle = ring.color;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#432c24';
    ctx.stroke();
  });

  return toTexture(canvas);
}

export function createWindowTexture(isNight) {
  const { canvas, ctx } = makeCanvas(400, 480);
  const grad = ctx.createLinearGradient(0, 0, 0, 480);
  if (isNight) {
    grad.addColorStop(0, '#1f2140');
    grad.addColorStop(1, '#4c3a5e');
  } else {
    grad.addColorStop(0, '#b9daf2');
    grad.addColorStop(1, '#fbe6d4');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 400, 480);

  if (isNight) {
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.arc(290, 110, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2b2849';
    ctx.beginPath();
    ctx.arc(308, 98, 36, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff9df';
    for (let i = 0; i < 24; i++) {
      const sx = (i * 73) % 360 + 20;
      const sy = (i * 137) % 360 + 20;
      ctx.beginPath();
      ctx.arc(sx, sy, (i % 3) + 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#fff7e8';
    ctx.beginPath();
    ctx.arc(120, 120, 48, 0, Math.PI * 2);
    ctx.arc(165, 128, 38, 0, Math.PI * 2);
    ctx.arc(82, 134, 32, 0, Math.PI * 2);
    ctx.fill();
  }

  return toTexture(canvas);
}

export function createCatStickerTexture() {
  const { canvas, ctx } = makeCanvas(128, 128);
  ctx.clearRect(0, 0, 128, 128);
  ctx.fillStyle = '#fffaf4';
  ctx.strokeStyle = '#432c24';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(26, 48);
  ctx.lineTo(22, 18);
  ctx.lineTo(48, 34);
  ctx.quadraticCurveTo(64, 28, 80, 34);
  ctx.lineTo(106, 18);
  ctx.lineTo(102, 48);
  ctx.quadraticCurveTo(112, 74, 100, 96);
  ctx.quadraticCurveTo(64, 114, 28, 96);
  ctx.quadraticCurveTo(16, 74, 26, 48);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#432c24';
  ctx.beginPath();
  ctx.arc(48, 66, 5, 0, Math.PI * 2);
  ctx.arc(80, 66, 5, 0, Math.PI * 2);
  ctx.fill();

  return toTexture(canvas);
}

export function createContactPosterTexture() {
  const { canvas, ctx } = makeCanvas(440, 560);
  ctx.fillStyle = '#fff5ea';
  ctx.fillRect(0, 0, 440, 560);

  ctx.strokeStyle = '#432c24';
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, 420, 540);

  // Pink gingham washi tape at top
  ctx.fillStyle = '#f2b8b5';
  ctx.fillRect(160, 0, 120, 30);
  ctx.strokeStyle = '#432c24';
  ctx.lineWidth = 3;
  ctx.strokeRect(160, 0, 120, 30);

  ctx.fillStyle = '#432c24';
  ctx.textAlign = 'center';
  ctx.font = 'bold 50px "Caveat", cursive, sans-serif';
  ctx.fillText('Contact Me ♡', 220, 84);

  // Pink underline
  ctx.strokeStyle = '#f2a29d';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(95, 96);
  ctx.lineTo(345, 96);
  ctx.stroke();

  ctx.fillStyle = '#5c4338';
  ctx.font = '600 21px "Quicksand", sans-serif';
  ctx.fillText("Let's connect, collaborate,", 220, 132);
  ctx.fillText('or just have a chat! ☺', 220, 160);

  // Dashed divider
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = '#e5a39b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(50, 184);
  ctx.lineTo(390, 184);
  ctx.stroke();
  ctx.setLineDash([]);

  const rows = [
    ['Email', 'kundusrijita371@gmail.com'],
    ['GitHub', 'github.com/kundusrijita371-del'],
    ['LinkedIn', '/in/srijita-kundu-126000378'],
    ['Instagram', '@srijita_kundu__'],
    ['Discord', 'Srijita Kundu'],
    ['Location', 'India ♡'],
  ];

  ctx.textAlign = 'left';
  rows.forEach(([label, val], idx) => {
    const y = 232 + idx * 44;
    ctx.fillStyle = '#432c24';
    ctx.font = 'bold 18px "Quicksand", sans-serif';
    ctx.fillText(label, 38, y);
    ctx.fillStyle = '#6b4d42';
    ctx.font = '600 17px "Quicksand", sans-serif';
    ctx.fillText(val, 146, y);
  });

  // Pink cloud CTA at bottom
  ctx.fillStyle = '#f4b9ba';
  ctx.strokeStyle = '#432c24';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(145, 488, 235, 44, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#432c24';
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px "Caveat", cursive, sans-serif';
  ctx.fillText('Drop a message!', 262, 517);

  return toTexture(canvas);
}

export function createSkillsPeriodicTexture() {
  const { canvas, ctx } = makeCanvas(460, 560);
  ctx.fillStyle = '#fff8ef';
  ctx.fillRect(0, 0, 460, 560);

  ctx.strokeStyle = '#432c24';
  ctx.lineWidth = 7;
  ctx.strokeRect(10, 10, 440, 540);

  // Cute pastel tape at top
  ctx.fillStyle = '#d7e5cf';
  ctx.fillRect(170, 0, 120, 28);
  ctx.strokeStyle = '#432c24';
  ctx.lineWidth = 3;
  ctx.strokeRect(170, 0, 120, 28);

  ctx.fillStyle = '#432c24';
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px "Caveat", cursive, sans-serif';
  ctx.fillText('Periodic Table of Skills', 230, 74);

  const drawRow = (title, elements, startY, fill) => {
    ctx.fillStyle = '#6b4d42';
    ctx.textAlign = 'left';
    ctx.font = 'bold 18px "Quicksand", sans-serif';
    ctx.fillText(title, 34, startY);

    const tileW = 74;
    const tileH = 92;
    const gap = 8;
    const badgeColors = {
      C: '#5C6BC0',
      'C++': '#00599C',
      JS: '#F7DF1E',
      Ht: '#E34F26',
      Cs: '#1572B6',
      Fg: '#A259FF',
      Cv: '#00C4CC',
      Gt: '#F05032',
      Gh: '#24292E',
      Sb: '#3ECF8E',
    };
    elements.forEach(([num, sym, name], idx) => {
      const x = 30 + idx * (tileW + gap);
      const y = startY + 14;
      ctx.fillStyle = fill;
      ctx.strokeStyle = '#432c24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(x, y, tileW, tileH, 10);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#6b4d42';
      ctx.textAlign = 'left';
      ctx.font = 'bold 11px "Quicksand", sans-serif';
      ctx.fillText(num, x + 7, y + 16);

      // Colored logo emblem circle
      const cx = x + tileW / 2;
      const cy = y + 43;
      ctx.fillStyle = badgeColors[sym] || '#432c24';
      ctx.beginPath();
      ctx.arc(cx, cy, 19, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#432c24';
      ctx.stroke();

      ctx.fillStyle = sym === 'JS' ? '#222222' : '#ffffff';
      ctx.textAlign = 'center';
      ctx.font = 'bold 14px "Quicksand", sans-serif';
      ctx.fillText(sym, cx, cy + 5);

      ctx.fillStyle = '#432c24';
      ctx.font = 'bold 12px "Quicksand", sans-serif';
      ctx.fillText(name, cx, y + 80);
    });
  };

  drawRow(
    'LANGUAGES',
    [
      ['01', 'C', 'C'],
      ['02', 'C++', 'Cpp'],
      ['03', 'JS', 'JavaScript'],
      ['04', 'Ht', 'HTML'],
      ['05', 'Cs', 'CSS'],
    ],
    130,
    '#f4d8cf'
  );

  drawRow(
    'TOOLS & DESIGN',
    [
      ['06', 'Fg', 'Figma'],
      ['07', 'Cv', 'Canva'],
      ['08', 'Gt', 'Git'],
      ['09', 'Gh', 'GitHub'],
      ['10', 'Sb', 'Supabase'],
    ],
    295,
    '#d7e5cf'
  );

  ctx.fillStyle = '#df8272';
  ctx.textAlign = 'center';
  ctx.font = 'bold 22px "Caveat", cursive, sans-serif';
  ctx.fillText('Click to explore elements! ♡', 230, 490);

  return toTexture(canvas);
}
