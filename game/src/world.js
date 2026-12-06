// world.js — game state, hotspots and the puzzle chain.
// Puzzle: key -> cupboard -> spare wick -> lamp (wick, then oil) -> WIN.
// Clicking a hotspot auto-uses the matching inventory item when held;
// selecting an inventory item and then clicking a target works too.

import { LINES, ITEM_DEFS } from "./config.js";

export function freshState(preset) {
  const s = {
    preset: preset || "start",
    inventory: [], // item ids in order
    selected: null, // selected inventory item id or null
    cupboardUnlocked: false,
    wickFitted: false,
    lampOiled: false,
    lampLit: false,
    won: false,
    winSteps: 0,
    startedAt: 0,
    elapsedSec: 0,
    dialogue: { speaker: "Wren", text: LINES.intro },
    hovered: null,
    focused: 0,
    flash: null, // {text, until}
    log: [],
  };
  if (preset === "start" || preset === "mid" || preset === "puzzle") {
    s.inventory = ["key", "oil"];
  }
  if (preset === "mid" || preset === "puzzle") {
    s.cupboardUnlocked = true;
    if (!s.inventory.includes("wick")) s.inventory.push("wick");
  }
  if (preset === "mid") {
    s.dialogue = { speaker: "Wren", text: LINES.cupboardOpen };
  }
  if (preset === "puzzle") {
    s.wickFitted = true;
    s.dialogue = { speaker: "Wren", text: LINES.lampNeedsOil };
  }
  if (preset === "end") {
    s.inventory = ["key", "oil", "wick"];
    s.cupboardUnlocked = true;
    s.wickFitted = true;
    s.lampOiled = true;
    s.lampLit = true;
    s.won = true;
    s.winSteps = 5;
    s.elapsedSec = 142;
    s.dialogue = { speaker: "Wren", text: LINES.win };
  }
  return s;
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (!hasItem(state, id)) state.inventory.push(id);
}

export function say(state, text, speaker) {
  state.dialogue = { speaker: speaker || "Wren", text };
  state.log.push(text);
}

// Hotspot rectangles are in 1280x720 canvas coordinates.
export const HOTSPOTS = [
  {
    id: "lamp",
    label: "The Lamp",
    x: 880, y: 90, w: 260, h: 260,
    hint: "The great lamp — dark and cold.",
  },
  {
    id: "window",
    label: "Storm Window",
    x: 70, y: 80, w: 300, h: 260,
    hint: "Rain hammers the glass.",
  },
  {
    id: "keyhook",
    label: "Brass Key Hook",
    x: 430, y: 120, w: 130, h: 120,
    hint: "A brass hook by the door.",
  },
  {
    id: "cupboard",
    label: "Locked Cupboard",
    x: 430, y: 330, w: 200, h: 210,
    hint: "A small oak cupboard, locked.",
  },
  {
    id: "cat",
    label: "Marlow the Cat",
    x: 660, y: 470, w: 220, h: 110,
    hint: "A tabby asleep on the rug.",
  },
  {
    id: "oilcan",
    label: "Oil Can",
    x: 1080, y: 380, w: 130, h: 130,
    hint: "A dented oil can on the shelf.",
  },
];

export function hotspotAt(x, y) {
  for (let i = HOTSPOTS.length - 1; i >= 0; i--) {
    const h = HOTSPOTS[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function activateHotspot(state, id) {
  if (state.won && id !== "lamp") {
    say(state, LINES.win, "Wren");
    return "dialogue";
  }
  state.winSteps += 1;
  switch (id) {
    case "keyhook":
      if (hasItem(state, "key")) say(state, LINES.keyHookEmpty);
      else { addItem(state, "key"); say(state, LINES.keyTaken); }
      return "item";
    case "oilcan":
      if (hasItem(state, "oil")) say(state, LINES.oilCan);
      else { addItem(state, "oil"); say(state, LINES.oilTaken); }
      return "item";
    case "cat":
      say(state, state.cupboardUnlocked ? LINES.catAwake : LINES.catAsleep, "Marlow");
      return "dialogue";
    case "window":
      say(state, LINES.windowStorm);
      return "dialogue";
    case "cupboard": {
      if (state.cupboardUnlocked) {
        say(state, LINES.cupboardOpen);
        return "dialogue";
      }
      if (hasItem(state, "key")) {
        state.cupboardUnlocked = true;
        addItem(state, "wick");
        say(state, LINES.cupboardOpen);
        return "progress";
      }
      say(state, LINES.cupboardLocked);
      return "dialogue";
    }
    case "lamp": {
      if (state.lampLit) { say(state, LINES.lampLit); return "dialogue"; }
      if (!state.wickFitted) {
        if (hasItem(state, "wick")) {
          state.wickFitted = true;
          say(state, LINES.lampNeedsOil);
          return "progress";
        }
        say(state, state.cupboardUnlocked ? LINES.lampNeedsWick : LINES.lampDark);
        return "dialogue";
      }
      if (!state.lampOiled) {
        if (hasItem(state, "oil")) {
          state.lampOiled = true;
          say(state, "Wren: Oil in, wick drinking. One spark and we are a lighthouse again.");
          return "progress";
        }
        say(state, LINES.lampNeedsOil);
        return "dialogue";
      }
      state.lampLit = true;
      state.won = true;
      say(state, LINES.win, "Wren");
      return "win";
    }
    default:
      return "dialogue";
  }
}

export function useItemOn(state, itemId, hotspotId) {
  // Selecting an item then clicking a target routes to the same logic,
  // but gives a specific refusal when the pairing is wrong.
  const good =
    (itemId === "key" && hotspotId === "cupboard") ||
    (itemId === "wick" && hotspotId === "lamp") ||
    (itemId === "oil" && hotspotId === "lamp");
  if (!good) {
    say(state, `Wren: The ${ITEM_DEFS[itemId].name.toLowerCase()} does nothing here. Even Marlow looks embarrassed for me.`);
    return "dialogue";
  }
  return activateHotspot(state, hotspotId);
}

export function scoreFor(state) {
  if (!state.won) return 0;
  const timeBonus = Math.max(0, 600 - Math.round(state.elapsedSec));
  return 1000 + timeBonus - Math.max(0, state.winSteps - 5) * 20;
}
