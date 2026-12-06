// input.js — mouse + keyboard input for the point-and-click game.
// Mouse is primary; Tab cycles hotspots, Enter activates, I toggles the
// inventory highlight, Esc restarts.

import { HOTSPOTS, hotspotAt, activateHotspot, useItemOn } from "./world.js";

export function canvasPoint(canvas, evt) {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  return {
    x: (evt.clientX - rect.left) * scaleX,
    y: (evt.clientY - rect.top) * scaleY,
  };
}

export function attachInput(game) {
  const { canvas, state } = game;

  canvas.addEventListener("mousemove", (evt) => {
    const p = canvasPoint(canvas, evt);
    const h = hotspotAt(p.x, p.y);
    state.hovered = h ? h.id : null;
    canvas.style.cursor = h ? "pointer" : "default";
    game.updateHint(h ? h.hint : "");
  });

  canvas.addEventListener("click", (evt) => {
    const p = canvasPoint(canvas, evt);
    const h = hotspotAt(p.x, p.y);
    if (!h) return;
    game.blip();
    if (state.selected) {
      const item = state.selected;
      state.selected = null;
      game.renderInventory();
      useItemOn(state, item, h.id);
    } else {
      activateHotspot(state, h.id);
    }
    game.afterAction();
  });

  window.addEventListener("keydown", (evt) => {
    if (evt.key === "Tab") {
      evt.preventDefault();
      state.focused = (state.focused + 1) % HOTSPOTS.length;
      state.hovered = HOTSPOTS[state.focused].id;
      game.updateHint(HOTSPOTS[state.focused].hint);
    } else if (evt.key === "Enter") {
      evt.preventDefault();
      const h = HOTSPOTS[state.focused];
      game.blip();
      if (state.selected) {
        const item = state.selected;
        state.selected = null;
        game.renderInventory();
        useItemOn(state, item, h.id);
      } else {
        activateHotspot(state, h.id);
      }
      game.afterAction();
    } else if (evt.key === "i" || evt.key === "I") {
      game.toggleInventory();
    } else if (evt.key === "Escape") {
      game.restart();
    }
  });
}
