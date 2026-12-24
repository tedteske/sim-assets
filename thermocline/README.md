# THERMOCLINE map renderer

Layered probability map for *THERMOCLINE*, a Bayesian anti-submarine warfare game. Adapted from the Quarter Section renderer.

- `tc-map.js` — readable source. The comment at the top lists every state field.
- `tc-map.min.js` — minified build, the file the game loads.
- `tc_pack.py` — packs a computed board into the short state the map reads, with a checksum. It refuses a target position unless the mission is over.

The renderer reads game state from `window.TC` and draws into `<div id="tc">`. It works at any chart size. Layers: Probability, Change, Searched, Terrain and (when supplied) Depth. Tap a cell to inspect it; Orders mode writes a command.

The renderer only draws; the game engine computes the grid. The engine must leave `TARGET` out of the state until the mission is over.

Rebuild the minified file:

```
npx terser tc-map.js -c -m --comments '/THERMOCLINE layered/' -o tc-map.min.js
```

## Versions

- **v1.2.0** — optional Depth layer (bands named by the game), an option to hide the Move menu, and a caution before `declare`. Older state still works.
- **v1.1.0** — top-right corner kept clear for the Claude app's buttons; selected buttons highlighted in any host; layer buttons on one line; packed state with a checksum. State from v1.0.0 still works. Commit `5028e987f03001ea75d72a02b08274fbe4dd32d3`.
- **v1.0.0** — first release. Commit `37b5bb36a1b95f086e50d2047e38546cbd346990`.
