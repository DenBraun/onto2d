# A repulsion of finite range

A bounded numerical study in one space dimension that follows
[`CHARGED_COLLECTIVE.md`](CHARGED_COLLECTIVE.md). There, two nodes in one
shared field merge, because the node energy is concave in its charge. A
persistent ensemble of separate nodes needs either a conserved label per node
or an energy per charge with a minimum at a finite charge. This study tests
the second: the stabilizing density term gets a finite range.

## Result

- **Nodes get a preferred size.** With the repulsion, the energy per charge
  has a minimum at a finite charge on 17 of 18 branches (six declared
  potentials, three ranges). Without it, it has none on all six: it falls as
  far as the branch can be followed, where the node is a wide flat droplet.
  At every minimum `E = omega_1 Q_1 + omega_2 Q_2` holds to `1.4e-8`, as
  `dE/dQ_a = omega_a` requires.
- **The node at the minimum is stable.** Its second variation has no negative
  direction and `E''(Q)` is positive definite, so the count of Grillakis,
  Shatah and Strauss holds with `n(H) = p(d'') = 0`. None of the seven probes
  of the charged study departs within 300 time units.
- **Nodes stop merging.** Two nodes of the optimal charge released four radii
  apart move apart in 17 of 17 cases; without the repulsion the same pairs
  merge in 6 of 6. A lump of three optimal charges breaks into two to five
  fragments in all 12 cases where such a lump could be computed.
- **They do not bind.** The overlap energy of two nodes is repulsive at every
  distance where the repulsion reaches further than the envelopes (15 of 17).
  Where the envelopes reach further (2 of 17), a weak attraction appears from
  8 and from 12 radii. It is at most `3.1e-6` of the pair energy, against
  `4e-4` required for a bound pair in the charged study.
- **Walls hold them.** Between walls six node radii from the centre, two nodes
  form a stationary pair in 17 of 17 cases. No probe moves it within 600 time
  units, and it has 0.005 to 3.4 % more energy than two free nodes. Without the
  repulsion, pairs released between such walls merge in 6 of 6.

In this model the shared field can carry separate nodes of one preferred
size, so the merging that ended the charged study is removed. Nothing binds
them yet: an ensemble forms only where something holds the nodes together
from outside, here the walls. The numbers are in
[`artifacts/finite-range.json`](artifacts/finite-range.json). The study has
not been reviewed independently, and no second implementation reproduces it.

## Why this mechanism

The two candidates were a conserved label per node and an energy per charge
with a minimum. The label is what the source writes for the ensemble: one
field `Psi_a` per node, coupled by terms `V_ab`
(`topology-of-arising.pdf`, page 30, Eq. 53). The own-field control of the
charged study already shows that such pairs persist. But the label is put in
by hand, one field per node, and does not say where the members of an
ensemble come from. A minimum of the energy per charge is a property of one
shared functional with identical members, and it has known instances: nuclei
(surface energy against Coulomb repulsion) and colloids with a short-range
attraction and a screened repulsion. It is also cheap to falsify in one
dimension. So this study tests the minimum.

## Model

The energy of the charged study with one added term:

```text
E = integral( 0.5 * sum_i( |dt psi_i|^2 + |dx psi_i|^2 + m2_i |psi_i|^2 )
              - 2 lambda Re(psi_1 psi_2 psi_3)
              + 0.25 g n^2 + 0.25 h n Phi ) dx,

n = sum_i |psi_i|^2,     (-dxx + mu^2) Phi = mu^2 n.
```

`Phi` is the density smoothed with the kernel `(mu / 2) exp(-mu |x - y|)`,
whose integral is one. The new term is therefore
`0.25 h integral n(x) K(x - y) n(y)`: a repulsion of strength `h` and range
`1 / mu`. It depends on the density only, so the phase rotations of the
charged study remain symmetries and `Q_1 = N_1 - N_3`, `Q_2 = N_2 - N_3` stay
conserved. The field `Phi` responds instantly; a mediator with its own
dynamics is not modelled. The term is a case assumption, not taken from the
source.

The six potentials, their frequencies and their charge directions are the
qualified nodes of the charged study and its stable control
([`charged-collective.json`](charged-collective.json)). The settings are
`h = 1` with ranges `1 / mu` of 20, 10 and 3.3, and `h = 0` as the control.
Parameters and thresholds are in [`finite-range.json`](finite-range.json). The
settings were chosen after an exploration in which a stronger repulsion
(`h = 2` at `g = 1.6`) left no bound node at all.

## What is evaluated

**Branches.** From each declared node, the charge is moved along the ray of
its two charges without the repulsion to three times the node charge. There
the repulsion is switched on at fixed charge. The branch is then followed in
the charge, in steps of 4 %, until no node exists, the node develops a dip at
its centre ("two-humped"), a frequency reaches its mass, or the node fills
the domain. The energy is compared with the least energy of free quanta that
carry the same two charges (particle numbers are not conserved, see below).
The least ratio on the branch is refined by a golden-section search. At that
optimum the counts `n(H)` and the near-zero directions are computed. The
repulsion is non-local, so its perturbation is carried as a fourth variable
per point, and the count is checked against the dense second variation in the
test. `E''(Q)` comes from central differences at fixed charges.

**Node probes.** The node at the optimum and six perturbations of 2 % of the
amplitude, as in the charged study, evolved for 300 time units. A probe
departs when the peak density or the radius leaves a factor-two band.

**Overlap.** `V(d) = G[two nodes at d] - 2 G[node]` with
`G = E - omega_1 Q_1 - omega_2 Q_2`, from the superposed nodes, at 2 to 16
radii and relative to the pair energy. It is compared with the decay rate of
the slowest envelope, `min_i sqrt(m2_i - omega_i^2)`, over `mu`.

**Released pair.** Two in-phase nodes of the optimal charge, four radii
apart, at rest, for up to 600 time units. The pair separates when its
separation doubles and merges when one lump remains or the separation halves.
The control is a pair of nodes without the repulsion, each with the optimal
charge of range 10.

**Fission.** The node of three optimal charges without the repulsion,
slightly tilted (`1e-3`), evolved with the repulsion for 300 time units. The
fragments are the density lumps above 20 % of the peak that hold at least 5 %
of the charge. Where the node of three optimal charges cannot be computed,
the test is not made.

**Pair between walls.** Two optimal nodes between walls at six node radii
from the centre: the stationary state at twice the charge, its counts, and
the five pair probes of the charged study (amplitude moved between the
halves, two relative phases, stretch, unperturbed) for 600 time units. The
control is not solved for, because two attracting nodes are not near any
stationary pair: the pair of the released-pair test is released between walls
at six of its radii.

## Results

### Declared nodes against free quanta

Particle numbers `N_i` are not conserved, only the two charges are. The
threshold for decay into radiation is therefore the least energy of free
quanta carrying the same two charges, the minimum over `N_3 = t` of
`sum_i sqrt(m2_i) |N_i|` with `N_1 = Q_1 + t`, `N_2 = Q_2 + t`. With equal
masses and equal charges it is `m Q`: a node can lose its charge to
anti-quanta of the third field alone.

| Node | Energy | Charges | Energy / free quanta of the same charges |
|---|---:|---|---:|
| `inspected-stable-branch` (control) | 0.5935 | 0.5943, 0.5943 | 0.9986 |
| `stiffer-quartic` | 0.8478 | 0.8765, 0.8765 | 0.9672 |
| `weaker-coupling` | 0.7294 | 0.7245, 0.7245 | 1.0069 |
| `asymmetric-frequencies` | 0.5900 | 0.5629, 0.6133 | 0.9621 |
| `equal-effective-mass` | 1.2166 | 1.1569, 1.1569 | 0.8644 |
| `phase-b-mass-ratios` | 0.4446 | 0.2927, 0.2481 | 0.9169 |

`weaker-coupling` has more energy than radiation with the same charges. The
count makes it stable against small perturbations only. The "Energy / free
quanta" column of the charged study compares with the same particle numbers
instead, and is lower.

### Branches with the repulsion

The multiple is the charge in units of the declared node's charge; the
radius holds 90 % of the density.

| Node | Setting | Scanned multiples | Upper end | Optimum | Optimal multiple | Energy / free quanta | `omega_1` | Radius | `n(H)` | Least eigenvalue of `E''(Q)` | Stable by the count |
|---|---|---|---|---|---:|---:|---:|---:|---:|---:|---|
| `inspected-stable-branch` (control) | range-20 | 0.89-11.84 | two-humped | interior | 6.25 | 0.7432 | 0.3716 | 4.13 | 0 | 2.1e-2 | yes |
| `inspected-stable-branch` (control) | range-10 | 0.96-10.12 | two-humped | interior | 5.22 | 0.8226 | 0.4113 | 3.63 | 0 | 2.6e-2 | yes |
| `inspected-stable-branch` (control) | range-3.3 | 1.13-6.08 | two-humped | interior | 4.50 | 0.9356 | 0.4678 | 4.13 | 0 | 1.6e-2 | yes |
| `stiffer-quartic` | range-20 | 0.70-6.84 | two-humped | interior | 4.06 | 0.8792 | 0.4396 | 4.88 | 0 | 1.5e-2 | yes |
| `stiffer-quartic` | range-10 | 0.76-5.62 | two-humped | interior | 3.29 | 0.9263 | 0.4632 | 4.38 | 0 | 1.8e-2 | yes |
| `stiffer-quartic` | range-3.3 | 0.96-3.65 | two-humped | interior | 3.07 | 0.9910 | 0.4955 | 5.63 | 0 | 6.0e-3 | yes |
| `weaker-coupling` | range-20 | 0.96-11.84 | two-humped | interior | 5.81 | 0.8017 | 0.4009 | 4.00 | 0 | 1.8e-2 | yes |
| `weaker-coupling` | range-10 | 1.00-9.73 | two-humped | interior | 4.75 | 0.8771 | 0.4385 | 3.63 | 0 | 2.2e-2 | yes |
| `weaker-coupling` | range-3.3 | 1.27-5.62 | two-humped | interior | 3.89 | 0.9802 | 0.4901 | 4.25 | 0 | 1.4e-2 | yes |
| `asymmetric-frequencies` | range-20 | 0.73-11.84 | two-humped | interior | 6.29 | 0.7147 | 0.3217 | 4.13 | 0 | 2.1e-2 | yes |
| `asymmetric-frequencies` | range-10 | 0.89-10.12 | two-humped | interior | 5.26 | 0.7911 | 0.3549 | 3.63 | 0 | 2.6e-2 | yes |
| `asymmetric-frequencies` | range-3.3 | 1.04-6.08 | two-humped | interior | 4.53 | 0.9000 | 0.3986 | 4.13 | 0 | 1.6e-2 | yes |
| `equal-effective-mass` | range-20 | 0.41-7.11 | two-humped | interior | 3.95 | 0.7744 | 0.4710 | 4.13 | 0 | 1.5e-2 | yes |
| `equal-effective-mass` | range-10 | 0.42-5.84 | two-humped | interior | 3.20 | 0.8297 | 0.5047 | 3.63 | 0 | 1.9e-2 | yes |
| `equal-effective-mass` | range-3.3 | 0.47-3.51 | two-humped | interior | 2.67 | 0.9131 | 0.5554 | 4.00 | 0 | 1.3e-2 | yes |
| `phase-b-mass-ratios` | range-20 | 0.10-13.85 | two-humped | interior | 9.89 | 0.8611 | 0.8940 | 7.00 | 0 | 7.4e-3 | yes |
| `phase-b-mass-ratios` | range-10 | 0.10-10.95 | two-humped | interior | 8.10 | 0.8717 | 0.9031 | 6.38 | 0 | 8.8e-3 | yes |
| `phase-b-mass-ratios` | range-3.3 | 0.10-7.11 | two-humped | at the end | 7.11 | 0.8859 | 0.9103 | 7.63 | 0 | 1.1e-3 | not evaluated |

The upper end is always the dip at the centre: past it, the node starts to
split. On `phase-b-mass-ratios` at range 3.3 the dip comes before the
minimum. Every optimum has one near-zero direction in the real sector
(translation) and two in the phase sector (the two phase rotations).

### Branches without the repulsion

| Node | Scanned multiples | Upper end | Energy / free quanta at the upper end | Radius at the upper end |
|---|---|---|---:|---:|
| `inspected-stable-branch` (control) | 0.86-15.58 | no-solution | 0.4667 | 14.13 |
| `stiffer-quartic` | 0.68-13.32 | no-solution | 0.7318 | 15.38 |
| `weaker-coupling` | 0.89-17.52 | no-solution | 0.5402 | 14.25 |
| `asymmetric-frequencies` | 0.33-15.58 | no-solution | 0.4491 | 14.00 |
| `equal-effective-mass` | 0.39-12.31 | no-solution | 0.6045 | 13.38 |
| `phase-b-mass-ratios` | 0.10-50.53 | domain | 0.8298 | 29.50 |

The energy per charge falls along the whole scanned branch. At the upper end
the node is a flat droplet. Its second variation has a second near-zero real
direction, the width of the droplet, next to the translation. With a nearly
free width the Newton iteration at fixed charge stops converging, which is
what `no-solution` records here. It is a limit of the method: nothing
indicates that the droplet itself ends.

### Dynamics at the optimum

The overlap is relative to the pair energy. "Decay / `mu`" above one means
that the repulsion reaches further than the envelopes.

| Node | Setting | Departed probes | Overlap at 4 radii | Least overlap (at radii) | Decay / `mu` | Released pair | Fragments of a lump of 3 optimal charges | Pair between walls: excess energy | Pair between walls: departed probes |
|---|---|---:|---:|---:|---:|---|---|---:|---:|
| `inspected-stable-branch` (control) | range-20 | 0 of 7 | 8.8e-2 | 7.4e-3 (16) | 13.38 | separates at 59 | no lump without the repulsion | 3.444 % | 0 of 5 |
| `inspected-stable-branch` (control) | range-10 | 0 of 7 | 5.7e-2 | 7.4e-4 (16) | 5.69 | separates at 49.5 | no lump without the repulsion | 1.356 % | 0 of 5 |
| `inspected-stable-branch` (control) | range-3.3 | 0 of 7 | 4.2e-3 | 1.6e-9 (16) | 1.18 | separates at 127 | 4: 0.97, 0.44, 0.38, 1.21 | 0.022 % | 0 of 5 |
| `stiffer-quartic` | range-20 | 0 of 7 | 4.0e-2 | 2.1e-3 (16) | 9.53 | separates at 87.5 | 2: 1.50, 1.50 | 1.387 % | 0 of 5 |
| `stiffer-quartic` | range-10 | 0 of 7 | 2.5e-2 | 1.3e-4 (16) | 3.77 | separates at 77 | 2: 1.50, 1.50 | 0.475 % | 0 of 5 |
| `stiffer-quartic` | range-3.3 | 0 of 7 | 1.9e-3 | -3.1e-6 (8) | 0.44 | separates at 326 | 3: 1.25, 0.51, 1.24 | 0.005 % | 0 of 5 |
| `weaker-coupling` | range-20 | 0 of 7 | 7.8e-2 | 7.1e-3 (16) | 11.95 | separates at 60.5 | no lump without the repulsion | 3.193 % | 0 of 5 |
| `weaker-coupling` | range-10 | 0 of 7 | 5.0e-2 | 6.4e-4 (16) | 4.80 | separates at 52 | 4: 0.53, 0.89, 0.92, 0.56 | 1.186 % | 0 of 5 |
| `weaker-coupling` | range-3.3 | 0 of 7 | 4.0e-3 | -1.3e-7 (12) | 0.66 | separates at 144.5 | 4: 0.71, 0.77, 0.93, 0.59 | 0.024 % | 0 of 5 |
| `asymmetric-frequencies` | range-20 | 0 of 7 | 8.8e-2 | 7.4e-3 (16) | 13.43 | separates at 59 | no lump without the repulsion | 3.445 % | 0 of 5 |
| `asymmetric-frequencies` | range-10 | 0 of 7 | 5.7e-2 | 7.4e-4 (16) | 5.72 | separates at 49.5 | no lump without the repulsion | 1.356 % | 0 of 5 |
| `asymmetric-frequencies` | range-3.3 | 0 of 7 | 4.2e-3 | 1.6e-9 (16) | 1.20 | separates at 127 | 5: 0.41, 0.77, 0.67, 0.75, 0.41 | 0.021 % | 0 of 5 |
| `equal-effective-mass` | range-20 | 0 of 7 | 5.7e-2 | 4.8e-3 (16) | 15.39 | separates at 68.5 | 2: 1.50, 1.50 | 2.274 % | 0 of 5 |
| `equal-effective-mass` | range-10 | 0 of 7 | 4.0e-2 | 5.2e-4 (16) | 6.79 | separates at 56.5 | 2: 1.50, 1.50 | 0.940 % | 0 of 5 |
| `equal-effective-mass` | range-3.3 | 0 of 7 | 3.6e-3 | 2.2e-9 (16) | 1.65 | separates at 132.5 | 3: 1.30, 0.42, 1.29 | 0.015 % | 0 of 5 |
| `phase-b-mass-ratios` | range-20 | 0 of 7 | 6.9e-3 | 1.0e-4 (16) | 8.96 | separates at 235 | 2: 1.50, 1.50 | 0.161 % | 0 of 5 |
| `phase-b-mass-ratios` | range-10 | 0 of 7 | 3.8e-3 | 1.8e-6 (16) | 4.29 | separates at 231.5 | 2: 1.50, 1.50 | 0.037 % | 0 of 5 |

The lump of three optimal charges without the repulsion could not be
computed on five branches: it lies at or beyond the charge where the
iteration for the flat droplet stops converging (previous table). The fission
test is missing there. The fragments are the charges of the lumps in units of
the optimal charge. In `weaker-coupling` at range 10, 3.4 % of the charge
leaves as radiation.

Between walls, every pair has no negative direction beyond the tolerance of
`1e-3`. Inside it lie four phase directions (two common, two relative
rotations) and up to two real ones (the two translations, which the walls
barely restrain at range 3.3). The count therefore says no more than that no
direction is clearly negative; the probes are the evidence of persistence.

### Controls without the repulsion

| Node | Released pair | Released pair between walls |
|---|---|---|
| `inspected-stable-branch` (control) | merges at 85 | merges at 85 (walls at 32.25) |
| `stiffer-quartic` | merges at 64.5 | merges at 64.5 (walls at 28.50) |
| `weaker-coupling` | merges at 47 | merges at 47 (walls at 27.75) |
| `asymmetric-frequencies` | merges at 85.5 | merges at 85.5 (walls at 32.25) |
| `equal-effective-mass` | merges at 44 | merges at 44 (walls at 25.50) |
| `phase-b-mass-ratios` | merges at 160 | merges at 160 (walls at 37.50) |

The walls change nothing here: the pairs merge at the same times as on the
open line.

## Relation to published work

The mechanism is known in other model classes, and the study adds no new kind
of object:

- An energy per particle with a minimum at a finite size, from a short-range
  attraction and a longer-range screened repulsion, is shown for classical
  colloids in three dimensions by F. Sciortino, S. Mossa, E. Zaccarelli,
  P. Tartaglia, Phys. Rev. Lett. 93 (2004) 055701 (arXiv:cond-mat/0312161).
  The minimum comes from a numerical ground-state search and is clear for one
  of the reported parameter sets. The clusters then form a cluster fluid at
  finite density, not a bound object: the finite density does what the walls
  do here.
- Q-balls coupled to a massive vector field, whose repulsion has the finite
  range of the vector mass, are computed by J. Heeck, A. Rajaraman, R. Riley,
  C. B. Verhaaren, JHEP 10 (2021) 103 (arXiv:2107.10280). There
  `dE/domega = omega dQ/domega` is derived for a nonzero vector mass, and
  `E / (m Q)` has a minimum at a finite radius in one of the plotted cases,
  which the text does not discuss. Stability against fission into smaller
  Q-balls is named as open, and pairs of Q-balls are not studied.
- The repulsion between the optimal nodes and the absence of binding
  correspond to nuclei, which repel each other and form matter only together
  with a neutralizing background. This comparison is an analogy, not a
  result of this study.

Both papers were read in full on arXiv. Their references, including the
gauged Q-balls without a vector mass, were not.

## Reproduce

```sh
npm run case:level-0:finite-range:verify
```

recomputes everything (about a minute on eight cores) and compares it with the evidence
file within a relative tolerance of `1e-6`, with an absolute floor of the same
size: the overlap energies below about `1e-6` are compared only to that floor.
`npm run case:level-0:finite-range` rewrites the evidence file. The test
[`level-0-finite-range.test.mjs`](../../test/cases/level-0-finite-range.test.mjs)
checks the solver against the stored nodes of the charged study, the
free-quanta threshold against a brute-force minimum, and the bordered count
against a dense second variation, and it recomputes one branch.

## Interpretation boundary

- One space dimension, an instantaneous repulsion, the six declared
  potentials, `h = 1` and three ranges, and the declared probes and
  durations. The minimum and its stability are numerical results in this
  model, not theorems.
- Three dimensions are computed in
  [`THREE_DIMENSIONS.md`](THREE_DIMENSIONS.md), where the minimum survives.
  Two dimensions, a mediator that has its own dynamics, and other strengths
  were not tested. At `h = 2` and `g = 1.6` no node stays bound.
- "No binding" means no bound pair of two in-phase nodes at the scanned
  distances. Other relative phases, more than two nodes and bound chains were
  not searched.
- The fission test covers 12 of the 17 optima. The pair between walls is one
  wall distance and two nodes.
- The study does not establish Level-0 completion. An ensemble in the
  source's sense, a whole made stable by coupling between its members, would
  need an attraction between nodes that reaches further than their
  repulsion, or a confining condition. Neither is part of this model.
