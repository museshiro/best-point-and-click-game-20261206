// main.js — bootstrap, deterministic ?shot= presets, game loop, sound,
// inventory strip rendering and win handling.

import { CANVAS_W, CANVAS_H, LINES, ITEM_DEFS } from "./config.js";
import { freshState, HOTSPOTS, scoreFor, activateHotspot } from "./world.js";
import { drawScene } from "./render.js";
import { attachInput } from "./input.js";

const params = new URLSearchParams(location.search);
const shot = params.get("shot") || "start";
const PRESETS = ["start", "mid", "puzzle", "end"];
const preset = PRESETS.includes(shot) ? shot : "start";

let state = freshState(preset);
let audioCtx = null;
let startTime = performance.now();
let lastWinPlayed = false;

const canvas = document.getElementById("scene");
const ctx = canvas.getContext("2d");
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;

const dialogueEl = document.getElementById("dialogue");
const hintEl = document.getElementById("hint");
const inventoryEl = document.getElementById("inventory");
const statusEl = document.getElementById("status");
const menuEl = document.getElementById("menu");

function tone(freq, dur, type, gain) {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type || "sine";
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.06, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(g).connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (e) { /* sound is optional */ }
}

function drawIcon(cv, itemId) {
  const c = cv.getContext("2d");
  c.clearRect(0, 0, 56, 56);
  if (itemId === "key") {
    c.strokeStyle = "#d9b45c"; c.lineWidth = 5; c.lineCap = "round";
    c.beginPath(); c.arc(22, 24, 11, 0, Math.PI * 2); c.stroke();
    c.beginPath(); c.moveTo(32, 28); c.lineTo(48, 40); c.stroke();
    c.beginPath(); c.moveTo(42, 34); c.lineTo(42, 42); c.moveTo(47, 37); c.lineTo(47, 45); c.stroke();
  } else if (itemId === "oil") {
    c.fillStyle = "#3f5a72";
    c.fillRect(12, 20, 32, 26);
    c.fillStyle = "#c9a24d";
    c.fillRect(34, 10, 12, 10);
    c.strokeStyle = "#2c4256"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(44, 24); c.lineTo(52, 16); c.stroke();
    c.fillStyle = "#e8dcc0"; c.font = "bold 9px Georgia, serif"; c.fillText("OIL", 18, 37);
  } else if (itemId === "wick") {
    c.strokeStyle = "#e8dcc0"; c.lineWidth = 6; c.lineCap = "round";
    c.beginPath(); c.moveTo(14, 44); c.quadraticCurveTo(28, 10, 42, 44); c.stroke();
    c.fillStyle = "#ff9d2e";
    c.beginPath(); c.arc(28, 12, 5, 0, Math.PI * 2); c.fill();
  }
}

function renderInventory() {
  inventoryEl.innerHTML = "";
  const defs = ["key", "oil", "wick"];
  for (const id of defs) {
    const slot = document.createElement("button");
    slot.className = "slot" + (state.inventory.includes(id) ? "" : " empty");
    slot.type = "button";
    const cv = document.createElement("canvas");
    cv.width = 56; cv.height = 56;
    if (state.inventory.includes(id)) drawIcon(cv, id);
    const label = document.createElement("span");
    label.textContent = state.inventory.includes(id) ? ITEM_DEFS[id].name : "???";
    slot.appendChild(cv);
    slot.appendChild(label);
    if (state.selected === id) slot.classList.add("selected");
    slot.addEventListener("click", () => {
      state.selected = state.selected === id ? null : id;
      blip();
      renderInventory();
      if (state.selected) sayLine(`Wren: ${ITEM_DEFS[id].name} — ${ITEM_DEFS[id].blurb} Click something to use it.`);
    });
    inventoryEl.appendChild(slot);
  }
  const invState = document.getElementById("inv-state");
  if (invState) invState.textContent = state.inventory.length ? `${state.inventory.length} item${state.inventory.length > 1 ? "s" : ""}` : "empty pockets";
}

function sayLine(text, speaker) {
  state.dialogue = { speaker: speaker || "Wren", text };
  dialogueEl.textContent = `${state.dialogue.speaker}: ${state.dialogue.text.replace(/^Wren: |^Marlow: /, "")}`;
}

function updateStatus() {
  const lamp = state.lampLit ? "LAMP LIT" : state.wickFitted ? "wick fitted — needs oil" : state.cupboardUnlocked ? "cupboard open" : "lamp dark";
  statusEl.textContent = `Lamp: ${lamp}  ·  ${Math.round(state.elapsedSec)}s  ·  ${state.winSteps} steps` + (state.won ? `  ·  Score ${scoreFor(state)}` : "");
}

function afterAction() {
  sayLine(state.dialogue.text, state.dialogue.speaker);
  renderInventory();
  updateStatus();
  if (state.won && !lastWinPlayed) {
    lastWinPlayed = true;
    tone(523, 0.25, "sine", 0.08);
    setTimeout(() => tone(659, 0.25, "sine", 0.08), 180);
    setTimeout(() => tone(784, 0.5, "sine", 0.08), 360);
  }
}

const game = {
  canvas,
  state,
  blip() { tone(660, 0.08, "triangle", 0.05); },
  updateHint(text) { hintEl.textContent = text; },
  renderInventory,
  toggleInventory() {
    inventoryEl.classList.toggle("dimmed");
    updateStatus();
  },
  restart() {
    state = freshState("start");
    game.state = state;
    startTime = performance.now();
    lastWinPlayed = false;
    menuEl.hidden = false;
    sayLine(LINES.intro, "Wren");
    renderInventory();
    updateStatus();
  },
  afterAction,
};

attachInput(game);

menuEl.querySelector("button").addEventListener("click", () => {
  menuEl.hidden = true;
  tone(440, 0.12, "sine", 0.06);
});

// Preset dialogue: start shows the intro line; end shows the win line.
// Screenshot presets auto-start past the menu so the scene is visible.
if (params.has("shot")) menuEl.hidden = true;
sayLine(state.dialogue.text, state.dialogue.speaker);
renderInventory();
updateStatus();
if (preset === "end") lastWinPlayed = true;

function frame(now) {
  const t = now - startTime;
  if (!state.won) state.elapsedSec = (now - startTime) / 1000;
  drawScene(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// Expose a tiny hook for headless puzzle testing (no network, no UI).
window.__game = {
  get state() { return state; },
  activate(id) { return activateHotspot(state, id); },
};
