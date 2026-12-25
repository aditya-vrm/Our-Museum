import * as THREE from 'three';
import { drawCatHeartOnCanvas } from '../components/CatHeartSvg.jsx';
import { MUSEUM_CONFIG, formatText } from '../config.js';

/** Polished warm terrazzo/concrete museum floor texture */
export function createFloorTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Base warm light beige-gray
  ctx.fillStyle = '#d8d3cb';
  ctx.fillRect(0, 0, size, size);

  // Subtle tile grid lines
  ctx.strokeStyle = 'rgba(130, 124, 116, 0.16)';
  ctx.lineWidth = 2;
  const tiles = 2;
  const step = size / tiles;
  for (let i = 0; i <= tiles; i++) {
    ctx.beginPath();
    ctx.moveTo(i * step, 0);
    ctx.lineTo(i * step, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * step);
    ctx.lineTo(size, i * step);
    ctx.stroke();
  }

  // Fine mineral grain speckles
  let seed = 42;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 4200; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.6 + rand() * 1.6;
    const tone = rand() > 0.5 ? 235 : 178;
    const alpha = 0.06 + rand() * 0.12;
    ctx.fillStyle = `rgba(${tone}, ${tone - 4}, ${tone - 10}, ${alpha})`;
    ctx.fillRect(x, y, r, r);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 13);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Subtle off-white plaster texture for gallery walls */
export function createWallTexture(baseHex = '#ebe8e3') {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 2400; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const v = rand() > 0.5 ? 255 : 185;
    ctx.fillStyle = `rgba(${v}, ${v - 2}, ${v - 5}, ${0.03 + rand() * 0.035})`;
    ctx.fillRect(x, y, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 2);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Warm light-oak wood grain texture for gallery benches & entrance doors */
export function createWoodTexture() {
  const w = 512;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#c8aa86';
  ctx.fillRect(0, 0, w, h);

  let seed = 99;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < h; y += 2) {
    const shift = Math.sin(y * 0.09) * 14 + (rand() - 0.5) * 6;
    const tone = Math.round(168 + shift);
    ctx.strokeStyle = `rgba(${tone - 14}, ${tone - 42}, ${tone - 72}, ${0.14 + rand() * 0.14})`;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(w * 0.3, y + Math.sin(y * 0.15) * 5, w * 0.7, y - Math.cos(y * 0.12) * 5, w, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Soft radial spotlight glow decal for gallery walls behind framed paintings */
export function createSpotGlowTexture() {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(size / 2, size * 0.35, 10, size / 2, size * 0.45, size * 0.5);
  grad.addColorStop(0, 'rgba(255, 246, 224, 0.34)');
  grad.addColorStop(0.45, 'rgba(255, 242, 214, 0.14)');
  grad.addColorStop(1, 'rgba(255, 242, 214, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Crisp dark dedication plaque texture ("For You") for the entrance pedestal */
export function createPlaqueTexture() {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  // Matte charcoal background
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, w, h);

  // Hairline inner border
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, w - 52, h - 52);

  // Title: "For You"
  ctx.fillStyle = '#f5f2ed';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '500 108px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(formatText(MUSEUM_CONFIG.plaqueTitle), w / 2, 168);

  // Delicate divider
  ctx.strokeStyle = 'rgba(233, 163, 176, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(w / 2 - 58, 248);
  ctx.lineTo(w / 2 + 58, 248);
  ctx.stroke();

  // Body lines wrapped cleanly
  const body = formatText(MUSEUM_CONFIG.plaqueBody);
  ctx.fillStyle = '#c4bfb6';
  ctx.font = '400 32px "Inter", sans-serif';
  const words = body.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > w - 180) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((ln, i) => {
    ctx.fillText(ln, w / 2, 314 + i * 48);
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Draws the live interactive Proposal Finale Wall screen texture */
export function createProposalScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 1600;
  canvas.height = 900;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function render({ accepted = false, noCount = 0 } = {}) {
    // Soft cream gallery display surface
    ctx.fillStyle = '#faf7f2';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle soft radial blush behind center
    const glow = ctx.createRadialGradient(800, 400, 60, 800, 420, 640);
    glow.addColorStop(0, accepted ? 'rgba(247, 179, 195, 0.34)' : 'rgba(247, 195, 205, 0.14)');
    glow.addColorStop(1, 'rgba(250, 247, 242, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Cute cat holding heart
    drawCatHeartOnCanvas(ctx, 800, accepted ? 330 : 275, accepted ? 1.45 : 1.28);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (accepted) {
      ctx.fillStyle = '#221f1c';
      ctx.font = '600 108px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(MUSEUM_CONFIG.proposal.acceptedTitle, 800, 620);

      ctx.fillStyle = '#9c787f';
      ctx.font = '500 44px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(formatText(MUSEUM_CONFIG.proposal.acceptedSubtitle), 800, 715);
    } else {
      ctx.fillStyle = '#221f1c';
      ctx.font = '600 92px "Cormorant Garamond", Georgia, serif';
      ctx.fillText(MUSEUM_CONFIG.proposal.question, 800, 520);

      if (noCount > 0) {
        const idx = Math.min(noCount - 1, MUSEUM_CONFIG.proposal.noMessages.length - 1);
        ctx.fillStyle = '#8b5e67';
        ctx.font = 'italic 40px "Cormorant Garamond", Georgia, serif';
        ctx.fillText(MUSEUM_CONFIG.proposal.noMessages[idx], 800, 600);
      }

      // Preview Yes / No buttons drawn cleanly on wall
      const yesW = Math.min(920, 290 + noCount * 88);
      const yesH = Math.min(180, 96 + noCount * 10);
      const gap = 36;
      const noW = 240;
      const noH = 92;
      const totalW = yesW + gap + noW;
      const startX = 800 - totalW / 2;
      const btnY = 705;

      // Yes pill
      drawRoundedRect(startX, btnY - yesH / 2, yesW, yesH, yesH / 2);
      ctx.fillStyle = '#df5b71';
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = `600 ${Math.min(72, 40 + noCount * 5)}px "Inter", sans-serif`;
      ctx.fillText(MUSEUM_CONFIG.proposal.yesLabel, startX + yesW / 2, btnY + 2);

      // No pill
      drawRoundedRect(startX + yesW + gap, btnY - noH / 2, noW, noH, noH / 2);
      ctx.fillStyle = '#ffffff';
      ctx.fill();
      ctx.strokeStyle = '#d7d2ca';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#5a554f';
      ctx.font = '500 38px "Inter", sans-serif';
      ctx.fillText(MUSEUM_CONFIG.proposal.noLabel, startX + yesW + gap + noW / 2, btnY + 2);
    }

    tex.needsUpdate = true;
  }

  render({ accepted: false, noCount: 0 });
  return { texture: tex, render };
}

/** Simple heart texture for 3D floating particles */
export function createHeartTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, size, size);

  ctx.beginPath();
  ctx.moveTo(64, 108);
  ctx.bezierCurveTo(64, 108, 16, 76, 16, 44);
  ctx.bezierCurveTo(16, 24, 32, 14, 48, 22);
  ctx.bezierCurveTo(56, 26, 61, 32, 64, 38);
  ctx.bezierCurveTo(67, 32, 72, 26, 80, 22);
  ctx.bezierCurveTo(96, 14, 112, 24, 112, 44);
  ctx.bezierCurveTo(112, 76, 64, 108, 64, 108);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Gallery entrance sign plaque ("Our Museum") */
export function createEntranceSignTexture() {
  const w = 1024;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#18181b';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 4;
  ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.fillStyle = '#f5f2ed';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '500 92px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(MUSEUM_CONFIG.museumTitle, w / 2, h / 2 + 4);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
