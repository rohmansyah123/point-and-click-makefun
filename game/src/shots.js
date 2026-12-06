// shots.js: the screenshot scenes behind ?shot=title|play|serve|win. Each one plays the
// real rules forward from a fresh world by calling the same activateHotspot the player
// calls, so every frame is what a real play session looks like — nothing is faked or
// composited. The dialogue is then finished typing instantly, so the line reads whole.

import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, activateHotspot, startPlay } from './world.js';

/** Finish the current dialogue line at once so the screenshot shows the whole line. */
function finishDialogue(world) {
  const d = world.dialogue;
  if (!d || !d.visible) return;
  d.shownText = d.fullText;
  d.typedCount = d.fullText.length;
  d.typing = false;
}

/**
 * Stage `name` on `world` and return the screen to draw. Unknown names stage the title.
 * - title: the title screen.
 * - play: mid-game — the cat has been woken, the key found, the drawer opened, and the
 *   special coffee is in the bag; Pak Darma is mid-sentence about brewing it.
 * - serve: the coffee is brewed and Bu Sari has just been served.
 * - win: the lamp is lit and the closing screen is up.
 */
export function stageShot(name, world) {
  world.screen = SCREEN_TITLE;
  if (name === 'title') return { screen: SCREEN_TITLE };
  startPlay(world);
  if (name === 'play') {
    activateHotspot(world, 'radio');
    activateHotspot(world, 'kucing');
    activateHotspot(world, 'laci');
    activateHotspot(world, 'darma');
    finishDialogue(world);
    world.hovered = 'ceret';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'serve') {
    activateHotspot(world, 'kucing');
    activateHotspot(world, 'laci');
    activateHotspot(world, 'ceret');
    activateHotspot(world, 'pelanggan');
    finishDialogue(world);
    world.hovered = 'lampu';
    return { screen: SCREEN_PLAY };
  }
  if (name === 'win') {
    activateHotspot(world, 'kucing');
    activateHotspot(world, 'laci');
    activateHotspot(world, 'ceret');
    activateHotspot(world, 'pelanggan');
    activateHotspot(world, 'lampu');
    finishDialogue(world);
    world.screen = SCREEN_WIN;
    return { screen: SCREEN_WIN };
  }
  return { screen: SCREEN_TITLE };
}
