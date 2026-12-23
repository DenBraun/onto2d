# Canonical graph data

[graph.json](graph.json) is the editable source of the current graph: entities,
claims, publications, proposed construction rules and scoped relations.
The graph is a partial research model; its levels are display groups.

Every scientific claim identifies its source, the passages actually read and
its limitations. Experimental claims also identify a preparation and observable.
A mathematical definition, an observation, an intervention and a hypothesis
have separate roles. Published results are not independent reproductions.

The outer layer is the [arising model](../../docs/architecture/ARISING_MODEL.md): the
264 arisings of the author's catalogue, on levels 0-7, joined by 1105 causes. 447
causes are supported by primary studies of the cause evidence ledger, and 15
Level-0 causes hold inside a declared model; the others remain author hypotheses
until evidence supports them. The
[vocabulary](arising-vocabulary.json) and the [catalogue](arising-catalogue.json)
are bound author sources. Every technical record below belongs to the subgraph of
exactly one arising on its own level.

The technical layer contains 2558 records and 3708 connections. The graph holds
3418 claims, 467 of them cause evidence, and 894 sources. Of the connections, 194
are [reviewed bridges](BRIDGES.md) that join evidence
islands inside a level and across levels, including Level 0 and Level 1. With them the
graph forms two weakly connected components: one with 2552 records on all eight levels
and a six-record redox-reporter island for which no supported bridge was found.
Bridges state shared definitions, measurement principles, interpretation boundaries
and topic scopes; they establish no construction, causation or level order.
The physics review contains 223 study contexts and 144 comparisons.
The biochemistry review contains 61 preparation contexts from 31 publications.
The cellular review contains 70 study contexts from 44 publications.
Observations, interventions, model-based inferences and unresolved transfers
retain their own boundaries.
The organismal review contains 129 study contexts from 51 main publications
and two correction notices.
Morphogenesis, organ function, local inflammatory responses, clinical outcomes
and retinal computations retain distinct preparations and limits. Global immune
hysteresis, a common immune set point and universal surveillance/repair allocation
remain unestablished hypotheses.
In the neural-systems review, existing experiments retain their identities;
twelve additional placebo preparation/readout contexts distinguish pain, motor,
hormonal, immune, airway and subjective outcomes.
In the social-systems review, experiments, observations, simulations and
constitutive documents retain separate roles. Open empirical questions and
unread materials remain attached to their sources.
Holidays have a topic scope of their own: published studies describe how they are
kept and how public mood shifts in the holiday week, while the causes of their
arising stay author hypotheses and the dependency on the year stays open.
Level-2 surface radiometry and propagation retain their finite model and
measurement boundaries.
The Level-3 biochemical scopes include existing retinal photochemistry.
Explicit unresolved hypotheses remain scientific limits, not unfinished source
tasks; completed disposition does not reproduce experiments.
Source-specific [neural scientific obligations](NEURAL_NEXT_REVIEW.md) retain
unread controls, reporting conflicts, raw-data work and competing mechanisms.
They remain open scientific questions.

| Data | Purpose |
| --- | --- |
| [schema.json](schema.json) | Current source contract |
| [arising-vocabulary.json](arising-vocabulary.json) | The author's vocabulary of the table: levels, phases, type roles, causal directions, interaction modes, dependency types, carriers and disciplines |
| [arising-catalogue.json](arising-catalogue.json) | The author's catalogue of arisings: cells, parent relations, clusters and domains, the root and the Level-0 principle |
| [cause-evidence-review.json](cause-evidence-review.json) | Primary studies read as evidence for causes between arisings |
| [retinal-review.json](retinal-review.json) | Retinal study contexts and competing explanations |
| [routing-review.json](routing-review.json) | Matched retinal comparisons and measured data cells |
| [optical-review.json](optical-review.json) | Material response and measurement boundaries |
| [visual-review.json](visual-review.json) | Visual relay, cortical organization and feedback |
| [neural-review.json](neural-review.json) | Neural preparations and interpretation tests |
| [neural-systems-review.json](neural-systems-review.json) | Level-6 topic scopes, plus additional contextual-treatment preparations |
| [social-systems-review.json](social-systems-review.json) | Level-7 topic scopes with distinct social preparations and models |
| [physics-review.json](physics-review.json) | Physical experiments, computational contexts and conditional interpretations |
| [biochemistry-review.json](biochemistry-review.json) | Biochemical preparations, measured responses and conditional mechanisms |
| [cellular-review.json](cellular-review.json) | Cellular organization, regulation and immune preparations with scoped interpretation limits |
| [organismal-review.json](organismal-review.json) | Tissue, organ, physiological, inflammatory and retinal preparations with scoped comparisons |
| [source-readiness.json](source-readiness.json) | Representation roles and Formal Core requirements |
| [interaction-pilot.json](interaction-pilot.json) | Case selections, candidate tests and separate-publication transfer checks |
| [BRIDGES.md](BRIDGES.md) | Reviewed bridges between evidence islands and levels, remaining separate records and rejected candidates |

The graph stores fourteen source-bound `interactionCases`, thirty-two typed
properties and ten proposed `interactionAnalogies`. Case records bind conditions,
resources, responses, finite observation/inference horizons and unknowns to their
existing claims and preparation identities. Model Studio exposes System, Evidence
and Hypotheses views, a case selector and complete case evidence at each anchor.
Related records link to that anchor. Supplied inputs remain distinct from tested
necessity, inferred kinetics from observed durations, and product plateaus from
loss of materials or function.

The [interaction comparison](../../cases/canonical-interactions/README.md) selects
these canonical records without storing a second scientific case catalogue. It compares
conditions, persistence and operation across existing physics, chemistry and
biochemistry records. The selection is retrospective; no new physical relation,
prospective validation or universal organization law is admitted.
Three separate primary studies test transfer of the comparison criteria; their
reading limits and source records remain in the pilot rather than becoming
canonical physical claims.

The [construction policy](../../docs/architecture/SOURCE_POLICY.md) explains how
evidence enters the graph.

```sh
npm run model:causal-emergence:verify
```

Original manuscripts remain research inputs. Formal Core implementation
follows the data review.

## Protein folding and enzyme assays

The [RNase refolding experiment](https://doi.org/10.1073/pnas.47.9.1309)
separates chemical and spectral changes from substrate-dependent recovered
activity. Its disulfide-interchange explanation remains tentative. The
[lymphotactin study](https://doi.org/10.1073/pnas.0709518105) distinguishes
alternative restrained folds, engineered variants and ligand-sensitive response
assays. The unresolved construct identity and unread supplement remain explicit.
The [alpha-lytic protease study](https://doi.org/10.1038/27470) infers kinetic
metastability from fitted rates and extrapolation; it does not directly sample
equilibrium populations or observe millennial folding times. These preparations
do not support a universal unique native fold or a universal free-energy minimum.

The [KSI study](https://doi.org/10.1073/pnas.0911168107) separates initial-rate
fits, a double-mutant analogue crystal and fluorophenolate spectroscopy. Its
Table S2 arithmetic conflict is retained. Mutation effects do not isolate one
hydrogen-bond energy, and the spectra do not measure a local dielectric constant.
The [T4 lysozyme study](https://doi.org/10.1073/pnas.96.16.8949) separates
endpoint products, qualitative activity and conditional structural mechanisms.
Its product ratio is not an initial-rate enhancement; inherited controls,
unrefined double-mutant datasets and conflicting peak labels retain their limits.
These same acquisitions support the catalysis and active-site scopes without
creating independent replications.

The [CAPN study](https://doi.org/10.1038/nsmb1132) supplies a finite negative
cooperativity case, with distinct NMR and calorimetric preparations. Distal
motion and amide-exchange responses do not measure intrinsic bond strength or
identify one communication pathway. Model-based conformational entropy is an
upper bound and differs from total calorimetric entropy. The isolated protein
fragment supplies no transcription or catalytic-turnover assay.

The hammerhead studies by [Penedo](https://doi.org/10.1261/rna.5268404) and
[Boots](https://doi.org/10.1261/rna.1010808) separate global FRET titrations from
reaction progress in differently prepared strands. A global proximity response
does not identify catalytic competence. Cleavage-plus-ligation equilibration,
active fractions, ion backgrounds, source extrapolation and the unresolved
calcium table/prose conflict retain their own limits. Supplied synthetic RNA
demonstrates finite reaction functionality; it does not establish autonomous
RNA manufacture, repeated turnover, inheritance or early-life history.

## Recognition, hydration and protein quality control

The [HEWL-D1.3 crystal](https://doi.org/10.1126/science.2426778) supplies a
resolution-limited bound interface. Unbound D1.3, quantitative affinity and a
binding route are outside its admitted evidence. The
[BPTI hydration study](https://doi.org/10.1021/ja038325d) separates water
relaxation, source fits and conditional surface-water assignments. Apparent
populations, excluded data and the unresolved W111 interpretation remain explicit;
no ionic shell or universal long-range solvent ordering follows.

The [chaperonin comparison](https://doi.org/10.1073/pnas.0809794105) distinguishes
client recovery after release from fluorescence and aggregation proxies.
The [proteasome study](https://doi.org/10.1038/nsmb814) separates tagging,
initiation, unfolding, clipping and degradation in lysate. Neither supplies a
measured universal chaperone-to-proteasome routing system.

## Reaction energy and regulated cellular responses

Selected [IUPAC conventions](https://doi.org/10.1039/9781847557889) distinguish
activity-based equilibrium, elementary activation quantities and composite
turnover. The [reconstituted energy-transduction study](https://doi.org/10.1016/S0021-9258(19)43080-9)
keeps external-pH traces separate from a phosphorylation-trapping reporter.
Modern protein machinery does not instantiate protein-free primitive coupling.

The [glutathione-linked reporter](https://doi.org/10.1038/nmeth.1212) separates
purified-sensor characterization, intracellular ratios, imposed reduction and
finite recovery. It does not directly measure every redox couple or recycling
flux. The [yeast pH study](https://doi.org/10.1074/jbc.RA117.000422) supplies
source-calibrated glucose/genotype responses; incomplete calibration transfer,
essential-gene exclusions and the proposed feedback mechanism retain their limits.

## Model membranes and nonenzymatic template chemistry

The [Mansy vesicle study](https://doi.org/10.1038/nature07018) separates solute
permeation, short-polymer retention and externally fed modified-DNA extension.
[Zhu and Szostak](https://doi.org/10.1021/ja900919c) distinguish supplied-lipid
growth, externally forced division and short-RNA redistribution. The
[osmotic competition study](https://doi.org/10.1126/science.1100757) measures
membrane-area redistribution, not heritable genotype-frequency selection.

The [Prywes RNA study](https://doi.org/10.7554/eLife.17756) distinguishes prepared
activation, helper-dependent extension, separate match/mismatch rates and mixed
short-template growth. Its reported discrimination average is not measured
genome-copying fidelity. Caption/Methods condition conflicts remain unresolved;
supplied substrates and external inputs do not establish autonomous reproduction.

## Genetic information, networks and membrane chemistry

[DNA isotope partition](https://doi.org/10.1073/pnas.44.7.671) supports a
qualified semiconservative-copying interpretation; separate
[RNA synthesis](https://doi.org/10.1073/pnas.48.1.81) and
[polyU-dependent peptide assays](https://doi.org/10.1073/pnas.47.10.1588)
retain finite product and composition evidence rather than complete sequence
fidelity or expression machinery. The [worm RNA-interference study](https://doi.org/10.1038/35888)
keeps phenotypes, fluorescent reporters and transcript staining distinct;
it does not identify the complete modern silencing mechanism or permanent inheritance.

[Reciprocal RNA ligation](https://doi.org/10.1126/science.1167856) demonstrates
finite amplification with supplied substrates and replenishment. The separate
[CETCH assay](https://doi.org/10.1126/science.aah5237) combines intermediate
isotope labeling with a coupled product trap. Neither establishes complete
resource autonomy, indefinite persistence or adaptive metabolic control.

[Ddx4 terminal-region droplets](https://doi.org/10.1016/j.molcel.2015.01.013)
have distinct demixing, tracer-mobility and DNA-partition preparations.
[Phospholipid synthesis](https://doi.org/10.1021/acssynbio.7b00265) occurs in
pre-existing liposomes; dye response precedes conversion, and morphology
comparisons change multiple conditions. No universal condensate mechanism,
de novo boundary origin or self-maintaining cell follows.

## Benign-phage evidence boundaries

The MS2 studies separate [optical assembly trajectories](https://doi.org/10.1073/pnas.1909223116),
[asymmetric genome density](https://doi.org/10.1038/ncomms12524) and
[association with isolated pili](https://doi.org/10.1016/j.str.2013.05.012).
Their calibration, resolution and reading limits remain attached to each
context. They do not demonstrate maturation to infectious competence,
complete cellular entry, a full infection cycle or host-expression reprogramming;
those broader hypotheses remain unresolved.

## Primordial nuclear synthesis and abundance inference

The primordial-nucleosynthesis scope uses a specified expanding nuclear
reaction network, separate from later atomic recombination. The selected
[Pitrou model](https://doi.org/10.1016/j.physrep.2018.04.005) supplies weak-rate,
thermal and nuclear inputs, deuterium photodissociation and light-isotope flow.
Unstable intermediates and later beryllium-7 conversion cannot be omitted from
the eventual lithium bookkeeping.

[Cooke's selected HIRES observations](https://doi.org/10.3847/1538-4357/aaab53)
provide absorption profiles. A response and component model yields a fitted
neutral-column ratio; an ionization assumption identifies it with D/H. A
separate seven-system analysis supplies the reported primordial estimate.
The selected absorber is part of that sample. Pixel correlations, model
variations and the internal new-exposure date/duration discrepancy remain
explicit; the analysis has not been independently refitted.

[Aver's helium reanalysis](https://doi.org/10.1088/1475-7516/2015/07/011)
retains its emissivities, infrared scaling, weak temperature prior and
zero-metallicity regression. Sixteen qualifying observations correspond to
15 distinct objects. The inferred helium mass fraction is neither a direct
BBN-era measurement nor a helium number ratio.

Astrophysical primordial-abundance estimates do not require adopting the BBN
model. Comparing them with its predictions adds cosmological and reaction
inputs. Pitrou reuses the Cooke and Aver results; this supplies no independent
replication. Its historical Table VIII values retain their source-specific
uncertainty procedure, table/prose discrepancies and lithium mismatch. No
local network calculation or unique resolution of that mismatch is claimed.

## Quantum field definitions

The Level-2 electromagnetic regime specifies a charged-matter Maxwell-Dirac
model and a leading nonrelativistic Coulomb potential. Atomic, molecular-ion
and bulk optical observations retain different preparations and response
models; recurring use of electromagnetism supplies no universal formation or
maintenance stage. The dependent HD+ closure retains its nuclear-mass and
binding-theory inputs rather than becoming an independent observation.

The atomic-structure case uses
[Schrodinger's selected one-body construction](https://doi.org/10.1103/PhysRev.28.1049),
a static point nucleus and one electron with
`Z=1`. Its negative Coulomb energies describe possible bound states, not
capture rates, hard-edged objects or all many-electron shells. Prepared-hydrogen
Lamb spectroscopy and the conditional Bethe correction remain distinct from
the historical [Seager population calculation](https://doi.org/10.1086/312250).
That model's residual-electron
comparison is a calculation under supplied cosmological and atomic inputs,
not a measured formation history or an updated cosmological fit.

The molecular case keeps [Liu’s prepared-H2 optical interval](https://doi.org/10.1063/1.3120443),
assembled ionization thresholds and hybrid dissociation energy separate. The
energy cycle retains its historical atomic/molecular-ion inputs. Existing HD+
mass closure retains both deuteron generators and shared mass/theory inputs;
it is not an association measurement. The one-electron two-center model is
also distinct from neutral two-electron H2.

Ionic charge bookkeeping, the delayed field-ionization readout and the
[Debye–Huckel dilute equilibrium model](https://knowledge.electrochem.org/estir/hist/hist-12-Debye-1.pdf)
address different quantities. Screening uses the source electrostatic-cgs
convention and does not derive a crystal, conductivity or a charge-transfer rate.
The [selected benzene valence-bond calculation](https://doi.org/10.1063/1.1749304)
retains nonorthogonal stationary functions, a negative exchange-energy parameter
and a specified energy reference. Its [linked erratum](https://doi.org/10.1063/1.1749514)
concerns other results. Expansion coefficients are not observed structure
probabilities; no full aromaticity, optical or reaction mechanism is inferred.

The [ground-state dispersion limits](https://doi.org/10.1103/PhysRev.73.360)
distinguish atom-pair and ideal-wall geometry, retardation and polarizability
units. The [Na/surface phase experiment](https://doi.org/10.1103/PhysRevLett.95.133201)
uses an adopted material coefficient and retains corrected diffraction-order
systematics; it is not a new coefficient fit or a direct fluctuation measurement.
The [hydrogen-bond definition](https://doi.org/10.1351/PAC-REC-10-01-02) permits
intra- and intermolecular cases with qualified diagnostics. The
[water-dimer dissociation experiment](https://doi.org/10.1063/1.3598339) retains
its fit/adopted-value distinction and printed uncertainty conflict, while the
[separate geometry/energy calculation](https://doi.org/10.3762/bjoc.14.79)
retains optimized coordinates, method-dependent energy components and inherited
zero-point inputs. These cases do not establish every liquid, crystal or
cooperative network mechanism.

Molecular polarization separates a body-fixed permanent-moment magnitude,
electronic response, rotational orientation and axis alignment. The
[KRb Stark analysis](https://doi.org/10.1126/science.1163861) retains its
author-thesis calibration correction and unresolved field-uncertainty limits.
The [nitrogen diffraction response](https://doi.org/10.1038/ncomms11232)
retains its common fitted overlap, image preprocessing and model assumptions;
axis alignment supplies neither net vector orientation nor a measured bulk
dielectric constant.

The [icosahedral alloy observations](https://doi.org/10.1103/PhysRevLett.53.1951)
retain finite grain size, alternative-structure tests and timed annealing;
they do not fix an equilibrium transition temperature or unique atom arrangement.
The [separate hard-disk calculation](https://doi.org/10.1103/PhysRevLett.107.155704)
retains entropy-driven ordering, distinct transition characters, finite-size
correlations and an algorithmic clock. Its mechanism and density thresholds
are not transferred to the alloy.

Conjugation and aromaticity retain separate criteria. The existing benzene
valence-bond energy and the [ring-center NICS calculation](https://doi.org/10.1021/ja960582d)
answer different questions. Computed magnetic shielding depends on geometry,
basis and probe location; a negative saturated control rules out using sign
alone as a universal classifier. These records supply no measured proton NMR,
conductivity, optical spectrum or independent second benzene energy calculation.

## Material response and optical channels

[Matrix-isolated hydroxymethylene](https://doi.org/10.1038/nature07010) separates
host-specific dark reaction kinetics from reduced-path tunnelling predictions.
The [water radial-distribution reanalysis](https://doi.org/10.1063/1.4790861)
and [SPC/E dynamics](https://doi.org/10.1126/science.1122154) have distinct static
and temporal observables; a coordination integral is not a hydrogen-bond lifetime.
[Screened colloidal-pair inference](https://doi.org/10.1103/PhysRevLett.73.352)
and [PMMA nucleus/interface analysis](https://doi.org/10.1126/science.1058457)
retain separate preparations, estimators and finite-sample limits.

[Sodium cohesion calculations](https://doi.org/10.1002/cssc.201902860) use a
neutral-atom energy reference, while [film photoemission](https://doi.org/10.1103/PhysRevB.106.125138)
measures a different response. Neither determines a universal transport law.
[Gibbs's selected equilibrium exposition](https://doi.org/10.2475/ajs.s3-16.96.441)
separates constrained bulk coexistence, local stability and kinetic persistence;
its phase count is not a count of specimens or constituents.

[Quartz resonance inversion](https://doi.org/10.1063/1.2335684) retains inherited
dielectric inputs and specimen variation. [AlScN film switching](https://doi.org/10.1063/1.5084945)
retains leakage correction, polarity controls and finite retention. Piezoelectric
symmetry alone does not establish ferroelectric switching or a Curie temperature.

The [finite amorphous-host Mossbauer case](https://doi.org/10.1016/j.ica.2020.119760)
separates zero-phonon events, momentum transfer, fitted spectra and alternative
Debye interpretations. [Highly ionized Pr electron capture](https://doi.org/10.1103/PhysRevLett.99.262501)
separates charge preparation, Schottky populations, loss-corrected partial rates
and conditional hyperfine interpretation. These are not generic crystal,
chemical-environment or all-decay laws. Casimir records reuse the existing
corrected force and frequency-gradient experiments with their original geometry,
calibration disputes and limits on vacuum interpretation.

[Corrected Cs hyperfine spectroscopy](https://doi.org/10.1103/PhysRevA.109.042820)
uses the [actual replacement tables](https://doi.org/10.1103/PhysRevA.109.049904),
preserving optical-interference and inherited-correction assumptions. Its
line-shape model uses the measured splittings rather than independently predicting
them. [Rb/Cs fountain operation](https://doi.org/10.1103/PhysRevLett.90.150801)
retains a separate ground-state preparation, shared frequency reference and
statistical/systematic budget. The exact SI frequency assignment is a definition,
not an uncertainty-free clock realization.

[ROSI angular radiometry](https://doi.org/10.1364/AO.435117) adds a finite PTFE
response with flux normalization, aperture corrections and actual viewing
geometry. A directional reflectance factor differs from hemispherical
reflectance; the selected figure leaves its polarization state unspecified.
Existing IR-window evidence is reused with its complete preparation. A separate
homogeneous linear propagation model distinguishes phase, amplitude attenuation
and intensity attenuation. Aggregate transmission does not uniquely determine
complex refractive index, scattering, delay, imaging response or coherence.
These optical cases establish no universal crystal or permanent-dipole prerequisite.

## Field models and their evidence

The physical branch organizes a quantum-field framework, a free scalar
construction, the Standard Model specification and its QCD, quark, lepton and
gluon definitions. Its arrows mean theory classification or field membership.
They carry no measured necessity or temporal ordering.

[Tong's quantization treatment](https://www.damtp.cam.ac.uk/user/tong/qft/qfthtml/S2.html)
supplies an explicit construction under stated algebra and vacuum assumptions.
The [PDG QCD review](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-qcd.pdf) and
[electroweak review](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-standard-model.pdf)
specify particular fields and interactions. Each graph citation records the
sections actually reviewed. Representation dimensions, occupations, physical
states and stable constituents are distinct counting domains.

Quantum field architecture is scoped to this framework and its specified
model examples. Field content, quantum algebra and the chosen state
representation are inputs to these constructions. They are not derived from
the Level-0 effective carrier. That proposed bridge remains explicitly
unresolved in `C-phys-l0-bridge`.

The free-field time-evolution contract specifies a time-independent Hamiltonian,
canonical algebra and positive-frequency modes. The finite oscillator check
separates preservation of that algebra from preservation of the ground-state
covariance: squeezing can preserve the first without the second. Stationary
states can have changing unequal-time correlations. The field-dynamics scope
retains this construction; interaction-amplitude vertices, renormalization-scale
changes and numerical sampling do not supply a universal temporal process or
maintenance cause.

## Directional field claims and an isotropic null

Effective field anisotropy is qualified to a defined rotation comparison and an
explicit source-support boundary. The selected domain is the frequency of a free real
scalar excitation in infinite flat space, with a time-independent Hamiltonian,
positive mass, a chosen Fock vacuum and no imposed directional background.
[Tong's reviewed scalar construction](https://www.damtp.cam.ac.uk/user/tong/qft/qfthtml/S2.html)
gives `E(k)=sqrt(k dot k+m^2)` in `hbar=c=1`. For `R` in `SO(3)`,
`E(Rk)=E(k)` because a rotation preserves the scalar product. Compare nonzero
wave vectors at fixed magnitude, mass and preparation. Equal energies do not
identify the momentum states, and changing magnitude is not a directional test.

A passive coordinate rotation transforms all vector components and any physical
axis together. An active test changes momentum relative to a fixed physical
axis and preparation. The chosen model supplies no preferred axis or measured
anisotropic response. A finite cubic box or an anisotropic cutoff cannot inherit
its unrestricted rotation symmetry. Stationarity under time translation alone
does not determine rotational symmetry.

Propagation, coupling, localization and response require different observables.
A medium response tensor, imposed-field dispersion, directional boundary and
empty-space symmetry hypothesis cannot substitute for one another. Polarization,
parity violation, nonreciprocity, momentum-transfer running and time evolution
also require their own definitions. Directional BRDF geometry does not by itself
identify an intrinsic material or vacuum axis.

The generic field framework, free scalar evolution and chosen vacuum supply no
necessary maintenance or modulation cause for anisotropy. The Level-0
directional-gradient hypothesis still lacks an admissibility functional,
gradient definition, units, field-observable map and discriminating prediction;
the Level-0 F12 finding remains unresolved. No experiment or universal
vacuum-anisotropy law is admitted. Polarization and directional
excitation stability require separate definitions and evidence; their names
alone establish neither anisotropy nor transport.

## Photon polarization and response scope

The photon-polarization scope uses one finite meaning of polarization: the
transverse state of a photon in the specified free Maxwell model. It extends
the existing photon state definitions rather than supplying another required
anisotropic regime.
[Tong's selected Coulomb-gauge construction](https://www.damtp.cam.ac.uk/user/tong/qft/qfthtml/S6.html)
supplies a real orthonormal transverse basis and two equal free-mode frequencies.

In the fixed-frame convention, write the normalized finite-energy one-photon
wavepacket components as `f(p)=g(p)c(p)`, with `c_dagger c=1` on the nonzero
support of `g`. For the local transverse basis matrix `E`, its polarization
amplitude is `e=E c`. This amplitude is distinct from the mean electric field,
which vanishes in a one-photon number state. A passive real `O` in `SO(2)` gives
`E'=E O`, `c'=O^T c` and `f'=O^T f`; the mode operators transform consistently.
The polarization amplitude and quantum state then stay the same. An active
polarization comparison keeps the basis and apparatus fixed while varying
relative coefficients. Zero momentum, a globally continuous real basis and
normalizable sharp-momentum states are not assumed.

Both transverse modes have frequency `|p|` in this free model. A prepared
polarization or the momentum-dependent transverse plane supplies no intrinsic
vacuum axis or measured birefringence. Induced material polarization and
magnetization, a loop-polarization correction and the photon state are separate
meanings. The existing effective-alpha inference concerns scalar momentum
transfer, while optical radiometry retains its own illumination and collection
geometry; neither is a polarization-resolved constitutive measurement here.

A response claim needs a specified model, state, background, physical rotation,
held-fixed controls and polarization-resolved observable. No calibrated
analyzer, material-response tensor, response experiment or numerical replay is
admitted. The scalar vacuum and scalar time-evolution definitions do not
supply electromagnetic polarizability, and the Level-0 gradient still lacks its
field-response map. Polarization supplies no necessary stability, localization
or transport mechanism; each requires its own dynamical model and evidence.

## Propagation, loss and directional excitation scope

The directional-excitation scope separates dispersion and envelope velocity,
attenuation or damping, localization and intrinsic decay. Its finite model
comparison uses the existing free real scalar field in infinite homogeneous
flat space, positive mass and no imposed material, external-field or boundary
axis.
[Tong's selected free-field passages](https://www.damtp.cam.ac.uk/user/tong/qft/qfthtml/S2.html)
supply `E(k)=sqrt(k dot k+m^2)`, mode phases and conserved free number sectors.
For a smooth narrow positive-frequency envelope around nonzero `k0`, first-order
dispersion gives `v_g=grad_k E=k/E`. A proper rotation gives
`v_g(Rk)=R v_g(k)`, with equal speed at fixed momentum magnitude and mass.
`E(-k)=E(k)` while the velocity reverses. A prepared packet can select its
propagation direction without selecting a vacuum axis.

Higher dispersion terms can spread or reshape the packet. Its envelope is not
a universal position probability density, and group velocity is neither a
signal front nor an integrated flux. A mode's unit-modulus phase does not prove
persistent localization or retention within a detector. The chosen free number
sector is conserved, but unitary conservation of the full state norm alone does
not forbid amplitude leaving a selected unstable subspace in another model.

Intrinsic lifetime and width retain the separate
[PDG exponential-survival convention](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-kinematics.pdf),
including proper versus laboratory time and the fixed Lorentz factor. Detector
linewidth, path attenuation, scattering loss and an inferred energy width
cannot substitute for one another. No new complex response pole, damping rate,
localization length, lifetime or response experiment is admitted here.

Axis-dependent response and opposite-direction nonreciprocity are different
comparisons; neither alone establishes a preferred drift, net current or
propulsion. A physical directional comparison needs its state, frame, apparatus,
background and held-fixed controls. Anisotropy and photon polarization definitions
supply no scalar coupling or necessary modulation of excitation persistence.
The Level-0 transport-bias hypothesis remains an unresolved proposal requiring
an actual field-observable map, displacement or flux model and discriminating
evidence.

The Level-0 F12 finding remains unresolved. Completing the Level-1 source
review does not establish unsupported physical claims or independently
reproduce experiments.

## Gauge and matter sector decomposition

The gauge-sector scope defines an adopted Standard Model field decomposition,
with the local algebra su(3)c + su(2)L + u(1)Y. The conventional product-group
notation does not determine its global quotient. The selected
[QCD](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-qcd.pdf) and
[electroweak](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-standard-model.pdf)
passages specify the gauge fields, chiral matter representations and Higgs
scalar. The declared hypercharge is Y = Y_PDG/2, so Q = T3 + Y. Fundamental
color representations, weak doublets and singlets are representation labels;
they are not counts of detector events or independently observable particles.
The Higgs scalar is a boson without being a gauge vector mediator.

The covariant derivative and Yukawa interactions couple the assigned fields.
Commuting gauge factors do not isolate the interacting sectors. Chirality,
generations, representations and couplings are supplied before choosing a
single-doublet Higgs background. The photon/Z and charged W field combinations
then use the declared coupling and background conventions. This change of
description does not derive the original field content, a cosmological origin
or a universal sequence of particle lineages. Repeated representations may mix
subject to their couplings; a representation alone does not identify a species.

The selected OPAL color-factor inference and historical UA1 W/Z mass inferences
retain three existing contexts. OPAL ratios and converted factors share a fit,
with the latter using T_R = 1/2. The W mass alternatives retain the assumed V-A
structure and different recoil treatments; the Z mass retains unfinished
calibration and omitted radiative corrections. These results constrain selected
model-conditioned quantities; they do not uniquely reconstruct the full gauge
group, measure all chiral representations or observe a sector-formation event.

Generic QFT supplies a framework, and a Hamiltonian evolves a specified model.
Neither provides a universal origin or maintenance law for its sectors.
The organizational description is a finite model convention; no dynamical
attractor or persistence time is measured by calling it a stable pattern.

## Photon states and counting evidence

The photon scope separates free electromagnetic gauge modes, normalized
one-photon states, response-dependent detections and conditional counting
inference.
[Tong's selected gauge-field/QED treatment](https://www.damtp.cam.ac.uk/user/tong/qft/qfthtml/S6.html)
supplies Maxwell constraints, two transverse bosonic polarizations and the
normalization used by the declared finite-energy wavepacket. Model masslessness
and neutral transformation laws are not empirical upper bounds. The selected
leading Coulomb potential uses an internal propagator; it is not a measured
population of real photons or a quantitative atomic-binding construction.

[Grangier, Roger and Aspect](https://doi.org/10.1209/0295-5075/1/4/004)
supply an actual heralded radiative-cascade preparation, timing gates, output
singles and coincidences. The selected point reports 9 coincidences in about
5 hours and alpha = 0.18 +/- 0.06. The classical bound alpha >= 1 requires the
stated common-intensity, linear and factorized detection model. Counts and the
statistic inferred from them share an acquisition; the source-reported
significance is not an independently replayed likelihood. The complete
transmitted count, event stream and detector calibration are not provided in
the reviewed article.
The same-source Mach-Zehnder comparison uses a separate configuration, with
gated visibility above 98 percent; it does not show simultaneous which-path
information or a persistent distinguishable photon trajectory.

Existing capture-wavelength and corrected meson radiative-ratio evidence retain
their own preparations, calibration versions and response assumptions. These
observables cannot be pooled into a universal photon census. Unread Compton,
photoelectric and precision-QED experiments are not admitted. Universal
formation/maintenance, preferred-vacuum direction and biological-organization
claims are excluded.

## Effective theories and renormalization-group flow

The effective-theory and RG scope distinguishes a Wilsonian cutoff
transformation, a subtraction-scale RG equation, an experimental hard scale and
physical time.
[Wilson and Kogut](https://doi.org/10.1016/0370-1573(74)90023-4) supply the
selected scalar shell/rescaling and fixed-point passages. The retained-mode
generating-functional identity requires its regulated model and source range;
it does not identify a Wilsonian action with the one-particle-irreducible action.
For the declared infrared coordinate, positive scaling eigenvalues are relevant,
negative ones irrelevant and zero only linearly marginal. The Gaussian example
illustrates engineering dimensions; operator mixing, subtractions and nonlinear
flow prevent treating it as a universal interacting-theory eigenbasis.

[Georgi's formal EFT review](https://doi.org/10.1146/annurev.ns.43.120193.001233)
supplies a local operator expansion, coefficient assumptions and perturbative
matching logic. The existing weak contact limit provides a bounded tree example.
Matching coefficients are boundary inputs to running, with consistent schemes,
operators and matrix elements; a beta function alone does not determine them.
Heavy effects remain in light parameters and higher operators. Controlled
suppression requires the stated hierarchy, coupling and power-counting conditions;
it is neither automatic MSbar decoupling nor a claim that microscopic physics
disappears. No full Appelquist-Carazzone proof or loop matching is claimed.

The existing [CMS jet-ratio comparison](https://arxiv.org/abs/1304.7498v2) and
[L3 small-angle fit](https://arxiv.org/abs/hep-ex/0002035v1) retain their own
response, coupling conventions, shared data and uncertainty. L3's slope and
inverse-coupling difference reuse one fit, and its zero deformation means
nominal running. These results test their declared parameter-running descriptions;
they do not directly observe Wilsonian elimination or establish every universality
class. Condensed-matter scaling data and a general theorem about stable low-energy laws
are outside this finite scope. Temporal/downward-causation claims are excluded.

## Primordial curvature and CMB inference

The primordial-perturbation scope has a conditional single-field construction,
distinct from the flat-space vacuum of the vacuum-fluctuation scope. [Mukhanov's constrained scalar action](https://jetp.ras.ru/cgi-bin/dn/e_067_07_1297.pdf)
and the [canonical limit of Garriga and Mukhanov](https://arxiv.org/abs/hep-th/9904176v1)
define the background, gauge-invariant mode, normalization and curvature power.
The potential, background and initial state are inputs. The leading slow-roll
amplitude labels the late growing mode by Hubble crossing; it is not the exact
power at crossing. Turning points, non-attractor evolution and later matching
retain their stated limitations.

[Polarski and Starobinsky](https://arxiv.org/abs/gr-qc/9504030v2) distinguish an
equal-time Gaussian amplitude distribution from a stronger stochastic
trajectory approximation that neglects a subleading solution. Their free scalar
is not silently equated with the constrained curvature variable. Neither
description establishes a universal decoherence mechanism, removes the exact
commutator or identifies a unique quantum origin.

The Planck 2018 chain separates [observed maps and spectrum response](https://arxiv.org/abs/1907.12875v2)
from the [base-LambdaCDM transfer, priors and posterior](https://arxiv.org/abs/1807.06209v4).
The selected TT,TE,EE+lowE combination yields `n_s=0.9649 +/- 0.0044` and
`ln(10^10 A_s)=3.045 +/- 0.016`, marginalized 68% intervals at
`k_*=0.05 Mpc^-1`. [The inflation analysis](https://arxiv.org/abs/1807.06211v2)
reports the same joint result using the same data; it is not an independent
replication. Physical lensing of the angular spectra remains in the model;
the separate lensing-reconstruction likelihood and external datasets are excluded.
Coadded display curves retain their different nuisance and error conventions.

Measured angular correlations are distinct from inferred primordial parameters.
A compatible power law does not measure an initial vacuum or an inflaton
potential. Large-scale-structure data and matter evolution are outside this
finite CMB application. No Planck likelihood replay or universal formation
rule is admitted.

## Electroweak model and boson observation

[Higgs's 1964 model](https://doi.org/10.1103/PhysRevLett.13.508) supplies a
linearized scalar/vector example, with its explicit classical-theory boundary.
[Weinberg's 1967 model](https://doi.org/10.1103/PhysRevLett.19.1264) supplies
electron-type chiral representations, a scalar doublet and gauge/electron mass
relations. The graph preserves each paper's normalization and field signs.
Gauge and Yukawa couplings remain inputs; the relations do not predict their
numerical values or the mass hierarchy. A chosen nonzero field component is
not itself an observed gauge-invariant order parameter.

The [ATLAS 2012 observation](https://arxiv.org/abs/1207.7214v2) separates
acquisition, response, selected candidates and likelihood inference. Its
four-lepton and diphoton channels determine the reported mass; the broader
combination determines the excess and common signal strength. The WW table
and likelihood use different final selections. Weighted plots reuse the same
events, and reanalysed 2011 data are not independent replications. Local and
global significance retain their different hypotheses and search ranges.

The historical result supports a neutral boson compatible with the Standard
Model Higgs hypothesis. It does not alone determine every coupling, unique
spin-parity, the scalar potential or vacuum stability. Synthetic mass-matrix
and Hessian checks do not reconstruct detector response or likelihoods.
The selected PDG single-doublet construction specifies its potential convention,
unitary-gauge background and tree-level gauge/scalar masses. In the charged
fermion mass basis the one-Higgs coefficient is `m_i/v = y_i/sqrt(2)`.
Masses or Yukawa parameters are supplied inputs; their hierarchy is not derived.
The background differs from the propagating Higgs excitation, and a classical
minimum does not establish absolute quantum-vacuum stability. The minimal
charged-fermion formula supplies no neutrino-mass mechanism or composite-hadron
mass sum.

Electroweak symmetry breaking, the Higgs mechanism, Higgs-coupling masses and
the Higgs vacuum configuration have this qualified formal and collider scope.
Claims of generated chirality, a predicted mass hierarchy, universal
composite-matter stability, causal maintenance and a fixed temporal order are
excluded. Species-specific coupling measurements and a cosmological transition
require separately specified evidence.

## Historical W and Z observations

The [UA1 W report](https://doi.org/10.1016/0370-2693(83)91177-2) separates
the 1982 acquisition, detector response, six displayed electron candidates and
the final five-central-event subset. Its overlapping selection methods reuse
the same data. The exact two-body transverse-mass inequality does not guarantee
a bound for every reconstructed detector estimate. The reported 90% lower
limit and the chosen mass fit are distinct inferences; the alternative QCD
smearing fit is a dependent model comparison.

The [UA1 Z report](https://doi.org/10.1016/0370-2693(83)90188-0) uses a separate
1983 acquisition with four electron pairs and one dimuon. The electron mass
summary retains the unfinished common electromagnetic calibration. The dimuon
mass combines magnetic and transverse-recoil estimates under a no-neutrino
assumption. These historical masses are not current precision values, and the
discovery peak does not determine an intrinsic width or lifetime. The reviewed
CERN preprints, selected visual checks and conflicting event identifier are
explicit. These discovery analyses retain their historical measurement scope.

## Weak currents, resonance widths and decay fractions

The [PDG electroweak treatment](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-standard-model.pdf)
specifies charged and neutral currents in the declared broken-phase model.
Spin, charge, chiral representations and couplings are supplied assignments;
the tree neutral current is flavor diagonal in the minimal mass basis.
Low-momentum massive exchange gives a contact approximation with its tree
Fermi normalization. Beta decay and neutrino reactions additionally require
their own external states, matrix elements and response; they do not require
production of a real on-shell W or Z.

The [LEP Z report](https://arxiv.org/abs/hep-ex/0509008v3) separates corrected
scan observables, four experiment fits and their correlated combination.
Its no-lepton-universality branch gives the running-width parameter
`Gamma_Z = 2.4952 +/- 0.0023 GeV`. Inclusive partial widths and branching
fractions transform the same fit; the invisible component is a residual.
They are not independent confirmations of the total width. Common covariance,
radiative corrections, interference assumptions and the adopted parameter
convention remain explicit.

The [LEP W report](https://arxiv.org/abs/1302.3415v4) separates the 1996-2000
width inputs from the 1997-2000 branching inputs, with distinct acquisition,
response and inference records. Its running-width result is
`Gamma_W = 2.195 +/- 0.063 (stat.) +/- 0.055 (syst.) GeV`.
Unconstrained leptonic fractions and the universality-constrained result
remain separate. Total-production cross sections computed with assumed
branching fractions do not supply independent branching evidence. Printed
source discrepancies remain attached to the corresponding records; raw
likelihoods and complete covariance are not locally reproduced.

The [resonance pole convention](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-resonances.pdf)
and [exponential survival approximation](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-kinematics.pdf)
relate a proper lifetime to an energy-plane pole width. That width is distinct
from an s-plane or running-width parameter without the stated conversion or
approximation. No numerical lifetime or directly timed W/Z decay is admitted.
W and Z bosons have this finite qualified scope, together with the existing
Higgs mass definitions and historical UA1 observations. Stable bounded
carriers, persistent classical identity and universal formation/maintenance
are excluded.

## Higgs decay to tau leptons

The [CMS tau analysis](https://arxiv.org/abs/1708.00373v2) separates the
2016 exposure, reconstructed decay distributions, response/control inputs
and original likelihood. At the adopted mass 125.09 GeV, its 2016-only
signal strength is `1.09 (+0.27/-0.26)` relative to the Standard Model rate,
with local observed significance 4.9 standard deviations. The stronger
Run1-plus-2016 combination reuses this exposure. Tau decay neutrinos remain
unobserved; reconstructed hadronic tau objects are not stable tau tracks.
Calibration samples can overlap the search, and fitted channel summaries
share nuisance constraints.

The [coupling framework](https://arxiv.org/abs/1307.1347v2) defines the
production-times-partial-width rate divided by total width for a single
narrow resonance. The common vector/fermion scan uses the
[referenced CMS method](https://arxiv.org/abs/1401.5041v2), treating H-to-WW
as signal; the tau-rate fit treats it as background. Its reported Standard
Model compatibility depends on the implemented width/loop map, which is
not fully specified in the reviewed passages. The generic framework does
not supply those missing choices. A common fermion modifier is not an
isolated tau Yukawa determination or a derivation of all fermion masses.

Post-fit plots and the sensitive-bin Table 4 are dependent summaries.
Some printed component totals remain unreconciled; no replacement totals
or likelihood replay are claimed. These published outcomes receive no
local executable certification. Their width/loop and unreconciled-table
obligations remain attached to these records.

## Neutrino mass and mixing structure

The mass-and-mixing scope distinguishes a neutrino mass/mixing description
from its unknown origin. The [selected PDG mass and lepton-mixing sections](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-neutrino-mixing.pdf)
supply the minimal renormalizable Standard Model boundary and alternative
massive-neutrino constructions. Its charged-fermion Yukawa terms do not
automatically generate neutrino masses. Added singlet fields or a higher-dimension
Majorana operator are formal alternatives, without a measured mechanism choice.

A supplied closed three-active model has three angles and a generic Dirac phase;
the two additional Majorana column phases cancel from ordinary flavor-oscillation
probabilities. Row/column phase invariance of those probabilities does not
permit arbitrary Majorana field rephasings in a real-mass Lagrangian. Degeneracies,
zero masses and vanishing angles can reduce physical parameter counts.
Closed three-active unitarity is a declared restriction, not a universal theorem
excluding additional states or nonunitary effective mixing.

At fixed mixing, baseline and energy, an allowed common mass-squared shift
changes only a common phase in the leading ultrarelativistic vacuum model.
Two nonzero, unequal differences from one reference require three distinct
squared masses and at least two nonzero masses. They allow one mass to vanish;
equal nonzero differences alone do not imply that conclusion. No absolute scale
or quantitative mass-ordering inference follows from this formal identity.

The existing KamLAND reactor and historical Super-Kamiokande atmospheric fits
retain their effective two-flavor conventions. SNO's joint non-electron active
solar component is not a mass-splitting measurement. OPERA appearance and its
full-mixing parameter comparison share one inference context. These five outcomes
supply four named contexts, without a new combined likelihood, modern eigenpair
assignment or extra independent replication. Source-specific confidence and
response assumptions remain with each result.

Absolute mass, Dirac/Majorana nature, Majorana phases, sterile content and
parameter origin remain unresolved by this selected evidence. Beta-endpoint,
neutrinoless-double-beta and cosmological mass limits are outside this scope.
The matter potential uses vacuum masses/mixing as inputs; it does not create them.
Propagation and transport applications retain the existing flavor-propagation
boundaries.

## Neutrino propagation and its limits

Neutrino flavor propagation is scoped to conditional propagation between
flavor-sensitive preparation and readout. Leptonic flavor labels specify the
preparation and measurement basis; mass differences and mixing specify model
inputs. Relative phases are not continuously measured flavor jumps. A vacuum
mass eigenstate or a mixture diagonal in the vacuum mass basis has constant
flavor-readout probabilities. Universal flavor non-autonomy is excluded. The
neutrino mass-and-mixing scope separately defines mass/mixing identifiability
while leaving the mass-generation mechanism unspecified.

[Akhmedov and Smirnov](https://arxiv.org/abs/0905.1903v2) supply scoped
production/detection indistinguishability, effective packet overlap and
unresolved-event averaging. Intrinsic quantum widths differ from detector
resolution and beam spread. The vacuum separation scale assumes narrow,
nondispersing effective packets; it is not a measured universal coherence
length. A normalized selected-channel average requires its own source,
baseline and response weights. Loss of an observed interference pattern does
not establish masslessness, repeated collapse or a universal decoherence rate.

The [PDG solar application](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-neutrino-mixing.pdf)
uses a prescribed exponential electron density for R<0.9 R_sun and a conditional
two-flavor adiabatic survival expression. Production density and energy-response
weights are supplied separately. Event weights use differential neutrino number
flux with the selected cross section and detector response; energy flux would
add an incorrect factor of neutrino energy. The profile alone establishes neither
adiabaticity nor sufficient phase averaging; crossing resonance is distinct
from the asymptotic high-density limit. The review's page-14 potential
normalization and dimensionally inconsistent phase condition are recorded;
the graph uses the consistent charged-current potential and dimensionless
phase. No numerical solar path, production integral or likelihood is reproduced,
and SNO's active-flavor result does not uniquely establish that mechanism.

[Stirner, Sigl and Raffelt](https://arxiv.org/abs/1803.04693v1) delimit coherent
trajectory evolution from phase-space occupation transport. Flavor propagation
can affect astrophysical signal interpretation, but quantitative astrophysical
and cosmological predictions are excluded here. Source spectra/composition,
collisions, absorption, evolving media, self-refraction and detector responses
require additional inputs. The reviewed bilinear Hamiltonian omits
neutrino-neutrino refraction, and its leading Liouville treatment assumes slow
variation. No transport solver, cosmological history, absolute mass scale or
unique mass-generation mechanism is supplied by the oscillation records.

## Reactor neutrino oscillations

The [PDG mixing treatment](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-neutrino-mixing.pdf)
defines flavor/mass bases and coherent vacuum phases within the declared
unitary model. Oscillation phases constrain mass-squared differences; they
do not determine absolute masses or a unique mass-generation mechanism.

The [KamLAND 2005 study](https://arxiv.org/abs/hep-ex/0406035v3) supplies a
reactor preparation and an [official selected-energy release](https://www.awa.tohoku.ac.jp/KamLAND/datarelease/2ndresult.html).
Its 258 selected prompt candidates, no-oscillation expectation, backgrounds, average
survival and rate-and-shape fit have separate records. The 2.6 MeV prompt
threshold and approximately 3.4 MeV neutrino threshold concern different
energy variables. Reactor histories, response and the revised alpha-neutron
background remain inputs; the 180 km plotting baseline does not replace them.

The local check binds the two unchanged source assets and verifies selected
energy summaries, printed central arithmetic and synthetic phase identities.
It does not reproduce the likelihood or its uncertainty. The earlier sample
is part of this acquisition, and the solar-combined result is a different
inference. Solar, atmospheric and accelerator results retain their own
acquisition and interpretation scopes. Their common literature synthesis
preserves the four distinct preparations and dependent stages; it does not
supply a pooled probability, combined significance or new global fit.

## Accelerator tau-neutrino appearance

The [OPERA appearance result](https://arxiv.org/abs/1507.01417v2) separates
the 2008-2012 CNGS acquisition, 5408 analyzed selected events, reconstructed
tau-decay candidates, modeled signal/background expectations and original
inference. Five selected candidates across four channels are not a measured
transition probability. The beam-composition and reconstruction conditions
come from the selected [method passages](https://arxiv.org/abs/1308.2553v1),
with their [publisher erratum](https://doi.org/10.1007/JHEP04(2014)014) retained.

The reported 5.1-standard-deviation appearance result uses channel-specific
backgrounds and pseudoexperiment calibration. A total-count Poisson tail does
not reproduce it. The signal-strength and full-mixing mass-squared intervals
are 90% confidence results from the same acquisition. Earlier candidate papers,
the fifth-event display and alternative statistical implementations do not
provide independent experiments. No absolute neutrino mass, unique mass origin,
transport model or cosmological prediction follows from this finite admission.

## Solar active-flavor evidence

The [SNO neutral-current study](https://arxiv.org/abs/nucl-ex/0204008v2)
separates its pure-heavy-water acquisition, 2928 selected events, calibration
and background estimates, fitted channel yields and flux interpretation.
Charged current selects electron flavor; neutral current has equal response
to the three active flavors; elastic scattering has reduced non-electron
sensitivity. Its channel-normalized elastic-scattering flux is therefore
electron-equivalent, not the total active flux. Reconstructed energy,
reaction threshold and neutron-capture gamma energy remain distinct.

The same-data joint analysis reports a non-electron active component
`3.41 (+/-0.45 statistical)(+0.48/-0.45 systematic) x 10^6 cm^-2 s^-1`,
under the standard boron-8 shape and adopted weak-response model. This is
a combined muon/tau component, not separately identified incoming flavors.
Its inference is not subtraction of independent CC and NC measurements;
the joint covariance and likelihood are unreproduced. The external
Super-Kamiokande constraint and shape-relaxed extraction are separate analyses.
The result supports flavor transformation without selecting a unique
oscillation mechanism, absolute mass or matter-enhancement explanation.

## Atmospheric disappearance

The [Super-Kamiokande 1998 study](https://arxiv.org/abs/hep-ex/9807003v2)
supplies a separate 535-day atmospheric acquisition. Reconstructed
electron-like/muon-like counts, containment, the modeled no-oscillation
response, double ratios and zenith asymmetry have distinct records.
Visible energy and charged-lepton direction are imperfect proxies for
neutrino energy and direction. The historical physical two-flavor fit
reports `sin^2(2 theta)=1` and `Delta m^2=2.2 x 10^-3 eV^2`, conditional
on its flux, interaction, detector and nuisance model.

Version 2 retains corrected event weights and a freely fitted overall
normalization. The fit, confidence region and reconstructed L/E display
reuse the selected sample and are not locally reproduced. This acquisition
does not distinguish tau from sterile disappearance or directly observe tau
appearance; its mass-squared difference is not an absolute neutrino mass.

## Coherent neutrino propagation in matter

Selected [PDG matter-propagation equations](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-neutrino-mixing.pdf)
specify a closed, coherent three-active-flavor model with prescribed vacuum
masses, mixing, energy and ordinary-matter density. Antineutrinos conjugate
the mixing matrix and reverse the potential. A common neutral-current
term contributes only an overall phase within this model.

The separate two-flavor approximation distinguishes instantaneous maximal
mixing from adiabatic following: varying density introduces derivative
coupling between instantaneous states. Neither resonance alone nor the
formal equations establish complete conversion or reproduce a solar/Earth
profile. Effective propagation eigenvalues do not generate vacuum masses.
These definitions are not prerequisites for the SNO response comparison
and do not turn that observation into a measured matter effect.

## Particle measurements

[Breidenbach et al.](https://doi.org/10.1103/PhysRevLett.23.935) supplies
electron spectra and a structure-function extraction conditional on transverse
dominance. [TASSO](https://doi.org/10.1016/0370-2693(79)90830-X) supplies
charged-track event shapes and a gluon interpretation with fragmentation
assumptions; the reviewed full texts are the public DESY 79/53 author report
and the open final published article.
[MuLan](https://doi.org/10.1103/PhysRevLett.106.041803) supplies two target
preparations, their finite positive-muon lifetimes and a combined result with
correlated errors. Its Fermi-coupling extraction additionally assumes the stated
decay relation, corrections and universality.

The graph uses `measurement-context` connections for the preparation defining
a readout and `interpretation-dependency` connections for the inputs to a stated
inference. Both are descriptive. Theory inputs, measured outcomes and inference
assumptions can therefore be inspected without asserting a physical creation
order. Published values retain their publication date and uncertainty meaning;
no detector analysis is independently reproduced.

Confinement has declared theory-specific criteria and separately scoped lattice
and phenomenological evidence. Source-conditioned spatial profiles retain their
operator and theory; no universal autonomous self-organization is established.
The Level-0 carrier-promotion hypothesis also needs a derived quantum algebra,
state space, dynamics and observable map before it can connect to this branch.

## Quark fields and inclusive scattering

Quark spin, electric charge, flavor and color representation are declared model
assignments. Three color components do not mean three constituent particles.
Renormalized masses require a prescription and scale; a fitted top-mass input
does not assign the same mass convention to every flavor. The electromagnetic
current and leading charge-weighted parton response are formal definitions,
with active flavors, approximation and factorization boundaries made explicit.
Parton distributions, reconstructed jets and fragmentation are distinct from
counts of isolated quarks.

[Bloom et al.](https://doi.org/10.1103/PhysRevLett.23.930) supplies the
apparatus, electron selection and radiative corrections for the historical
SLAC sample also interpreted by Breidenbach. These papers do not supply
independent replications. The small-angle scaling interpretation retains its
transverse-dominance assumption.

[Whitlow et al.](https://doi.org/10.1016/0370-2693(90)91176-C) separates the
longitudinal and transverse response through a reanalysis of archived SLAC
cross sections at different virtual-photon polarizations. Radiative corrections,
relative normalization, bin centering and correlated fits are explicit inputs.
The reported Rd-Rp difference is consistent with zero within its errors;
it does not establish exact equality. Interpreting these responses in terms
of partons requires the stated approximations; neither result by itself
determines all six flavors or observes isolated colored particles. Printed formulas
and normalization discrepancies in the selected author report remain explicit;
the numerical fit and original acquisition are not reproduced.

[CDF's top-width analysis](https://doi.org/10.1103/PhysRevLett.111.202001)
separates selected event counts, simulated detector response, a joint width/jet
calibration fit at fixed top mass and its reported confidence interval. Its width-to-lifetime
interpretation and comparison with an adopted hadronization scale are
species-specific and conditional; no directly timed decay is claimed.

The quark scope is qualified to these model definitions and scoped evidence,
together with the existing spectroscopy, valence/Fock, lattice and hadron-production
records. Net valence numbers do not imply a permanent valence-only population;
color-singlet algebra does not derive real-time hadron formation. The Lee
fractional-electric-charge search constrains its selected material and is not
a universal color-confinement test. The confinement scope separately qualifies
the confinement criteria and their finite evidence. Universal stable carriers
and a later chronological confinement stage are excluded.
Framework and representation dependencies state the chosen model; they do not
derive it from Level 0 or establish a necessary physical creation sequence.

## Lepton labels and species-specific evidence

Charged-lepton species, antiparticle charges, chirality and helicity are distinct
labels. Neutrino production/detection flavors require a separately declared
relation to propagation mass states. The minimal massless-neutrino field content
does not derive that extension. The four admitted reactor, solar, atmospheric
and accelerator preparations retain their own responses and inference limits;
their findings do not fix absolute masses or a universal mass mechanism.

Color singlets have no direct QCD color coupling in the declared model, but
electromagnetic and weak scattering on hadronic matter remain possible. The
existing MAMI electron-proton measurement supplies a specific example. Ordinary
atomic organization is qualified to electrons in the specified electromagnetic
hydrogen bound-state description. The hydrogen separation and approximate
radiative correction do not reconstruct atom formation or give every lepton
the same atomic role.

[Belle's tau lifetime measurement](https://doi.org/10.1103/PhysRevLett.112.031801)
separates a selected paired-three-pion sample, reconstructed proper lengths,
simulated response and a calibrated exponential fit. The fit variable
`t = l/(beta*gamma)` is a length, equal to proper time multiplied by `c`.
Its charge-combined mean `290.17 +/- 0.53 (stat) +/- 0.33 (syst) fs` is a
tau-specific inference; paired entries and calibration stages are not
independent experimental replications.

[Borexino's electron-decay search](https://doi.org/10.1103/PhysRevLett.115.231802)
uses 408 live days and a constrained low-energy spectral fit. The hypothetical
photon component plotted at the exclusion level is not an observed decay line.
Its final `6.6e28 yr` lower bound at 90% confidence concerns `e- -> gamma + nu`;
it does not establish eternal stability or exclude all disappearance channels.
Global efficiency already includes fiducial selection and multiplies the
full-vessel electron inventory. Solar/background constraints and correlated
systematic profiles remain inputs, with no full analysis replay claimed.

Existing MuLan, electron-moment, PIENU and W/Z records keep their radiative,
channel-selection and covariance boundaries. A derived Fermi coupling and a
universality-constrained branching fit do not provide independent confirmations.
Field/framework dependencies supply no measured arising or maintenance law.

## Gluon fields and conditional interaction tests

The QCD field definition separates adjoint color, Lorentz components,
spin/polarization and a theoretical massless parameter. In the cited PDG
convention `F=K-g_s B`, the gauge Lagrangian expands as
`-K.K/4+(g_s/2) K.B-(g_s^2/4) B.B`. The cubic and quartic terms specify
self-coupling vertices; they do not constitute an observed free-gluon
population or a complete gauge-fixed quantum calculation.

[SLD's three-jet study](https://doi.org/10.1103/PhysRevD.55.2533) separates
selected reconstructed distributions, hadron-level corrections and further
parton estimates. Its Ellis-Karliner comparison favors the specified vector
prediction over the tested scalar and tensor models under the stated response
and hadronization assumptions. Energy ordering is not a gluon tag. This SLC
sample is distinct from PETRA and LEP data, but independence from other
1993-1995 SLD hadron measurements is not established.

[OPAL's angular and rate analysis](https://doi.org/10.1007/s100520100699)
fits correlated color-factor ratios and a coupling with NLO and resummed
predictions. Standard-QCD simulations supply detector and hadronization
corrections; `T_R=1/2` is adopted to convert ratios. Statistical and systematic
correlations retain their own parameterization. Compatibility with SU(3) is
conditional on this analysis, not a directly imaged vertex or a complete
independent test of every gauge theory. The text/caption benchmark-coupling
conflict remains separate from the fitted result.

[H1's inclusive DIS analysis](https://doi.org/10.1007/s100520100720) separates
corrected cross sections from the inferred gluon distribution. The standard
H1-only extraction fixes the coupling; the joint H1+BCDMS fit supplies a
separate coupling uncertainty. MSbar factorization, NLO evolution, heavy-flavor
treatment and fitted correlations remain inputs. The quoted experimental
precision is not total theory uncertainty; a PDF is not an observed gluon
count. The author's scale definitions are retained alongside the reversed
labels in a table caption.

The existing lattice calculations retain their actual models: pure SU(2),
two-flavor SU(3) with external static sources, and calibrated isospin-symmetric
2+1-flavor SU(3). Their Euclidean loops, mixing and spectra do not give a
physical gluon mass or real-time hadron formation history. Scale evolution is
distinct from time evolution. Formal sector choices supply no measured
necessary arising order. Confinement criteria, self-organization and broader
running-coupling claims keep their separate scopes.

## Source-conditioned gauge-field structure

Gluon-field self-organization is qualified to non-Abelian interaction
definitions and specified source-conditioned lattice observables. The QCD
self-coupling convention is SU(3); the newly reviewed profile calculation is
pure SU(2) with external fundamental static sources and no sea quarks. A
diagram loop, Wilson contour, Monte Carlo update or Euclidean projection does
not establish feedback through physical time, an autonomous formation process
or causal maintenance.

[Bali, Schilling and Schlichter](https://arxiv.org/abs/hep-lat/9409005v1)
provide Wilson-loop-normalized, vacuum-subtracted plaquette contrasts. Smeared
source operators improve ground-state overlap while the local probe remains
unsmeared. The mapped quantities are expectations of squared field components,
not signed color vectors or directly imaged gluon populations. Their finite-cutoff
energy/action conventions, normalization and source-region artifacts remain
explicit. Finite-volume and spacing comparisons do not complete a physical
SU(3) continuum calculation.

The four preparations retain their different volumes, spacings and sampling.
Physical units use an adopted square-root string tension of 440 MeV as an
orientation for pure SU(2), with dimensionless K=a^2*kappa. The report's Table 1
caption and adjoining scale statement contain inconsistent powers of a;
the consistent conversion and printed discrepancy are recorded. The potential
used for that scale and the local field profiles reuse configurations, but
they are different observables.

Spatial profiles and inferred widths have separate records. The transverse
root-mean-square width depends strongly on unmeasured tails; the quoted
0.5-0.75 fm range is a model range, not a confidence interval. The report calls
rho a half width, while its defining formulas give the full span at half maximum.
The physical FWHM a*rho is approximately 0.7 fm under that convention and scale.
Constant width and logarithmic broadening remain compatible with the reported
data.
Changes between aligned static-source separations do not measure temporal
field growth or a universal critical formation distance.

The synthesis reuses Creutz's finite pure-SU(2) loops and the different Bali
and Bulava dynamical-quark SU(3) spectra without pooling their theories or
samples. A profile does not determine a renormalized vacuum condensate;
condensate-like organization is excluded without its operator, prescription
and reviewed extraction. Universal matter stability is excluded.
Configurations, full covariance and the complete simulation/analysis chain
remain unreproduced. Qualified neighboring topics retain their own scopes.

## Bipartite states and Bell tests

[Werner's construction](https://doi.org/10.1103/PhysRevA.40.4277) separates
entanglement from Bell nonlocality for local projective measurements. A mixed
state is entangled when it has no convex decomposition into product states;
being nonproduct alone is insufficient. The subsystem partition is explicit.
It supplies neither a universal two-particle minimum nor a physical formation
order. Local unconditioned marginals follow from the declared Born measurement
model and completeness of its projectors. Entangled states still have local
reduced density operators. The classical mixture of `|00>` and `|11>` has
correlations and nonproduct form while remaining separable.

The [CHSH bound](https://doi.org/10.1103/PhysRevLett.23.880) specifies a local
model under setting-independence assumptions. The Delft
[2015 experiment](https://doi.org/10.1038/nature15759) and
[2016 second run](https://doi.org/10.1038/srep30289) have separate preparation,
scoring and inference records. Replaying the deposited event tables recovers
196/245 and 237/300 wins. Under the declared null assumptions, the binomial
upper tails are 0.03917464 and 0.06072764; the published 0.039 and 0.061 are
rounded. The second run alone is inconclusive at 0.05. The
recorded assumptions include trial selection, setting predictability, timing
and stopping independently of outcomes. These are two runs by the same group.
The [event-table verifier](../../models/causal-emergence/canonical/verify-bell-data.py)
checks all 8664 exported rows, state-specific scoring and the detector change.
The deposited tables contain preselected events and derived fields; original
acquisition, stopping decisions and RNG calibration remain unverified.

The relevant Delft supplementary score, selection and statistical proof
sections have been reviewed. Their binomial tail allows memory under a
conditional single-trial bound; it does not assert independent observed trials.
The adopted predictability bound comes from external QRNG characterization,
not the small Bell sample. Printed induction inconsistencies remain recorded;
recomputing a tail does not certify every proof step or the stopping decision.

[Shalm's photonic Bell experiment](https://doi.org/10.1103/PhysRevLett.115.250402)
supplies an independent optical sample with its own preparation, response and
null model. The selected five-pulse analysis reports nominal `p=5.9e-9` and
predictability-adjusted `p=2.3e-7`. Its training-based relevant-event cut,
complete outcome alphabet, overlapping pulse analyses and conditional setting
independence remain explicit. The source's nominal-value discrepancy is
preserved. No combined Delft/photonic significance is inferred.

## Regulated vacuum-region entanglement

[Srednicki's calculation](https://doi.org/10.1103/PhysRevLett.71.666) uses a free
massless scalar ground state, radial spacing `a`, an outer Dirichlet boundary
and an explicit inside/outside oscillator partition. Tracing the inside sites
gives nonzero reduced entropy, so this pure state does not factorize across
that partition. The reported fit is `S≈0.30(R/a)^2`; its coefficient depends on
the regulator, and finite-box comparisons apply away from the outer wall.
Finite radial size does not make each oscillator a qubit.

This construction gives the vacuum-region claim a specific state and entropy
criterion. Ordinary two-point correlation alone supplies no general
entanglement criterion or arbitrary continuum-region factorization theorem.
No particle population, physical boundary at the partition or temporal creation
mechanism is inferred. The numerical calculation has not been independently
replayed; unspecified vacuum-linked coherence is excluded.

## A bounded teleportation protocol and realization

[Bennett's ideal protocol](https://doi.org/10.1103/PhysRevLett.70.1895) requires
a shared entangled pair, a Bell measurement, two classical bits and conditional
recovery. [Boschi's implementation](https://doi.org/10.1103/PhysRevLett.80.1121)
encodes the input on Alice's resource photon and verifies Bob's conditional
state through passive analyzer settings. Its score `S=0.853±0.012` is compared
with the `3/4` classical bound for three specified equally likely linear inputs.
The separate fringe illustrations use different inputs and do not supply this
score's data.

The realization retains coincidence selection and detector/response limits.
It does not establish active transfer of an external unknown input, universal
channel fidelity or useful information transfer without the classical outcome.
The entanglement scope is qualified to these declared definitions,
constructions and selected experiments; wider applications and independent
acquisition/analysis replay remain separate work.


## Vacuum quantities and electromagnetic measurements

Vacuum is defined relative to a specified quantum model. A stationary ground
state can have nonzero variance for selected observables while its energy
variance and chosen free-particle occupation are zero. Smeared free-field
correlations and their spacelike commutator have separate meanings. These
quantities do not specify ongoing particle creation.

The vacuum-configuration scope retains this model-dependent state definition
and the scoped force and spectral observations below. Stationarity does not
require an additional maintenance cause or make unequal-time correlations
constant. The free model does not establish a unique vacuum substance, absolute
vacuum energy or an electroweak background. Interacting, symmetry-breaking and
curved-spacetime states require separate constructions.

[Casimir's ideal-plate calculation](https://dwc.knaw.nl/DL/publications/PU00018547.pdf)
defines an interaction-energy difference. Real measurements require material
response, geometry and electrostatic calibration. The sphere-plane experiment
includes the [radius correction](https://doi.org/10.1103/PhysRevLett.81.5475),
[accepted optical calculation](https://doi.org/10.1103/PhysRevLett.84.5672) and
[author's systematic-error limitation](https://doi.org/10.1103/PhysRevLett.84.5673).
The [parallel-surface experiment](https://doi.org/10.1103/PhysRevLett.88.041804)
keeps its nine-point coefficient, drift-inclusive fit and unresolved printed
voltage-sign conflict explicit. Its measured squared-frequency shift and inferred
pressure have different distance exponents.

The [hydrogen microwave experiment](https://doi.org/10.1103/PhysRev.72.241)
reports an approximate 1000 MHz level separation. The
[Bethe model](https://doi.org/10.1103/PhysRev.72.339) estimates 1040 MHz under
an assumed cutoff; measurement and theoretical compatibility have separate
records. Neither result measures absolute vacuum energy. The
[external-source formulation](https://doi.org/10.1103/PhysRevD.72.021301)
limits what a Casimir force uniquely identifies without denying quantum
correlations. Acquisition and fit reproduction remain open research tasks.

## Electron anomaly and electromagnetic running

The [Fan et al. study](https://doi.org/10.1103/PhysRevLett.130.071801) measures a single
trapped electron through quantum-jump spectra. Fitted anomaly and cyclotron
frequencies, trap corrections and the cavity response condition the reported
`g/2 = 1.00115965218059(13)`. The eleven magnetic-field settings belong to one
determination; cavity uncertainties are correlated for nearby fields. The
unexplained cyclotron-line broadening remains explicit. The authors advise
against averaging this determination with their 2008 result because the
uncertainty correlations are difficult to determine.

[Schwinger's letter](https://doi.org/10.1103/PhysRev.73.416) supplies the leading
electron anomaly `a_e = alpha/(2*pi)` and a renormalized mass/charge convention.
That term is separate from the full Standard Model prediction and its external
inputs. Neither the experimental moment nor a finite algebra check measures a
bare mass or resolves separate virtual-particle contributions. The
[electron-moment verifier](../../models/causal-emergence/canonical/verify-electron-moment.py)
checks its declared arithmetic; it does not reproduce the spectra, cavity model
or full radiative calculation.

The [L3 small-angle analysis](https://doi.org/10.1016/S0370-2693(00)00122-2)
uses 1993–1995 Bhabha-scattering data near the Z resonance. Because the sample
also supplies the luminosity normalization, the inference uses angular shape.
Its fitted deformation of nominal QED running and the resulting
`alpha^-1(-2.1 GeV^2) - alpha^-1(-6.25 GeV^2) = 0.78 +/- 0.26`
are interpretations of the same acquisition. A zero deformation preserves
nominal running. The plotted lower endpoint is fixed to theory, and the
opposite-side material discrepancy remains a systematic limit. The separate
1998 large-angle acquisition is outside this admission.

The [effective-alpha verifier](../../models/causal-emergence/canonical/verify-vacuum-polarization.py)
checks synthetic normalization and the added deformation from the printed
slope. It does not calculate the nominal vacuum polarization, reproduce the
reported full difference or validate the likelihood. These records, together
with the scoped Lamb/Bethe and QCD-running evidence, qualify the scope of
vacuum-structure influence on particle properties. They support specific
radiative corrections and scale-dependent descriptions, not a measured
virtual-particle population, absolute vacuum energy or a universal construction
rule.

Selected pages 769-776 of [Feynman's amplitude construction](https://doi.org/10.1103/PhysRev.76.769)
give virtual excitations a scoped perturbative QED treatment. External states, internal
propagators and the sum of interfering amplitudes have separate definitions.
Four-momentum is conserved; internal momenta are not restricted to a free
mass shell, and pole regions prevent identifying internal with always off
shell. The ordering of matrices along a fermion line is distinct from measured
chronology. The selected historical passages do not establish an all-orders
construction or a universal particle population.

The [kinematic verifier](../../models/causal-emergence/canonical/verify-virtual-process.py)
checks exact synthetic external mass shells, momentum conservation, spacelike
transfer, Lorentz boosts and generic interference. It calculates no spinor
amplitude, loop integral or experimental cross section. Universal
formation/maintenance dependencies of virtual excitations are excluded; the
existing measured radiative effects keep their own model inputs.

## QCD running and its experimental interpretation

The [Gross-Wilczek](https://doi.org/10.1103/PhysRevLett.30.1343) and
[Politzer](https://doi.org/10.1103/PhysRevLett.30.1346) calculations establish
the weak-coupling ultraviolet argument for the specified matter content.
Renormalization scale is a description parameter. The graph separates its
convention, the gauge/fermion beta coefficients, asymptotic freedom and effective
flavor matching. Pure Yang-Mills theory is asymptotically free without quarks;
adding arbitrary matter need not preserve that property. The perturbative
infrared pole does not prove confinement or a generative hierarchy.

The [CMS jet-ratio study](https://arxiv.org/abs/1304.7498v2) supplies an unfolded
observable, a conditional coupling estimate and a correlated scale comparison.
Its final result uses a symmetric theoretical uncertainty: alpha_s(M_Z) =
0.1148 +/- 0.0014 (experimental) +/- 0.0018 (PDF) +/- 0.0050 (theory).
The three extracted scales are 474, 664 and 896 GeV; 1390 GeV is a range boundary.
The extraction uses NLO matrix elements, PDFs and an RGE conversion, so its
agreement tests that specified construction. Independent DIS comparisons,
detector/fit reproduction and nonperturbative extensions remain open.

## Lattice gauge theory

Confinement criteria declare the gauge theory, dynamical matter, operator,
state and separation/time limits. A fundamental Wilson-loop area criterion in
an unscreened pure-gauge theory differs from static-source screening with
dynamical quarks and from phenomenological color-singlet final states. The
screened ground-state energy need not grow without bound; an unbroken-string
branch and the lowest state are distinct. Neither ultraviolet running nor a
finite-loop fit proves physical continuum QCD confinement.

[Wilson](https://doi.org/10.1103/PhysRevD.10.2445) supplies a regulated
Euclidean construction and a leading strong-coupling surface argument. The
lattice, Wilson-loop observable, static-source area criterion, continuum-limit
prescription and surface expansion have separate definitions. The detailed
strong-coupling illustration is compact Abelian; its non-Abelian extension is
not an all-orders physical SU(3) calculation. Minimal plaquette area concerns
that expansion; it does not establish a universal minimum for physical
constituents or stable complexity.

[Creutz](https://doi.org/10.1103/PhysRevD.21.2308) supplies computational
evidence in pure SU(2), without dynamical quarks. Square-loop expectations,
a conditional area-coefficient fit and a scaling comparison have distinct
records. The model context and `computation-context` connections distinguish
this calculation from detector experiments. Small-loop fit assumptions,
finite-size checks, five-iteration fluctuations and weak area sensitivity above
beta=2.5 limit the inference. Fixed-tension renormalization and the comparison
normalization remain explicit inputs.

The [Bali static-source study](https://arxiv.org/abs/hep-lat/0505012v2) uses
SU(3) with two degenerate Wilson sea quarks, one lattice spacing and a sea mass
slightly below the physical strange mass. String and two-meson operator channels,
their correlation matrix, an operator-only null, fitted energy levels and a
mixing coupling have distinct records. Wilson loops alone show no visible
breaking signal within the sampled time window. The full matrix fit resolves
an avoided crossing and a lower energy approaching the two-meson threshold.
Its minimum-gap distance is 15.00(8) lattice spacings; conversion to 1.248(13) fm
uses r0=0.5 fm, and these quoted errors are statistical.

The graph follows the Equation 77 basis convention. The summary interchanges
its sine and cosine coefficients; Equation 85 also fails the text's exact
equal-mixing identity for the fitted coefficient. Those source inconsistencies
remain explicit. The inferred coupling has units of energy and describes
Euclidean mixing. It is not a measured irreversible decay rate. The physical
two-plus-one-flavor bands are speculative, and the auxiliary finite-range
potential formula has an incorrect large-distance asymptote. Independent
simulation replay, physical-mass extrapolation, continuum confinement and
real-time hadronization remain separate obligations.

[Bulava et al.](https://doi.org/10.1016/j.physletb.2019.05.018) report a
separate 2+1-flavor calculation on one N200 ensemble with nonphysical quark
masses. String, static-light and static-strange channels use four variational
operators. Correlated fits extract three energies relative to twice the
static-light energy; the later six-parameter spectral fit is uncorrelated.
Its reported 1.224(15) fm and 1.293(16) fm distances use diagonal-branch
crossings and an adopted scale. They are not Bali's minimum-gap distances,
universal radii or observed real-time breaking rates. Separately estimated
thresholds remain distinct from fitted asymptotic constants.

The confinement scope is qualified to these criteria, computational results
and bounded hadronic and electric-charge evidence. The calibrated hadron
spectrum, selected jet shapes and decay-reconstructed yields retain their
distinct inputs; they are not pooled into an all-channel color exclusion. They
do not derive nuclear or atomic stability. Nuclear binding, specific decay
thresholds and electronic binding require their own systems. Temporal
maintenance and universal downward causation are excluded.

Confinement as a macroscale constraint is reviewed with qualifications. These
static-source and screening records, color-singlet algebra and charge-search
limits do not establish its universal downward-causation mechanism or blanket
composite stability. Those assertions are excluded. A distinct
macroconstraint hypothesis needs a defined macrovariable, micro-to-macro map,
effective dynamics and discriminating intervention or reduction predictions.
Independent lattice replay and wider physical-mass/continuum coverage remain
separate from these finite confinement dispositions.

The [Dürr light-hadron calculation](https://arxiv.org/abs/0906.3599v1) uses
two-plus-one-flavor QCD with degenerate up/down masses at three lattice spacings.
The graph separates correlator energies, scale-setting inputs, finite-volume
resonance inference and the extrapolated mass spectrum. Pion, kaon and Xi masses
are inputs, with Omega replacing Xi in an alternative normalization. Each set
predicts nine other channels; the two sets reuse the same simulations.

The isospin-symmetric nucleon result is 0.936 +/- 0.025 (statistical) +/- 0.022
(systematic) GeV with Xi normalization. The full reported mass table and its
uncertainty convention are attached to the spectrum claim. Physical light-quark
masses and zero lattice spacing are reached through fits. The 432 analysis
variants measure sensitivity to selected fit choices; they are not independent
experiments. Raw correlators, covariance and fit replay remain unavailable here.

The lightest rho and Delta points near a=0.085 fm are excluded because the
lowest two-particle level is insufficiently sensitive to the resonance mass.
This limitation has its own record. Finite-volume energies do not establish
physical lifetimes, and the isospin-symmetric spectrum does not resolve the
proton-neutron mass difference. Hadron production and nucleon properties have scoped evidence below.
Their formal constituent labels and response measurements do not establish a
necessary construction order.

## Thermal crossover, proton mass composition and antihelium search

[Aoki et al.](https://doi.org/10.1038/nature05120) simulate QCD with physical
quark masses at zero chemical potential and study the finite-size scaling of
the light-quark chiral susceptibility in the continuum limit. The peak does
not grow with the volume: the infinite-volume extrapolation of
`T^4/(m^2 Delta chi)` is 22(2), and first-order and O(4) scaling have chance
probabilities of 1e-19 and 7e-13. The source concludes that the transition is
an analytic crossover. The result rests on staggered quarks with the
fourth-root treatment, three physical volumes and four lattice spacings. It is
a calculation, not an observation of the early universe.

The [HotQCD calculation](https://doi.org/10.1016/j.physletb.2019.05.013)
defines the pseudo-critical temperature of that crossover by five criteria on
chiral observables. Their continuum extrapolations agree within errors, and
the unweighted average is 156.5 +/- 1.5 MeV at zero chemical potentials. A
crossover temperature depends on its criterion, and the finest lattice carries
three of the five criteria. The reading of this temperature as the epoch at
which hadrons formed is the source's framing.

[Yang et al.](https://doi.org/10.1103/PhysRevLett.121.212001) decompose the
proton mass with the QCD energy-momentum tensor: 32(4)(4)% quark energy and
36(5)(4)% glue field energy in the MS-bar scheme at 2 GeV, 9(2)(1)% quark
scalar condensate and 23(1)(1)% from a quarter of the trace anomaly. The two
energies depend on the scheme and scale, the condensate term is an input from
an earlier calculation and the anomaly term follows from the sum rule. The
abstract of the author version that was read prints 33% and 37%; the body
values are recorded.

The [BESS-Polar search](https://doi.org/10.1103/PhysRevLett.108.131301) found
no antihelium among 8.4e6 and 4.0e7 cosmic-ray nuclei of charge magnitude two
in two Antarctic flights. With all BESS flights the 95% upper limit on the
antihelium-to-helium ratio is 6.9e-8 if antihelium has the spectrum of helium,
and 1.0e-7 for the two polar flights without that assumption. The limit
concerns cosmic rays near Earth. A separate record gives Planck's base-model
baryon density, `Omega_b h^2 = 0.02236 +/- 0.00015`. A bounded joint reading
keeps the two apart: together they state a matter excess observationally,
without excluding distant antimatter or identifying the origin of the excess.

These records are the subgraphs of the arisings Quark-Gluon Plasma, Hadron
Masses via Strong-Interaction Dynamics and Matter-Antimatter Asymmetry. None of
the calculations is reproduced locally.

## Isospin-breaking mass splittings

The [Borsanyi four-flavor calculation](https://arxiv.org/abs/1406.4088v2)
includes dynamical QCD and QED with nondegenerate up, down, strange and charm
quarks. Its 41 ensembles, the four-volume kaon diagnostic, physical-point
calibration and extrapolated spectrum have distinct records. The volume study
uses a subset of the production ensembles at enhanced electromagnetic coupling.

Charged-pion, charged/neutral-kaon and neutral-D masses are inputs; the Omega
mass sets the scale. The reported neutron-proton difference is
1.51 +/- 0.16 (statistical) +/- 0.23 (systematic) MeV. The other light/charm
splittings and correlated Coleman-Glashow combination retain their table values,
units and error convention. The approximately 500 fit variants and 2000 bootstrap
samples characterize a shared-data analysis, rather than independent experiments.

Separate QCD and QED contributions require a convention. This paper sets the
Sigma electromagnetic splitting to zero at its working precision, yielding
nucleon components of 2.52 and -1.00 MeV with their respective uncertainties.
The zero is a convention; rounded, correlated components need not sum exactly
to the rounded total. The reported component ratio -2.49 additionally uses the
experimental neutron-proton difference. Its dependence on that input is explicit.

QED_L zero-mode removal and inverse-volume corrections are part of the model.
The charged-ensemble table covers three of the four overall lattice spacings.
It also supplies four nonzero bare electromagnetic couplings, making five with
zero, while the main text says four including zero. That census discrepancy is
unresolved. Gauge configurations, correlators, fit covariances and the adopted
experimental masses have not been independently reproduced. This calculation
supports neither a weak-decay lifetime nor a universal stable-constituent minimum.

## Capture-based neutron mass

The [Kessler measurement](https://doi.org/10.1016/S0375-9601(99)00078-X)
separates the February 1995 and March 1998 GAMS4 campaigns. The five diffraction
configuration groups share calibration within each campaign. Their combination
therefore retains two campaign estimates and the final systematic contributions.
The reported first-order angle is 0.083202194(14) degrees.

Separate records identify the crystal lattice input, atmospheric compression,
photon wavelength, nuclear recoil, unit conversions and adopted hydrogen-isotope
mass difference. The 1999 analysis reports a photon wavelength of
5.57671299(99)e-13 m and a binding energy of 2224566.14(41) eV. Its neutron mass,
1.00866491637(82) u, also requires an external mass-spectrometry input; capture
spectroscopy alone does not determine it. These are that analysis's values,
not current recommended constants.

The selected [Dewey author-report passages](https://arxiv.org/abs/nucl-ex/0507011v1)
use an adjusted crystal spacing to recalculate the same capture data. The graph
retains that shared-data dependence. Selected [CODATA neutron-input passages](https://physics.nist.gov/cuu/pdf/RevModPhys.97.025002.pdf)
separate the dimensionless diffraction ratio from the adjusted crystal length.
The CODATA table prints a conflicting meter unit, and Kessler's Table 2 prints
an inconsistent year on the second campaign's summary row. Both discrepancies
remain visible. Neither the whole CODATA adjustment nor the other nuclei in
the Dewey paper are admitted through these selected readings.

Raw profiles, calibration records, upstream mass measurements and their
covariances remain unreproduced. No lifetime, proton-stability or universal
constituent-minimum conclusion follows from these mass inferences.

## Penning-trap mass inputs

The [Natarajan nondoublet experiment](https://doi.org/10.1103/PhysRevLett.71.1998)
separates common-voltage SOF measurements from the unequal-voltage PNP control.
Both are classical single-ion protocols. Charge state, three-mode frequency
reconstruction and magnetic drift remain explicit; the Ar+/Ar++ comparison is
a ratio of mass to charge, not simply the two ionic masses. The six reported
ratios retain their uncertainties and measurement scope.

Neutral H and D masses require electron, ionization and chemical-energy
corrections, with neutral carbon-12 defining 12 u. The [DiFilippo global fit](https://doi.org/10.1103/PhysRevLett.73.1481)
reports H 1.0078250316(5) u and D 2.0141017779(5) u from twenty pairwise
comparisons. Its covariance controls uncertainties in mass differences; the
short article does not print that matrix or all input ratios. Kessler's adopted
relative difference 1.00627674630(71) is therefore traced to this experiment,
while its uncertainty remains unreproduced.

The neutron entries in the mass papers already require external deuteron
binding energies. They cannot independently confirm the capture-based neutron
inference. The two MIT reports also do not establish independent acquisition
or cross-publication covariance. Raw records, fit reproduction and those shared
inputs remain open; no present-day constant or independent replication is
claimed by this review.

## LIONTRAP mass and geometry evidence

The [original proton measurement](https://doi.org/10.1103/PhysRevLett.119.033001)
and [2019 reanalysis](https://doi.org/10.1103/PhysRevA.100.022518) share their
acquisition. The graph and Model Studio distinguish experimental reanalysis
from new acquisition. The revised mass retains its carbon nuclear reference,
sixfold charge factor, electronic energies and thermal corrections. Extrapolating
deliberate excitation to zero does not remove thermal motion.

The double-dip comparison uses the same measurement cycles. Neutral oxygen
depends on the adopted proton mass; its third uncertainty component records
that input. The carbon charge-state control has a distinct doubled-voltage
preparation. These checks do not establish independent proton-mass replication.
The printed carbon-reference uncertainty, correction-table sign and
pair-specific correction aggregation remain unresolved. Their presence does
not justify silently changing the published mass.

The [image-charge study](https://doi.org/10.1103/PhysRevA.100.023411) separates a
dedicated magnetron experiment from finite-element geometry calculations.
Its inference retains shared mass and axial-calibration inputs, correlated
tilt corrections, numerical convergence and manufacturing tolerances.
The conversion between its two experimental table entries remains open.
Geometry supports a conditional correction for the specified electrodes;
it supplies no universal construction rule for the central graph. Raw data,
original numerical models and complete covariance remain unreproduced.

## Deuteron, molecular-ion and capture constraints

The [Rau deuteron and HD+ measurements](https://doi.org/10.1038/s41586-020-2628-7)
have separate generator and molecular-ion preparations. The carbon ionic
references, charge factors, thermal corrections and inferred molecular states
remain attached to the results. The local mass adjustment and the joint fit
with the [FSU ratio](https://doi.org/10.1103/PhysRevLett.124.013001) are derived
results. FSU's absolute deuteron mass uses the earlier LIONTRAP proton mass;
it cannot independently validate that shared absolute reference. The FSU
supplement and its detailed selection and rotational fit remain unreviewed.

The [HD+ NRQED energy](https://doi.org/10.1103/PhysRevLett.118.233001) is a
calculation, with theoretical and constant uncertainties distinguished. Its
primary table resolves the spurious energy multiplier in the accessible Rau
author version. Vibrational ground state alone does not establish rotational
ground state. State assignments inferred from cooling retain that assumption.

The [ILL silicon calibration](https://doi.org/10.6028/jres.122.024) retains its
two transfer paths, shared absolute reference, specimen variability and
22.5 C vacuum boundary. The complete final uncertainty combination remains
unrecovered. Rescaling the existing capture wavelength gives a revised binding
energy; its combination with adjusted proton and deuteron masses gives a
conditional neutron mass. This reuses the original capture acquisition.

The [executable check](../../models/causal-emergence/canonical/verify-deuteron-data.py)
fits 27 published grouped means from three named workbook panels with decimal
arithmetic and diagonal weights. It also checks rounded molecular mass and
capture-recoil arithmetic. The resulting grouped-fit errors differ from the
published original fit errors. Incorrect species headers and the 18 versus
17 pu figure/article uncertainty remain visible in the preserved workbook
bytes and claim limitations. This replay does not reconstruct raw acquisition,
original covariance, mass adjustments, molecular theory or crystal calibration.
The build includes the bounded results in `dictionaries.evidence.deuteronData`.

## Conditional mass ratios and adjustment inputs

[Fink and Myers 2021](https://doi.org/10.1103/PhysRevLett.127.243001)
measures two ions simultaneously in coupled magnetron orbits. Acquisition,
state assignment and drive controls have distinct contexts. Eleven plateaus
lead to five retained ratios within each of three possible state branches.
The published mass ratio assumes the most probable branch; its single quoted
uncertainty does not include the two alternatives. The derived proton mass
uses Rau's direct deuteron measurement, with that shared absolute reference.

The H2+ binding calculation has its own record and uncertainty boundary.
The [arithmetic verifier](../../models/causal-emergence/canonical/verify-mass-constraints.py)
preserves all three printed branches and checks their central mass conversion
and the direct-deuteron quotient. It does not reconstruct state likelihoods,
original phase acquisition or uncertainty propagation. The build exposes
these bounded results in `dictionaries.evidence.massConstraintData`.

Selected [CODATA 2022 passages](https://physics.nist.gov/cuu/pdf/RevModPhys.97.025002.pdf)
identify the adopted frequency ratios, charge-aware observational equations
and correlated carbon ionization inputs. These are adjustment constraints;
adjusted masses are not additional independent observations. The later input
selection does not rewrite the Fink 2020 constraint used in Rau's earlier fit.

The E13 lattice-input identity remains unresolved between the 2018/2022
adjustment tables and the cited Kessler WS1/ILL comparison paths. The graph
records both source values without inventing a replacement calibration or
claiming an error in the numerical adjustment. Printed equation and label
conflicts are explicit. The whole CODATA adjustment remains unreproduced.

## Free-neutron lifetime

The [Gonzalez UCNτ measurement](https://doi.org/10.1103/PhysRevLett.127.162501)
and [Musedinovic UCNτ measurement](https://doi.org/10.1103/PhysRevC.111.045501)
count surviving trapped neutrons after different storage times. Five production
years and three diagnostic preparations have separate contexts. Exponential
survival, storage losses and detector unloading have distinct meanings;
unloading constants of a few seconds are not the neutron lifetime.

The 2017-2018 result is 877.75 +/- 0.28 (statistical) +0.22/-0.16
(systematic) seconds. The published 2020-2022 result is 877.96 +/- 0.37
(statistical) seconds; combining all five production years gives
877.83 +/- 0.22 (statistical) +0.20/-0.17 (systematic) seconds. Analyses
within a year reuse the same data. The combined result imports the earlier
years, and the earlier lifetime also calibrates a simulation-based fit-bias
correction. These dependencies are explicit connections in the graph.

Material-loss controls, uncleaned-neutron preparations and detector-segment
response constrain corrections under stated assumptions. The different
within-year uncertainty rules, empirical fit-error normalization and correction
of a selection error after unblinding remain attached to their claims. The
2025 table's positive mean detector-uniformity correction conflicts with its
only nonzero yearly entry, which is negative; the averaging detail is unresolved.
Raw acquisition, fitted covariance and the complete systematic budget have not
been independently reproduced. These storage results do not independently test
a beam experiment, determine a unique decay mechanism or establish proton and
nuclear stability.

The [Nico beam measurement](https://doi.org/10.1103/PhysRevC.71.055502)
counts protons from neutron beta decay and uses a downstream fluence monitor
to infer the neutron population in a defined trap region.
Its June 2000-February 2001 acquisition gave 886.3 +/- 1.2 (statistical)
+/- 3.2 (systematic) seconds. The
[Yue calibration update](https://doi.org/10.1103/PhysRevLett.111.222501)
applies a new absolute monitor calibration to that same acquisition. Its
887.7 +/- 1.2 (statistical) +/- 1.9 (systematic) seconds is an updated
inference, not a second neutron lifetime acquisition. Calibration, temporal
stability assumptions, proton detection and trapping corrections remain
separate dependencies. The graph does not average these dependent results
or combine beam and storage measurements.

The reviewed Yue author manuscript's Equation 2 reverses the wavelength
ratio required by Equation 1 and the reported thermal efficiency. Both the
printed conflict and the consistent conversion are explicit. This establishes
a conflict in that manuscript, not an error in the published numerical analysis.
The [beam arithmetic verifier](../../models/causal-emergence/canonical/verify-beam-neutron.py)
checks this conversion, the 1.4-second recalibration and the rounded 2.3-second
uncertainty budget. It does not reproduce the raw acquisition, calibration
chain, proton-loss fit, deposit-stability model or full covariance.

The [detailed AlphaGamma study](https://doi.org/10.1088/1681-7575/aac283)
separates source-activity calibration, alpha-to-gamma count-rate transfer and
thermal monitor normalization. The primary rate identity cancels a common
gamma response and branching fraction; the full corrected experiment still
depends on geometry, losses, transport and nuclear-data inputs. A total beam
rate in inverse seconds is distinct from a fluence rate per unit area.
Thermal efficiency additionally depends on wavelength, the inverse-velocity
assumption and finite-beam corrections. Its reported 2018 efficiency remains
distinct from the value used in the 2013 lifetime update.

The 2011 dissertation's two-stack activity and the 2018 paper's activity are
separate source-specific results. The
[calibration arithmetic verifier](../../models/causal-emergence/canonical/verify-alpha-gamma.py)
checks the thesis weighted mean and shared-error propagation under both
conflicting printed common-error fractions. It also preserves the 2018
activity-ratio discrepancy, missing factor in Equation 28 and absorption versus
transmission label conflict. The measured efficiency is an input to the
attenuation check. These checks establish bounded algebraic consistency or
inconsistency of printed material; they do not reproduce the calibration,
27-point fit, full covariance or lifetime analysis, or establish an error in
the underlying experimental computation.

## Elastic proton form factors

The [A1 analysis](https://doi.org/10.1103/PhysRevC.90.015206) separates the
MAMI scattering acquisition, corrected cross-section ratios, normalization
and electric/magnetic form-factor extraction. The reviewed article is
[arXiv:1307.6227v2](https://arxiv.org/abs/1307.6227v2); selected ancillary
tables retain their exact deposited bytes and source descriptions.
Its 1,422 cross-section entries reuse the acquisition previously reported in
2010. Their spline normalization, scaled point uncertainties and shared
normalization parameters are analysis inputs, not independent calibrations.

The 77 Rosenbluth extractions and four additional constrained alternatives
remain distinct. The separation uses normalization from the spline fit, so
agreement between these methods is a dependent comparison. The selected
1,000-point spline table describes a fitted curve with pointwise uncertainty
bands; its grid points are not new measurements. Its magnetic column is
`GM / mu_p`, while the Rosenbluth table supplies `GM`. Charge and magnetic
normalizations are imposed reference conditions, not new moment measurements.

The [table verifier](../../models/causal-emergence/canonical/verify-bernauer-data.py)
checks the finite table census, normalization conventions, form-factor ratio
identities and printed fit bookkeeping. A discrepant Friedrich-Walcher row in
Table IV is preserved without diagnosing the original fitting computation.
Raw event reduction, the fitted parameters, full covariance and uncertainty
bands have not been independently reproduced. Radiative and two-photon
corrections and model dependence remain part of the inference. These results
do not establish a literal static three-dimensional charge map, an exact
constituent count or hadron formation dynamics.

## Nucleon magnetic moments

[Mooser's proton measurement](https://arxiv.org/abs/1406.4888v1) and the
[Schneider result](https://doi.org/10.1126/science.aan0207) retain separate
double-trap campaigns. The latter's methods are reviewed through selected
passages of the [original dissertation](https://doi.org/10.25358/openscience-4441);
the journal reading is limited to its indexed abstract and metadata. The graph
separates the frequency-ratio definition, spin-response inference, statistical
center and corrected moment. The dissertation describes the same campaign,
not another measurement. Its ratio, variance and likelihood-normalization
print conflicts remain unresolved. The
[proton verifier](../../models/causal-emergence/canonical/verify-proton-moment.py)
checks bounded identities and printed arithmetic, retaining the linear
systematic-error sum. A definition link identifies the nuclear-magneton units
of the Sachs normalization without changing the historical fit's inputs.

[Afach's neutron/mercury experiment](https://arxiv.org/abs/1410.8259v2) measures
a positive precession-frequency ratio in a shared storage chamber. Different
spatial sampling and magnetic responses require corrections. An absolute
neutron gyromagnetic magnitude additionally uses the quoted external atomic
mercury calibration; the ratio does not independently determine the sign.
The [neutron verifier](../../models/causal-emergence/canonical/verify-neutron-moment.py)
preserves the 16 grouped run entries, correction directions and the authors'
maximum-directional-error rule. Neither verifier reproduces acquired signals,
resonance fits, field maps or full covariance.

## Neutron elastic response

[Lachniet et al.](https://arxiv.org/abs/0811.1716v2) separates deuterium
quasielastic event ratios from the magnetic form-factor extraction. The bound
26-point table is checked against the versioned author figure. Its last two
reported systematic fractions do not match the article's stated range; that
conflict is retained without altering the data. Nuclear corrections and
Fermi-motion acceptance factors are distinct inputs.

[Riordan et al.](https://arxiv.org/abs/1008.1738v2) separates measured helium-3
asymmetries, correction stages, the inferred ratio and its electric-response
conversion. The versioned Table III values take precedence over the older
abstract values. The conversion uses Lachniet magnetic data and the adopted
neutron moment. Interpolation and rounded-table checks do not reproduce the
nuclear response, acceptance simulation or covariance. The first electric
central value is compatible with the printed ratio's rounding interval;
central arithmetic alone does not exactly reproduce it.

## Identified hadron production

The selected [SLD analysis](https://arxiv.org/abs/hep-ex/9805029v1) supplies
inclusive reconstructed neutral-kaon, Lambda, K-star and phi spectra in
hadronic Z decays. The graph separates reconstruction, corrected differential
yields, measured-range integrals and extrapolation into unmeasured momentum.
A local check integrates the 44 transcribed bins and retains central-value
rounding differences. The extrapolation uses the same acquisition and three
fragmentation models; it is not an independent measurement or a unique
hadron-formation mechanism. Resonance reconstruction does not imply stability.
The later charged-particle result is recorded only as a scope boundary.

## Light-flavor families and conditional identification

Selected [PDG quark-model passages](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-quark-model.pdf)
distinguish approximate light-flavor SU(3) from color SU(3). The spatially
symmetric ground-state baryon model contains the spin-one-half octet and
spin-three-halves decuplet. The light meson convention separates singlet and
octet components and physical isoscalar mixing. These assignments specify
model states, without determining their complete quark/gluon populations.
[Gell-Mann's Equation 8.1](https://doi.org/10.1103/PhysRev.125.1067) supplies
a first-order octet mass relation. The
[family verifier](../../models/causal-emergence/canonical/verify-hadron-family.py)
checks supplied weights, synthetic mass-relation identities and historical
spacing arithmetic; it does not derive symmetry breaking or fit measured masses.

The [Barnes Omega report](https://www.osti.gov/servlets/purl/12491965)
separates a decuplet expectation from one selected bubble-chamber event.
Measured tracks and photon conversions feed a conditional neutral-cascade
reconstruction and the reported mass `1686 +/- 12 MeV/c^2`. The predicted
`J^P=3/2+` is not a spin measurement, and the reconstructed event time
`0.7 x 10^-10 s` is not an ensemble lifetime. The authors defer a detailed
mass discussion until further events and better-understood systematic errors.

The [KLOE radiative-decay analysis](https://doi.org/10.1016/j.physletb.2007.03.032)
separates selected candidates, modeled background subtraction, detector
response and the inferred branching-fraction ratio of `phi -> eta' gamma`
to `phi -> eta gamma`,
`R_phi = (4.77 +/- 0.09 statistical +/- 0.19 systematic) x 10^-3`.
Its pseudoscalar mixing angle in the quark-flavor basis,
`phi_P = (41.4 +/- 0.3 statistical +/- 0.7 systematic +/- 0.6 theory) degrees`
uses the same acquisition plus a no-gluonium assumption, constituent-mass,
overlap, vector-angle and photon-momentum inputs. The angle is a conditional
interpretation of the ratio; no independent confirmation or absolute decay
width is inferred. The
[meson verifier](../../models/causal-emergence/canonical/verify-meson-family.py)
checks finite flavor algebra, synthetic response identities and printed
subtraction, without reproducing the measured ratio, mixing fit or covariance.

The hadron-family scope has this finite classification, event-identification
and transition treatment under the stated flavor, spin and spatial assumptions.
It is not a complete hadron taxonomy or a confinement/formation mechanism. The
measured free-neutron lifetime and channel-specific proton limits do not
establish nucleon permanence. Universal stability is excluded. Further
spectroscopy and complete acquisition replay are separate scopes.

## Nucleon labels and conditional nuclear energetics

Selected [PDG quark-model passages](https://pdg.lbl.gov/2025/reviews/rpp2025-rev-quark-model.pdf)
define net flavor, electric charge and baryon number. The
[light-front review](https://arxiv.org/abs/hep-ph/9705477v1) describes a state
expansion with different parton sectors. The local exact algebra checks charge
bookkeeping, the antisymmetric color tensor and the SU(3) center obstruction
for one or two fundamental factors. The restricted three-factor minimum
excludes antiquark and adjoint factors by assumption. It establishes neither
a general hadron minimum nor an observed three-particle population. Fock
coefficients, color recoupling and QCD dynamics are not calculated.

For a bare deuteron, the declared channel `d -> p + p + e- + antineutrino`
has a conditional Q value near -1.44223 MeV using the scoped adjusted mass
inputs. Positive on-shell final energies exclude that breakup channel for
those inputs. Re-expressing the captured neutron mass cancels the shared
binding energy exactly; it does not provide independent confirmation. The
calculation retains the published mass correlation, atomic/bare-state
boundary and rounded-input limits. It does not measure a lifetime or prove
stability against other channels.

Local calculations identify their executable sources and use
`analytically-checked` claims. Their study records carry no journal metadata.
Definitions, published measurements and bounded calculations retain distinct
evidence roles.

## Specified QCD-to-nuclear-energy bridge

Quark influence on macroscale matter properties is qualified to declared QCD
inputs and a two-nucleon energy observable. Existing calibrated hadron spectra
and convention-dependent isospin components retain their own theories and
inputs. Measured deuteron binding and mass-adjustment results are separate
evidence; they are not outputs of the new heavy-quark calculation.

[Beane et al.](https://arxiv.org/abs/1206.5219v2) use three degenerate flavors
near the strange mass, without QED, on three volumes at one lattice spacing.
Flavor symmetry is distinct from QCD's color gauge symmetry. The bare mass
parameter is not a renormalized MSbar mass. Conversion to MeV adopts an
Upsilon-spectrum scale whose upstream determination is not reproduced.

At rest, the finite-volume observable is DeltaE=E_NN-2*M_B from the compatible
ensemble. Its negative sign does not alone establish binding in infinite
volume. Operator choices, Euclidean-time fits and the shared baryon threshold
remain attached to the reported shifts. The authors' largest-volume rest/boost
averages give conditional binding estimates of 19.5 and 15.9 MeV for the
deuteron and dineutron channels, with separate statistical, fit and scale
uncertainties. These are not measured physical nuclear binding energies.

The paired [2026 methodological preprints](https://arxiv.org/abs/2601.22272v1)
and [summary](https://arxiv.org/abs/2601.22273v1) compare spectral estimators and
two-sided constraints under explicit assumptions. They reuse a subset of the
earlier gauge fields with new correlators and operators. The two reports are
one analysis, not independent replications. Unresolved states and finite-volume
interpretation remain material limits; this graph does not settle whether the
heavy-mass two-nucleon ground states are bound. The sources remain preprints
with archival identifiers and no invented journal metadata.

A fixed quark-mass point does not determine a response derivative. Controlled
sensitivity requires an input variation and a declaration of what is held
fixed, including scale and calibration. Bulk density, compressibility and
astrophysical matter require a reviewed many-body model, composition and state
variables. No such prediction or direct quark-to-material-property edge is
admitted. A later material model must also state its electromagnetic, electronic
and environmental assumptions.

## Pion decay channels

[PIENU](https://arxiv.org/abs/1506.05845v2) measures the ratio of electronic
to muonic positive-pion partial decay rates, including associated radiative
decays. Selected positron energy/time spectra, the simultaneous timing fit,
response corrections and final ratio have separate records. The published
result is `(1.2344 +/- 0.0023 statistical +/- 0.0019 systematic) x 10^-4`.
It is neither an absolute branching fraction nor a new pion lifetime.

The fitted and corrected ratios reuse the same pion acquisition. Dedicated
positron-beam response measurements, stopped-muon controls and simulation
supply additional correction inputs. The empirical upper/lower calorimeter-tail
bounds are not independent Gaussian measurements. Detector histograms are
not unfolded decay spectra, and the adopted lifetimes are not new measurements.

The [local verifier](../../models/causal-emergence/canonical/verify-pion-decay.py)
checks the printed correction product, display rounding and synthetic
efficiency/exposure identities. It reproduces neither the timing fit nor the
tail correction and covariance. The measured ratio does not acquire this
local check's evidence status.

The particle-decay scope is covered by these branching data, the existing
muon/neutron lifetime preparations, proton partial-lifetime searches and the
conditional deuteron energy threshold. Universal daughter stability and
cosmological population claims are excluded.
Other decay families and complete experimental replay are separate research
scopes, not prerequisites for this finite treatment.

## Proton partial-lifetime searches

The [Super-Kamiokande search](https://doi.org/10.1103/PhysRevD.102.112011)
separates its shared SK-I-IV acquisition, modeled response, selected counts
and Bayesian inference. It reports zero electron-channel candidates and one
muon-channel candidate, consistent with modeled backgrounds. The published
90% bounds concern `tau/B`: 2.4e34 years for `p -> e+ pi0` and 1.6e34 years
for `p -> mu+ pi0`. Unknown branching fractions prevent treating these as the
same bounds on total lifetime or as proof of eternal stability.

The source retains detector phases, fiducial and kinematic cuts, imperfect
neutron tagging, nuclear response and overlapping earlier exposure. The
original inference uses the same acquisition; its numerical calculation is
a model context. Its printed prior and normalization conventions, unrounded
MC inputs and nuisance covariance require resolution before a likelihood
replay can be claimed. Newer channels and independent experiments remain open.

The [local verifier](../../models/causal-emergence/canonical/verify-proton-decay.py)
checks hand-transcribed exposure and efficiency bookkeeping, background
rounding intervals and the fixed-mean Poisson tail. It preserves censored
entries and the distinction between nominal and summed printed exposure.
It does not reproduce a lifetime bound. Its bounded output is available in
`dictionaries.evidence.protonDecayData`.

## Fractional electric-charge searches

The [Lee oil-drop experiment](https://doi.org/10.1103/PhysRevD.66.012002)
measures electric charge in 70.1 mg of processed silicone oil. Integer-peak
calibration, trajectory covariance, overlapping cuts and the final selected
sample remain part of the measurement context. The centered peak residual and
the modulo-one residual have separate definitions. The selected distribution
contains no drop farther than 0.15 e from the nearest integer, without
background subtraction.

The published 95% upper bound is 1.17 x 10^-22 particles per nucleon. Its
admitted modulo-one window is 0.18-0.82: the abstract and Introduction use that
window, while the results section assigns the same bound to 0.15-0.85.
The revised author report gives joint cut rejections of 22.3% and 8.7%,
differing from the selected published values 21.0% and 9.4%; the versions are
not mixed to recompute exposure. The reviewed author version supplies no
confidence-construction formula or effective-exposure prescription. Its printed
nucleon conversion is not used to invent a replay of the bound. Processing and
unknown natural concentration prevent generalizing this sample to all matter.

The [CMS 2011 collision search](https://arxiv.org/abs/1210.2311v2) uses a
separate 5.0 fb^-1 pp acquisition at 7 TeV. Triggered tracks with at least six
low-ionization measurements give zero selected events, distinct from the
predicted background. Unit-charge momentum reconstruction, detector thresholds,
control samples and signal efficiencies remain explicit. The reported 95% CLs
cross-section limits are converted into 310 GeV and 140 GeV mass exclusions
for charges of magnitude 2e/3 and e/3 under the stated production model.

Those benchmark particles are spin-1/2 color and weak-isospin singlets, assumed
to survive the detector. Their limits are neither quark-color bounds nor a
permanent-stability measurement. CMS and Lee constrain different hypotheses;
no combined abundance or significance is inferred. Electric-charge
non-detection does not establish a universal confinement or downward-causation law.
