# sim-assets

Shared, read-only assets for Ted's interactive historical simulations, served through jsDelivr.

Each game has its own folder:

- `quarter-section/` — layered map renderer for *Quarter Section* (Cherokee Outlet homestead, 1893–1910).
- `thermocline/` — layered probability map renderer for *THERMOCLINE* (Bayesian anti-submarine warfare search game).

Load a file by pinning a commit (or a release tag, if one exists):

```
https://cdn.jsdelivr.net/gh/tedteske/sim-assets@<commit-or-tag>/<game>/<file>
```

Files hold only fixed code and data. Game state stays in each player's conversation, so many people can play at once without interfering. Pin a commit or tag, never `@main`: pinned files never change once published.
