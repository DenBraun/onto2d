# Foundations and graph construction

The construction principles below are research proposals. They require scoped
tests and independent scientific review.

The supplied texts contain a recognizable construction idea: configurations
become admissible, acquire persistent identity, and provide carriers and
constraints for another round of organization. The missing link is a justified
procedure from those principles to individual graph decisions.
The papers and archive supply principles, definitions and proposed algorithms;
scientific justification for individual nodes and relations requires separate
evidence. The canonical graph implements a partial, explicitly scoped model.

## Scope and reproducibility

The supplied manuscripts and archive are research inputs. Their identities and
the finite mathematical witnesses are checked by `verify.py`. Current entities,
claims and proposed rules live in `references/canonical/graph.json`.

```sh
python3 models/causal-emergence/reconstruction/verify.py
```

Findings F13–F16 and F19–F21 rest on the evidence tables of the charged-node
case, in one and in three space dimensions, and are replayed by a separate
check:

```sh
python3 models/causal-emergence/canonical/verify-charged-node.py
```

## What the sources contribute

| Source and locator | Reusable contribution | Disposition and limit |
|---|---|---|
| Topology, pp. 3–5 | Distinguishability, compensation and directional primitives | Formal context and definitions; explicit operational domains remain necessary |
| Topology, pp. 15–24 | Irreducible closure followed by a separate objecthood threshold | Keep resonance, localization and persistence as separate claims and gates |
| Topology, pp. 27–35, especially Eq. (55) | New carriers change the admissibility conditions of the next construction cycle | Represent the carrier interface and rule transition explicitly; its calculation remains open |
| Theory, pp. 37–38, 57–61 | Configurations, typed operators, arising/maintenance/modulation | Separate mechanism, relation semantics, lifecycle role and context |
| Theory, pp. 77–78 | Completeness relative to declared requirements, with separate evidence | A completeness index is not a probability that a graph is true; the text itself states this limit |
| Theory, pp. 98–100 | Direct, effective and not-yet-formalizable descriptions | Do not assign a Lagrangian before state variables and operators are defined |
| `mvp.txt`, lines 5–44, 60–89 | Formula, component, constraint, origin and simulation records | Preserve as distinct scientific objects; defer another DSL implementation until semantics are settled |
| `OntoUML.txt`, lines 11–51, 104–114 | System level versus approximation level; explicit transition objects | Useful modelling distinctions; archived syntax and compatibility are proposals |
| `log.txt`, lines 16–26, 84–146, 440–445 | Candidate gaps, formula decomposition, coarse-graining and invariant tracing | Candidate backlog and traceability requirements; no automatic addition of nodes or equations |
| `LifeSynth Solutions.txt`, lines 25–73 | Functional substitution and continuity under replacement | Research motivation; no evidence of a successful transfer of consciousness |
| `LifeSynth_Solutions_v2.txt`, lines 38–89 | Multi-scale intervention comparison and typed hypergraphs | Reuse the comparison question; repair the mathematical contract |
| `LifeSynth_Solutions_v3.txt`, lines 24–108 | Proof obligations for changes, negative proxy tests, evidence milestones | Useful experimental design ideas; proposed implementations and identity claims remain unverified |
| `Lisy_eng.txt`, lines 25–111 | English version of the v3 concepts | A closely corresponding translation, not an independent result |
| `Research Plan Emergence.txt`, lines 14–43, 49–55 | Necessary-condition, representation and engineering questions | A research agenda; milestone labels are not evidence of completed validation |
| `new layer.txt`, lines 1–71, 175–195, 274–289 | 24 agent/institution and 28 virtual-world candidates, with rule-governed environments | Scenario material. The 52 candidates do not constitute 52 required missing nodes |
| `substack.txt`, lines 1–19, 26–118 | Continuity-supporting infrastructure and an editorial programme | Distinguish process, support and interface; keep future scenarios outside established claims |

The archive is useful evidence of the project's intellectual direction. Its
promotional passages, speculative scenarios, and conversational endorsements
should not become evidence entries for the phenomena they discuss. Nor should
the graph's completeness be defined by collecting every archived suggestion.

## Mathematical findings that change representation

### F01 — Conditional geometry, not an unrestricted derivation

Topology pp. 6–10 chooses two primitive directions, a real symmetric bilinear
form, a nondegenerate quadratic derivative action, and restrictions excluding
other operators. Within a sufficiently explicit indefinite bilinear class,
the normal-form argument is meaningful. The assumptions about ordered
asymmetry and compensatory boundedness still need mathematical predicates
before they can establish that the indefinite class is forced.

Represent the assumptions, the conditional result and any physical
identification separately. Keep the early premetric frame separate from the
later analytic metric: otherwise a metric becomes an unexplained prerequisite
of the directions from which the paper later argues for it.

### F02 — An explicit operator/mass sign inconsistency

On p. 13 the paper simultaneously gives:

```text
(24) Box psi + m2 psi = 0
(25) Box = -d2_t + d2_x
(26) m2 = omega^2 - k^2
psi = A exp(i(kx - omega t))
```

Substitution into (24)–(25) gives
`(omega^2 - k^2 + m2) psi = 0`, hence `m2 = k^2 - omega^2`.
For `k=1`, `omega=2`, Eq. (26) gives `m2=3`, but the residual coefficient is
`6`. The conflict also occurs in Eqs. (8)–(9), p. 8.

The existing [Phase-B model](../../../cases/level-0-oscillator/model-v1.json)
uses `d2_t psi - d2_x psi + m2 psi = 0`, which is consistent with its
dispersion relation. It therefore verifies its declared convention, not all
three source equations simultaneously. Repair the source convention across
the metric, action, equation and dispersion together in a future revision;
changing one sign in isolation may move the inconsistency elsewhere.

### F03 — Stationarity, a minimum and stability need separate tests

Topology pp. 14–15 and 33–34 moves between stationary action, minimized action
and stable configurations. These statements are not interchangeable. For the
displayed indefinite quadratic action, variations depending on time and space
can have opposite signs. For example, on a periodic square, the real
variations `epsilon sin(t)` and `epsilon sin(2x)` with `m2=3` contribute
`-4 pi^2 epsilon^2` and `+pi^2 epsilon^2`. The quadratic part is indefinite.
Stationarity eliminates the first variation; it does not make this second
variation positive or prove dynamical persistence.

Keep equation satisfaction, extremum selection and stability as separate
results. A deliberately defined nonnegative selection score may be minimized,
but it is a different mathematical object from the indefinite action.

### F04 — Three is conditional on the closure definition

On pp. 16–17 the dyad is a segment and the triad is the first genuine loop.
That is consistent with an **undirected simple graph without self-loops**.
A finite census of all 11 labelled graphs on one through three vertices
recovers three as the smallest cycle size. Directed graphs admit two-cycles,
and other relation models have different primitives.

This is a relative structural minimum. It does not prove that every stable
physical object needs three components, that a three-body system is necessarily
irreducible in the required dynamical sense, or that a support triangle models
an irreducible three-way interaction. A three-way coupling may need a hyperedge
or an explicit rule instance; its pairwise projection loses joint semantics.

### F05–F06 — Balance and density do not establish localized closure

The balance conditions on pp. 19–20 and 25 are insufficient on their own.
Take amplitudes one, `k=(1,2,-3)` and `omega=(2,3,-5)`. Both sums vanish,
but the sum of the three plane waves is spatially periodic. At every fixed
time its squared norm per `2pi` interval is `6pi`; over the whole line the
norm diverges. Removing any one mode leaves `4pi` per period, not zero.
Thus balance does not imply localization, and `|Psi|^2` does not necessarily
collapse when a constituent of the proposed closure is removed.

This counterexample targets the claimed sufficiency of the balance equations.
It does not purport to solve an independently specified nonlinear self-binding
model. Such a model is precisely an additional obligation.

Separate local density `rho` from integrated quantity `Gamma`, with support,
measure, normalization and transformation group. For fixed support
and measure, global phase invariance is directly justified. Conservation in
time, localization and persistence require additional dynamics and evidence.

### F07 — Nonlinear coupling is a model proposal with negative case evidence

Topology pp. 25–26 defines `Psi=sum psi_i` while writing a cubic term in the
individual fields. The independent variation variables, constraints and
projection to a single effective equation must be specified. Neither the name
of the coupling nor a stationary equation establishes bounded stable solutions.

The existing [boundedness preflight](../../../cases/level-0-oscillator/PHASE_C_PREFLIGHT.md)
has a negative result for its declared free cubic potential. Stabilized
follow-ups use additional model assumptions; the
[integrated portable study](../../../cases/level-0-oscillator/LEVEL_ZERO_VALIDATION_V3.md)
admits no object-qualified CRT candidate. This supports rejection within those
specified models, not a theorem that every possible completion fails. Those
follow-ups are static; a completion with rotating phases is assessed in F13.

The proposed graph preserves the CRT carrier **class and hypothesis** but
does not manufacture a successful instance or feed failed candidates into the
ensemble gate.

### F08–F12 — Coordinates and later steps remain explicit obligations

- The paper develops local density and objecthood by the end of Phase B, then
  formalizes nodes in Phase C and later refers to nodes formed there. Preserve
  this phase ambiguity. Neither phase is automatically kernel derivation depth.
- `E=hbar omega` and `p=hbar k` do not, by themselves, make continuous
  frequencies or wave numbers discrete. The discrete-scale hypothesis needs a
  separate spectrum or admissibility rule.
- A nonzero inter-node coupling does not automatically prove collective
  stability. A list of nodes, an ensemble and a promoted carrier are distinct
  objects of evaluation.
- The p. 34 selector leaves metric definitions and coefficients open. A
  selected candidate needs a specified cohort and uncertainty/sensitivity
  record; tied minima remain alternatives.
- The directional branch of anisotropy, perturbation test, directional
  gradient and transport bias has no sufficiently specific derivation in the
  fully reviewed topology paper. Perturbative persistence supplies a related
  question for the perturbation test, not a proof of the full branch.
  Keep these proposals available with their missing definitions recorded.

### F13–F16 — A charged node exists in the declared model; an ensemble in one shared field does not

The [charged-node case](../../../cases/level-0-oscillator/CHARGED_COLLECTIVE.md)
completes the nonlinear action with three complex fields, the cubic closure
term `Re(psi1 psi2 psi3)`, a stabilizing quartic term and rotating phases
`psi_i = f_i(x) exp(i omega_i t)` with `omega1 + omega2 + omega3 = 0`. The
closure term is invariant under the two-parameter family of phase rotations
whose phases sum to zero, so two charges are conserved. For three-wave
interaction these are the Manley–Rowe invariants.

- **F13.** Five of six declared nodes pass every objecthood gate in `1+1`.
  Each is a localized stationary state with two conserved charges. Its
  unconstrained second variation has one negative direction, and the charge
  response has one positive eigenvalue: the node is a saddle of the energy
  that persists at fixed charge. This is the count criterion of
  Vakhitov–Kolokolov and Grillakis–Shatah–Strauss. Four of the five have less
  energy than free quanta that carry the same two charges; the fifth
  (`weaker-coupling`) lies 0.7 % above that energy, so it is stable only
  against small perturbations. The particle numbers of the three fields are
  not conserved, so the comparison is with the least energy over all particle
  numbers that give the two charges. The object is a model solution of the
  class of nontopological solitons with a conserved charge (Q-balls); no
  physical instance is admitted.
- **F14.** No two-node state persists in one shared field: all 14 evaluated
  states depart or have no stationary state, and none of 7 evaluated pairs of
  larger nodes is bound. The node energy is concave in charge at every
  qualified node, so one node of the total charge has less energy than two.
  Published simulations of single-field Q-balls report the same: in-phase
  Q-balls coalesce, out-of-phase ones repel, and no bound state of separate
  Q-balls is reported in one, two or three space dimensions.
- **F15.** When each node has its own three fields, all five evaluated pairs
  persist, while the shared-field pairs in the same box depart. Persistence of
  a pair therefore needs something that keeps the members distinct. The source
  does not specify it.
- **F16.** Propagating modes with `omega = sqrt(m2 + k^2)` close a resonant
  triad only when the sum mode has `m3 >= m1 + m2`. Three modes of one closure
  parameter cannot be resonant. The declared nodes with equal parameters are
  bound states below the mass of each field, not triads of propagating modes.

Represent the node as a model solution that depends on a conserved closure
charge, keep the carrier class without a physical instance, and keep the
ensemble as an open class: what bounds the size of a node, and what keeps
members distinct, are obligations of the theory. The results concern one
space dimension and the declared functional.

### F17–F18 — What published results say about the ensemble and about direction

F14–F15 leave open what keeps the members of an ensemble distinct and what
bounds a node; F12 leaves the directional branch without a derivation.
Published work was read for both. The canonical graph cites only the passages
read, and each source record states the version and the pages read.

- **F17.** None of the published mechanisms read yields an ensemble of
  separate nodes in one classical field.
  - *Long-range repulsion.* K. Lee, J. A. Stein-Schabes, R. Watkins and
    L. M. Widrow claim a maximal charge for a soliton coupled to a gauge
    field, defined by `dE/dQ = m`. I. E. Gulamov, E. Ya. Nugaev and
    M. N. Smolyakov derive `dE/dQ = omega` for these solitons; since
    `omega < m`, the defining condition cannot be met. They reject the
    estimate and the general statement, allow a maximal charge as a property
    of particular potentials, and leave stability against fission unsettled
    in general. The claim is disputed, not established.
  - *Topological charge.* It fixes the total charge, not the number of
    objects. In the Skyrme model the minimal-energy states of baryon number 2
    to 22 are single shells, bound against removal of one Skyrmion
    (R. A. Battye, P. M. Sutcliffe; numerical).
  - *Exclusion.* An energy bounded below in proportion to the number of
    particles is proved for quantum Coulomb matter of fermions (Dyson and
    Lenard; Lieb and Thirring) and fails for charged bosons, whose energy
    falls as the 7/5 power of the number (Dyson; Conlon, Lieb and Yau). These
    theorems, read in E. H. Lieb's survey, concern quantum particles and not
    solitons of a classical field.
- **F18.** A node has no direction by itself where the functional has none.
  A positive solution of `Delta u + f(u) = 0` that vanishes on the boundary
  of a ball is radially symmetric for every `f` (B. Gidas, W.-M. Ni,
  L. Nirenberg). In the whole space, positive decaying solutions of a
  cooperative, fully coupled system are radially symmetric about one common
  point and decreasing (J. Busca, B. Sirakov); for one equation the condition
  is `f'(u) <= 0` near zero, which holds for a soliton whose frequency lies
  below the mass. Published
  solitons with a direction leave these hypotheses: spinning Q-balls carry a
  phase winding `exp(i N phi)`, their amplitude vanishes on the axis, their
  angular momentum is `J = N Q`, and at equal charge their energy exceeds
  that of the spherical state (M. S. Volkov, E. Wöhnert; numerical). In the
  declared functional the envelopes obey `Delta f_i + F_i = 0` with
  `dF_i/df_j = 2 lambda f_k - 2 g f_i f_j`, which is negative where
  `g f_i f_j > lambda f_k`: the system is not cooperative for all field
  values, as the theorem requires, so the theorem is not applied to it. This
  does not make its nodes asymmetric: the nodes computed in three space
  dimensions are spherical (F19).

Keep the ensemble as an open class and state its obligation as distinctness
of the members together with an energy proportional to their number. Keep
anisotropy as a hypothesis that needs a stated source of direction: a phase
winding, a profile that changes sign, a term that depends on position or
direction, or a coupling outside the cooperative class. Neither finding
changes a status, and neither has an executable check.

### F19–F21 — The node exists in three space dimensions; a repulsion gives it a preferred charge and binds nothing

F13–F16 concern one space dimension, and F17 leaves open what bounds a node
and what keeps nodes apart. Two further cases compute both for the declared
functional: [a repulsion of finite range](../../../cases/level-0-oscillator/FINITE_RANGE.md)
in `1+1` and [three space dimensions](../../../cases/level-0-oscillator/THREE_DIMENSIONS.md).
They add one term to the energy, `0.25 h n Phi` with `n = sum |psi_i|^2` and
`(-Laplace + mu^2) Phi = n`: a repulsion between densities of range `1/mu`,
of Coulomb type for `mu = 0`. The term is static and put in by hand. It is
not a field with its own dynamics, and the source does not contain it.

- **F19.** The node exists in `3+1`. All six declared nodes are spherically
  symmetric stationary states with 0.70 to 0.98 of the energy of free quanta
  that carry the same charges. Each has one negative direction, in the
  spherical sector, matched by one negative eigenvalue of `E''(Q)`, and no
  other in the sectors `l = 0` to `4`; the kernel holds only the two phase
  rotations and the translations. The count criterion of F13 therefore holds.
  Without the repulsion nothing bounds a node: the energy per charge falls
  along all six branches as far as they were followed, and two nodes released
  2 or 2.5 node radii apart merge in 12 of 12 cases.
- **F20.** With the repulsion the energy per charge has a minimum at a finite
  charge, on 17 of 18 branches in `1+1` and on 16 of 18 in `3+1`. The node at
  the minimum has no negative direction and is stable by count, and
  `E = omega_1 Q_1 + omega_2 Q_2` holds there to `1.8e-8`. No probe moves it:
  17 of 17 nodes in `1+1` and the 12 nodes followed in time in `3+1`. Two
  such nodes released apart move apart, 17 of 17 in `1+1` and 12 of 12 at 2.5
  node radii in `3+1`, where the same pairs without the repulsion merge.
  Nothing binds them. The overlap energy of two nodes is repulsive at every
  evaluated distance in `3+1`; in `1+1` its deepest attraction is `3.1e-6` of
  the pair energy, against `4e-4` required for a bound pair. In `1+1` two
  nodes between walls form a stationary pair in 17 of 17 cases. Released in
  contact in `3+1`, two nodes fuse in 8 of 12 cases.
- **F21.** A node well above the preferred charge does not persist. In `3+1`
  its centre becomes less dense than the shell around it, on 12 of 16
  branches from 1.0 to 2.5 preferred charges. The sphere then loses stability
  in the quadrupole sector `l = 2`: at 3.6 to 3.9 preferred charges under the
  repulsion of Coulomb type (4 branches) and at 2.0 to 2.2 under the range of
  10 (4 branches). Stretched by 2 %, a node above this onset divides in 6 of
  6 cases, into two equal nodes or into two equal nodes with a smaller one
  between them; below the onset it stays whole in 7 of 7. In `1+1` a lump of
  three preferred charges breaks into two to five fragments in 12 of 12
  cases. The loss of the spherical shape gives the node a direction, but the
  outcome is division into spherical nodes: no persistent node with a
  direction was found.

Represent the node as a model solution in one and in three space dimensions.
Keep the ensemble as an open class with a changed obligation. With the
repulsion the members stay distinct and have one preferred charge, so
distinctness no longer needs a field per node; what is missing is anything
that holds them together. A bound state needs an attraction that the model
does not have. A collective of unbound nodes at a finite density needs
something that keeps the density finite, as the walls do in `1+1`, and an
observable of the collective. Which of the two an ensemble is, is a decision
of the theory. Keep anisotropy as a hypothesis: the spontaneous loss of the
spherical shape ends in division. The repulsion itself is an added
assumption; F17 stands for a gauge field with its own dynamics. The cases
have not been reviewed independently, and no second implementation
reproduces them.

## Archive issues to resolve before reuse

| Locator | Finding | Consequence |
|---|---|---|
| `log.txt`, lines 84–146 | Formula and component IDs occupy overlapping numeric namespaces; the table mixes a 3+1 metric with 1+1 actions and points from a kinetic-only action to a massive equation | Preserve namespaces, variable bindings, dimensions, term provenance and actual derivation steps |
| `log.txt`, lines 203–249 | Adds epsilon connections solely between successive phases and normalizes arbitrary weights; a zero-outdegree row stays zero | This can define a declared navigation model, but it does not infer physical transitions; the zero row is not stochastic |
| `log.txt`, lines 256–296 | Infers autonomy and arising dynamics from SCCs and a Markov representation | SCC membership alone supplies neither objecthood nor a measured temporal transition law |
| `log.txt`, lines 30–36 | Proposes closure/information criteria and claims a completeness score diagnoses scientific adequacy | Define context, target and thresholds; completeness is relative to the selected vocabulary, and directed information is not automatically an intervention effect |
| LifeSynth v2, line 64; v3, lines 40–50; English v3, lines 41–50 | Uses an inverse abstraction map without defining invertibility or a lifting distribution; calls the condition bisimulation; lists KL divergence as a metric | Use a common output space and forward maps; distinguish distribution agreement from a transition-by-transition bisimulation. KL is a divergence, not a metric |
| LifeSynth v3, lines 65–67 | Proxy collisions are proposed as negative tests | Preserve this useful design, while keeping subjective continuity distinct from proxy/task equivalence |
| `OntoUML.txt`, lines 23–24, 89–93 | Declares a process to be a subtype of Relator and asserts export compatibility | Require a semantic translation and conformance evidence. gUFO distinguishes reified relationships from events/processes |
| `OntoUML.txt`, lines 188–194; `log.txt`, lines 84–96; LifeSynth v3, lines 5, 69–77 | Level and phase labels differ between drafts; the v3 source-code references are unversioned | Use source-qualified coordinates and versioned node references; level numbers cannot be treated as shared measurements |
| `mvp.txt`, lines 64, 82, 123–131, 254–261; research plan, lines 49–55 | Reliability-by-count, strong completion claims and priority claims lack attached validation | Preserve the plans without converting them into scientific status |
| `log.txt`, lines 308–435; `new layer.txt`; `substack.txt` | Speculation about cosmological cognition, gravity, digital subjects and future societies | Treat as hypotheses/scenarios; neither endorsement nor conceptual compatibility establishes a causal relation |

The process/relator distinction can be checked against the project's intended
external vocabulary: [gUFO Relator and Event definitions](https://nemo-ufes.github.io/gufo/).
That specification supports semantic review; it does not certify this proposed
OntoUML extension.

## What “minimal” should mean

Choose the target property and comparison regime before searching. A useful
support formulation is:

```text
P(H; context, dynamics, observation protocol) holds
and no admissible proper subconfiguration H' of H preserves that P.
```

This is **inclusion minimality**. A smallest cost or cardinality solution is a
separate global optimization within a declared candidate universe. Testing
only single deletions does not prove global minimality when predicates are
non-monotone or substitutions are allowed. A minimal predictive description
is different again; its cost concerns retained information or description,
not necessarily physical constituent count. Stationary action is a fourth
notion and cannot stand in for the other three.

Every minimality claim needs: candidate universe, target, scope and boundary,
allowed edits/substitutions, cost or partial order, evaluation protocol,
search bounds, and all surviving tied alternatives. None may be inferred from
an attractive geometry score or the current graph's size.

An external methodological precedent is the minimal predictive representation
in [Shalizi and Crutchfield, Theorem 2](https://arxiv.org/html/cond-mat/9907176v2).
Their complexity measure and predictive-sufficiency assumptions are essential;
the result does not establish a universal minimum of physical components or
identify intervention mechanisms from a time series.

## How stable complexity can supply effective rules

The paper's strongest constructive idea is Eq. (55), p. 32: the completed
configuration changes the admissibility domain for the next cycle. Make that
change a record that can fail verification.

For a proposed macro state `y=q(x)`, start with the obligation

```text
q(T(x,u)) approximately equals T_macro(q(x), omega(u))
```

on a declared domain and time scale. `q` maps states, `omega` maps the allowed
inputs/interventions, and `T_macro` must predict without consulting discarded
microstate information. When different microstates with the same `q(x)` have
different relevant futures, refine the macro state, preserve relevant history,
or report that this effective description is not closed. A useful macro
coordinate also needs a task/observable and comparison with simpler alternatives;
an arbitrary constant map would otherwise pass a vacuous closure test.

For probabilistic causal models compare the forward-mapped distribution
`q_* P_micro(. | do(u))` with `P_macro(. | do(omega(u)))` in the same macro
space. Specify supported intervention sets, sampling uncertainty and tolerance.
Do not assume an inverse of a many-to-one map. This design is motivated by
[Rubenstein et al., Section 4.3](https://arxiv.org/abs/1707.00819), whose exact
transformations also require a surjective order-preserving intervention map.
Our approximate contract remains a proposal and does not inherit their exact
theorem merely by using similar notation.

The checker contains a deliberately small constructive illustration. With
micro-update `(a,b)->(b,b)`, `q(a,b)=b` admits the macro rule `y->y`.
For `q(a,b)=a`, states `(0,0)` and `(0,1)` have the same macro state but
different next macro states; none of the four deterministic binary macro
functions works. This illustrates how to accept or reject an effective rule,
not the emergence of CRTs, consciousness or a new physical law.

The promoted interface should record its carriers, valid operations,
constraints and scope of approximation. It may restrict or enable higher-level
interactions through the organization of the underlying system. Modification
of a fundamental law is a stronger hypothesis requiring separate evidence.
Boundary conditions, effective parameters, emergent dynamical laws and changes
to a software rulebook must not be conflated.

Structural geometry can then help propose configurations, measure their
organization and compare alternatives. It becomes part of the test only after
its relation semantics and lengths have a defined interpretation. The present
shadow flow changes lengths on a fixed source topology; it supplies neither
the nonlinear CRT dynamics nor the missing empirical construction law.
