# sim-assets

Shared, read-only assets for Ted's interactive historical simulations, served through jsDelivr.

Each game has its own folder and its own release tags:

- `quarter-section/` — layered map renderer for *Quarter Section* (Cherokee Outlet homestead, 1893–1910). Tags: `quarter-section-vX.Y.Z`.

Load a file by pinning a tag:

```
https://cdn.jsdelivr.net/gh/tedteske/sim-assets@<game>-vX.Y.Z/<game>/<file>
```

Files hold only fixed code and data. Game state stays in each player's conversation, so many people can play at once without interfering. Pin tags, never `@main`: tagged files never change once published.
