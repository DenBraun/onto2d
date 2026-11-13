# Charged nodes and their collectives

A bounded numerical study of the Level-0 completion in one space dimension:
does the triad energy carry a stable localized node, and do two such nodes in
one shared field form a persistent ensemble?

## Result

- **A stable node exists.** Five of six declared rotating-phase nodes pass
  every gate: they are localized, stationary, stable by the charge-constrained
  count and stay in their band under six perturbations. The earlier static
  pulses of this case remain rejected; stability comes from the conserved
  charges of the rotating phases and from the quartic term.
- **No ensemble of two nodes persists.** Of 14 stationary two-node states in
  the shared field, every one leaves its band under at least one probe. Two
  nodes merge into one larger node and release 12 to 18 % of their energy.
- **Larger nodes do not help.** At two and three times the charge the nodes
  stay stable; at four times one of three does, and the other two are marginal.
  The driving force of the exchange falls by orders of magnitude, but the
  nodes decouple as they grow. None of the 7 evaluated pairs is a collective.
- **The shared field is the cause.** With one field triplet per node the same
  pairs persist in 5 of 5 cases.

The numbers are in [`artifacts/charged-collective.json`](artifacts/charged-collective.json).
The study is bounded to the declared one-dimensional model, parameters and
probes. It does not establish Level-0 completion, and it has not been
reviewed independently.

## Model

Three complex fields with the energy

```text
E = integral( 0.5 * sum_i( |dt psi_i|^2 + |dx psi_i|^2 + m2_i |psi_i|^2 )
              - 2 lambda Re(psi_1 psi_2 psi_3)
              + 0.25 g ( sum_i |psi_i|^2 )^2 ) dx
```

on `[-L, L]` with homogeneous Dirichlet boundaries. The source is
`topology-of-arising.pdf`, bound through [`source-lock.json`](source-lock.json).
The quartic term, the mass-squared values and the frequencies are case
assumptions; the cubic term alone is unbounded below
([`PHASE_C_PREFLIGHT.md`](PHASE_C_PREFLIGHT.md)). Every declared potential
satisfies `27 min(m2) g - 8 lambda^2 >= 0`, so the vacuum is the global
minimum.

A node is `psi_i = f_i(x) exp(i omega_i t)` with real even envelopes and
`omega_1 + omega_2 + omega_3 = 0`. The energy is invariant under phase
rotations whose angles sum to zero, so `Q_1 = N_1 - N_3` and `Q_2 = N_2 - N_3`
are conserved, with `N_i = integral Im(conj(psi_i) dt psi_i) dx`. The carrier
wave numbers of the Phase-B triad are not used: every envelope has `k = 0`.

Parameters and thresholds are in [`charged-collective.json`](charged-collective.json).

## What is evaluated

**Nodes.** A node is qualified when the vacuum bound, frequency balance and
evanescence hold, its concentration and charge are non-trivial, it does not
change on a wider domain, the count `n(H) = p(d'')` holds, and neither the
unperturbed state nor any of six perturbed states (2 % of the amplitude)
leaves a factor-two band of peak density and radius within 300 time units, at
three resolutions. `n(H)` is the number of negative directions of the second
variation, `p(d'')` the number of positive directions of the charge response
`-dQ/domega`.

**Two nodes in one field.** Two copies of a node are combined with relative
signs per component: `in_phase (+,+,+)`, `mixed (-,-,+)`, `locked_one (-,+,-)`
and `locked_two (+,-,-)`. Stationary two-node states are solved free and in a
box, then evolved under five probes for 600 time units. A state persists when
no probe changes the separation, the peak density or the charge balance of
the halves beyond its band.

**Merging.** Two in-phase nodes are released and merge. The node of twice the
charge on the same branch is solved and judged by the node gates.

**Larger nodes.** Nodes of 2, 3, 4 and 6 times the charge, their free `mixed`
pair, and the same probes for 1500 time units. A pair is a collective when it
does not follow the walls, each half is one node, its binding is at least
`4e-4` of the pair energy and no probe departs.

**Own-field control.** Two triplets, one per node, each with its own triad
term; the quartic term contains the total density of both.

## Results

### Nodes

| Node | `m2` | `lambda` | `g` | `omega` | Energy | Energy / free quanta | `n(H)` | `p(d'')` | Departed probes | Worst excursion | Status |
|---|---|---:|---:|---|---:|---:|---:|---:|---:|---:|---|
| `inspected-stable-branch` (control) | 1, 1, 1 | 2 | 1.3 | 0.4, 0.4, -0.8 | 0.5935 | 0.816 | 1 | 1 | 0 of 7 | 1.187 | qualified |
| `inspected-unstable-branch` (control) | 1, 1, 1 | 2 | 1.3 | 0.49, 0.49, -0.98 | 0.5464 | 0.954 | 1 | 0 | 7 of 7 | 2.015 | rejected (count, persistence, probes) |
| `stiffer-quartic` | 1, 1, 1 | 2 | 1.6 | 0.4, 0.4, -0.8 | 0.8478 | 0.781 | 1 | 1 | 0 of 7 | 1.073 | qualified |
| `weaker-coupling` | 1, 1, 1 | 1.8 | 1.1 | 0.42, 0.42, -0.84 | 0.7294 | 0.836 | 1 | 1 | 0 of 7 | 1.206 | qualified |
| `asymmetric-frequencies` | 1, 1, 1 | 2 | 1.3 | 0.34, 0.46, -0.8 | 0.5900 | 0.819 | 1 | 1 | 0 of 7 | 1.182 | qualified |
| `equal-effective-mass` | 1, 1, 1.48 | 2 | 1.3 | 0.4, 0.4, -0.8 | 1.2166 | 0.712 | 1 | 1 | 0 of 7 | 1.060 | qualified |
| `phase-b-mass-ratios` | 1, 0.6, 3.2 | 2 | 2.5 | 0.9, 0.65, -1.55 | 0.4446 | 0.914 | 1 | 1 | 0 of 7 | 1.048 | qualified |
| `near-threshold` | 1, 1, 1 | 2 | 1.6 | 0.48, 0.48, -0.96 | 0.5880 | 0.922 | 1 | 1 | 3 of 7 | 2.009 | rejected (probes) |

The two controls were inspected before the other six were chosen and are not
counted.

The column "Energy / free quanta" compares a node with free quanta of the same
particle numbers `N_i`. These numbers are not conserved, only the two charges
are, so the threshold for decay into radiation is the least energy of free
quanta that carry the same two charges. Against it the qualified nodes stand
at 0.967 (`stiffer-quartic`), 1.007 (`weaker-coupling`), 0.962
(`asymmetric-frequencies`), 0.864 (`equal-effective-mass`) and 0.917
(`phase-b-mass-ratios`), and the stable control at 0.999
([`FINITE_RANGE.md`](FINITE_RANGE.md), table of declared nodes).
`weaker-coupling` has more energy than radiation of the same charges: the
count makes it stable against small perturbations only. `phase-b-mass-ratios` has the mass-squared ratios `5 : 3 : 16` of the
admitted Phase-B triad; its frequencies are not derived from Phase B.

On `near-threshold` the count passes and three perturbed states leave the
band. The count guarantees stability against arbitrarily small perturbations,
so the two are compatible if the basin is narrower than the declared 2 %
close to the frequency where the charge response changes sign.

### Two nodes in one field

Ratio of the measured to the predicted first displacement of two nodes
released four radii apart, from the overlap potential
`V(d) = G[two nodes at d] - 2 G[node]`, `G = E - sum_i omega_i N_i`. A dash
marks a predicted displacement below the resolution.

| Node | `in_phase` | `mixed` | `locked_one` | `locked_two` |
|---|---:|---:|---:|---:|
| `inspected-stable-branch` (control) | 1.40 | - | 1.01 | 1.01 |
| `stiffer-quartic` | 1.45 | - | 1.02 | 1.02 |
| `weaker-coupling` | 1.34 | - | 1.04 | 1.04 |
| `asymmetric-frequencies` | 1.40 | - | 0.99 | 1.03 |
| `equal-effective-mass` | 1.45 | 0.82 | 0.89 | 0.89 |
| `phase-b-mass-ratios` | 0.91 | - | - | - |

Stationary two-node states and the earliest departure of a probe. "None"
means that no stationary state exists.

| Node | Free `mixed` | Free `locked_one` | Free `locked_two` | Boxed `locked_one` | Boxed `locked_two` |
|---|---|---|---|---|---|
| `inspected-stable-branch` (control) | departs at 19 | none | none | departs at 73 | departs at 73 |
| `stiffer-quartic` | departs at 36.5 | none | none | departs at 157.5 | departs at 157.5 |
| `weaker-coupling` | departs at 17.5 | none | none | departs at 59 | departs at 59 |
| `asymmetric-frequencies` | departs at 18.5 | none | none | departs at 75.5 | departs at 73 |
| `equal-effective-mass` | none | none | none | departs at 144.5 | departs at 144.5 |
| `phase-b-mass-ratios` | none | departs at 294.5 | none | departs at 200.5 | departs at 253 |

Every first departure is through the probe that moves amplitude from one half
to the other.

### Merging

| Node | Energy released | Merge time | Larger node | Share kept in the lump | Concavity, larger / node | Exchange time, node -> larger |
|---|---:|---:|---|---:|---:|---|
| `inspected-stable-branch` (control) | 21.4 % | 19 | qualified | 0.896 | 0.119 | 39 -> none in 1500 |
| `stiffer-quartic` | 11.6 % | 22 | qualified | 0.765 | 0.078 | 63.5 -> 170 |
| `weaker-coupling` | 17.7 % | 23 | qualified | 0.871 | 0.149 | 33.5 -> 585.5 |
| `equal-effective-mass` | 14.9 % | 19 | qualified | 0.787 | 0.070 | no pair -> no pair |

Two in-phase nodes merge within 23 time units in every case. The share is
the lowest fraction of the charge within two node radii of the centre after
time 100. The concavity is the magnitude of the negative eigenvalue of
`E''(Q)`. The exchange time is the departure of the free `mixed` pair under a
relative-phase probe.

### Larger nodes

| Potential | Charge | Node | Concavity | Energy released | Two-node state | Separation | Binding | Earliest departure |
|---|---:|---|---:|---:|---|---:|---:|---|
| `inspected-stable-branch` (control) | 2 | qualified | 6.88e-2 | 21.4 % | persists-unbound | 18.497 | -3.88e-7 | none |
| `inspected-stable-branch` (control) | 3 | qualified | 7.02e-3 | 33.1 % | persists-unbound | 22.059 | -6.82e-8 | none |
| `inspected-stable-branch` (control) | 4 | qualified | 9.68e-4 | 39.3 % | persists-unbound | 24.274 | -4.63e-8 | none |
| `inspected-stable-branch` (control) | 6 | marginal | 2.12e-5 | 45.6 % | not-evaluated | n/a | n/a | n/a |
| `stiffer-quartic` | 2 | qualified | 1.06e-2 | 11.6 % | departs | 14.547 | -1.45e-4 | 169.5 (relative phase) |
| `stiffer-quartic` | 3 | qualified | 1.13e-3 | 16.5 % | departs | 17.204 | -9.23e-5 | 228 (relative phase) |
| `stiffer-quartic` | 4 | marginal | 1.28e-4 | 19.0 % | not-evaluated | n/a | n/a | n/a |
| `stiffer-quartic` | 6 | unavailable | 1.64e-6 | 21.5 % | not-evaluated | n/a | n/a | n/a |
| `weaker-coupling` | 2 | qualified | 6.22e-2 | 17.7 % | departs | 15.359 | -8.95e-6 | 516.5 (amplitude) |
| `weaker-coupling` | 3 | qualified | 8.55e-3 | 27.9 % | departs | 18.284 | -2.24e-6 | 1162.5 (relative phase) |
| `weaker-coupling` | 4 | qualified | 1.48e-3 | 33.4 % | departs | 20.278 | -1.50e-6 | 1449 (relative phase) |
| `weaker-coupling` | 6 | marginal | 5.21e-5 | 39.0 % | not-evaluated | n/a | n/a | n/a |
| `equal-effective-mass` | 2 | qualified | 8.05e-3 | 14.9 % | no-stationary-state | n/a | n/a | n/a |
| `equal-effective-mass` | 3 | qualified | 7.71e-4 | 20.8 % | no-stationary-state | n/a | n/a | n/a |
| `equal-effective-mass` | 4 | marginal | 7.89e-5 | 23.9 % | not-evaluated | n/a | n/a | n/a |
| `equal-effective-mass` | 6 | unavailable | 8.17e-7 | 26.9 % | not-evaluated | n/a | n/a | n/a |

A marginal node has lost its negative direction to a soft size mode inside
the kernel tolerance: the node approaches a uniform droplet. Pairs are
evaluated only for qualified nodes. The pairs of the control persist with a
binding below `4e-7`: they are two nodes that no longer interact, not a bound
state.

### Own-field control

| Node | Own-field pair | Separation | Largest charge transfer | Same pair in the shared field |
|---|---|---:|---:|---|
| `inspected-stable-branch` (control) | persistent | 10.800 | 5.44e-3 | departs at 73 and 73 |
| `stiffer-quartic` | persistent | 12.697 | 3.66e-4 | departs at 157.5 and 157.5 |
| `weaker-coupling` | persistent | 10.810 | 8.01e-3 | departs at 59 and 59 |
| `asymmetric-frequencies` | persistent | 10.796 | 5.17e-3 | departs at 75.5 and 73 |
| `equal-effective-mass` | persistent | 11.195 | 3.48e-4 | departs at 144.5 and 144.5 |
| `phase-b-mass-ratios` | persistent | 17.028 | 1.86e-4 | departs at 200.5 and 253 |

## Why the pairs do not persist

The node energy obeys `dE/dQ_a = omega_a`. A node with one negative direction
of the second variation is stable by the count exactly when its charge
response `dQ/domega` has one negative direction, which is the same as `E(Q)`
being concave along that direction. For two nodes that share the charge `2Q`
and exchange `q` along it,

```text
E(Q + q) + E(Q - q) = 2 E(Q) + q E''(Q) q + ... < 2 E(Q),
```

so equal sharing is an energy maximum along the exchange direction: charge
flows from the smaller node to the larger one, and merging releases energy.
The condition that makes one node stable makes an ensemble of nodes in the
same field unstable; in the Q-ball literature the same inequality is the
stability of one soliton against fission. Growth weakens the concavity (one-dimensional nodes
approach a droplet whose surface does not grow with the charge), and the
overlap that carries the exchange falls with it; the sign does not change.

A persistent ensemble of separate nodes therefore needs something this model
does not contain: an energy per charge with a minimum at a finite charge, so
that two nodes cost less than one merged node, or a conserved label per node
(the own-field control). Two candidates often named for this do not provide
it in the works read (next section): a long-range repulsion between the
charges, whose published maximal charge is disputed, and a topological
charge, which fixes the total charge and lets solitons merge into one object.
A repulsion of finite range does give the energy per charge a minimum in this
model; what follows from it is in [`FINITE_RANGE.md`](FINITE_RANGE.md).

## Relation to published work

The nodes are non-topological solitons of the Q-ball type with two conserved
charges, and the study reproduces known properties of that class rather than
new ones:

- existence and the role of the conserved charge: R. Friedberg, T. D. Lee,
  A. Sirlin, Phys. Rev. D 13 (1976) 2739; S. Coleman, Nucl. Phys. B 262
  (1985) 263;
- the count `n(H) = p(d'')`: N. G. Vakhitov, A. A. Kolokolov, Radiophys.
  Quantum Electron. 16 (1973) 783; M. Grillakis, J. Shatah, W. Strauss,
  J. Funct. Anal. 74 (1987) 160 and 94 (1990) 308;
- phase-dependent forces, charge exchange and merging of two solitons:
  R. A. Battye, P. M. Sutcliffe, Nucl. Phys. B 590 (2000) 329;
- a maximal charge from a long-range gauge repulsion is claimed by K. Lee,
  J. A. Stein-Schabes, R. Watkins, L. M. Widrow, Phys. Rev. D 39 (1989) 1665,
  and rejected by I. E. Gulamov, E. Ya. Nugaev, M. N. Smolyakov, Phys. Rev.
  D 89 (2014) 085006: `dE/dQ = omega` stays below the mass, so the condition
  `dE/dQ = m` that defines the maximal charge cannot be met. A maximal charge
  remains a property of particular potentials, and stability against fission
  is not settled in general for these solitons;
- a topological charge does not keep solitons apart: Skyrmions of baryon
  number up to 22 are single bound shells (R. A. Battye, P. M. Sutcliffe,
  Rev. Math. Phys. 14 (2002) 29);
- an energy proportional to the number of constituents is proved for quantum
  Coulomb matter of fermions and fails for charged bosons (F. J. Dyson,
  A. Lenard, J. Math. Phys. 8 (1967) 423; E. H. Lieb, W. Thirring, Phys. Rev.
  Lett. 35 (1975) 687; reviewed by E. H. Lieb, arXiv:math-ph/0401004).

The conserved charges are the Manley-Rowe invariants of a resonant three-wave
interaction. Stable solitons bound by a quadratic coupling are also known and
observed as envelopes in optical media (W. E. Torruellas et al., Phys. Rev.
Lett. 74 (1995) 5036); that is a non-relativistic relative of this model, not
a test of it.

These works were read for the canonical graph, which cites only the passages
read: Battye and Sutcliffe on Q-balls; Torruellas et al.; M. I. Tsumagari,
E. J. Copeland, P. M. Saffin, Phys. Rev. D 78 (2008) 065021 (existence range
and stability against fission); S. De Bièvre, F. Genoud, S. Rota Nodari,
arXiv:1407.5951 (orbital stability at fixed charge, where the count of
Grillakis, Shatah and Strauss is cited, not reproduced); Gulamov et al. in
full as arXiv:1311.0325v2; Lee et al. as the preprint FERMILAB-Pub-88/139-A,
not the journal text; Battye and Sutcliffe on Skyrmions in selected sections
of arXiv:hep-th/0103026; and pages 1-14 of Lieb's survey, which reports the
theorems without their proofs. The other entries are the standard references
of this literature and were not re-read here.

The case therefore adds no new kind of object. What it adds is the test of
the source's node and ensemble readings against this known class.
The canonical graph records its findings as F13–F16 of the
[foundation analysis](../../models/causal-emergence/reconstruction/README.md),
and what the published work says about an ensemble as F17.

## Predictions that did not hold

The thresholds were fixed before the runs. Four advance predictions missed
them:

- the exchange between larger nodes was predicted to slow by a factor of at
  least 3; `stiffer-quartic` gives 2.68;
- the merged lump was predicted to keep at least 0.8 of the charge within
  two node radii; `stiffer-quartic` keeps 0.765 and `equal-effective-mass`
  0.787;
- one concavity ratio is unresolved: the `equal-effective-mass` node at six
  times the charge agrees between the two solvers to `3.6e-6` against a
  required `1e-6`;
- pairs of larger nodes were predicted to leave through a phase probe first;
  `weaker-coupling` at twice the charge leaves through the amplitude probe.

## Reproduce

```sh
npm run case:level-0:charged-collective:verify
```

recomputes everything (a few minutes) and compares it with the evidence file
within a relative tolerance of `1e-6`, with an absolute floor of the same
size: quantities below about `1e-6`, such as the smallest binding fractions,
are compared only to that floor. `npm run case:level-0:charged-collective`
rewrites the evidence file.

A second implementation in NumPy/SciPy shares no code with the solvers:

```sh
node cases/level-0-oscillator/run-charged-collective.mjs --verify --dump values.json
python3 cases/level-0-oscillator/reference/phase-c-charged-reference.py values.json
python3 cases/level-0-oscillator/reference/phase-d-collective-reference.py values.json
python3 cases/level-0-oscillator/reference/phase-d-size-ladder-reference.py values.json
```

It agrees on all 869 compared quantities. Departure times of unperturbed
unstable states are seeded by rounding, differ between implementations and
are reported but not compared. Both implementations have the same author.

## Interpretation boundary

- The result holds for one space dimension, the declared potentials, charges
  up to six times the node charge and the declared probes and durations.
- "Qualified" is stability inside this model. It is not a claim about a
  physical system.
- The shared-field reading of the ensemble is rejected within this model. The
  one-field-per-node reading passes its control; whether Level 0 means it is a
  decision about the theory, not a numerical result.
- Mechanisms that could limit the size of a node (internal carrier wave
  numbers, topological charge) were not tested here. A repulsion of finite
  range is tested in [`FINITE_RANGE.md`](FINITE_RANGE.md). Three space
  dimensions are computed in [`THREE_DIMENSIONS.md`](THREE_DIMENSIONS.md):
  without a repulsion they do not limit the size.
