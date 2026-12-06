// input.js: mouse and keyboard — hover tells the player what answers back (the cursor
// and the hotspot's name), clicks act at once, and Tab/Enter play the whole game without
// a mouse. Coordinates are scaled from the displayed canvas to the 1280x720 scene.

import { CANVAS_HEIGHT, CANVAS_WIDTH, DIALOGUE_Y, HOTSPOT_ORDER, INVENTORY_Y } from './config.js';
import { hotspotAt } from './world.js';
import { advanceDialogue } from './dialogue.js';
import { playHover } from './audio.js';

export function createInput(canvas, handlers) {
  const state = { mouseX: -1, mouseY: -1 };

  function toScene(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }

  function inventorySlotAt(x, y) {
    if (y < INVENTORY_Y || y > INVENTORY_Y + 72) return -1;
    for (let i = 0; i < 2; i += 1) {
      const sx = 110 + i * 84;
      if (x >= sx && x <= sx + 72) return i;
    }
    return -1;
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = toScene(event);
    state.mouseX = point.x;
    state.mouseY = point.y;
    const hovered = point.y < DIALOGUE_Y ? hotspotAt(point.x, point.y) : null;
    if (hovered !== handlers.getHovered()) {
      handlers.setHovered(hovered);
      if (hovered) playHover();
    }
    canvas.style.cursor = hovered !== null || inventorySlotAt(point.x, point.y) !== -1 ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const point = toScene(event);
    handlers.onClick(point.x, point.y, inventorySlotAt(point.x, point.y));
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === 'Tab') {
      event.preventDefault();
      handlers.onCycleHotspot(event.shiftKey ? -1 : 1);
      return;
    }
    handlers.onKey(event.key);
  });

  return state;
}

/** Route one key press through the game. Kept separate so main.js stays a thin loop. */
export function handleKey(world, key, actions) {
  const upper = key.toUpperCase();
  if (upper === 'M') {
    actions.toggleMute();
    return true;
  }
  if (world.screen === 'title') {
    if (key === 'Enter' || key === ' ') {
      actions.startGame();
      return true;
    }
    return false;
  }
  if (world.screen === 'win') {
    if (upper === 'R') {
      actions.restart();
      return true;
    }
    return false;
  }
  if (key === 'Enter' || key === ' ') {
    if (world.dialogue && world.dialogue.visible) {
      advanceDialogue(world.dialogue);
      return true;
    }
    actions.activateFocused();
    return true;
  }
  if (key === 'ArrowRight' || key === 'ArrowDown') {
    actions.cycleHotspot(1);
    return true;
  }
  if (key === 'ArrowLeft' || key === 'ArrowUp') {
    actions.cycleHotspot(-1);
    return true;
  }
  if (key === '1' || key === '2') {
    actions.selectSlot(Number(key) - 1);
    return true;
  }
  if (key === 'Escape') {
    actions.clearSelection();
    return true;
  }
  return false;
}
