# Quarter Section map renderer

The layered map for *Quarter Section*, an interactive simulation of a Cherokee Outlet homestead (SW/4 Sec. 5, T23N, R7W, Garfield County, Oklahoma), 1893–1910.

`qs-map.min.js` (minified) and `qs-map.js` (readable, same code) hold everything that doesn't change between maps: soils traced from the NRCS survey, the USGS elevation grid, Sand Creek, the roads, the patterns, and the Use / Soil / Prod / Topo layers with inspect and plan modes. Each map in the game sends only its state, `window.QS`, and a short loader:

```html
<div id="qs"><p>Loading the map renderer…</p></div>
<script>
window.QS={TITLE:'SW/4 Section 5 · Fall 1893',PLAN_SEASON:'Fall 1893',RAIL:'none',WELL:false,HOUSE:'House',PRODNOW:{},CHIPS:'WOKCBP',EXTRAS:{},G:["PPDPPPPP","PDDPPPPP","PDDPPPPP","PPDDPPPP","PPPPPPPP","PPPPPPPP","PPPPPPPP","PPPPPPPP"],AC:{P:147,D:13},NOTE:{}};
(function(){var s=document.createElement('script');s.src='https://cdn.jsdelivr.net/gh/tedteske/sim-assets@<commit>/quarter-section/qs-map.min.js';s.onload=function(){QSrender(QS)};document.head.appendChild(s)})();
</script>
```

The game doc (`quarter_section_v0_1.md`) carries the full loader, with error messages, and the inline fallback.

## Versions

- **v1.2.0** — Imo Road and Robertson Road labeled on every layer. Commit `6600c1a4fb8174014e0a98305b7d67afe9fcba3b`.
- **v1.1.0** — field edges (where land use changes) on every layer. Commit `554ca4ea5bf0ab83d1e015ce70cece1f29638d49`. In use from game doc v0.1.11.
- **v1.0.0** — first CDN release. Commit `b906e1417f0debbd8f6c63645c6c9a446fec96c5`.

Sources: NRCS SSURGO (Garfield County, OK047); USGS 3DEP 1/3 arc-second DEM; USGS NHD; BLM PLSS CadNSDI.
