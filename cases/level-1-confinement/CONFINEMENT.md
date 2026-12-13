# Confinement on the lattice

A bounded numerical study for Level 1. Published lattice computations show
three things about the force that holds quarks inside hadrons: it does not
die out with distance, it is lost above a critical temperature, and with
light matter the string between two charges breaks by creating a pair. This
case recomputes small versions of these results with its own solvers and
compares them with published numbers. It uses the gauge group SU(2) in place
of the SU(3) of the strong interaction, a U(1) gauge theory as the control,
and quantum electrodynamics on a line for the breaking of the string.

## Result

- **SU(2): the force between static charges approaches the published string
  tension from above.** At `beta = 2.2`, `2.3` and `2.4` the Creutz ratio,
  which measures that force, falls with the size of the loop and stays above
  the published string tension: 0.295 against 0.220, 0.168 against 0.136 and
  0.105 against 0.071. The loops are too small to show the plateau itself, so
  the ratios are upper estimates of the string tension, 23 to 49 % above the
  published values.
- **The mean plaquette agrees with the published values**: 0.63003(8)
  against 0.629995(17) at `beta = 2.4` and 0.60196(9) against 0.6018259(46)
  at `beta = 2.2986`.
- **The U(1) control shows both behaviours in one theory.** Below the
  published transition at `beta = 1.0111` the Creutz ratio does not depend on
  the loop: 0.694, 0.687 at `beta = 0.9`. Above it the ratio falls with the
  loop as for free photons: 0.125, 0.087, 0.042, 0.029, 0.017 at
  `beta = 1.05`. The method therefore tells a force that stays from a force
  that dies out. In SU(2) the ratio falls more slowly than above the U(1)
  transition and stays above the published string tension.
- **Heating removes confinement where published.** On lattices with four
  steps in time, the mean modulus of the Polyakov loop falls with the volume
  like noise for `beta <= 2.25` (ratio of the two volumes 0.63 to 0.65; pure
  noise gives 0.65) and is the same in both volumes for `beta >= 2.35` (ratio
  1.00 to 1.01). The published critical coupling 2.2986 lies between.
- **With matter the string breaks.** In one-dimensional QED the energy of
  two static charges without matter grows with the distance without bound,
  `g^2 r / 2`. With matter of mass `m / g = 0.5` it levels off near `2 g`,
  and the field between the charges falls from 0.59 to 0.06 of its full
  value between `r = 4 / g` and `5 / g`: a pair has been created and screens
  the charges. For `m / g = 0.25` the string breaks between `3 / g` and
  `4 / g`.
- **The breaking happens in real time.** When two charges are put into the
  vacuum `4 / g` apart, the field between them falls from 1 to 0.13 within a
  time of `4 / g`. On the short chain it returns to 0.61 at `19 / g` and
  falls again to 0.06.
- **Limits.** SU(2) without quarks on a lattice of 12 sites a side; loops up
  to five steps; the chain is one-dimensional QED, not QCD. See the
  interpretation boundary.

## Model

Three lattice models. None of them is quantum chromodynamics.

**SU(2) gauge theory** in four dimensions with the Wilson action, the setting
of M. Creutz, Phys. Rev. D 21, 2308 (1980):

```text
S = beta * sum over plaquettes of (1 - Tr U_plaquette / 2),   beta = 4 / g^2.
```

Every link of a periodic lattice carries a matrix of SU(2), and
`U_plaquette` is the product of the four links around an elementary square.
The quanta of this field carry the charge themselves and couple to each
other. There are no quarks: the charges are static sources.

**Compact U(1) gauge theory** in four dimensions, the control:

```text
S = beta * sum over plaquettes of (1 - cos(theta_plaquette)).
```

Every link carries an angle. At weak coupling its quanta are free photons.

**Quantum electrodynamics on a line** (the Schwinger model) on a staggered
chain with open ends. Gauss's law removes the gauge field, and the states of
`N` sites are treated exactly:

```text
W = 2 H / (a g^2) = sum_n L_n^2 + (mu / 2) sum_n (-1)^n sz_n
                    + x sum_n (s+_n s-_{n+1} + h.c.),

L_n = sum_{k <= n} ((sz_k + (-1)^k) / 2 + q_k),

x = 1 / (a g)^2,     mu = 2 (m / g) sqrt(x).
```

The matter on site `n` is written as a spin with the operators `sz_n`,
`s+_n` and `s-_n`. `L_n` is the electric field on the link after site `n` in
units of `g`, the hopping term creates and moves pairs of the matter of mass
`m`, and `q_k` are static external charges.

| Part | Lattice | Couplings | Sampling |
|---|---|---|---|
| SU(2), force | `12^4` | `beta = 2.2`, `2.3`, `2.4`; `2.2986` for the plaquette only | 400 updates, then 1000 with a measurement each |
| SU(2), temperature | `12^3 x 4` and `16^3 x 4` | `beta = 2.0`, `2.15`, `2.25`, `2.35`, `2.45`, `2.6` | 400 updates, then 1200 and 800 |
| U(1), force | `10^4` | `beta = 0.9`, `0.95`, `1.05`, `1.2` | 300 sweeps, then 400 measurements two sweeps apart |
| Chain, static | 20 sites, `x = 4` | `m / g = 0.5`, `0.25` | exact |
| Chain, real time | 16 sites, `x = 4` | `m / g = 0.25` | exact |

Parameters, published values and tolerances are in
[`confinement.json`](confinement.json). The lattice sizes and the number of
updates were chosen so that the whole case runs in about ten minutes.

## What is evaluated

**Updates.** SU(2): one heat-bath sweep, which draws every link from its
exact distribution in the field of its neighbours, followed by three
overrelaxation sweeps. U(1): four Metropolis proposals and one reflection
for every link. Every run starts from the ordered lattice with a fixed seed.

**Wilson loops and Creutz ratios.** `W(r, t)` is the mean trace of the
product of the links around a rectangle of `r` by `t` steps. For large `t` it
falls as `exp(-V(r) t)`, where `V(r)` is the energy of two static charges at
the distance `r`. The Creutz ratio

```text
chi(r, t) = -ln( W(r, t) W(r - 1, t - 1) / (W(r, t - 1) W(r - 1, t)) )
```

cancels the terms that grow with the perimeter of the loop. It is the force
between the charges in lattice units. If the energy grows in proportion to
the distance, `V = sigma r`, the ratio does not depend on the loop and
equals the string tension `a^2 sigma`. If the charges are not confined, it
falls to zero as the loop grows. The mean plaquette is `W(1, 1)`.

**Polyakov loop.** The trace of the product of the links along the time
direction, averaged over space. Its mean modulus is small when a single
static charge costs an unbounded free energy, and finite when it does not. A
lattice with few steps in time is a hot system. In the confined phase the
loop averages to zero and its modulus on a finite lattice is noise, which
falls with the spatial volume `V` as `V^(-1/2)`: by `(12 / 16)^(3/2) = 0.65`
between the two volumes here. In the hot phase the modulus is a property of
the phase and does not depend on the volume.

**Static pair on the chain.** The least energy of the chain with charges
`+1` and `-1` at a distance `r`, minus the least energy without them, from a
Lanczos iteration run until the energy no longer changes. Without matter the
only energy is that of the field between the charges, `g^2 r / 2` ("string
only"). The field of the string is the mean field on the link in the middle
of the chain minus its value in the vacuum; it is 1 for an unbroken string
and 0 when a created pair screens both charges. The string counts as broken
when this field is below one half.

**Real time.** The vacuum of the chain with the two charges put in at once,
followed by Runge-Kutta steps of the fourth order. The norm and the energy
stay constant to `3e-6`.

**Errors.** The error of every Monte Carlo number is a jackknife error over
bins of 10 consecutive measurements (40 for the Polyakov loop). Digits in
brackets are the error of the last digits. A Creutz ratio whose error
exceeds 0.1 is lost in the noise of its loops; it is not kept and the tables
show "noise".

## Results

### SU(2): plaquette and Creutz ratios

| `beta` | Plaquette | `chi(2,2)` | `chi(2,3)` | `chi(3,3)` | `chi(3,4)` | `chi(4,4)` | `chi(4,5)` | `chi(5,5)` | Published `a^2 sigma` |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 2.2 | 0.56919(9) | 0.4049(5) | 0.3695(6) | 0.3165(25) | 0.2950(56) | 0.294(31) | 0.38(10) | noise | 0.220 |
| 2.2986 | 0.60196(9) | - | - | - | - | - | - | - | - |
| 2.3 | 0.60227(9) | 0.3179(4) | 0.2763(5) | 0.2172(13) | 0.1983(24) | 0.1680(73) | 0.175(18) | 0.132(75) | 0.136 |
| 2.4 | 0.63003(8) | 0.2540(3) | 0.2097(4) | 0.1496(8) | 0.1309(12) | 0.1139(34) | 0.1053(51) | 0.087(18) | 0.071 |

The ratios fall with the size of the loop and every resolved one lies above
the published string tension. The fall slows down, but no plateau is
resolved: at `beta = 2.4` the last three ratios are 0.114, 0.105 and
0.087(18) against 0.071. A larger `beta` is a finer lattice. In units of
`1 / sqrt(sigma)` with the published string tension, the lattice at
`beta = 2.4` is 3.2 on a side and its largest resolved loop is 1.1 by 1.3.

### U(1) control

| `beta` | Plaquette | `chi(2,2)` | `chi(2,3)` | `chi(3,3)` | `chi(3,4)` | `chi(4,4)` | `chi(2,3) / chi(2,2)` |
|---:|---:|---:|---:|---:|---:|---:|---:|
| 0.9 | 0.4696(1) | 0.6940(35) | 0.6865(86) | 0.58(9) | noise | noise | 0.989(13) |
| 0.95 | 0.5139(4) | 0.5590(24) | 0.5413(40) | 0.507(31) | noise | noise | 0.968(8) |
| 1.05 | 0.6911(2) | 0.1249(5) | 0.0868(4) | 0.0421(8) | 0.0294(8) | 0.0168(15) | 0.695(4) |
| 1.2 | 0.7517(1) | 0.0871(2) | 0.0606(2) | 0.0294(4) | 0.0212(3) | 0.0127(6) | 0.696(3) |

Below the published transition at 1.0111 the force does not depend on the
distance within the errors. Above it the force at four steps is about a
seventh of the force at two. The plaquette jumps between 0.95 and 1.05. For
comparison, `chi(2,3) / chi(2,2)` of SU(2) is 0.91, 0.87 and 0.83 at
`beta = 2.2`, `2.3` and `2.4`, and `chi(4,4)` is still 0.45 of `chi(2,2)` at
`beta = 2.4`.

### SU(2) at a temperature: the Polyakov loop

| `beta` | `12^3 x 4` | `16^3 x 4` | Ratio |
|---:|---:|---:|---:|
| 2.0 | 0.0136(3) | 0.0088(2) | 0.645(21) |
| 2.15 | 0.0208(5) | 0.0130(4) | 0.626(23) |
| 2.25 | 0.0482(22) | 0.0314(15) | 0.652(43) |
| 2.35 | 0.2254(24) | 0.2278(21) | 1.011(14) |
| 2.45 | 0.3029(10) | 0.3020(8) | 0.997(4) |
| 2.6 | 0.3660(8) | 0.3660(5) | 1.000(3) |

Pure noise gives the ratio 0.650. The published critical coupling for four
steps in time is 2.2986(6). On the `12^4` lattices of the first table, which
are cold at these couplings, the loop is not measured.

### The string with matter

Energies in units of `g`, distances in `1 / g`.

| Distance | String only | `m / g = 0.5`: energy | Field of the string | `m / g = 0.25`: energy | Field of the string |
|---:|---:|---:|---:|---:|---:|
| 1 | 0.5 | 0.468 | 0.920 | 0.446 | 0.864 |
| 2 | 1.0 | 0.912 | 0.871 | 0.834 | 0.745 |
| 3 | 1.5 | 1.343 | 0.807 | 1.164 | 0.554 |
| 4 | 2.0 | 1.738 | 0.592 | 1.382 | 0.263 |
| 5 | 2.5 | 1.902 | 0.062 | 1.482 | 0.104 |
| 6 | 3.0 | 1.956 | 0.020 | 1.561 | 0.055 |
| 7 | 3.5 | 2.044 | 0.010 | 1.669 | 0.034 |
| 8 | 4.0 | 2.203 | 0.006 | 1.850 | 0.023 |

For the heavier matter the energy stays within 13 % of the string up to
`4 / g` and then levels off: from there on creating a pair costs less than
lengthening the string. Lighter matter screens earlier and more gradually.
At the two largest distances the charges are one to three sites from the
ends of the chain, and the rise of the energy there is not separated from
an effect of the ends.

### The string in real time

`m / g = 0.25`, the charges `4 / g` apart. Time in `1 / g`.

| Time | 0 | 2 | 4 | 6 | 8 | 10 | 12 | 14 | 16 | 18 | 20 | 22 | 24 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Field of the string | 1.00 | 0.51 | 0.13 | 0.17 | 0.15 | 0.27 | 0.34 | 0.45 | 0.45 | 0.56 | 0.61 | 0.33 | 0.06 |

The field falls below one half between the times `2 / g` and `3 / g` and
reaches its first minimum, 0.13, at `4 / g`. The return to 0.61 at `19 / g`
happens on a chain of 16 sites with the charges three and four sites from
its ends; whether a longer chain would show it was not tested.

## Relation to published values

| Quantity | Computed | Published | Declared tolerance | Agrees |
|---|---:|---:|---|---|
| SU(2) plaquette, `beta = 2.2986` | 0.60196(9) | 0.6018259(46), `12^3 x 16` | 0.0005 | yes |
| SU(2) plaquette, `beta = 2.4` | 0.63003(8) | 0.629995(17), `12^4` | 0.0005 | yes |
| SU(2) `a^2 sigma`, `beta = 2.2` | `chi(3,4)` = 0.295(6) | 0.220 from `a sqrt(sigma)` = 0.4690(100) | above, by at most 60 % | yes, 34 % above |
| SU(2) `a^2 sigma`, `beta = 2.3` | `chi(4,4)` = 0.168(7) | 0.136 from 0.3690(30) | above, by at most 60 % | yes, 23 % above |
| SU(2) `a^2 sigma`, `beta = 2.4` | `chi(4,5)` = 0.105(5) | 0.071 from 0.2660(20) | above, by at most 60 % | yes, 49 % above |
| SU(2) critical coupling, four steps in time | between 2.25 and 2.35 | 2.2986(6) | ratio at most 0.8 below, at least 0.9 above | yes |
| U(1) transition | between 0.95 and 1.05 | 1.0111331(21) | ratio at least 0.9 below, at most 0.8 above | yes |

Sources of the published values:

- Plaquettes: B. Lucini and M. Teper, JHEP 06 (2001) 050,
  arXiv:hep-lat/0103027, Table 7; A. Athenodorou and M. Teper, JHEP 12 (2021)
  082, arXiv:2106.00364, Table 1.
- String tensions and the critical coupling: J. Fingberg, U. Heller and F.
  Karsch, Nucl. Phys. B 392, 493 (1993), arXiv:hep-lat/9208012, Tables 3 and
  5. The string tensions are listed there as `a sqrt(sigma)` for other
  lattices (`8^3 x 10`, `10^4` and `16^4`); the squares are computed here.
- U(1) transition: G. Arnold, B. Bunk, T. Lippert and K. Schilling, Nucl.
  Phys. B (Proc. Suppl.) 119, 864 (2003), arXiv:hep-lat/0210010, Equation 3.
  The transition is of first order, so no run is placed at it.

The comparison of the string tension is one-sided by construction: a Creutz
ratio of small plain loops still contains the short-distance part of the
force and overestimates. Couplings of `beta = 2.5` and above are not
replayed: there the lattice is finer and loops of five steps are further
from the plateau.

The loss of confinement with temperature was found with the Polyakov loop by
L. McLerran and B. Svetitsky, Phys. Lett. B 98, 195 (1981), and by J. Kuti,
J. Polonyi and K. Szlachanyi, Phys. Lett. B 98, 199 (1981). The breaking of
the string by pair creation in one-dimensional QED in real time is described
by F. Hebenstreit, J. Berges and D. Gelfand, Phys. Rev. Lett. 111, 201601
(2013), arXiv:1307.4619, with moving charges and another method; no number
of that paper is compared here.

The canonical graph cites the SU(2) computation of M. Creutz (1980) for
confinement and, for the breaking of the string in QCD with two flavours of
quarks, G. Bali, H. Neff, T. Duessel and others, Phys. Rev. D 71, 114513
(2005). This case replays the first in its own small version. For the second
it shows the mechanism in a simpler theory, not the QCD result. Creutz also
reports that SU(2) at zero temperature shows no transition between strong
and weak coupling; this case does not test that.

## Reproduce

```sh
npm run case:level-1:confinement:verify
```

recomputes every row in parallel processes (about ten minutes on eight
cores) and compares it with
[`artifacts/confinement.json`](artifacts/confinement.json). The runs are
seeded and repeat exactly on one machine. The comparison still allows for a
machine whose elementary functions differ in the last digit, which changes a
Monte Carlo history: an estimate may differ by 6 combined standard errors
plus `2e-5`, an error by a factor of 3, and every other number by a relative
`1e-6`. `npm run case:level-1:confinement` rewrites the table. The test
[`level-1-confinement.test.mjs`](../../test/cases/level-1-confinement.test.mjs)
checks the error estimate and the Creutz ratio on constructed data, the
ordered lattices, the mean plaquette of SU(2) at strong coupling and of U(1)
at weak coupling against their known limits, the ground state of a chain of
eight sites against a dense diagonalization, and the energy of the pair
against the string for heavy matter. It recomputes the row of the real-time
run and derives the comparisons again from the stored rows.

## Interpretation boundary

- SU(2) stands in for SU(3). Both confine, but the numbers of this case are
  not numbers of the strong interaction, and nothing is converted to
  physical units.
- The gauge runs have no quarks. They show the force between static
  sources, not hadrons, their masses or their formation.
- One lattice size per part (`12^4`, `10^4`, two volumes at four steps in
  time), one seed per row and a few couplings. No limit of zero lattice
  spacing or infinite volume is taken.
- The loops are plain, without smearing, and at most five steps long. The
  string tension is therefore only bounded from above, and the existence of
  a plateau is taken from the published work, not shown here.
- The critical coupling and the U(1) transition are bracketed by a tenth of
  a unit of `beta`, not located. The order of either transition is not
  examined.
- The chain is quantum electrodynamics in one space dimension with 16 or 20
  sites at one lattice spacing. There the field cannot spread, so charges
  are confined for a simpler reason than in QCD. The case shows string
  breaking as a mechanism, not the QCD result.
- The solvers are checked against known limits by the test and against
  published values by the table. They are not an independent review of the
  published computations.
- Nothing here derives Level 1 from the Level-0 model. The case states what
  published lattice theory says about confinement, at a size that can be
  rerun, and leaves open how a gauge field of this kind could arise from
  Level-0 objects.
