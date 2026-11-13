# Level 0: numerical cases

This static page presents the Level-0 cases of
[`cases/level-0-oscillator`](../../cases/level-0-oscillator) in the order in
which they were asked: the triad, the static candidate that fails, the node
with rotating phases in one and in three space dimensions, what an added
repulsion changes, how large a node can get, and the open question of what an
ensemble is.

Run the repository site and open the page:

```sh
npm run dev:site
```

```text
http://127.0.0.1:8080/apps/level-zero-validation/
```

## Where the content comes from

- Every count on the page is read in the browser from four evidence tables in
  `cases/level-0-oscillator/artifacts/`: `level-zero-validation-v3.json`,
  `charged-collective.json`, `finite-range.json` and `three-dimensions.json`.
  Counts and measured values are not typed into the markup: elements with a
  `data-value` attribute are filled from a summary of the tables. The runs are
  not repeated in the browser.
- The two charts are drawn from the same tables and come with a table view.
- The scenes in `scenes/` are recorded by
  `npm run case:level-0:three-dimensions:animation`: for each scene the
  density of the fields in a plane through the symmetry axis, frame by frame.
  They are separate runs with the parameters of the evidence and add nothing
  to it.

## Files

| File | Role |
|---|---|
| `index.html` | Text and structure of the page |
| `level-zero-study.js` | Loads the tables, fills the counts, draws the charts, starts the player |
| `level-zero-model.js` | Counts and chart rows derived from the tables; geometry of the scenes. No DOM access; covered by `test/apps/level-zero-model.test.mjs` |
| `scene-player.js` | Plays a scene: a volume view that turns the plane around its axis and cuts a quarter away, a section view, a 2D fallback without WebGL |
| `scenes/index.json`, `scenes/*.frames` | One record per scene and its frames: a gzip stream of frames x rows x columns bytes, row 0 on the axis |

The page states model solutions only. No physical system is identified with a
node, and the cases have not been reviewed independently.
