# Level-1 confinement on the lattice

This case replays, with its own solvers, lattice results that the canonical
graph cites for confinement and string breaking: the force between static
charges in a gauge theory whose quanta couple to each other, the control
without that coupling, the loss of confinement at high temperature, and the
breaking of the string by pair creation. The findings and their limits are in
[`CONFINEMENT.md`](CONFINEMENT.md).

## Reproduce

Node.js 22 or newer is required.

```sh
npm run case:level-1:confinement:verify
```

recomputes every row and compares it with
[`artifacts/confinement.json`](artifacts/confinement.json) within the
tolerances declared in [`confinement.json`](confinement.json).
`npm run case:level-1:confinement` rewrites the table.

| File | Contents |
|---|---|
| [`confinement.json`](confinement.json) | Parameters, published values with their sources, tolerances |
| [`run-confinement.mjs`](run-confinement.mjs) | The runner |
| [`solver/su2.mjs`](solver/su2.mjs) | SU(2) gauge theory in four dimensions |
| [`solver/u1.mjs`](solver/u1.mjs) | Compact U(1) gauge theory in four dimensions |
| [`solver/schwinger.mjs`](solver/schwinger.mjs) | One-dimensional QED on a chain |
| [`solver/sampling.mjs`](solver/sampling.mjs) | Generator, lattice geometry, error estimates, Creutz ratios |
