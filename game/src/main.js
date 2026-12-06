// main.js: boot and the one loop. The world advances in real time, the renderer paints
// what is there, and input is routed to the world. ?shot=title|play|serve|win stages a
// screenshot scene instead of running the loop, paints it twice and sets
// window.__shotReady so a headless browser knows the frame is ready.

import { DIALOGUE_Y, HOTSPOT_ORDER, INVENTORY_Y } from './config.js';
import { createDialogue, updateDialogue, advanceDialogue } from './dialogue.js';
import { createWorld, startPlay, activateHotspot, updateWorld, hotspotAt, selectItem, hasItem, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './world.js';
import { createRenderer } from './render.js';
import { createInput, handleKey } from './input.js';
import { stageShot } from './shots.js';
import { ensureAudio, playClick, toggleMute } from './audio.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld();
world.dialogue = createDialogue();
const renderer = createRenderer(canvas);
// A read-only handle for play-testing (headless runs and the browser console).
window.__warung = world;

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const scene = stageShot(name, world);
  world.time = 2;
  let painted = 0;
  function paint() {
    renderer.draw(world);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();

  function restart() {
    const fresh = createWorld();
    fresh.dialogue = world.dialogue;
    Object.assign(world, fresh);
    world.dialogue = createDialogue();
    announce('Warung Senja dimulai lagi.');
  }

  function startGame() {
    ensureAudio();
    playClick();
    startPlay(world);
    announce('Bermain. Cari kunci laci.');
  }

  function cycleHotspot(direction) {
    const count = HOTSPOT_ORDER.length;
    world.focusedIndex = (world.focusedIndex + direction + count) % count;
    world.hovered = HOTSPOT_ORDER[world.focusedIndex];
    const label = world.hovered;
    announce(`Hotspot: ${label}. Tekan Enter untuk memakai.`);
  }

  function activateFocused() {
    const id = world.focusedIndex >= 0 ? HOTSPOT_ORDER[world.focusedIndex] : world.hovered;
    if (!id) return;
    ensureAudio();
    playClick();
    activateHotspot(world, id);
  }

  function selectSlot(index) {
    const itemId = world.inventory[index];
    if (!itemId) return;
    selectItem(world, itemId);
    announce(world.selectedItem ? `Memilih ${itemId}.` : 'Batal memilih.');
  }

  const actions = {
    startGame,
    restart,
    cycleHotspot,
    activateFocused,
    selectSlot,
    clearSelection() {
      world.selectedItem = null;
    },
    toggleMute() {
      const muted = toggleMute();
      announce(muted ? 'Suara mati.' : 'Suara hidup.');
    },
  };

  const input = createInput(canvas, {
    getHovered: () => world.hovered,
    setHovered: (id) => {
      world.hovered = id;
    },
    onClick: (x, y, slot) => {
      ensureAudio();
      if (world.screen === SCREEN_TITLE) {
        startGame();
        return;
      }
      if (world.screen === SCREEN_WIN) {
        restart();
        return;
      }
      if (slot !== -1) {
        playClick();
        selectSlot(slot);
        return;
      }
      if (y >= DIALOGUE_Y && y < INVENTORY_Y && world.dialogue.visible) {
        advanceDialogue(world.dialogue);
        return;
      }
      const id = hotspotAt(x, y);
      if (id) {
        playClick();
        world.focusedIndex = HOTSPOT_ORDER.indexOf(id);
        activateHotspot(world, id);
      }
    },
    onCycleHotspot: (direction) => cycleHotspot(direction),
    onKey: (key) => handleKey(world, key, actions),
  });
  void input;

  function frame(nowMs) {
    const dt = Math.min(0.1, (nowMs - last) / 1000);
    last = nowMs;
    if (world.screen === SCREEN_PLAY) {
      updateWorld(world, dt);
      updateDialogue(world.dialogue, dt * 1000);
    } else {
      world.time += dt;
    }
    renderer.draw(world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
