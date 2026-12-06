// config.js — constants and dialogue for "The Lighthouse Keeper's Cat".
// All values here are original to this entry.

export const GAME_TITLE = "The Lighthouse Keeper's Cat";
export const CANVAS_W = 1280;
export const CANVAS_H = 720;

export const SHOT_PRESETS = ["start", "mid", "puzzle", "end"];

// Dialogue lines. Novelty: the cat is the lighthouse's self-appointed
// inspector, and Wren is an apprentice who keeps everything lit except
// the one lamp that matters.
export const LINES = {
  intro:
    "Wren: The lamp went out, the sea went dark, and Marlow just yawned — as if the storm were a boring guest.",
  keyTaken:
    "Wren: Brass key, pocketed. The keeper says a key is just a promise with teeth.",
  keyHookEmpty:
    "Wren: The hook is empty — good thing I grabbed the key on my way up the stairs.",
  lampDark:
    "Wren: Cold brass, dead wick. No light, no ship, no sleep. In that order.",
  lampNeedsWick:
    "Wren: The wick is a blackened stump. A lamp without a wick is a teapot with ambitions.",
  lampNeedsOil:
    "Wren: New wick, dry as a sermon. It needs oil before it can argue with the dark.",
  lampLit:
    "Wren: There she burns! The lamp is lit — the sea has its lighthouse back.",
  cupboardLocked:
    "Wren: Locked. The keeper locks the spare wicks away like treasure. He is not wrong.",
  cupboardOpen:
    "Wren: Spare wick! Still smelling of last winter's storms. Into the pocket it goes.",
  catAsleep:
    "Marlow: *yawns* The cat inspected the dead lamp, sniffed the wick, and filed his complaint as a hairball.",
  catAwake:
    "Marlow: *purrs, unimpressed* He has guarded this lamp for nine winters and never once lifted a paw. Seniority.",
  oilCan:
    "Wren: Whale oil, half a can. It smells like the sea decided to become flammable.",
  oilTaken:
    "Wren: Oil can secured. One spill and I will slide to the door like a nervous penguin.",
  windowStorm:
    "Wren: Rain sideways, waves like fists. Somewhere out there a ship is counting on a light I have not lit yet.",
  win: "The lamp is lit — the ship turns home, and Marlow takes full credit.",
  hint: "Hint: unlock the cupboard with the brass key, fit the spare wick, then oil the lamp.",
};

export const ITEM_DEFS = {
  key: { id: "key", name: "Brass Key", blurb: "A promise with teeth." },
  oil: { id: "oil", name: "Oil Can", blurb: "Half a can of whale oil." },
  wick: { id: "wick", name: "Spare Wick", blurb: "Smells of last winter." },
};

export const WIN_SCORE_BASE = 1000;
