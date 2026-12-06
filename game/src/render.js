// render.js: paints the whole game on one canvas — a hand-drawn dusk scene, the
// characters, the hotspots, the dialogue box and the inventory strip. No images are
// loaded: every shape is a path, every colour a gradient, so the art is original.

import { CANVAS_HEIGHT, CANVAS_WIDTH, DIALOGUE_HEIGHT, DIALOGUE_Y, HOTSPOT_ORDER, INVENTORY_HEIGHT, INVENTORY_Y, PALETTE, SCENE_HEIGHT, TITLE } from './config.js';
import { HOTSPOTS, ITEMS, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, currentObjective } from './world.js';

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawSky(ctx, time, lampLit) {
  const sky = ctx.createLinearGradient(0, 0, 0, SCENE_HEIGHT);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.45, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, CANVAS_WIDTH, SCENE_HEIGHT);
  // Low sun, half-sunk behind the rooftops.
  const sunY = 330 + Math.sin(time * 0.1) * 2;
  const glow = ctx.createRadialGradient(1080, sunY, 10, 1080, sunY, 220);
  glow.addColorStop(0, 'rgba(255, 217, 138, 0.9)');
  glow.addColorStop(0.4, 'rgba(255, 122, 61, 0.45)');
  glow.addColorStop(1, 'rgba(255, 122, 61, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(820, sunY - 220, 520, 440);
  ctx.fillStyle = PALETTE.sunCore;
  ellipse(ctx, 1080, sunY, 46, 46);
  // Slow clouds, drifting.
  ctx.fillStyle = 'rgba(255, 190, 150, 0.35)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 340 + time * 6) % 1500) - 120;
    const cy = 70 + i * 42;
    ellipse(ctx, cx, cy, 90, 16);
    ellipse(ctx, cx + 55, cy + 6, 70, 13);
  }
  // Distant rooftops and a minaret silhouette.
  ctx.fillStyle = '#3a1f3d';
  ctx.fillRect(0, 380, CANVAS_WIDTH, 140);
  ctx.fillStyle = '#2c1830';
  for (let i = 0; i < 9; i += 1) {
    const rx = i * 150 + 20;
    ctx.beginPath();
    ctx.moveTo(rx, 380);
    ctx.lineTo(rx + 60, 330);
    ctx.lineTo(rx + 120, 380);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillRect(60, 250, 18, 130);
  ctx.beginPath();
  ctx.moveTo(69, 210);
  ctx.lineTo(88, 250);
  ctx.lineTo(50, 250);
  ctx.closePath();
  ctx.fill();
  // The road in front of the stall.
  ctx.fillStyle = '#241a20';
  ctx.fillRect(0, 470, CANVAS_WIDTH, 50);
  ctx.fillStyle = 'rgba(255, 220, 150, 0.5)';
  for (let i = 0; i < 8; i += 1) ctx.fillRect(40 + i * 170, 492, 70, 5);
  if (lampLit) {
    const warm = ctx.createRadialGradient(640, 120, 10, 640, 260, 420);
    warm.addColorStop(0, 'rgba(255, 233, 168, 0.35)');
    warm.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = warm;
    ctx.fillRect(180, 0, 920, SCENE_HEIGHT);
  }
}

function drawStall(ctx, world) {
  // Back wall and wooden posts of the stall.
  ctx.fillStyle = PALETTE.wall;
  ctx.fillRect(120, 120, 760, 300);
  ctx.fillStyle = 'rgba(0,0,0,0.12)';
  ctx.fillRect(120, 120, 760, 14);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(120, 110, 22, 330);
  ctx.fillRect(858, 110, 22, 330);
  // Roof, slightly overhanging, with a row of tiles.
  ctx.fillStyle = PALETTE.roof;
  ctx.beginPath();
  ctx.moveTo(80, 130);
  ctx.lineTo(920, 130);
  ctx.lineTo(880, 70);
  ctx.lineTo(120, 70);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (let i = 0; i < 12; i += 1) ctx.fillRect(110 + i * 66, 84, 30, 8);
  // String lights under the roof.
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(150, 140);
  ctx.quadraticCurveTo(500, 185, 850, 140);
  ctx.stroke();
  const bulbs = ['#ffb347', '#ff7a6b', '#ffe9a8', '#9fd8ff'];
  for (let i = 0; i < 9; i += 1) {
    const t = i / 8;
    const bx = 150 + t * 700;
    const by = 140 + Math.sin(t * Math.PI) * 34;
    ctx.fillStyle = bulbs[i % bulbs.length];
    ellipse(ctx, bx, by + 8, 7, 9);
  }
  // Shelf with the old radio.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(520, 240, 120, 12);
  drawRadio(ctx, 580, 205, world.flags.radioOn, world.time);
  // Stove with the kettle, left of the counter.
  ctx.fillStyle = '#33302e';
  ctx.fillRect(180, 330, 150, 18);
  ctx.fillStyle = '#1d1b1a';
  ctx.fillRect(190, 348, 130, 60);
  drawKettle(ctx, 250, 300, world.flags.brewed, world.time);
  // The counter Pak Darma stands behind, with the locked drawer.
  ctx.fillStyle = PALETTE.counter;
  ctx.fillRect(380, 420, 420, 100);
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.fillRect(380, 420, 420, 10);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(380, 420, 420, 8);
  // Drawer front with a brass handle and a keyhole.
  ctx.fillStyle = world.flags.drawerOpen ? '#5d3a20' : PALETTE.wood;
  ctx.fillRect(660, 448, 110, 52);
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 3;
  ctx.strokeRect(660, 448, 110, 52);
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 715, 474, 10, 5);
  if (!world.flags.drawerOpen) {
    ctx.fillStyle = '#1d1b1a';
    ellipse(ctx, 715, 488, 4, 6);
  } else {
    ctx.fillStyle = PALETTE.cream;
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('KOPI SPESIAL', 715, 492);
  }
  // A small chalk menu board on the wall.
  ctx.fillStyle = '#2e2a26';
  roundedRect(ctx, 780, 170, 92, 96, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('MENU', 826, 192);
  ctx.font = '12px Georgia, serif';
  ctx.fillText('Kopi Tubruk', 826, 214);
  ctx.fillText('Kopi Senja ★', 826, 234);
  ctx.fillText('Teh Melati', 826, 254);
}

function drawKettle(ctx, x, y, brewed, time) {
  // A battered brass ceret, steaming when the coffee is brewing.
  ctx.fillStyle = '#b98a2e';
  ctx.beginPath();
  ctx.moveTo(x - 34, y + 18);
  ctx.quadraticCurveTo(x - 44, y - 18, x - 12, y - 26);
  ctx.lineTo(x + 14, y - 26);
  ctx.quadraticCurveTo(x + 42, y - 18, x + 34, y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6420';
  ellipse(ctx, x, y + 18, 34, 8);
  ctx.strokeStyle = '#8a6420';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 32, y - 8);
  ctx.quadraticCurveTo(x - 58, y - 22, x - 44, y - 38);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - 30, 10, Math.PI, 0);
  ctx.stroke();
  if (brewed) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const wobble = Math.sin(time * 2 + i * 2) * 5;
      ctx.beginPath();
      ctx.moveTo(x - 12 + i * 12 + wobble, y - 34);
      ctx.quadraticCurveTo(x - 4 + i * 12, y - 58, x + 4 + i * 12 + wobble, y - 72);
      ctx.stroke();
    }
  }
}

function drawRadio(ctx, x, y, on, time) {
  ctx.fillStyle = '#6b3a1e';
  roundedRect(ctx, x - 42, y - 22, 84, 52, 8);
  ctx.fill();
  ctx.fillStyle = '#e8c37a';
  ellipse(ctx, x - 18, y + 2, 14, 14);
  ctx.fillStyle = '#3a2a1a';
  ctx.fillRect(x + 2, y - 12, 30, 22);
  ctx.strokeStyle = on ? '#7dff9a' : '#555';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(x + 6, y - 2);
  ctx.lineTo(x + 14, y - 2);
  ctx.lineTo(x + 20, y - 8);
  ctx.lineTo(x + 28, y + 4);
  ctx.stroke();
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 30, y - 22);
  ctx.lineTo(x + 44, y - 48);
  ctx.stroke();
  if (on) {
    ctx.fillStyle = '#ff5a5a';
    ellipse(ctx, x - 18, y - 16, 4, 4);
    ctx.fillStyle = 'rgba(255, 90, 90, 0.25)';
    ellipse(ctx, x - 18, y - 16, 8 + Math.sin(time * 6) * 3, 8 + Math.sin(time * 6) * 3);
    ctx.fillStyle = '#2b1a12';
    ctx.font = 'bold 16px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('♪', x + 48, y + 4 - Math.sin(time * 4) * 4);
  }
}

function drawLamp(ctx, lit, time) {
  // The hanging lamp over the counter — the last thing the player lights.
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 60);
  ctx.lineTo(640, 92);
  ctx.stroke();
  if (lit) {
    const glow = ctx.createRadialGradient(640, 112, 4, 640, 112, 110);
    glow.addColorStop(0, 'rgba(255, 233, 168, 0.9)');
    glow.addColorStop(1, 'rgba(255, 233, 168, 0)');
    ctx.fillStyle = glow;
    ellipse(ctx, 640, 112, 110, 110);
  }
  ctx.fillStyle = lit ? PALETTE.lampGlow : '#8a7a5a';
  ctx.beginPath();
  ctx.moveTo(612, 96);
  ctx.lineTo(668, 96);
  ctx.lineTo(656, 128);
  ctx.lineTo(624, 128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2b1a12';
  ellipse(ctx, 640, 128, 8, 4);
}

function drawPakDarma(ctx, time) {
  const bob = Math.sin(time * 1.4) * 2;
  const x = 470;
  const y = 330 + bob;
  // Body: batik shirt in deep teal with a warm pattern, behind the counter.
  ctx.fillStyle = '#1f6f6b';
  ctx.beginPath();
  ctx.moveTo(x - 52, y + 95);
  ctx.quadraticCurveTo(x - 58, y + 10, x - 30, y - 6);
  ctx.lineTo(x + 30, y - 6);
  ctx.quadraticCurveTo(x + 58, y + 10, x + 52, y + 95);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffb347';
  for (let i = 0; i < 5; i += 1) ellipse(ctx, x - 34 + i * 17, y + 34, 5, 8);
  ctx.fillStyle = '#f4e3c2';
  ellipse(ctx, x - 40, y + 22, 9, 22);
  // Head and peci cap.
  ctx.fillStyle = '#d9a077';
  ellipse(ctx, x, y - 42, 26, 30);
  ctx.fillStyle = '#1d1b1a';
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 58);
  ctx.quadraticCurveTo(x, y - 82, x + 26, y - 58);
  ctx.lineTo(x + 24, y - 48);
  ctx.lineTo(x - 24, y - 48);
  ctx.closePath();
  ctx.fill();
  // Face: warm eyes, moustache, smile.
  ctx.fillStyle = '#2b1a12';
  ellipse(ctx, x - 10, y - 46, 3, 4);
  ellipse(ctx, x + 10, y - 46, 3, 4);
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 8, y - 30);
  ctx.quadraticCurveTo(x, y - 26, x + 8, y - 30);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y - 24, 10, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // One arm resting on the counter, waving gently.
  ctx.strokeStyle = '#1f6f6b';
  ctx.lineWidth = 16;
  ctx.beginPath();
  ctx.moveTo(x + 46, y + 30);
  ctx.quadraticCurveTo(x + 78, y + 44, x + 66 + Math.sin(time * 2) * 6, y + 70);
  ctx.stroke();
  ctx.fillStyle = '#d9a077';
  ellipse(ctx, x + 66 + Math.sin(time * 2) * 6, y + 72, 9, 9);
}

function drawBuSari(ctx, time, served) {
  const x = 1120;
  const y = 300;
  const bob = Math.sin(time * 1.1 + 2) * 2;
  // Seated at her small table, kebaya in soft rose, hair in a bun.
  ctx.fillStyle = '#c65b7c';
  ctx.beginPath();
  ctx.moveTo(x - 44, y + 100);
  ctx.quadraticCurveTo(x - 50, y + 8, x - 24, y - 4);
  ctx.lineTo(x + 24, y - 4);
  ctx.quadraticCurveTo(x + 50, y + 8, x + 44, y + 100);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ellipse(ctx, x - 26, y + 30, 7, 20);
  ctx.fillStyle = '#e8b98a';
  ellipse(ctx, x, y - 40 + bob, 24, 27);
  ctx.fillStyle = '#2b1a12';
  ctx.beginPath();
  ctx.arc(x, y - 48 + bob, 24, Math.PI, 0);
  ctx.fill();
  ellipse(ctx, x, y - 70 + bob, 12, 10);
  ctx.fillStyle = '#2b1a12';
  ellipse(ctx, x - 9, y - 44 + bob, 2.5, 3.5);
  ellipse(ctx, x + 9, y - 44 + bob, 2.5, 3.5);
  ctx.strokeStyle = '#2b1a12';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y - 30 + bob, 8, 0.2 * Math.PI, 0.8 * Math.PI);
  ctx.stroke();
  // Her table and, once served, the steaming cup.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x - 70, y + 100, 140, 10);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 8, y + 110, 16, 60);
  if (served) {
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.moveTo(x - 30, y + 78);
    ctx.lineTo(x + 6, y + 78);
    ctx.lineTo(x + 2, y + 100);
    ctx.lineTo(x - 26, y + 100);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.8)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x - 12, y + 72);
    ctx.quadraticCurveTo(x - 6, y + 58, x - 12, y + 50);
    ctx.stroke();
  }
}

function drawCat(ctx, world) {
  const x = 1050;
  const y = 400;
  const moved = world.flags.catMoved;
  const breathe = Math.sin(world.time * 1.8) * 2;
  // A wooden chair.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 52, y + 18, 104, 10);
  ctx.fillRect(x - 48, y + 28, 10, 60);
  ctx.fillRect(x + 38, y + 28, 10, 60);
  ctx.fillRect(x - 52, y - 52, 10, 70);
  // Mochi, an orange tabby curled asleep — or, after being woken, sitting up.
  ctx.fillStyle = PALETTE.catOrange;
  if (!moved) {
    ellipse(ctx, x, y + 4, 46, 20 + breathe * 0.4);
    ellipse(ctx, x - 34, y - 6, 20, 16);
    ctx.beginPath();
    ctx.moveTo(x - 48, y - 18);
    ctx.lineTo(x - 44, y - 32);
    ctx.lineTo(x - 36, y - 20);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 28, y - 20);
    ctx.lineTo(x - 24, y - 34);
    ctx.lineTo(x - 16, y - 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#a35a1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 40, y + 14);
    ctx.quadraticCurveTo(x + 66, y + 2, x + 58, y - 16);
    ctx.stroke();
  } else {
    ellipse(ctx, x, y - 6, 30, 34);
    ellipse(ctx, x, y - 34, 20, 18);
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 46);
    ctx.lineTo(x - 12, y - 62);
    ctx.lineTo(x - 4, y - 48);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 6, y - 48);
    ctx.lineTo(x + 12, y - 62);
    ctx.lineTo(x + 18, y - 46);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#2b1a12';
    ellipse(ctx, x - 7, y - 36, 2.5, 3.5);
    ellipse(ctx, x + 7, y - 36, 2.5, 3.5);
    ctx.strokeStyle = '#a35a1e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + 28, y + 10);
    ctx.quadraticCurveTo(x + 52, y - 2, x + 48, y - 22);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(163, 90, 30, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(x - 22 + i * 16, y - 18);
    ctx.lineTo(x - 18 + i * 16, y - 2);
    ctx.stroke();
  }
}

function drawHotspotMarkers(ctx, world) {
  // Every hotspot shows a small pulsing sparkle so it reads as usable at a glance;
  // the hovered or keyboard-focused one gets a bright ring and its name.
  const pulse = 0.6 + 0.4 * Math.sin(world.time * 3);
  for (const id of HOTSPOT_ORDER) {
    const spot = HOTSPOTS[id];
    const focusedId = world.focusedIndex >= 0 ? HOTSPOT_ORDER[world.focusedIndex] : null;
    const active = world.hovered === id || focusedId === id;
    ctx.save();
    ctx.globalAlpha = active ? 1 : 0.55 + pulse * 0.3;
    ctx.strokeStyle = active ? '#ffe9a8' : '#ffffff';
    ctx.lineWidth = active ? 4 : 2.5;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(spot.x, spot.y, spot.r + (active ? 6 : 0), 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    // Sparkle.
    ctx.fillStyle = active ? '#ffe9a8' : '#ffffff';
    const sx = spot.x + spot.r * 0.7;
    const sy = spot.y - spot.r * 0.7;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 8);
    ctx.lineTo(sx + 2.5, sy - 2.5);
    ctx.lineTo(sx + 8, sy);
    ctx.lineTo(sx + 2.5, sy + 2.5);
    ctx.lineTo(sx, sy + 8);
    ctx.lineTo(sx - 2.5, sy + 2.5);
    ctx.lineTo(sx - 8, sy);
    ctx.lineTo(sx - 2.5, sy - 2.5);
    ctx.closePath();
    ctx.fill();
    if (active) {
      ctx.font = 'bold 17px Georgia, serif';
      ctx.textAlign = 'center';
      const label = spot.label;
      const tw = ctx.measureText(label).width;
      const lx = Math.min(Math.max(spot.x, tw / 2 + 12), CANVAS_WIDTH - tw / 2 - 12);
      // Hotspots near the top (the lamp) get their label below the ring, so it never
      // collides with the objective bar.
      const below = spot.y - spot.r - 34 < 60;
      const ly = below ? spot.y + spot.r + 30 : Math.max(24, spot.y - spot.r - 34);
      ctx.fillStyle = 'rgba(43, 26, 18, 0.9)';
      roundedRect(ctx, lx - tw / 2 - 10, ly - 20, tw + 20, 28, 8);
      ctx.fill();
      ctx.fillStyle = PALETTE.cream;
      ctx.fillText(label, lx, ly);
    }
    ctx.restore();
  }
}

function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'kunci') {
    ctx.strokeStyle = '#d9a441';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-size * 0.22, 0, size * 0.26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(size * 0.42, 0);
    ctx.moveTo(size * 0.26, 0);
    ctx.lineTo(size * 0.26, size * 0.2);
    ctx.moveTo(size * 0.4, 0);
    ctx.lineTo(size * 0.4, size * 0.2);
    ctx.stroke();
  } else if (id === 'kopi') {
    ctx.fillStyle = '#6b3a1e';
    roundedRect(ctx, -size * 0.32, -size * 0.34, size * 0.64, size * 0.68, 5);
    ctx.fill();
    ctx.fillStyle = '#e8c37a';
    ctx.font = `bold ${Math.round(size * 0.3)}px Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.fillText('KOPI', 0, size * 0.08);
    ctx.font = `${Math.round(size * 0.18)}px Georgia, serif`;
    ctx.fillText('SPESIAL', 0, size * 0.28);
  } else if (id === 'cangkir') {
    ctx.fillStyle = '#fff3d6';
    ctx.beginPath();
    ctx.moveTo(-size * 0.3, -size * 0.1);
    ctx.lineTo(size * 0.3, -size * 0.1);
    ctx.lineTo(size * 0.22, size * 0.32);
    ctx.lineTo(-size * 0.22, size * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#fff3d6';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(size * 0.32, size * 0.08, size * 0.14, -Math.PI / 2, Math.PI / 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-size * 0.1, -size * 0.2);
    ctx.quadraticCurveTo(0, -size * 0.38, -size * 0.08, -size * 0.48);
    ctx.stroke();
  } else if (id === 'melati') {
    // A single white jasmine flower, Bu Sari's thank-you gift.
    ctx.fillStyle = '#ffffff';
    for (let p = 0; p < 5; p += 1) {
      const angle = (p / 5) * Math.PI * 2 - Math.PI / 2;
      ellipse(ctx, Math.cos(angle) * size * 0.18, Math.sin(angle) * size * 0.18, size * 0.13, size * 0.13);
    }
    ctx.fillStyle = '#ffd94d';
    ellipse(ctx, 0, 0, size * 0.08, size * 0.08);
    ctx.strokeStyle = '#3f7a3a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, size * 0.2);
    ctx.quadraticCurveTo(size * 0.08, size * 0.36, 0, size * 0.44);
    ctx.stroke();
  }
  ctx.restore();
}

function drawDialogue(ctx, world) {
  const d = world.dialogue;
  if (!d || !d.visible) return;
  ctx.fillStyle = PALETTE.dialogueBg;
  roundedRect(ctx, 60, DIALOGUE_Y, CANVAS_WIDTH - 120, DIALOGUE_HEIGHT, 14);
  ctx.fill();
  ctx.strokeStyle = PALETTE.accent;
  ctx.lineWidth = 2;
  roundedRect(ctx, 60, DIALOGUE_Y, CANVAS_WIDTH - 120, DIALOGUE_HEIGHT, 14);
  ctx.stroke();
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(d.speaker, 88, DIALOGUE_Y + 30);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '20px Georgia, serif';
  wrapText(ctx, d.shownText, 88, DIALOGUE_Y + 62, CANVAS_WIDTH - 176, 26);
  ctx.fillStyle = 'rgba(255, 243, 214, 0.7)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(d.typing ? '...' : 'klik untuk lanjut ▼', CANVAS_WIDTH - 88, DIALOGUE_Y + DIALOGUE_HEIGHT - 14);
}

function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, lineY);
}

function drawInventory(ctx, world) {
  ctx.fillStyle = 'rgba(43, 26, 18, 0.95)';
  ctx.fillRect(0, INVENTORY_Y, CANVAS_WIDTH, INVENTORY_HEIGHT);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('TAS', 24, INVENTORY_Y + 44);
  for (let i = 0; i < 2; i += 1) {
    const sx = 110 + i * 84;
    const sy = INVENTORY_Y + 8;
    const itemId = world.inventory[i];
    ctx.fillStyle = 'rgba(255, 243, 214, 0.12)';
    roundedRect(ctx, sx, sy, 72, 56, 8);
    ctx.fill();
    ctx.strokeStyle = world.selectedItem && world.selectedItem === itemId ? PALETTE.accent : 'rgba(255,243,214,0.4)';
    ctx.lineWidth = world.selectedItem && world.selectedItem === itemId ? 3 : 1.5;
    roundedRect(ctx, sx, sy, 72, 56, 8);
    ctx.stroke();
    if (itemId) {
      // Icon above, name inside the slot — never clipped by the strip's bottom edge.
      drawItemIcon(ctx, itemId, sx + 36, sy + 22, 32);
      ctx.fillStyle = PALETTE.cream;
      ctx.font = '12px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[itemId].name, sx + 36, sy + 50);
    } else {
      ctx.fillStyle = 'rgba(255,243,214,0.35)';
      ctx.font = '13px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('— kosong —', sx + 36, sy + 33);
    }
  }
  ctx.fillStyle = 'rgba(255,243,214,0.75)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('Klik benda untuk memilih • Tab: pindah hotspot • Enter: pakai • M: suara', 300, INVENTORY_Y + 44);
}

function drawObjective(ctx, world) {
  ctx.fillStyle = 'rgba(43, 26, 18, 0.75)';
  roundedRect(ctx, 24, 16, CANVAS_WIDTH - 48, 36, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(`★ ${currentObjective(world)}`, 40, 40);
}

function drawTitle(ctx, world) {
  drawSky(ctx, world.time, false);
  ctx.fillStyle = 'rgba(30, 12, 40, 0.45)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 92px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(TITLE, CANVAS_WIDTH / 2, 250);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'italic 30px Georgia, serif';
  ctx.fillText('sebuah petualangan klik di tepi jalan saat senja', CANVAS_WIDTH / 2, 305);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '21px Georgia, serif';
  ctx.fillText('Bu Sari menunggu secangkir Kopi Senja sebelum pulang.', CANVAS_WIDTH / 2, 380);
  ctx.fillText('Klik hotspotnya, bicara dengan warga warung, dan tutup warung dengan hangat.', CANVAS_WIDTH / 2, 412);
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 3);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = PALETTE.accent;
  roundedRect(ctx, CANVAS_WIDTH / 2 - 170, 460, 340, 58, 12);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('▶  MULAI BERMAIN', CANVAS_WIDTH / 2, 498);
  ctx.fillStyle = 'rgba(255,243,214,0.85)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Mouse: klik hotspot  •  Tab / panah: pilih  •  Enter: pakai  •  1–2: pilih benda  •  M: suara', CANVAS_WIDTH / 2, 580);
}

function drawWin(ctx, world) {
  drawSky(ctx, world.time, true);
  drawStall(ctx, world);
  drawLamp(ctx, true, world.time);
  drawPakDarma(ctx, world.time);
  drawBuSari(ctx, world.time, true);
  drawCat(ctx, world);
  ctx.fillStyle = 'rgba(30, 12, 40, 0.55)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  // A soft panel behind the closing text, so it never fights the menu board.
  ctx.fillStyle = 'rgba(20, 8, 28, 0.6)';
  roundedRect(ctx, 240, 160, CANVAS_WIDTH - 480, 330, 18);
  ctx.fill();
  ctx.fillStyle = PALETTE.cream;
  ctx.font = 'bold 64px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WARUNG TUTUP', CANVAS_WIDTH / 2, 220);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'italic 28px Georgia, serif';
  ctx.fillText('...dengan hangat.', CANVAS_WIDTH / 2, 272);
  ctx.fillStyle = PALETTE.cream;
  ctx.font = '22px Georgia, serif';
  ctx.fillText('Bu Sari pulang dengan senyum. Mochi tidur lagi. Lampu menyala sampai pagi.', CANVAS_WIDTH / 2, 348);
  ctx.fillText('Terima kasih sudah mampir ke Warung Senja.', CANVAS_WIDTH / 2, 382);
  ctx.fillStyle = PALETTE.accent;
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('Tekan R untuk bermain lagi', CANVAS_WIDTH / 2, 452);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  return {
    draw(world) {
      ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      if (world.screen === SCREEN_TITLE) {
        drawTitle(ctx, world);
        return;
      }
      if (world.screen === SCREEN_WIN) {
        drawWin(ctx, world);
        return;
      }
      drawSky(ctx, world.time, world.flags.lampLit);
      drawStall(ctx, world);
      drawLamp(ctx, world.flags.lampLit, world.time);
      drawPakDarma(ctx, world.time);
      drawBuSari(ctx, world.time, world.flags.served);
      drawCat(ctx, world);
      drawHotspotMarkers(ctx, world);
      drawObjective(ctx, world);
      drawDialogue(ctx, world);
      drawInventory(ctx, world);
    },
  };
}
