# Charged nodes in two space dimensions

A bounded numerical study that repeats
[`THREE_DIMENSIONS.md`](THREE_DIMENSIONS.md) in the plane. The same energy is
solved in two space dimensions with a repulsion of finite range between
densities. Circular nodes come from a radial solver. A single node, pairs of
nodes and nodes that are too large are followed in time on a periodic grid of
the plane, without any symmetry imposed. The time evolution uses the
reference kernel of the field that the site shows live
([`apps/drops/field/kernel.js`](../../apps/drops/field/kernel.js)), once with
the numerics of this study and once with the cheaper numerics of the page.

## Result

- **The declared nodes exist in the plane.** For all six potentials a
  circular node exists at the declared frequencies without any repulsion.
  Five have 0.75 to 0.9993 of the energy of free quanta with the same
  charges; `weaker-coupling` has 1.012, as it had on the line.
- **Without a repulsion, larger is better.** The energy per charge falls
  along the whole branch on 6 of 6 potentials, until the node fills the
  domain.
- **With the repulsion, nodes get a preferred charge.** The energy per charge
  has a minimum at a finite charge on 6 of 6 branches. At every minimum
  `E = omega_1 Q_1 + omega_2 Q_2` holds to `8.5e-9`.
- **The preferred node stays one node.** Enlarged by 2 % and released, it is
  one circular lump for 400 time units.
- **Nodes fuse when close and part otherwise.** Two preferred nodes released
  2.5 radii apart join within 10 time units and stay one lump. Released 3 and
  4 radii apart they move apart. Without the repulsion a pair released 3
  radii apart merges.
- **Nodes that are too large divide.** Stretched by 2 % and released, a node
  of 1.5 or 2 preferred charges stays whole for 1200 time units. A node of 3
  divides into two equal fragments, a node of 4 into three.
- **Very large nodes are rings.** From 4.2 to 4.4 preferred charges on, the
  density at the centre is below 5 % of its peak (3 branches reach that
  charge). A ring of 6 preferred charges, stretched by 2 %, stays one ring
  for 1200 time units.
- **The numerics of the page give the same outcomes.** With 32-bit fields and
  the potential on a grid four times coarser, every run ends as with the
  numerics of the study: the same number of lumps, the same pair outcomes at
  the same times, the same number of fragments.

In the plane the model behaves as in three dimensions: a preferred size,
fusion only at close range, division of nodes that are too large. Nothing holds
two separate nodes at a distance. The numbers are in
[`artifacts/two-dimensions.json`](artifacts/two-dimensions.json). The study
has not been reviewed independently, and no second implementation reproduces
it.

## Model

The energy of the other studies in two space dimensions:

```text
E = integral( 0.5 * sum_i( |dt psi_i|^2 + |grad psi_i|^2 + m2_i |psi_i|^2 )
              - 2 lambda Re(psi_1 psi_2 psi_3)
              + 0.25 g n^2 + 0.25 h n Phi ) d2x,

n = sum_i |psi_i|^2,     (-laplace + mu^2) Phi = n.
```

In the plane `Phi(x)` is the density weighted with `K_0(mu r) / (2 pi)`,
where `r` is the distance and `K_0` the modified Bessel function. Without a
range (`mu = 0`) the potential of a point grows like the logarithm of the
distance, and a charged node has no finite energy in open space. The plane is
therefore studied with a finite range only. The term depends on the density
only, so `Q_1 = N_1 - N_3` and `Q_2 = N_2 - N_3` stay conserved. `Phi`
responds instantly; a mediator with its own dynamics is not modelled. The
term is a case assumption, not taken from the source. Its strength `h` is not
comparable with the `h` of the other studies, whose kernels differ.

The six potentials, frequencies and charge directions are those of the
charged study ([`charged-collective.json`](charged-collective.json)).

| Setting | `h` | `mu` | Time evolution |
|---|---:|---:|---|
| `no-repulsion` (control) | 0 | - | pairs only |
| `range-10` | 0.01 | 0.1 | yes |

Parameters and thresholds are in
[`two-dimensions.json`](two-dimensions.json). The setting was chosen after an
exploration: the repulsion had to be weak enough to leave bound nodes and
strong enough to put the minimum inside the scanned range.

## What is evaluated

**Circular nodes.** With `psi_i = f_i(r) exp(i omega_i t)` the equations
become ordinary differential equations on the radius. They are solved by
Newton iteration at fixed charges on the points `r_j = (j + 1/2) dx` with a
spacing of 0.125 out to 60. The radial Laplacian is in flux form, with no
flux through the centre. Beyond the last point the fields vanish and `Phi`
continues with its free decay.

**Branches.** The repulsion is switched on in 40 stages at the charge of the
declared node. The branch is followed in the charge along the ray of the two
charges, in steps of 6 %, between 0.05 and 400 declared charges, until no
solution is found, a field changes sign, the square of a frequency reaches
0.9995 of its squared mass, or the node fills 0.6 of the domain. The energy
is compared with the least energy of free quanta that carry the same two
charges. The least ratio is refined by a golden-section search.

**Rings.** Along the branch above the optimum: the least scanned charge where
the density at the centre is below 5 % of its peak.

**Time evolution.** The fields are stepped on a periodic grid of 256 by 256
cells of spacing 0.5 with a time step of 0.1, by a leapfrog with the
five-point Laplacian. `Phi` is solved at every step by a Fourier transform on
the same periodic grid. Every run is made in two variants:

| Variant | Fields | Grid of the potential |
|---|---|---|
| `study` | 64-bit | the grid of the fields |
| `page` | 32-bit | four times coarser, interpolated linearly |

A run is rejected when the energy drifts by more than `1e-3` or a charge by
more than `1e-9` (`study`) or `1e-5` (`page`). No run was rejected. Only
`inspected-stable-branch` is followed in time.

**Lumps.** Connected regions where the density is above 20 % of its peak and
that hold at least 5 % of the charge. Their charge counts what lies inside
the region.

**Node probe.** The node at the optimum with its amplitude raised by 2 %, for
400 time units: the number of lumps and the ratio of the two axes of the
lump.

**Released pair.** Two in-phase nodes of the optimal charge at rest, 2.5, 3
and 4 radii apart, for up to 500 time units. The pair parts when its
separation doubles. It has merged when a single lump remains for 100 time
units. The control is a pair of nodes without the repulsion, each with the
optimal charge of `range-10`.

**Division.** A circular node of 1.5, 2, 3, 4 and 6 optimal charges, stretched
by 2 % along one axis at fixed area, for up to 1200 time units. A run ends
when more than one lump has held for 100 time units.

## Results

The multiple is the charge in units of the declared node's charge. The radius
holds 90 % of the density. Charges of lumps and fragments are in units of the
optimal charge.

### Declared nodes without the repulsion

| Node | Charges | Energy / free quanta of the same charges | Radius |
|---|---|---:|---:|
| `inspected-stable-branch` | 6.20, 6.20 | 0.9993 | 3.625 |
| `stiffer-quartic` | 21.48, 21.48 | 0.8977 | 5.25 |
| `weaker-coupling` | 7.58, 7.58 | 1.0123 | 3.75 |
| `asymmetric-frequencies` | 5.84, 6.38 | 0.9621 | 3.625 |
| `equal-effective-mass` | 37.40, 37.40 | 0.7478 | 5.375 |
| `phase-b-mass-ratios` | 4.75, 4.06 | 0.9150 | 5.375 |

### Branches without the repulsion

| Node | Scanned multiples | Upper end | Energy / free quanta at the upper end | Radius at the upper end |
|---|---|---|---:|---:|
| `inspected-stable-branch` | 0.79-239.2 | the node fills the domain | 0.4565 | 36.75 |
| `stiffer-quartic` | 0.29-79.1 | the node fills the domain | 0.7290 | 37.125 |
| `weaker-coupling` | 0.84-268.8 | the node fills the domain | 0.5322 | 37.125 |
| `asymmetric-frequencies` | 0.79-239.2 | the node fills the domain | 0.4386 | 36.5 |
| `equal-effective-mass` | 0.12-62.6 | the node fills the domain | 0.5983 | 36.625 |
| `phase-b-mass-ratios` | 0.05-225.7 | the node fills the domain | 0.8318 | 36.75 |

The energy per charge falls to the end of every scanned branch.

### The node of least energy per charge

Setting `range-10`. The last three columns are in units of the optimal
charge.

| Node | Scanned multiples | Optimal multiple | Charges | Energy / free quanta | `omega_1`, `omega_2` | Radius | Ring from | Branch followed to | Its end |
|---|---|---:|---|---:|---|---:|---:|---:|---|
| `inspected-stable-branch` | 0.84-99.81 | 9.527 | 59.1, 59.1 | 0.7917 | 0.3959, 0.3959 | 6.5 | 4.37 | 10.48 | the node fills the domain |
| `stiffer-quartic` | 0.33-11.56 | 2.981 | 64.0, 64.0 | 0.9117 | 0.4558, 0.4558 | 7.75 | not on the branch | 3.88 | no solution |
| `weaker-coupling` | 0.89-94.16 | 8.332 | 63.1, 63.1 | 0.8452 | 0.4226, 0.4226 | 6.375 | 4.20 | 11.30 | the node fills the domain |
| `asymmetric-frequencies` | 0.79-105.80 | 9.633 | 56.3, 61.5 | 0.7603 | 0.3399, 0.4494 | 6.5 | 4.32 | 10.98 | the node fills the domain |
| `equal-effective-mass` | 0.12-7.69 | 1.906 | 71.3, 71.3 | 0.8080 | 0.4915, 0.4915 | 6.5 | not on the branch | 4.03 | no solution |
| `phase-b-mass-ratios` | 0.05-62.62 | 16.201 | 77.0, 65.8 | 0.8702 | 0.8996, 0.6397 | 11.375 | not on the branch | 3.87 | no solution |

Every minimum is interior. The three branches without a ring end near 4
optimal charges, before the centre empties.

### Dynamics of `inspected-stable-branch`

**Node probe.** One lump throughout in both variants; the ratio of its axes
stays 1.000.

**Released pairs.**

| Setting | Variant | 2.5 radii | 3 radii | 4 radii |
|---|---|---|---|---|
| `no-repulsion` (control) | `study` | one lump from 10 | one lump from 40 | neither |
| `no-repulsion` (control) | `page` | one lump from 10 | one lump from 40 | neither |
| `range-10` | `study` | one lump from 10 | parts at 90 | parts at 150 |
| `range-10` | `page` | one lump from 10 | parts at 90 | parts at 150 |

"Neither" means that the pair neither parted nor merged within 500 time
units. "One lump from 40" gives the time from which the pair is a single
lump; it then stays one for the 100 time units that count as a merger. The
pair is looked at every 10 time units. Every pair is two lumps when it is
released; at 2.5 radii it is a single lump at the first look. With the
repulsion, the distance below which a pair fuses therefore lies between 2.5
and 3 radii. The test ends once a single lump has held for 100 time units;
what the fused node does later was not followed.

**Division.**

| Charge / optimal | Ring at the start | Outcome | Lumps, `study` | Lumps, `page` |
|---:|---|---|---|---|
| 1.5 | no | stays whole | 1.40 | 1.41 |
| 2 | no | stays whole | 1.89 | 1.90 |
| 3 | no | two fragments, held at 370 | 1.33, 1.33 | 1.33, 1.33 |
| 4 | no | three fragments, held at 540 | 1.13, 1.13, 1.08 | 1.18, 1.18, 1.07 |
| 6 | yes | stays one ring | 5.62 | 5.62 |

The time is the one at which the fragments have held for 100 time units. The
fragments together hold less than the node: the rest lies outside the lumps.
The two variants agree in every outcome and time; fragment charges differ by
up to 0.05.

## Relation to the study in three dimensions

- The plane repeats the sequence found in three dimensions: nodes without a
  preferred size when nothing repels, a preferred charge with the repulsion,
  fusion at close range only, and division above a few preferred charges.
- In three dimensions the loss of the spherical shape was located by a count
  of negative directions (2.0 to 2.2 optimal charges at range 10). No count
  is made here. The stretched node stays whole at 2 optimal charges and
  divides at 3.
- The time evolution in three dimensions covers states that are symmetric
  about one axis. The plane is evolved without a symmetry, and a division
  into three fragments appears at 4 optimal charges.
- "Hollow" in three dimensions means a centre below 0.99 of the peak density;
  "ring" here means a centre below 0.05 of it. The two onsets are not
  comparable.

## Reproduce

```sh
npm run case:level-0:two-dimensions:verify
```

recomputes everything (about four minutes on six cores) and compares it with
the evidence file within a relative tolerance of `1e-6`, with an absolute
floor of the same size. `npm run case:level-0:two-dimensions` rewrites the
evidence file. The test
[`level-0-two-dimensions.test.mjs`](../../test/cases/level-0-two-dimensions.test.mjs)
checks `K_0` against tabulated values, the potential of the plane against its
equation and against `K_0` around a point, `dE = omega_1 dQ_1 + omega_2 dQ_2`
along a branch, and a circular node of the radial solver in the time
evolution with both variants; it recomputes one branch, checks that the
closest released pair starts as two lumps, and compares the stored table
with its declaration.

`npm run case:level-0:two-dimensions:drops` writes
[`apps/drops/data/field.json`](../../apps/drops/data/field.json) for the main
page of the site ([`apps/drops`](../../apps/drops/README.md)): the model and
grid of the `page` variant, the node of least energy per charge of
`inspected-stable-branch`, the frequency and radius of its circular nodes by
charge, and a few circular profiles. The page steps the same scheme on the
graphics card from the empty field, plants these nodes where the visitor
clicks, and adds filling, a wall, a tilt, tweezers and sound. Its settings can
also move the strengths of the repulsion and of the closure away from those of
this study and twist the planted nodes. It illustrates this study and adds
nothing to its evidence.

## Interpretation boundary

- A calculation in a declared model in the plane. It says how this energy
  behaves in two space dimensions, not what nature does, and it does not
  claim that the plane is the space of the source.
- An instantaneous repulsion between densities, six declared potentials, one
  strength and one range, one grid, and the declared probes and durations.
  The minimum and the division are numerical results in this model, not
  theorems.
- No stability count is made in the plane. That the preferred node keeps its
  shape rests on one probe of one potential. The ring was given a stretch
  only; perturbations that would break it into several pieces along its
  circumference were not applied.
- The time evolution covers one potential, in-phase nodes at rest and one
  stretch. Other relative phases, moving nodes, other strengths and ranges
  and finer grids were not tested. The grid is checked only by the test: the
  potential of a point within 1 %, the energy and the charges of a node
  between the two solvers within 0.3 %.
- The plane is periodic. The potential includes the images of the density in
  the neighbouring periods, at a distance of 12.8 ranges.
- The two variants share one kernel. Their agreement shows that the cheaper
  numerics do not change the outcomes; it is not an independent
  implementation.
- "No binding" means that no pair of in-phase optimal nodes stayed at a
  distance: at the tested separations a pair fuses or parts. What many nodes
  at a finite density form together was not evaluated here, and whether that
  is a collective in the source's sense is an open reading.
- The study does not establish Level-0 completion, and the canonical graph
  does not record it.
