# Quarter Section map renderer

The layered map for *Quarter Section*, an interactive simulation of a Cherokee Outlet homestead (SW/4 Sec. 5, T23N, R7W, Garfield County, Oklahoma), 1893–1910.

`qs-map.min.js` holds everything that doesn't change between maps: soils traced from the NRCS survey, the USGS elevation grid, Sand Creek, the roads, the patterns, and the Use / Soil / Prod / Topo layers with inspect and plan modes. Each map in the game sends only its state:

```html
<div id="qs"></div>
<script>window.QS={TITLE:'SW/4 Section 5 · Fall 1893',PLAN_SEASON:'Fall 1893',RAIL:'none',WELL:false,HOUSE:'House',PRODNOW:{},CHIPS:'WOKCBP',EXTRAS:{},G:["PPDPPPPP","PDDPPPPP","PDDPPPPP","PPDDPPPP","PPPPPPPP","PPPPPPPP","PPPPPPPP","PPPPPPPP"],AC:{P:147,D:13},NOTE:{}};window.QSrender&&QSrender(QS)</script>
<script src="https://cdn.jsdelivr.net/gh/tedteske/sim-assets@quarter-section-v1.0.0/quarter-section/qs-map.min.js"></script>
```

The state and the renderer can load in either order. Pin a release tag in the URL so a game never changes mid-play.

Sources: NRCS SSURGO (Garfield County, OK047); USGS 3DEP 1/3 arc-second DEM; USGS NHD; BLM PLSS CadNSDI.
