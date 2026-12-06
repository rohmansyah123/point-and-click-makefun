// dialogue.js: the dialogue box — one speaker, one line at a time, typed out letter by
// letter so the player reads at the game's pace, with a click to finish the line instantly.

export const TYPE_SPEED_MS = 28;

export function createDialogue() {
  return {
    speaker: '',
    fullText: '',
    shownText: '',
    visible: false,
    typing: false,
    /** ms accumulated toward the next typed character. */
    typedMs: 0,
    /** How many characters of fullText are shown. */
    typedCount: 0,
  };
}

/** Start a new line. The old line is replaced, never queued. */
export function say(dialogue, speaker, text) {
  dialogue.speaker = speaker;
  dialogue.fullText = text;
  dialogue.shownText = '';
  dialogue.typedCount = 0;
  dialogue.typedMs = 0;
  dialogue.visible = true;
  dialogue.typing = text.length > 0;
}

export function hideDialogue(dialogue) {
  dialogue.visible = false;
  dialogue.typing = false;
  dialogue.fullText = '';
  dialogue.shownText = '';
  dialogue.typedCount = 0;
}

/** Advance the typewriter by `dtMs`. Returns true while the line is still typing. */
export function updateDialogue(dialogue, dtMs) {
  if (!dialogue.visible || !dialogue.typing) return false;
  dialogue.typedMs += dtMs;
  while (dialogue.typedMs >= TYPE_SPEED_MS && dialogue.typedCount < dialogue.fullText.length) {
    dialogue.typedMs -= TYPE_SPEED_MS;
    dialogue.typedCount += 1;
    dialogue.shownText = dialogue.fullText.slice(0, dialogue.typedCount);
  }
  if (dialogue.typedCount >= dialogue.fullText.length) dialogue.typing = false;
  return dialogue.typing;
}

/** A click on the dialogue box: finish the line at once, or dismiss it when done. */
export function advanceDialogue(dialogue) {
  if (!dialogue.visible) return false;
  if (dialogue.typing) {
    dialogue.typedCount = dialogue.fullText.length;
    dialogue.shownText = dialogue.fullText;
    dialogue.typing = false;
    return true;
  }
  hideDialogue(dialogue);
  return true;
}
