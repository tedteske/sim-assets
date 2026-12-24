# THERMOCLINE map renderer

Layered probability map for *THERMOCLINE*, a Bayesian anti-submarine warfare game. Adapted from the Quarter Section renderer.

- `tc-map.js` — readable source. The comment at the top lists every state field.
- `tc-map.min.js` — minified build, the file the game loads.

The renderer reads game state from `window.TC` and draws into `<div id="tc">`. It works at any chart size. Layers: Probability, Change, Searched and Terrain. Tap a cell to inspect it; Orders mode writes a command.

The renderer only draws; the game engine computes the grid. The engine must leave `TARGET` out of the state until the mission is over.

Rebuild the minified file:

```
npx terser tc-map.js -c -m --comments '/THERMOCLINE layered/' -o tc-map.min.js
```

## Versions

- **v1.0.0** — first release.
