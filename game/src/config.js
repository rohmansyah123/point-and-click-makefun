// Warung Senja — a point and click adventure in a small Indonesian coffee stall at dusk.
// config.js: the fixed numbers every other module shares — canvas size, palette, layout.

export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;

// The scene is one painted view, 1280 by 720. The dialogue box and the inventory strip
// sit at the bottom; the playable scene lives above them.
export const SCENE_HEIGHT = 520;
export const DIALOGUE_Y = 528;
export const DIALOGUE_HEIGHT = 104;
export const INVENTORY_Y = 640;
export const INVENTORY_HEIGHT = 72;

// Warm dusk palette, painted by hand in render.js — no photo, no borrowed asset.
export const PALETTE = {
  skyTop: '#2e1a4e',
  skyMid: '#b34a6b',
  skyLow: '#ff9e5e',
  sunCore: '#ffd98a',
  sunGlow: '#ff7a3d',
  roof: '#5d2f23',
  woodDark: '#4a2c1a',
  wood: '#7a4a28',
  woodLight: '#a06a3c',
  counter: '#8a5a30',
  wall: '#c98d5f',
  lampGlow: '#ffe9a8',
  cream: '#fff3d6',
  ink: '#2b1a12',
  dialogueBg: 'rgba(43, 26, 18, 0.92)',
  accent: '#ffb347',
  catOrange: '#e08a3c',
};

export const TITLE = 'WARUNG SENJA';
export const SUBTITLE = 'sebuah petualangan klik di tepi jalan saat senja';

// Hotspot ids, in the order Tab cycles through them.
export const HOTSPOT_ORDER = ['ceret', 'radio', 'kucing', 'laci', 'lampu', 'pelanggan', 'darma'];
