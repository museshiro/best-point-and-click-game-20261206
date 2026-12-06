# The Lighthouse Keeper's Cat

[![Make.fun](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/museshiro/best-point-and-click-game-20261206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![Reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/museshiro/best-point-and-click-game-20261206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

[Make the best point and click game](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

One stormy night in a lighthouse. You are **Wren**, the keeper's apprentice. The great lamp has gone out, a ship is waiting in the dark sea, and the only other soul in the tower is **Marlow**, a tabby cat who has guarded the lamp for nine winters and never once lifted a paw.

Relight the lamp before dawn.

## How to play

- **Click** a glowing hotspot to look at it, take it, or use it.
- **Click** an inventory item, then click a hotspot, to use the item there.
- **Tab** cycles through hotspots, **Enter** interacts, **I** dims the inventory, **Esc** restarts the night.

The puzzle chain: unlock the cupboard with the **brass key** to find the **spare wick**, fit the wick into the lamp, fill it with **oil**, then light it. When the lamp burns, the beam turns, the ship turns home — and Marlow takes full credit.

## Run it locally

```sh
cd game
python3 -m http.server 8000
```

Then open <http://localhost:8000/index.html> in a browser.

Deterministic starting states for screenshots: `?shot=start`, `?shot=mid`, `?shot=puzzle`, `?shot=end`.

## Tech

- Pure HTML + CSS + Canvas 2D, no frameworks, no network requests, no external assets.
- The whole painted scene (storm sea, stone walls, brass lamp, sleeping cat) is drawn in code.
- Optional WebAudio bleeps; sound is never required.
- Source: `game/src/config.js` (dialogue), `world.js` (state + puzzle), `render.js` (painting), `input.js` (mouse/keyboard), `main.js` (bootstrap + loop).

## License

MIT — see [LICENSE](LICENSE).
