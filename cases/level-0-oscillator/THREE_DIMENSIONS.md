# Charged nodes in three space dimensions

A bounded numerical study that repeats
[`CHARGED_COLLECTIVE.md`](CHARGED_COLLECTIVE.md) and
[`FINITE_RANGE.md`](FINITE_RANGE.md) in three space dimensions. Both were
computed on a line and left the space dimension open. Here the same energy is
solved in three dimensions, with a repulsion between densities of Coulomb type
or of finite range. Spherical nodes come from a radial solver. Pairs of nodes
and nodes that lose their shape are followed in time for states that are
symmetric about one axis.

## Result

- **The declared nodes exist in three dimensions.** For all six potentials a
  spherical node exists at the declared frequencies without any repulsion. It
  has 0.70 to 0.98 of the energy of free quanta with the same charges and is
  stable by the count in every tested angular sector (`l = 0` to `4`).
- **Without a repulsion, larger is better.** The energy per charge falls along
  the whole branch on 6 of 6 potentials, and two nodes released 2.5 radii
  apart merge in 6 of 6.
- **With a repulsion, nodes get a preferred charge.** The energy per charge
  has a minimum at a finite charge on 6 of 6 branches for the weaker Coulomb
  setting, 6 of 6 at range 10, and 4 of 6 for the stronger Coulomb setting. At
  every minimum `E = omega_1 Q_1 + omega_2 Q_2` holds to `1.8e-8`. The node at
  the minimum has no negative direction in any tested sector, `E''(Q)` is
  positive definite, and none of five probes departs within 100 time units
  (12 of 12 tested nodes).
- **Nodes stop merging.** Two nodes of the optimal charge released 2.5 radii
  apart move apart in 12 of 12 cases. Released in contact (2 radii) they fuse
  into one node in 6 of 6 cases of Coulomb type and in 2 of 6 at range 10.
- **Large nodes become hollow, then lose their shape.** From 1.0 to 2.5
  optimal charges on, the density at the centre is lower than in a shell
  around it (12 of the 16 branches with a minimum; the others end earlier).
  The sphere gets its first negative direction in the sector `l = 2`: at 3.6
  to 3.9 optimal charges for Coulomb type (4 branches reach it) and at 2.0 to
  2.2 at range 10 (4 branches). An incompressible charged drop with a surface
  tension loses its shape at 4 optimal charges.
- **Above that charge a node divides.** Stretched by 2 % and released, a
  spherical node at 1.25 times that charge divides in 6 of 6 tested cases:
  into two equal fragments, or into two equal fragments with a smaller one
  between them. At 0.8 times that charge it stays whole in 7 of 7, and its
  length changes by less than 0.2 %.
- **They do not bind.** The overlap energy of two optimal nodes is repulsive
  at every tested distance (1.5 to 6 radii) in 12 of 12 cases.

In three dimensions the model keeps what the one-dimensional studies found
and adds the behaviour of a charged drop: a preferred size, fusion only on
contact, a hollow interior and division of nodes that are too large. Nothing
binds separate nodes. The numbers are in
[`artifacts/three-dimensions.json`](artifacts/three-dimensions.json). The
study has not been reviewed independently, and no second implementation
reproduces it.

## Model

The energy of the one-dimensional studies in three space dimensions:

```text
E = integral( 0.5 * sum_i( |dt psi_i|^2 + |grad psi_i|^2 + m2_i |psi_i|^2 )
              - 2 lambda Re(psi_1 psi_2 psi_3)
              + 0.25 g n^2 + 0.25 h n Phi ) d3x,

n = sum_i |psi_i|^2,     (-laplace + mu^2) Phi = n.
```

`Phi(x)` is the density weighted with `exp(-mu r) / (4 pi r)`, where `r` is
the distance. With `mu = 0` this is the Coulomb potential of the density, with
`mu > 0` a repulsion of range `1 / mu`. The term depends on the density only,
so `Q_1 = N_1 - N_3` and `Q_2 = N_2 - N_3` stay conserved. `Phi` responds
instantly; a mediator with its own dynamics is not modelled. The term is a
case assumption, not taken from the source. Its strength `h` is not comparable
with the `h` of the one-dimensional study, where the kernel has unit integral.

The six potentials, frequencies and charge directions are those of the
charged study ([`charged-collective.json`](charged-collective.json)).

| Setting | `h` | `mu` | Time evolution |
|---|---:|---:|---|
| `no-repulsion` (control) | 0 | - | pairs only |
| `coulomb-weak` | 0.01 | 0 | yes |
| `coulomb-strong` | 0.03 | 0 | no |
| `range-10` | 0.03 | 0.1 | yes |

Parameters and thresholds are in
[`three-dimensions.json`](three-dimensions.json). The settings were chosen
after an exploration: the repulsion had to be weak enough to leave bound
nodes and strong enough to put the minimum inside the scanned range.

## What is evaluated

**Spherical nodes.** With `psi_i = f_i(r) exp(i omega_i t)` and
`u_i = r f_i`, `p = r Phi`, the equations become ordinary differential
equations on a half line. They are solved by Newton iteration at fixed
charges on a grid of spacing 0.125 out to 40.

**Branches.** The repulsion is switched on in 40 stages at the charge of the
declared node, or at a half, a quarter or an eighth of it when no node exists
there. The branch is followed in the charge along the ray of the two charges,
in steps of 6 %, until no solution is found, a field changes sign, a
frequency reaches 0.9995 of its mass, or the node fills 0.6 of the domain.
The energy is compared with the least energy of free quanta that carry the
same two charges. The least ratio is refined by a golden-section search.

**Counts.** For `l = 0` to `4` the negative and near-zero directions of the
second variation are counted in the real and the phase sector. The repulsion
is non-local, so its perturbation is carried as a fourth variable per point;
the test compares the count with the dense second variation. A node is stable
by the count of Grillakis, Shatah and Strauss when the number of negative
directions equals the number of negative eigenvalues of `E''(Q)` and the
near-zero directions are the symmetries only: two phase rotations (`l = 0`)
and the translations (`l = 1`). `E''(Q)` comes from central differences.

**Large nodes.** Along the branch above the optimum: the least charge where
the density at the centre is below 0.99 of its peak ("hollow"), and the least
charge where a sector with `l >= 2` has a negative direction, found by
bisection ("the sphere loses its shape").

**Time evolution.** Fields that depend on the distance from an axis, the
position along it and time are an exact class of solutions in three
dimensions. They are evolved on a grid of spacing 0.25 with a time step of
0.1, between walls far from the nodes. `Phi` is solved at every step with the
boundary values of the potential in open space. A run is rejected when the
energy drifts by more than `1e-3` or a charge by more than `1e-9`.

**Node probes.** The node at the optimum, its amplitude changed by 2 % up
and down, and the node stretched and squeezed by 5 % along the axis, for 100
time units. A probe departs when the peak density or the length along the
axis leaves a factor-two band.

**Overlap.** `V(d) = G[two nodes at d] - 2 G[node]` with
`G = E - omega_1 Q_1 - omega_2 Q_2`, from the superposed nodes at 1.5 to 6
radii, relative to the pair energy.

**Released pair.** Two in-phase nodes of the optimal charge at rest, 2, 2.5
and 4 radii apart, for up to 400 time units. The pair parts when its
separation doubles. It has merged when a single lump remains for 100 time
units. The control is a pair of nodes without the repulsion, each with the
optimal charge of `coulomb-weak`.

**Division.** A spherical node at 0.8 and at 1.25 times the charge where the
sphere loses its shape, stretched by 2 % along the axis, for up to 1200 time
units. The fragments are the lumps above 20 % of the peak density per length
that hold at least 5 % of the charge.

## Results

The multiple is the charge in units of the declared node's charge. The radius
holds 90 % of the density. Charges of lumps and fragments are in units of the
optimal charge and count what lies inside the lump. The third field reaches
furthest and carries charge of the opposite sign, so a lump can hold slightly
more than the total.

### Declared nodes without the repulsion

| Node | Energy | Charges | Energy / free quanta of the same charges | Radius | Negative directions, `l = 0` to `4` | Eigenvalues of `E''(Q)` | Stable by the count |
|---|---:|---|---:|---:|---|---|---|
| `inspected-stable-branch` (control) | 89.9 | 93.9, 93.9 | 0.9575 | 4.63 | 1, 0, 0, 0, 0 | -7.9e-4, 1.4e-2 | yes |
| `stiffer-quartic` | 874.7 | 1028.7, 1028.7 | 0.8503 | 9.00 | 1, 0, 0, 0, 0 | -1.6e-5, 1.2e-3 | yes |
| `weaker-coupling` | 110.1 | 112.2, 112.2 | 0.9811 | 4.75 | 1, 0, 0, 0, 0 | -6.2e-4, 1.3e-2 | yes |
| `asymmetric-frequencies` | 88.4 | 87.5, 95.9 | 0.9219 | 4.63 | 1, 0, 0, 0, 0 | -8.2e-4, 1.4e-2 | yes |
| `equal-effective-mass` | 1793.0 | 2100.8, 2100.8 | 0.7016 | 9.88 | 1, 0, 0, 0, 0 | -8.0e-6, 5.0e-4 | yes |
| `phase-b-mass-ratios` | 165.5 | 109.7, 94.4 | 0.9054 | 6.88 | 1, 0, 0, 0, 0 | -1.8e-4, 4.2e-3 | yes |

Each node has one negative direction, in the spherical sector, and `E''(Q)`
has one negative eigenvalue, so the count holds. No node has more energy than
free quanta with its charges; on the line `weaker-coupling` did.

### Branches without the repulsion

| Node | Scanned multiples | Upper end | Energy / free quanta at the upper end | Radius at the upper end |
|---|---|---|---:|---:|
| `inspected-stable-branch` (control) | 0.53-239.2 | the node fills the domain | 0.5053 | 24.13 |
| `stiffer-quartic` | 0.08-23.3 | the node fills the domain | 0.7559 | 24.25 |
| `weaker-coupling` | 0.59-178.7 | no solution | 0.5837 | 21.25 |
| `asymmetric-frequencies` | 0.50-253.5 | the node fills the domain | 0.4837 | 24.50 |
| `equal-effective-mass` | 0.02-16.4 | the node fills the domain | 0.6246 | 24.25 |
| `phase-b-mass-ratios` | 0.02-133.6 | the node fills the domain | 0.8389 | 24.38 |

The energy per charge falls to the end of every scanned branch.

### The node of least energy per charge

| Node | Setting | Scanned multiples | Optimum | Optimal multiple | Charges | Energy / free quanta | `omega_1`, `omega_2` | Radius | Negative directions, `l = 0` to `4` | Least eigenvalue of `E''(Q)` | Stable by the count |
|---|---|---|---|---:|---|---:|---|---:|---|---:|---|
| `inspected-stable-branch` (control) | coulomb-weak | 0.56-26.13 | interior | 7.025 | 659.7, 659.7 | 0.8487 | 0.4243, 0.4243 | 7.13 | 0, 0, 0, 0, 0 | 5.4e-5 | yes |
| `inspected-stable-branch` (control) | coulomb-strong | 0.67-4.05 | interior | 3.055 | 286.9, 286.9 | 0.9704 | 0.4852, 0.4852 | 6.00 | 0, 0, 0, 0, 0 | 1.4e-4 | yes |
| `inspected-stable-branch` (control) | range-10 | 0.63-20.70 | interior | 5.565 | 522.6, 522.6 | 0.9160 | 0.4580, 0.4580 | 7.00 | 0, 0, 0, 0, 0 | 5.1e-5 | yes |
| `stiffer-quartic` | coulomb-weak | 0.09-1.34 | interior | 0.668 | 687.1, 687.1 | 0.9546 | 0.4773, 0.4773 | 8.13 | 0, 0, 0, 0, 0 | 3.5e-5 | yes |
| `stiffer-quartic` | coulomb-strong | no bound node | - | - | - | - | - | - | - | - | - |
| `stiffer-quartic` | range-10 | 0.12-0.67 | interior | 0.563 | 579.1, 579.1 | 0.9922 | 0.4961, 0.4961 | 8.38 | 0, 0, 0, 0, 0 | 2.8e-5 | yes |
| `weaker-coupling` | coulomb-weak | 0.63-17.38 | interior | 6.254 | 701.7, 701.7 | 0.8956 | 0.4478, 0.4478 | 7.00 | 0, 0, 0, 0, 0 | 4.9e-5 | yes |
| `weaker-coupling` | coulomb-strong | 0.84-2.40 | at the end | 2.397 | 268.9, 268.9 | 1.0079 | 0.4996, 0.4996 | 6.00 | 0, 0, 0, 0, 0 | 1.2e-4 | not evaluated |
| `weaker-coupling` | range-10 | 0.75-9.70 | interior | 4.828 | 541.6, 541.6 | 0.9591 | 0.4796, 0.4796 | 6.88 | 0, 0, 0, 0, 0 | 4.7e-5 | yes |
| `asymmetric-frequencies` | coulomb-weak | 0.53-27.70 | interior | 7.169 | 627.2, 687.3 | 0.8143 | 0.3611, 0.4847 | 7.13 | 0, 0, 0, 0, 0 | 5.4e-5 | yes |
| `asymmetric-frequencies` | coulomb-strong | 0.63-4.29 | interior | 3.114 | 272.4, 298.5 | 0.9315 | 0.4048, 0.5621 | 6.00 | 0, 0, 0, 0, 0 | 1.4e-4 | yes |
| `asymmetric-frequencies` | range-10 | 0.59-23.26 | interior | 5.677 | 496.6, 544.2 | 0.8791 | 0.3865, 0.5264 | 6.88 | 0, 0, 0, 0, 0 | 5.2e-5 | yes |
| `equal-effective-mass` | coulomb-weak | 0.02-1.90 | interior | 0.371 | 779.2, 779.2 | 0.8484 | 0.5161, 0.5161 | 7.13 | 0, 0, 0, 0, 0 | 4.1e-5 | yes |
| `equal-effective-mass` | coulomb-strong | 0.02-0.32 | interior | 0.156 | 327.3, 327.3 | 0.9393 | 0.5714, 0.5714 | 5.75 | 0, 0, 0, 0, 0 | 1.2e-4 | yes |
| `equal-effective-mass` | range-10 | 0.02-6.09 | interior | 0.288 | 604.3, 604.3 | 0.8981 | 0.5463, 0.5463 | 6.88 | 0, 0, 0, 0, 0 | 4.1e-5 | yes |
| `phase-b-mass-ratios` | coulomb-weak | 0.02-79.06 | interior | 6.301 | 691.3, 594.6 | 0.8877 | 0.9132, 0.6580 | 10.00 | 0, 0, 0, 0, 0 | 2.0e-5 | yes |
| `phase-b-mass-ratios` | coulomb-strong | 0.02-12.25 | interior | 2.420 | 265.5, 228.4 | 0.9147 | 0.9366, 0.6830 | 8.13 | 0, 0, 0, 0, 0 | 7.3e-5 | yes |
| `phase-b-mass-ratios` | range-10 | 0.02-59.08 | interior | 6.603 | 724.5, 623.1 | 0.8966 | 0.9207, 0.6665 | 10.63 | 0, 0, 0, 0, 0 | 1.2e-5 | yes |

With the stronger Coulomb setting `stiffer-quartic` has no bound node, and
`weaker-coupling` has its least ratio at the end of the branch, above the
free quanta. Every interior optimum has two near-zero directions in the phase
sector of `l = 0` and one in the real sector of `l = 1`, and no other.

### Larger nodes

In units of the optimal charge.

| Node | Setting | Hollow from | Sphere loses its shape from | Sector | Branch followed to | Its end |
|---|---|---:|---:|---|---:|---|
| `inspected-stable-branch` (control) | coulomb-weak | 1.74 | not on the branch | - | 3.72 | a frequency reaches its mass |
| `inspected-stable-branch` (control) | coulomb-strong | not on the branch | not on the branch | - | 1.33 | a frequency reaches its mass |
| `inspected-stable-branch` (control) | range-10 | 1.38 | 2.22 | `l = 2` | 3.72 | a frequency reaches its mass |
| `stiffer-quartic` | coulomb-weak | 1.89 | not on the branch | - | 2.00 | a frequency reaches its mass |
| `stiffer-quartic` | range-10 | not on the branch | not on the branch | - | 1.19 | a frequency reaches its mass |
| `weaker-coupling` | coulomb-weak | 1.85 | not on the branch | - | 2.78 | a frequency reaches its mass |
| `weaker-coupling` | range-10 | 1.59 | not on the branch | - | 2.01 | a frequency reaches its mass |
| `asymmetric-frequencies` | coulomb-weak | 1.71 | 3.86 | `l = 2` | 3.86 | a frequency reaches its mass |
| `asymmetric-frequencies` | coulomb-strong | not on the branch | not on the branch | - | 1.38 | a frequency reaches its mass |
| `asymmetric-frequencies` | range-10 | 1.35 | 2.22 | `l = 2` | 4.10 | a frequency reaches its mass |
| `equal-effective-mass` | coulomb-weak | 1.60 | 3.77 | `l = 2` | 5.12 | a frequency reaches its mass |
| `equal-effective-mass` | coulomb-strong | not on the branch | not on the branch | - | 2.03 | a frequency reaches its mass |
| `equal-effective-mass` | range-10 | 1.29 | 2.21 | `l = 2` | 21.16 | the node fills the domain |
| `phase-b-mass-ratios` | coulomb-weak | 1.73 | 3.71 | `l = 2` | 12.55 | the node fills the domain |
| `phase-b-mass-ratios` | coulomb-strong | 2.52 | 3.60 | `l = 2` | 5.06 | a frequency reaches its mass |
| `phase-b-mass-ratios` | range-10 | 0.98 | 1.98 | `l = 2` | 8.95 | the node fills the domain |

Where the branch ends before the sphere loses its shape, a frequency has
reached its mass: the node stops being bound before it deforms.

### Dynamics at the optimum

The excursion is the largest change of the peak density or of the length
along the axis over all five probes. The overlap is relative to the pair
energy.

| Node | Setting | Departed probes | Largest excursion | Overlap at 2 radii | Overlap at 6 radii | Pair released at 2 radii | Pair released at 2.5 radii | Pair released at 4 radii |
|---|---|---:|---:|---:|---:|---|---|---|
| `inspected-stable-branch` (control) | coulomb-weak | 0 of 5 | 5.3 % | 4.1e-2 | 1.6e-2 | one node of 1.96 | parts at 97 | parts at 164 |
| `inspected-stable-branch` (control) | range-10 | 0 of 5 | 5.4 % | 1.8e-2 | 4.8e-4 | parts at 135 | parts at 95 | parts at 264 |
| `stiffer-quartic` | coulomb-weak | 0 of 5 | 5.3 % | 2.5e-2 | 9.0e-3 | one node of 2.03 from 1 | parts at 136 | parts at 242 |
| `stiffer-quartic` | range-10 | 0 of 5 | 5.2 % | 1.2e-2 | 1.3e-4 | one node of 2.12 from 2 | parts at 155 | neither |
| `weaker-coupling` | coulomb-weak | 0 of 5 | 5.3 % | 3.7e-2 | 1.4e-2 | one node of 1.94 | parts at 100 | parts at 171 |
| `weaker-coupling` | range-10 | 0 of 5 | 5.2 % | 1.8e-2 | 4.4e-4 | parts at 137 | parts at 100 | parts at 274 |
| `asymmetric-frequencies` | coulomb-weak | 0 of 5 | 5.3 % | 4.1e-2 | 1.6e-2 | one node of 1.96 | parts at 97 | parts at 164 |
| `asymmetric-frequencies` | range-10 | 0 of 5 | 5.4 % | 1.9e-2 | 5.2e-4 | parts at 131 | parts at 94 | parts at 251 |
| `equal-effective-mass` | coulomb-weak | 0 of 5 | 5.4 % | 2.9e-2 | 1.2e-2 | one node of 1.92 | parts at 110 | parts at 189 |
| `equal-effective-mass` | range-10 | 0 of 5 | 5.5 % | 1.3e-2 | 4.0e-4 | parts at 150 | parts at 105 | parts at 286 |
| `phase-b-mass-ratios` | coulomb-weak | 0 of 5 | 5.5 % | 7.9e-3 | 3.1e-3 | one node of 2.01 | parts at 286 | neither |
| `phase-b-mass-ratios` | range-10 | 0 of 5 | 5.2 % | 2.6e-3 | 1.9e-5 | one node of 2.03 | parts at 349 | neither |

"Neither" means that the pair neither parted nor merged within 400 time
units. "One node of 1.96" means that the pair is a single lump of 1.96
optimal charges from the start and stays one; "from 12" gives the time from
which it is a single lump.

The overlap energy belongs to two superposed nodes that have not rearranged.
It is positive at every distance, also at 2 radii, where pairs of Coulomb
type fuse: on contact the fields rearrange into one node, which the overlap
energy does not describe. The fused node holds about two optimal charges and
has more energy than the two nodes far apart. The test ends once a single
lump has held for 100 time units; what the fused node does later was not
followed.

### Pairs without the repulsion

| Node | Pair released at 2 radii | Pair released at 2.5 radii | Pair released at 4 radii |
|---|---|---|---|
| `inspected-stable-branch` (control) | one node of 1.92 | one node of 1.88 from 12 | neither |
| `stiffer-quartic` | one node of 1.95 | one node of 1.84 from 18 | neither |
| `weaker-coupling` | one node of 1.90 | one node of 1.83 from 12 | neither |
| `asymmetric-frequencies` | one node of 1.92 | one node of 1.87 from 12 | neither |
| `equal-effective-mass` | one node of 1.98 | one node of 1.89 from 14 | neither |
| `phase-b-mass-ratios` | one node of 1.84 | one node of 1.79 from 51 | neither |

### Division

| Node | Setting | Charge / onset | Charge / optimal | Negative direction with `l >= 2` | Outcome | Fragments, in optimal charges | Largest length / initial |
|---|---|---:|---:|---|---|---|---:|
| `inspected-stable-branch` (control) | range-10 | 0.8 | 1.78 | none | stays whole | 1.69 | 1.00 |
| `inspected-stable-branch` (control) | range-10 | 1.25 | 2.77 | `l = 2` | divides at 222 | 1.27, 1.27 | 10.60 |
| `asymmetric-frequencies` | coulomb-weak | 0.8 | 3.09 | none | stays whole | 2.95 | 1.00 |
| `asymmetric-frequencies` | range-10 | 0.8 | 1.78 | none | stays whole | 1.69 | 1.00 |
| `asymmetric-frequencies` | range-10 | 1.25 | 2.77 | `l = 2` | divides at 222 | 1.27, 1.27 | 10.62 |
| `equal-effective-mass` | coulomb-weak | 0.8 | 3.01 | none | stays whole | 2.91 | 1.00 |
| `equal-effective-mass` | coulomb-weak | 1.25 | 4.71 | `l = 2` | divides at 330 | 2.04, 0.38, 2.04 | 8.60 |
| `equal-effective-mass` | range-10 | 0.8 | 1.76 | none | stays whole | 1.68 | 1.00 |
| `equal-effective-mass` | range-10 | 1.25 | 2.76 | `l = 2` | divides at 260 | 1.28, 1.28 | 10.72 |
| `phase-b-mass-ratios` | coulomb-weak | 0.8 | 2.97 | none | stays whole | 2.88 | 1.00 |
| `phase-b-mass-ratios` | coulomb-weak | 1.25 | 4.64 | `l = 2` | divides at 816 | 1.92, 0.24, 1.92 | 6.04 |
| `phase-b-mass-ratios` | range-10 | 0.8 | 1.58 | none | stays whole | 1.53 | 1.00 |
| `phase-b-mass-ratios` | range-10 | 1.25 | 2.47 | `l = 2` | divides at 1076 | 0.89, 0.58, 0.89 | 5.02 |

Below the onset the stretched node keeps its length within 0.2 % for 1200
time units. Above it the node lengthens, forms a neck and divides between
time 222 and 1076. The outer fragments are equal, because the initial state
is symmetric about its middle. On 5 of the 12 branches with time evolution
the sphere does not lose its shape before the branch ends, so no test is
made. On `asymmetric-frequencies` with `coulomb-weak` the onset lies at the
end of the branch, and only the test below it is made.

## Relation to the one-dimensional study and to a charged drop

- On the line a branch ended where the node got a dip at its centre and
  started to split. In three dimensions the dip is a hollow interior of a
  node that is still stable by the count; the branch continues until the
  sphere loses its shape or a frequency reaches its mass.
- For an incompressible, uniformly charged drop with a surface energy
  `a_S Q^(2/3)` and a Coulomb energy `a_C Q^(5/3)`, the sphere loses its
  shape in the quadrupole direction where the Coulomb energy is twice the
  surface energy (N. Bohr and J. A. Wheeler, Phys. Rev. 56, 426 (1939)). For
  a charge proportional to the mass, the energy per charge is least where the
  surface energy is twice the Coulomb energy (K. Oyamatsu, Prog. Theor. Exp.
  Phys. 2023, arXiv:2209.01571). The second charge is then 4 times the first;
  the factor is the arithmetic of the two conditions and is not stated in the
  sources read. The nodes here are compressible and hollow, and give 3.6 to
  3.9. A soliton of this kind is not a liquid drop in general (E. Nugaev and
  A. Shkerin, arXiv:1905.05146), so this is a comparison, not a derivation.
- Solitons held by a conserved charge are known as Q-balls. For Q-balls with
  a gauge field, much of what is seen here is published: a largest charge,
  hollow solutions (J. Heeck, A. Rajaraman and C. Verhaaren, Phys. Rev. D
  104, 016030 (2021)), the loss of the spherical shape through modes with
  angular dependence (A. Rajaraman, JHEP 03 (2025) 082; M. Kinach and M.
  Choptuik, Phys. Rev. D 107, 035022 (2023) and 110, 075033 (2024)), and
  repulsion and mergers of two solitons (M. Kinach and M. Choptuik, Phys.
  Rev. D 110, 015012 (2024)). This study uses three fields and a static
  repulsion between densities instead of one field and a gauge field, and
  claims no priority. In the papers read, an unstable soliton breaks into
  rings or several pieces. A division into two equal parts, an onset given
  in units of a preferred charge and pairs released at rest were not found
  in them; the search was not exhaustive.

## Scenes

```sh
npm run case:level-0:three-dimensions:animation
```

records the five scenes that the Level-0 page of the site plays
([`apps/level-zero-validation`](../../apps/level-zero-validation)): two
nodes merging without the repulsion, parting with it, fusing when released in
contact, a node that is too large dividing in two, and a larger node of
another potential leaving a third piece. A scene is the density in a plane
through the axis, frame by frame, written to
`apps/level-zero-validation/scenes/`. The scenes are recomputed from the
parameters of this study (about five minutes) and come out byte for byte the
same. The recording stops if a run ends with another number of nodes than its
scene declares. The scenes illustrate the evidence and add nothing to it.

## Reproduce

```sh
npm run case:level-0:three-dimensions:verify
```

recomputes everything (about a quarter of an hour on eight cores) and
compares it with the evidence file within a relative tolerance of `1e-6`,
with an absolute floor of the same size.
`npm run case:level-0:three-dimensions` rewrites the evidence file. The test
[`level-0-three-dimensions.test.mjs`](../../test/cases/level-0-three-dimensions.test.mjs)
checks `dE = omega_1 dQ_1 + omega_2 dQ_2` along a branch, the count per
angular sector against a dense second variation, the potential of a ball
against a radial reference, and a spherical node of the radial solver in the
time evolution, and it recomputes one branch.

## Interpretation boundary

- The time evolution covers states that are symmetric about one axis: nodes
  at rest on that axis, in phase. Motion off the axis, rotation and division
  into more than a row of fragments are outside it. For spherical nodes the
  count covers all directions up to `l = 4`.
- An instantaneous repulsion between densities, the six declared potentials,
  three settings, one grid and the declared probes and durations. The
  minimum, its stability and the division are numerical results in this
  model, not theorems.
- A mediator with its own dynamics, other strengths and ranges, and finer
  grids were not tested. The grid is checked only by the test: the potential
  of a ball within 0.2 %, the energy of a node between the two solvers within
  0.3 %.
- "No binding" means no attraction between two in-phase optimal nodes at the
  tested distances. Other relative phases and more than two nodes were not
  searched.
- The study does not establish Level-0 completion. As in one dimension, an
  ensemble in the source's sense would need an attraction between nodes that
  reaches further than their repulsion, or a confining condition. Neither is
  part of this model.
