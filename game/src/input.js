// When the Mountain Calls — keyboard input. Arrows, WASD and vi keys move;
// while an encounter prompt is open, A/S/U (and F for the beast) answer
// it instead. R restarts after an ending, any key starts from the title.

const MOVE_KEYS = {
  ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0],
  w: [0, -1], s: [0, 1], a: [-1, 0], d: [1, 0],
  k: [0, -1], j: [0, 1], h: [-1, 0], l: [1, 0],
};

// WASD's A and S double as encounter answers; the game treats them as
// answers only while a prompt is open, so this map stays unambiguous.
export function attachInput(handler) {
  window.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const key = event.key;
    if (key === 'r' || key === 'R') {
      handler({ type: 'restart' });
      event.preventDefault();
      return;
    }
    if (key === 'e' || key === 'E') {
      handler({ type: 'eat' });
      event.preventDefault();
      return;
    }
    if (key === 'Enter') {
      handler({ type: 'start' });
      event.preventDefault();
      return;
    }
    const lower = key.toLowerCase();
    if (lower === 'a' || lower === 's' || lower === 'u' || lower === 'f') {
      // Encounter answers; the game ignores them when no prompt is open,
      // except that A and S are also movement keys (handled below).
      handler({ type: 'choice', key: lower });
      if (MOVE_KEYS[key] === undefined) event.preventDefault();
      return;
    }
    const move = MOVE_KEYS[key];
    if (move) {
      handler({ type: 'move', dx: move[0], dy: move[1] });
      event.preventDefault();
    }
  });
}
