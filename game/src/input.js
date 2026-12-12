// Keyboard + mouse: clicks hit the buttons render.js registered this frame
// (topmost last-drawn wins), keys play cards and drive the overlays.

import { VIEW } from './config.js';

export function attachInput(canvas, ui, dispatch) {
  const toLogical = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW.w,
      y: ((event.clientY - rect.top) / rect.height) * VIEW.h,
    };
  };
  canvas.addEventListener('pointermove', (event) => { ui.hover = toLogical(event); });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(event);
    ui.hover = p;
    for (let i = ui.buttons.length - 1; i >= 0; i--) {
      const b = ui.buttons[i];
      const inside = b.circle
        ? Math.hypot(p.x - (b.x + b.w / 2), p.y - (b.y + b.h / 2)) <= b.w / 2 + 6
        : p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
      if (inside) { dispatch(b.action, b.data); return; }
    }
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key >= '1' && key <= '9') dispatch('cardKey', Number(key) - 1);
    else if (key === ' ' || key === 'e' || key === 'enter') { event.preventDefault(); dispatch('endTurnKey'); }
    else if (key === 'd') dispatch('deck');
    else if (key === 'h') dispatch('help');
    else if (key === 'm') dispatch('mute');
    else if (key === 'escape') dispatch('closeOverlay');
    else if (key === 'tab') { event.preventDefault(); dispatch('cycleTarget'); }
  });
}
