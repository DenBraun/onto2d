import assert from "node:assert/strict";

export const MATTER_ORIGIN_CHECKS = new Map();
export const MATTER_ORIGIN_ANALYTICAL_SOURCES = new Map();
export const MATTER_ORIGIN_ADMISSION = {
  "definitions": [],
  "formalDependencies": [],
  "contexts": [
    [
      "aoki2006-simulation-context",
      "M-phys-aoki2006-simulation-context",
      [
        "aoki2006-susceptibility"
      ]
    ],
    [
      "hotqcd2019-simulation-context",
      "M-phys-hotqcd2019-simulation-context",
      [
        "hotqcd2019-chiral-observables"
      ]
    ],
    [
      "yang2018-simulation-context",
      "M-phys-yang2018-simulation-context",
      [
        "yang2018-decomposition"
      ]
    ],
    [
      "bess2012-search-context",
      "M-phys-bess2012-search-context",
      [
        "bess2012-polar-search"
      ]
    ]
  ],
  "observations": [
    [
      "aoki2006-analytic-crossover",
      "C-phys-aoki2006-analytic-crossover",
      [
        "aoki2006-susceptibility"
      ]
    ],
    [
      "hotqcd2019-crossover-temperature",
      "C-phys-hotqcd2019-crossover-temperature",
      [
        "hotqcd2019-chiral-observables"
      ]
    ],
    [
      "yang2018-mass-decomposition",
      "C-phys-yang2018-mass-decomposition",
      [
        "yang2018-decomposition"
      ]
    ],
    [
      "bess2012-null-count",
      "C-phys-bess2012-null-count",
      [
        "bess2012-polar-search"
      ]
    ],
    [
      "bess2012-antihelium-limit",
      "C-phys-bess2012-antihelium-limit",
      [
        "bess2012-polar-search"
      ]
    ],
    [
      "planck2018-baryon-density",
      "C-phys-planck2018-baryon-density",
      [
        "planck2018-primordial-inference"
      ]
    ],
    [
      "matter-excess-evidence-boundary",
      "C-phys-matter-excess-evidence-boundary",
      [
        "bess2012-polar-search",
        "planck2018-primordial-inference"
      ]
    ]
  ],
  "dependencies": [
    [
      "aoki2006-simulation-context-aoki2006-analytic-crossover",
      "aoki2006-simulation-context",
      "aoki2006-analytic-crossover",
      "M-phys-aoki2006-analytic-crossover",
      "computation-context"
    ],
    [
      "lattice-continuum-limit-aoki2006-analytic-crossover",
      "lattice-continuum-limit",
      "aoki2006-analytic-crossover",
      "M-phys-aoki2006-analytic-crossover",
      "interpretation-dependency"
    ],
    [
      "hotqcd2019-simulation-context-hotqcd2019-crossover-temperature",
      "hotqcd2019-simulation-context",
      "hotqcd2019-crossover-temperature",
      "M-phys-hotqcd2019-crossover-temperature",
      "computation-context"
    ],
    [
      "lattice-continuum-limit-hotqcd2019-crossover-temperature",
      "lattice-continuum-limit",
      "hotqcd2019-crossover-temperature",
      "M-phys-hotqcd2019-crossover-temperature",
      "interpretation-dependency"
    ],
    [
      "aoki2006-analytic-crossover-hotqcd2019-crossover-temperature",
      "aoki2006-analytic-crossover",
      "hotqcd2019-crossover-temperature",
      "M-phys-hotqcd2019-crossover-temperature",
      "interpretation-dependency"
    ],
    [
      "yang2018-simulation-context-yang2018-mass-decomposition",
      "yang2018-simulation-context",
      "yang2018-mass-decomposition",
      "M-phys-yang2018-mass-decomposition",
      "computation-context"
    ],
    [
      "lattice-continuum-limit-yang2018-mass-decomposition",
      "lattice-continuum-limit",
      "yang2018-mass-decomposition",
      "M-phys-yang2018-mass-decomposition",
      "interpretation-dependency"
    ],
    [
      "hadron-correlator-mass-yang2018-mass-decomposition",
      "hadron-correlator-mass",
      "yang2018-mass-decomposition",
      "M-phys-yang2018-mass-decomposition",
      "interpretation-dependency"
    ],
    [
      "bess2012-search-context-bess2012-null-count",
      "bess2012-search-context",
      "bess2012-null-count",
      "M-phys-bess2012-null-count",
      "measurement-context"
    ],
    [
      "bess2012-null-count-bess2012-antihelium-limit",
      "bess2012-null-count",
      "bess2012-antihelium-limit",
      "M-phys-bess2012-antihelium-limit",
      "interpretation-dependency"
    ],
    [
      "bess2012-search-context-bess2012-antihelium-limit",
      "bess2012-search-context",
      "bess2012-antihelium-limit",
      "M-phys-bess2012-antihelium-limit",
      "interpretation-dependency"
    ],
    [
      "planck2018-primordial-inference-context-planck2018-baryon-density",
      "phys:planck2018-primordial-inference-context",
      "planck2018-baryon-density",
      "M-phys-planck2018-baryon-density",
      "interpretation-dependency"
    ],
    [
      "bess2012-antihelium-limit-matter-excess-evidence-boundary",
      "bess2012-antihelium-limit",
      "matter-excess-evidence-boundary",
      "M-phys-matter-excess-evidence-boundary",
      "interpretation-dependency"
    ],
    [
      "planck2018-baryon-density-matter-excess-evidence-boundary",
      "planck2018-baryon-density",
      "matter-excess-evidence-boundary",
      "M-phys-matter-excess-evidence-boundary",
      "interpretation-dependency"
    ]
  ],
  "studyIds": [
    "aoki2006-susceptibility",
    "hotqcd2019-chiral-observables",
    "yang2018-decomposition",
    "bess2012-polar-search"
  ],
  "comparisonIds": [
    "aoki2006-transition-order"
  ],
  "inferenceSources": [],
  "localStudySources": []
};

const contracts = {
  "sources": [
    {
      "id": "aoki2006-qcd-transition",
      "kind": "research-publication",
      "title": "The order of the quantum chromodynamics transition predicted by the standard model of particle physics",
      "authors": [
        "Y. Aoki",
        "G. Endrődi",
        "Z. Fodor",
        "S. D. Katz",
        "K. K. Szabó"
      ],
      "year": 2006,
      "doi": "10.1038/nature05120",
      "url": "https://arxiv.org/abs/hep-lat/0611014v1",
      "path": null,
      "sha256": null,
      "review": {
        "extent": "full-primary-author-report",
        "locators": [
          "Author report hep-lat/0611014v1, pages 1-2: cosmological setting, zero chemical potential, the two requirements of physical quark masses and a continuum limit, and the finite-size scaling criterion for the chiral susceptibility",
          "Author report hep-lat/0611014v1, pages 2-3 and 6-7, Figures 1-3: susceptibility peaks at Nt=4 and 6, continuum extrapolations at three physical volumes and the volume dependence of T^4/(m^2 Delta chi)",
          "Author report hep-lat/0611014v1, page 3, Methods, and page 7, Figure 4: action, algorithm, line of constant physics, lattice sizes, zero-temperature subtraction and renormalization of the susceptibility"
        ],
        "limit": "Read the whole author version hep-lat/0611014v1 apart from its reference list: the text of pages 1-3 from the text layer of the PDF, and Figures 1-4 with their captions on images of pages 6-7. The reference list on pages 3-5 and the published Nature text were not reviewed. The action, the algorithm and the scale setting are taken by the source from its cited method papers; configurations, susceptibilities, extrapolations and fits are not reproduced."
      }
    },
    {
      "id": "hotqcd2019-chiral-crossover",
      "kind": "research-publication",
      "title": "Chiral crossover in QCD at zero and non-zero chemical potentials",
      "authors": [
        "A. Bazavov",
        "H.-T. Ding",
        "P. Hegde",
        "O. Kaczmarek",
        "F. Karsch",
        "N. Karthik",
        "E. Laermann",
        "Anirban Lahiri",
        "R. Larsen",
        "S.-T. Li",
        "Swagato Mukherjee",
        "H. Ohno",
        "P. Petreczky",
        "H. Sandmeyer",
        "C. Schmidt",
        "S. Sharma",
        "P. Steinbrecher"
      ],
      "year": 2019,
      "doi": "10.1016/j.physletb.2019.05.013",
      "url": "https://arxiv.org/abs/1812.08235v2",
      "path": null,
      "sha256": null,
      "review": {
        "extent": "selected-primary-author-passages",
        "locators": [
          "Author version 1812.08235v2, page 1, abstract and Section 1: aim, quark content, the quoted crossover temperature and its cosmological reading",
          "Author version 1812.08235v2, pages 2-3, Sections 2.1 and 2.3, Equations 1-3 and 7: chiral order parameter, susceptibilities and the five criteria that define the pseudo-critical temperature",
          "Author version 1812.08235v2, pages 3-4, Section 3: lattice actions, line of constant physics, lattice sizes, statistics, temperature interpolation and continuum extrapolation",
          "Author version 1812.08235v2, page 4, Section 4.1 and caption of Figure 2: continuum extrapolation of the five criteria and the result Tc(0) = (156.5 +/- 1.5) MeV"
        ],
        "limit": "Read the abstract, Sections 1, 2.1 and 2.3, Section 3 and Section 4.1 of the author version 1812.08235v2 from the text layer of the PDF; Figure 2 was read through its caption. Section 2.2 on Taylor expansions, the results at non-zero chemical potentials, the conclusions, the other figures, the reference list apart from the entries cited for the crossover, and the published Physics Letters B text were not reviewed. The lattice actions, the line of constant physics and the scale setting come from earlier papers of the collaboration; nothing is reproduced here."
      }
    },
    {
      "id": "yang2018-proton-mass",
      "kind": "research-publication",
      "title": "Proton Mass Decomposition from the QCD Energy Momentum Tensor",
      "authors": [
        "Yi-Bo Yang",
        "Jian Liang",
        "Yu-Jiang Bi",
        "Ying Chen",
        "Terrence Draper",
        "Keh-Fei Liu",
        "Zhaofeng Liu"
      ],
      "year": 2018,
      "doi": "10.1103/PhysRevLett.121.212001",
      "url": "https://arxiv.org/abs/1808.08677v2",
      "path": null,
      "sha256": null,
      "review": {
        "extent": "selected-primary-author-passages",
        "locators": [
          "Author version 1808.08677v2, page 1, abstract: quoted percentages of the four contributions",
          "Author version 1808.08677v2, pages 1-2, Introduction and Equations 1-6: decomposition of the proton mass into quark condensate, quark energy, glue field energy and trace anomaly, and the relation of the energies to momentum fractions",
          "Author version 1808.08677v2, page 2, Numerical setup, caption of Table I, caption of Figure 1 and Equation 7: four ensembles, overlap valence quarks and the fit of the proton mass to the physical point",
          "Author version 1808.08677v2, pages 4-5, Final proton mass decomposition and summary: the four contributions at the physical point in the MS-bar scheme at 2 GeV"
        ],
        "limit": "Read the abstract, the introduction with Equations 1-6, the numerical setup with the captions of Table I and Figure 1 and Equation 7, and the final decomposition and summary of the author version 1808.08677v2, from the text layer of the PDF. The renormalization and normalization section with Table II, the momentum-fraction results with Figure 2, Figure 3, the reference list, the supplemental material and the published Physical Review Letters text were not reviewed. The source takes the quark scalar condensate term from its earlier calculation; nothing is reproduced here."
      }
    },
    {
      "id": "bess2012-antihelium",
      "kind": "research-publication",
      "title": "Search for Antihelium with the BESS-Polar Spectrometer",
      "authors": [
        "BESS-Polar Collaboration"
      ],
      "year": 2012,
      "doi": "10.1103/PhysRevLett.108.131301",
      "url": "https://arxiv.org/abs/1201.2967v1",
      "path": null,
      "sha256": null,
      "review": {
        "extent": "full-author-text-and-figure-captions-figure-images-not-inspected",
        "locators": [
          "Author version 1201.2967v1, page 1, abstract and Introduction: aim, antimatter domains, gamma-ray limits and the meaning of an antinucleus detection",
          "Author version 1201.2967v1, pages 1-2, The BESS-Polar spectrometer and Flight conditions: detectors, field, resolution, trigger and the two flights",
          "Author version 1201.2967v1, pages 2-3, Data analysis and Results, Equation 1 and captions of Figures 2-3: single-track selection, identification of nuclei of charge magnitude two, rigidity ranges and the absence of antihelium candidates",
          "Author version 1201.2967v1, pages 3-4, Equations 2-4 and caption of Figure 4: efficiency corrections, the two spectrum assumptions and the 95 percent confidence upper limits"
        ],
        "limit": "Read the complete text and the figure captions of the four-page author version 1201.2967v1 from the text layer of the PDF. The figure images, the reference list and the published Physical Review Letters text were not reviewed. Earlier BESS flights enter the combined limit through their published results, which were not read. Efficiencies and survival probabilities come from the collaboration's simulation; no event data are reproduced here."
      }
    }
  ],
  "claims": [
    {
      "id": "M-phys-aoki2006-simulation-context",
      "kind": "method",
      "statement": "Simulate QCD with degenerate light quarks and a strange quark using a Symanzik-improved gauge action and stout-link improved staggered fermions with two smearing levels and the exact rational hybrid Monte Carlo algorithm. Fix the bare parameters along a line of constant physics defined by m_K/m_pi=3.689 and f_K/m_pi=1.185, so that the quark masses are physical. At finite temperature use temporal extents Nt=4, 6, 8 and 10 with aspect ratios Ns/Nt=3, 4 and 5 (also 6 at Nt=4), twelve lattice volumes from 4 x 12^3 to 10 x 48^3. Subtract the zero-temperature susceptibility, obtained on lattices from 24 x 12^3 to 56 x 28^3 at pion masses of about 235 to 405 MeV with chiral perturbation theory. Form m^2 Delta chi, the renormalized difference of the light-quark chiral susceptibility, and extrapolate T^4/(m^2 Delta chi) at its peak to zero lattice spacing at the fixed physical volumes V T_c^3 = 3^3, 4^3 and 5^3.",
      "scope": "Publication-reported finite-size scaling of the chiral susceptibility in one staggered-quark lattice calculation at physical quark masses and zero chemical potential.",
      "status": "method-contract",
      "citations": [
        {
          "sourceId": "aoki2006-qcd-transition",
          "locator": "Author report hep-lat/0611014v1, pages 1-2: cosmological setting, zero chemical potential, the two requirements of physical quark masses and a continuum limit, and the finite-size scaling criterion for the chiral susceptibility",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "aoki2006-qcd-transition",
          "locator": "Author report hep-lat/0611014v1, page 3, Methods, and page 7, Figure 4: action, algorithm, line of constant physics, lattice sizes, zero-temperature subtraction and renormalization of the susceptibility",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "Staggered quarks with the fourth-root treatment of the fermion determinant; the source notes that the validity of this treatment is under discussion.",
        "The conclusion is a finite-size scaling statement from three physical volumes with aspect ratios 3 to 5 and four lattice spacings; the Nt=4 points lie off the a^2 scaling, and three volumes were reached by interpolation or extrapolation in volume.",
        "A calculation, not an observation of the cosmological transition: the source itself expects that observational evidence of a crossover will be difficult to find. Configurations, fits and extrapolations are not reproduced here."
      ],
      "contextIds": [
        "aoki2006-susceptibility"
      ]
    },
    {
      "id": "M-phys-hotqcd2019-simulation-context",
      "kind": "method",
      "statement": "Simulate QCD with two degenerate light quarks and a strange quark, m_u=m_d=m_s/27, using highly improved staggered quarks (HISQ) and the tree-level improved Symanzik gauge action along the collaboration's line of constant physics, which gives the physical kaon mass and a pion mass of 138 MeV in the continuum limit. Use lattices of temporal extent Nt=6, 8, 12 and 16 with spatial extent 4 Nt, with about 100, 500, 100 and 4 thousand configurations. Form the chiral order parameter Sigma, its susceptibility chi_Sigma and the disconnected susceptibility chi in units of the kaon decay constant, and their leading Taylor coefficients in the baryon chemical potential. Define Tc(0) by five criteria: the inflection of the order parameter, the maxima of the two susceptibilities, the extremum in temperature of the second Taylor coefficient of the order parameter and the zero of the second Taylor coefficient of the disconnected susceptibility. Interpolate in temperature with Pade approximants weighted by the Akaike criterion and extrapolate each criterion to the continuum linearly in 1/Nt^2.",
      "scope": "Publication-reported pseudo-critical temperature of the chiral crossover in one HISQ lattice calculation at physical quark masses and zero chemical potentials.",
      "status": "method-contract",
      "citations": [
        {
          "sourceId": "hotqcd2019-chiral-crossover",
          "locator": "Author version 1812.08235v2, pages 2-3, Sections 2.1 and 2.3, Equations 1-3 and 7: chiral order parameter, susceptibilities and the five criteria that define the pseudo-critical temperature",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "hotqcd2019-chiral-crossover",
          "locator": "Author version 1812.08235v2, pages 3-4, Section 3: lattice actions, line of constant physics, lattice sizes, statistics, temperature interpolation and continuum extrapolation",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "A pseudo-critical temperature of a crossover is defined by a criterion; the five criteria used here differ at finite lattice spacing and agree within errors only after the continuum extrapolation.",
        "Staggered (HISQ) quarks, a spatial extent fixed at four times the temporal extent and one line of constant physics; the temperature scale rests on the kaon decay constant as set in earlier work of the collaboration.",
        "A calculation at zero chemical potentials, not a measured temperature; the quoted error is the quadrature sum of the statistical errors of the five continuum extrapolations. Nothing is reproduced here."
      ],
      "contextIds": [
        "hotqcd2019-chiral-observables"
      ]
    },
    {
      "id": "M-phys-yang2018-simulation-context",
      "kind": "method",
      "statement": "Decompose the proton mass in its rest frame as M = <H_m> + <H_E>(mu) + <H_g>(mu) + <H_a>/4, the quark scalar condensate, quark energy, glue field energy and trace anomaly terms, with M = <H_m> + <H_a> from the trace of the energy-momentum tensor. Obtain the renormalized quark and glue energies from the momentum fractions, <H_E> = (3/4) <x>_q M - (3/4) <H_m> and <H_g> = (3/4) <x>_g M. Compute the proton mass and the momentum fractions with overlap valence quarks on four RBC/UKQCD ensembles with two light and one strange domain-wall sea quark (24I, 32I, 32ID and 48I), which cover three lattice spacings, three volumes and pion masses down to the physical one. Renormalize non-perturbatively and convert to the MS-bar scheme at 2 GeV. Extrapolate to the physical pion mass, zero lattice spacing and infinite volume with a partially quenched chiral fit, whose proton mass is 0.960(13) GeV. Take <H_m> from the collaboration's earlier calculation and <H_a> from the sum rule.",
      "scope": "Publication-reported decomposition of the proton mass in one lattice calculation, in the MS-bar scheme at 2 GeV.",
      "status": "method-contract",
      "citations": [
        {
          "sourceId": "yang2018-proton-mass",
          "locator": "Author version 1808.08677v2, pages 1-2, Introduction and Equations 1-6: decomposition of the proton mass into quark condensate, quark energy, glue field energy and trace anomaly, and the relation of the energies to momentum fractions",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "yang2018-proton-mass",
          "locator": "Author version 1808.08677v2, page 2, Numerical setup, caption of Table I, caption of Figure 1 and Equation 7: four ensembles, overlap valence quarks and the fit of the proton mass to the physical point",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "The quark energy and the glue field energy separately depend on the renormalization scheme and scale; the values hold in the MS-bar scheme at 2 GeV. Only their sum, the condensate term and the anomaly term are scheme independent.",
        "The quark scalar condensate term, 9(2)(1) percent, is taken from an earlier calculation of the same collaboration, and the anomaly term is obtained from the sum rule, not computed directly.",
        "Overlap valence quarks on domain-wall sea-quark ensembles of one collaboration with a partially quenched global fit, whose proton mass is 0.960(13) GeV. A calculation, not a measurement, and nothing is reproduced here."
      ],
      "contextIds": [
        "yang2018-decomposition"
      ]
    },
    {
      "id": "M-phys-bess2012-search-context",
      "kind": "method",
      "statement": "Fly the BESS-Polar superconducting magnetic-rigidity spectrometer on long-duration balloons over Antarctica: BESS-Polar I in December 2004, observing for 8.5 days at an average altitude of 38.5 km, and BESS-Polar II in 2007-2008, observing for 24.5 days. Measure rigidity in a 0.8 T solenoid with drift chambers, with a resolution of 0.4 percent at 1 GV, and velocity and energy loss with time-of-flight scintillators. Keep events with a single good track and one hit in each of the upper and lower time-of-flight layers, with selections that do not depend on the sign of the charge. Identify helium and antihelium by absolute charge from energy loss and by mass from rigidity and velocity, with band cuts in 1/beta and dE/dx; the sign of the rigidity separates the two.",
      "scope": "Publication-reported null search for antihelium in the cosmic radiation by the BESS-Polar flights, with its rigidity ranges and spectrum assumptions.",
      "status": "method-contract",
      "citations": [
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 1-2, The BESS-Polar spectrometer and Flight conditions: detectors, field, resolution, trigger and the two flights",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 2-3, Data analysis and Results, Equation 1 and captions of Figures 2-3: single-track selection, identification of nuclei of charge magnitude two, rigidity ranges and the absence of antihelium candidates",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "A null search in a stated rigidity range near Earth: 1.0 to 20 GV for BESS-Polar I and 1.0 to 14 GV for BESS-Polar II. The limits bound antihelium among the cosmic-ray helium that reaches the instrument, not antimatter in distant regions of the universe.",
        "BESS-Polar I kept 66 percent of its geometric acceptance after several photomultipliers were turned off. The two flights are separate exposures, and earlier BESS flights enter only through their published results."
      ],
      "contextIds": [
        "bess2012-polar-search"
      ]
    },
    {
      "id": "C-phys-aoki2006-analytic-crossover",
      "kind": "review-finding",
      "statement": "At Nt=4 and Nt=6 the light-quark susceptibility peaks of the three volumes coincide, although the largest volume is eight times the smallest. The continuum-extrapolated T^4/(m^2 Delta chi) shows no phase-transition-like volume dependence while the volume changes by a factor of five; its infinite-volume extrapolation is 22(2), 11 standard deviations from the zero expected for a true phase transition. Fits of the asymptotic behaviour expected for a first-order and for an O(4) second-order transition give chance probabilities of 10^-19 and 7 x 10^-13. The source concludes that the QCD transition at physical quark masses and zero chemical potential is an analytic crossover.",
      "scope": "Publication-reported finite-size scaling of the chiral susceptibility in one staggered-quark lattice calculation at physical quark masses and zero chemical potential.",
      "status": "publication-supported",
      "citations": [
        {
          "sourceId": "aoki2006-qcd-transition",
          "locator": "Author report hep-lat/0611014v1, pages 2-3 and 6-7, Figures 1-3: susceptibility peaks at Nt=4 and 6, continuum extrapolations at three physical volumes and the volume dependence of T^4/(m^2 Delta chi)",
          "role": "supports",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "aoki2006-qcd-transition",
          "locator": "Author report hep-lat/0611014v1, pages 1-2: cosmological setting, zero chemical potential, the two requirements of physical quark masses and a continuum limit, and the finite-size scaling criterion for the chiral susceptibility",
          "role": "supports",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "Staggered quarks with the fourth-root treatment of the fermion determinant; the source notes that the validity of this treatment is under discussion.",
        "The conclusion is a finite-size scaling statement from three physical volumes with aspect ratios 3 to 5 and four lattice spacings; the Nt=4 points lie off the a^2 scaling, and three volumes were reached by interpolation or extrapolation in volume.",
        "Zero chemical potential only. The source applies the result to the early universe and calls its relevance for heavy-ion collisions most probable; it reports no transition temperature here.",
        "A calculation, not an observation of the cosmological transition: the source itself expects that observational evidence of a crossover will be difficult to find. Configurations, fits and extrapolations are not reproduced here."
      ],
      "contextIds": [
        "aoki2006-susceptibility"
      ]
    },
    {
      "id": "M-phys-aoki2006-analytic-crossover",
      "kind": "method",
      "statement": "The physical-mass staggered ensembles, the zero-temperature subtraction and the continuum extrapolation at fixed physical volumes define the susceptibility peaks whose volume dependence is compared with the scaling expected for a first-order transition, a second-order transition and no transition.",
      "scope": "Publication-reported finite-size scaling of the chiral susceptibility in one staggered-quark lattice calculation at physical quark masses and zero chemical potential.",
      "status": "method-contract",
      "citations": [
        {
          "sourceId": "aoki2006-qcd-transition",
          "locator": "Author report hep-lat/0611014v1, pages 1-2: cosmological setting, zero chemical potential, the two requirements of physical quark masses and a continuum limit, and the finite-size scaling criterion for the chiral susceptibility",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "aoki2006-qcd-transition",
          "locator": "Author report hep-lat/0611014v1, pages 2-3 and 6-7, Figures 1-3: susceptibility peaks at Nt=4 and 6, continuum extrapolations at three physical volumes and the volume dependence of T^4/(m^2 Delta chi)",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "aoki2006-qcd-transition",
          "locator": "Author report hep-lat/0611014v1, page 3, Methods, and page 7, Figure 4: action, algorithm, line of constant physics, lattice sizes, zero-temperature subtraction and renormalization of the susceptibility",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "Staggered quarks with the fourth-root treatment of the fermion determinant; the source notes that the validity of this treatment is under discussion.",
        "The conclusion is a finite-size scaling statement from three physical volumes with aspect ratios 3 to 5 and four lattice spacings; the Nt=4 points lie off the a^2 scaling, and three volumes were reached by interpolation or extrapolation in volume.",
        "A calculation, not an observation of the cosmological transition: the source itself expects that observational evidence of a crossover will be difficult to find. Configurations, fits and extrapolations are not reproduced here."
      ],
      "contextIds": [
        "aoki2006-susceptibility"
      ]
    },
    {
      "id": "C-phys-hotqcd2019-crossover-temperature",
      "kind": "review-finding",
      "statement": "On the coarser lattices the five criteria give different values of Tc(0); the differences shrink as the lattice spacing decreases, and the five continuum-extrapolated values agree within errors. Their unweighted average, with the statistical errors of the five extrapolations added in quadrature, is Tc(0) = (156.5 +/- 1.5) MeV for the chiral crossover at zero chemical potentials. The source describes this temperature as marking the epoch at which massive hadrons were born in the early universe.",
      "scope": "Publication-reported pseudo-critical temperature of the chiral crossover in one HISQ lattice calculation at physical quark masses and zero chemical potentials.",
      "status": "publication-supported",
      "citations": [
        {
          "sourceId": "hotqcd2019-chiral-crossover",
          "locator": "Author version 1812.08235v2, page 4, Section 4.1 and caption of Figure 2: continuum extrapolation of the five criteria and the result Tc(0) = (156.5 +/- 1.5) MeV",
          "role": "supports",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "hotqcd2019-chiral-crossover",
          "locator": "Author version 1812.08235v2, page 1, abstract and Section 1: aim, quark content, the quoted crossover temperature and its cosmological reading",
          "role": "supports",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "A pseudo-critical temperature of a crossover is defined by a criterion; the five criteria used here differ at finite lattice spacing and agree within errors only after the continuum extrapolation.",
        "On the finest lattice, Nt=16, only three of the five criteria were evaluated, with about 4 thousand configurations against 100 to 500 thousand on the coarser lattices.",
        "Staggered (HISQ) quarks, a spatial extent fixed at four times the temporal extent and one line of constant physics; the temperature scale rests on the kaon decay constant as set in earlier work of the collaboration.",
        "A calculation at zero chemical potentials, not a measured temperature; the quoted error is the quadrature sum of the statistical errors of the five continuum extrapolations. Nothing is reproduced here.",
        "The statement that this temperature marks the epoch at which massive hadrons were born is the source's introductory framing, not a result of the calculation."
      ],
      "contextIds": [
        "hotqcd2019-chiral-observables"
      ]
    },
    {
      "id": "M-phys-hotqcd2019-crossover-temperature",
      "kind": "method",
      "statement": "The HISQ ensembles at four lattice spacings, the five criteria on chiral observables and their separate continuum extrapolations define the averaged pseudo-critical temperature; the source takes the crossover nature of the transition at physical quark masses as established by earlier work.",
      "scope": "Publication-reported pseudo-critical temperature of the chiral crossover in one HISQ lattice calculation at physical quark masses and zero chemical potentials.",
      "status": "method-contract",
      "citations": [
        {
          "sourceId": "hotqcd2019-chiral-crossover",
          "locator": "Author version 1812.08235v2, pages 2-3, Sections 2.1 and 2.3, Equations 1-3 and 7: chiral order parameter, susceptibilities and the five criteria that define the pseudo-critical temperature",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "hotqcd2019-chiral-crossover",
          "locator": "Author version 1812.08235v2, pages 3-4, Section 3: lattice actions, line of constant physics, lattice sizes, statistics, temperature interpolation and continuum extrapolation",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "hotqcd2019-chiral-crossover",
          "locator": "Author version 1812.08235v2, page 4, Section 4.1 and caption of Figure 2: continuum extrapolation of the five criteria and the result Tc(0) = (156.5 +/- 1.5) MeV",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "A pseudo-critical temperature of a crossover is defined by a criterion; the five criteria used here differ at finite lattice spacing and agree within errors only after the continuum extrapolation.",
        "Staggered (HISQ) quarks, a spatial extent fixed at four times the temporal extent and one line of constant physics; the temperature scale rests on the kaon decay constant as set in earlier work of the collaboration.",
        "A calculation at zero chemical potentials, not a measured temperature; the quoted error is the quadrature sum of the statistical errors of the five continuum extrapolations. Nothing is reproduced here."
      ],
      "contextIds": [
        "hotqcd2019-chiral-observables"
      ]
    },
    {
      "id": "C-phys-yang2018-mass-decomposition",
      "kind": "review-finding",
      "statement": "At the physical point the quark energy and the glue field energy contribute 32(4)(4) percent and 36(5)(4) percent of the proton mass in the MS-bar scheme at 2 GeV. With the quark scalar condensate contribution of 9(2)(1) percent, a quarter of the trace anomaly contributes 23(1)(1) percent, for two light and one strange flavour. The source reports that the quark energy, glue energy and anomaly contributions are fairly insensitive to the pion mass up to 400 MeV, while the main quark-mass dependence comes from the condensate term.",
      "scope": "Publication-reported decomposition of the proton mass in one lattice calculation, in the MS-bar scheme at 2 GeV.",
      "status": "publication-supported",
      "citations": [
        {
          "sourceId": "yang2018-proton-mass",
          "locator": "Author version 1808.08677v2, pages 4-5, Final proton mass decomposition and summary: the four contributions at the physical point in the MS-bar scheme at 2 GeV",
          "role": "supports",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "yang2018-proton-mass",
          "locator": "Author version 1808.08677v2, page 1, abstract: quoted percentages of the four contributions",
          "role": "limits",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "The quark energy and the glue field energy separately depend on the renormalization scheme and scale; the values hold in the MS-bar scheme at 2 GeV. Only their sum, the condensate term and the anomaly term are scheme independent.",
        "The quark scalar condensate term, 9(2)(1) percent, is taken from an earlier calculation of the same collaboration, and the anomaly term is obtained from the sum rule, not computed directly.",
        "The abstract of the author version read here prints 33(4)(4) and 37(5)(4) percent for the quark and glue energies, the body 32(4)(4) and 36(5)(4) percent; the body values are recorded.",
        "Overlap valence quarks on domain-wall sea-quark ensembles of one collaboration with a partially quenched global fit, whose proton mass is 0.960(13) GeV. A calculation, not a measurement, and nothing is reproduced here."
      ],
      "contextIds": [
        "yang2018-decomposition"
      ]
    },
    {
      "id": "M-phys-yang2018-mass-decomposition",
      "kind": "method",
      "statement": "The stated decomposition, the momentum-fraction relations, the four ensembles with their global fit and the non-perturbative renormalization define the four percentages; the condensate term and the sum rule are inputs.",
      "scope": "Publication-reported decomposition of the proton mass in one lattice calculation, in the MS-bar scheme at 2 GeV.",
      "status": "method-contract",
      "citations": [
        {
          "sourceId": "yang2018-proton-mass",
          "locator": "Author version 1808.08677v2, pages 1-2, Introduction and Equations 1-6: decomposition of the proton mass into quark condensate, quark energy, glue field energy and trace anomaly, and the relation of the energies to momentum fractions",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "yang2018-proton-mass",
          "locator": "Author version 1808.08677v2, page 2, Numerical setup, caption of Table I, caption of Figure 1 and Equation 7: four ensembles, overlap valence quarks and the fit of the proton mass to the physical point",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "yang2018-proton-mass",
          "locator": "Author version 1808.08677v2, pages 4-5, Final proton mass decomposition and summary: the four contributions at the physical point in the MS-bar scheme at 2 GeV",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "The quark energy and the glue field energy separately depend on the renormalization scheme and scale; the values hold in the MS-bar scheme at 2 GeV. Only their sum, the condensate term and the anomaly term are scheme independent.",
        "The quark scalar condensate term, 9(2)(1) percent, is taken from an earlier calculation of the same collaboration, and the anomaly term is obtained from the sum rule, not computed directly.",
        "Overlap valence quarks on domain-wall sea-quark ensembles of one collaboration with a partially quenched global fit, whose proton mass is 0.960(13) GeV. A calculation, not a measurement, and nothing is reproduced here."
      ],
      "contextIds": [
        "yang2018-decomposition"
      ]
    },
    {
      "id": "C-phys-bess2012-null-count",
      "kind": "review-finding",
      "statement": "No antihelium candidate was found in the rigidity range 1.0 to 20 GV among 8.4 x 10^6 nuclei of charge magnitude two identified by BESS-Polar I, or in the range 1.0 to 14 GV among 4.0 x 10^7 such nuclei identified by BESS-Polar II. The search range is bounded at low rigidity by falling efficiency and at high rigidity by the loss of charge-sign identification.",
      "scope": "Publication-reported null search for antihelium in the cosmic radiation by the BESS-Polar flights, with its rigidity ranges and spectrum assumptions.",
      "status": "publication-supported",
      "citations": [
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 2-3, Data analysis and Results, Equation 1 and captions of Figures 2-3: single-track selection, identification of nuclei of charge magnitude two, rigidity ranges and the absence of antihelium candidates",
          "role": "supports",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "A null search in a stated rigidity range near Earth: 1.0 to 20 GV for BESS-Polar I and 1.0 to 14 GV for BESS-Polar II. The limits bound antihelium among the cosmic-ray helium that reaches the instrument, not antimatter in distant regions of the universe.",
        "BESS-Polar I kept 66 percent of its geometric acceptance after several photomultipliers were turned off. The two flights are separate exposures, and earlier BESS flights enter only through their published results."
      ],
      "contextIds": [
        "bess2012-polar-search"
      ]
    },
    {
      "id": "M-phys-bess2012-null-count",
      "kind": "method",
      "statement": "The stated flights, single-track selection and identification by charge and mass define the sample of nuclei of charge magnitude two in which antihelium is sought.",
      "scope": "Publication-reported null search for antihelium in the cosmic radiation by the BESS-Polar flights, with its rigidity ranges and spectrum assumptions.",
      "status": "method-contract",
      "citations": [
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 1-2, The BESS-Polar spectrometer and Flight conditions: detectors, field, resolution, trigger and the two flights",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 2-3, Data analysis and Results, Equation 1 and captions of Figures 2-3: single-track selection, identification of nuclei of charge magnitude two, rigidity ranges and the absence of antihelium candidates",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "A null search in a stated rigidity range near Earth: 1.0 to 20 GV for BESS-Polar I and 1.0 to 14 GV for BESS-Polar II. The limits bound antihelium among the cosmic-ray helium that reaches the instrument, not antimatter in distant regions of the universe.",
        "BESS-Polar I kept 66 percent of its geometric acceptance after several photomultipliers were turned off. The two flights are separate exposures, and earlier BESS flights enter only through their published results."
      ],
      "contextIds": [
        "bess2012-polar-search"
      ]
    },
    {
      "id": "C-phys-bess2012-antihelium-limit",
      "kind": "review-finding",
      "statement": "With 3.1 as the largest number of antihelium nuclei consistent at 95 percent confidence with a null detection and no background, and assuming for antihelium the energy spectrum of helium, the upper limit on the antihelium-to-helium ratio at the top of the atmosphere is 4.4 x 10^-7 for BESS-Polar I (1.0 to 20 GV) and 9.4 x 10^-8 for BESS-Polar II (1.0 to 14 GV); summing the null results of all BESS flights gives 6.9 x 10^-8 from 1.0 to 14 GV. Applying instead the lowest antihelium efficiency in the search range gives 5.3 x 10^-7 (1.5 to 20 GV) and 1.2 x 10^-7 (1.6 to 14 GV), and 1.0 x 10^-7 from 1.6 to 14 GV for the two BESS-Polar flights combined.",
      "scope": "Publication-reported null search for antihelium in the cosmic radiation by the BESS-Polar flights, with its rigidity ranges and spectrum assumptions.",
      "status": "publication-supported",
      "citations": [
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 3-4, Equations 2-4 and caption of Figure 4: efficiency corrections, the two spectrum assumptions and the 95 percent confidence upper limits",
          "role": "supports",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "A null search in a stated rigidity range near Earth: 1.0 to 20 GV for BESS-Polar I and 1.0 to 14 GV for BESS-Polar II. The limits bound antihelium among the cosmic-ray helium that reaches the instrument, not antimatter in distant regions of the universe.",
        "The limit of 6.9 x 10^-8 assumes for antihelium the energy spectrum of helium and sums the null results of all BESS flights; without a spectrum assumption the combined BESS-Polar limit is 1.0 x 10^-7 from 1.6 to 14 GV.",
        "Survival through the atmosphere and the single-track efficiency of antihelium are taken from a GEANT3/GHEISHA simulation, not measured."
      ],
      "contextIds": [
        "bess2012-polar-search"
      ]
    },
    {
      "id": "M-phys-bess2012-antihelium-limit",
      "kind": "method",
      "statement": "The null counts, the simulated survival and efficiency corrections and the stated confidence construction define the upper limits under each spectrum assumption.",
      "scope": "Publication-reported null search for antihelium in the cosmic radiation by the BESS-Polar flights, with its rigidity ranges and spectrum assumptions.",
      "status": "method-contract",
      "citations": [
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 3-4, Equations 2-4 and caption of Figure 4: efficiency corrections, the two spectrum assumptions and the 95 percent confidence upper limits",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 2-3, Data analysis and Results, Equation 1 and captions of Figures 2-3: single-track selection, identification of nuclei of charge magnitude two, rigidity ranges and the absence of antihelium candidates",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "The limit of 6.9 x 10^-8 assumes for antihelium the energy spectrum of helium and sums the null results of all BESS flights; without a spectrum assumption the combined BESS-Polar limit is 1.0 x 10^-7 from 1.6 to 14 GV.",
        "Survival through the atmosphere and the single-track efficiency of antihelium are taken from a GEANT3/GHEISHA simulation, not measured."
      ],
      "contextIds": [
        "bess2012-polar-search"
      ]
    },
    {
      "id": "C-phys-planck2018-baryon-density",
      "kind": "review-finding",
      "statement": "For TT,TE,EE+lowE in the base spatially flat six-parameter LambdaCDM model, Planck reports the baryon density Omega_b h^2 = 0.02236 +/- 0.00015 as a marginalized 68 percent interval in Table 2. The value is conditional on the specified model, likelihood and priors.",
      "scope": "Selected Planck 2018 TT,TE,EE+lowE analysis in the base spatially flat six-parameter LambdaCDM model; no separate lensing-reconstruction likelihood or external dataset.",
      "status": "publication-supported",
      "citations": [
        {
          "sourceId": "planck2018-cosmological-parameters",
          "locator": "Author v4 page 16, Table 2, TT,TE,EE+lowE column and caption: 68 percent base-parameter intervals and adopted BBN/reionization assumptions",
          "role": "supports",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "The baryon density is a parameter of the base LambdaCDM fit to the temperature and polarization spectra; it is not a count of baryons and does not by itself show that the baryons are matter and not antimatter.",
        "The helium fraction used in the fit is the nucleosynthesis prediction for the fitted baryon density, and the selected column uses no lensing reconstruction or external data."
      ],
      "contextIds": [
        "planck2018-primordial-inference"
      ]
    },
    {
      "id": "M-phys-planck2018-baryon-density",
      "kind": "method",
      "statement": "The selected Planck base-model analysis samples the baryon density as one of its six parameters with a flat prior; the tabulated interval is read from the same joint column as the other base parameters.",
      "scope": "Selected Planck 2018 TT,TE,EE+lowE analysis in the base spatially flat six-parameter LambdaCDM model; no separate lensing-reconstruction likelihood or external dataset.",
      "status": "method-contract",
      "citations": [
        {
          "sourceId": "planck2018-cosmological-parameters",
          "locator": "Author v4 pages 4-5, Sections 2.1-2.2.1: base model, priors, CAMB/CosmoMC, map response and Plik cuts",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "planck2018-cosmological-parameters",
          "locator": "Author v4 page 16, Table 2, TT,TE,EE+lowE column and caption: 68 percent base-parameter intervals and adopted BBN/reionization assumptions",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "The baryon density is a parameter of the base LambdaCDM fit to the temperature and polarization spectra; it is not a count of baryons and does not by itself show that the baryons are matter and not antimatter.",
        "The helium fraction used in the fit is the nucleosynthesis prediction for the fitted baryon density, and the selected column uses no lensing reconstruction or external data."
      ],
      "contextIds": [
        "planck2018-primordial-inference"
      ]
    },
    {
      "id": "C-phys-matter-excess-evidence-boundary",
      "kind": "review-finding",
      "statement": "The BESS-Polar searches found no antihelium among 8.4 x 10^6 and 4.0 x 10^7 cosmic-ray nuclei of charge magnitude two, and all BESS flights together bound the antihelium-to-helium ratio near Earth below 6.9 x 10^-8 at 95 percent confidence; the source states that the discovery of a complex antinucleus in the cosmic radiation would indicate that antimatter domains still exist. Planck gives a baryon density Omega_b h^2 = 0.02236 +/- 0.00015 in its base model. Together they delimit the observational statement of a matter excess: baryons are present at the measured density, and antinuclei have not been found in the cosmic radiation at this sensitivity. They do not exclude antimatter beyond the region that cosmic rays sample, do not measure a baryon-to-photon ratio directly and do not identify the origin of the excess.",
      "scope": "Bounded cross-study reading of the BESS antihelium limit and the Planck baryon density, preserving their separate preparations.",
      "status": "literature-synthesis",
      "citations": [
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 3-4, Equations 2-4 and caption of Figure 4: efficiency corrections, the two spectrum assumptions and the 95 percent confidence upper limits",
          "role": "supports",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, page 1, abstract and Introduction: aim, antimatter domains, gamma-ray limits and the meaning of an antinucleus detection",
          "role": "supports",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "planck2018-cosmological-parameters",
          "locator": "Author v4 page 16, Table 2, TT,TE,EE+lowE column and caption: 68 percent base-parameter intervals and adopted BBN/reionization assumptions",
          "role": "supports",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "A null search in a stated rigidity range near Earth: 1.0 to 20 GV for BESS-Polar I and 1.0 to 14 GV for BESS-Polar II. The limits bound antihelium among the cosmic-ray helium that reaches the instrument, not antimatter in distant regions of the universe.",
        "The limit of 6.9 x 10^-8 assumes for antihelium the energy spectrum of helium and sums the null results of all BESS flights; without a spectrum assumption the combined BESS-Polar limit is 1.0 x 10^-7 from 1.6 to 14 GV.",
        "The baryon density is a parameter of the base LambdaCDM fit to the temperature and polarization spectra; it is not a count of baryons and does not by itself show that the baryons are matter and not antimatter.",
        "A bounded reading of two separate studies; it is not a combined fit, and neither study tests the quantity of the other."
      ],
      "contextIds": [
        "bess2012-polar-search",
        "planck2018-primordial-inference"
      ]
    },
    {
      "id": "M-phys-matter-excess-evidence-boundary",
      "kind": "method",
      "statement": "Read the antihelium limit and the baryon density as two separate bounds on the same question, keeping the range, model and confidence statement of each study.",
      "scope": "Bounded cross-study reading of the BESS antihelium limit and the Planck baryon density, preserving their separate preparations.",
      "status": "method-contract",
      "citations": [
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 3-4, Equations 2-4 and caption of Figure 4: efficiency corrections, the two spectrum assumptions and the 95 percent confidence upper limits",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        },
        {
          "sourceId": "planck2018-cosmological-parameters",
          "locator": "Author v4 page 16, Table 2, TT,TE,EE+lowE column and caption: 68 percent base-parameter intervals and adopted BBN/reionization assumptions",
          "role": "method",
          "note": "Supports this simulation, search or conditional result only."
        }
      ],
      "checkIds": [],
      "limitations": [
        "A null search in a stated rigidity range near Earth: 1.0 to 20 GV for BESS-Polar I and 1.0 to 14 GV for BESS-Polar II. The limits bound antihelium among the cosmic-ray helium that reaches the instrument, not antimatter in distant regions of the universe.",
        "The baryon density is a parameter of the base LambdaCDM fit to the temperature and polarization spectra; it is not a count of baryons and does not by itself show that the baryons are matter and not antimatter.",
        "A bounded reading of two separate studies; it is not a combined fit, and neither study tests the quantity of the other."
      ],
      "contextIds": [
        "bess2012-polar-search",
        "planck2018-primordial-inference"
      ]
    }
  ],
  "entities": [
    {
      "id": "phys:aoki2006-simulation-context",
      "name": "Aoki 2006 finite-temperature staggered simulation",
      "kind": "context",
      "description": "Simulate QCD with degenerate light quarks and a strange quark using a Symanzik-improved gauge action and stout-link improved staggered fermions with two smearing levels and the exact rational hybrid Monte Carlo algorithm. Fix the bare parameters along a line of constant physics defined by m_K/m_pi=3.689 and f_K/m_pi=1.185, so that the quark masses are physical. At finite temperature use temporal extents Nt=4, 6, 8 and 10 with aspect ratios Ns/Nt=3, 4 and 5 (also 6 at Nt=4), twelve lattice volumes from 4 x 12^3 to 10 x 48^3. Subtract the zero-temperature susceptibility, obtained on lattices from 24 x 12^3 to 56 x 28^3 at pion masses of about 235 to 405 MeV with chiral perturbation theory. Form m^2 Delta chi, the renormalized difference of the light-quark chiral susceptibility, and extrapolate T^4/(m^2 Delta chi) at its peak to zero lattice spacing at the fixed physical volumes V T_c^3 = 3^3, 4^3 and 5^3.",
      "claimIds": [
        "M-phys-aoki2006-simulation-context"
      ],
      "status": "definition",
      "level": 1,
      "sourceCoordinates": [
        {
          "sourceId": "aoki2006-qcd-transition",
          "locator": "Author report hep-lat/0611014v1, pages 1-2: cosmological setting, zero chemical potential, the two requirements of physical quark masses and a continuum limit, and the finite-size scaling criterion for the chiral susceptibility"
        },
        {
          "sourceId": "aoki2006-qcd-transition",
          "locator": "Author report hep-lat/0611014v1, page 3, Methods, and page 7, Figure 4: action, algorithm, line of constant physics, lattice sizes, zero-temperature subtraction and renormalization of the susceptibility"
        }
      ],
      "openObligations": [
        "Staggered quarks with the fourth-root treatment of the fermion determinant; the source notes that the validity of this treatment is under discussion.",
        "The conclusion is a finite-size scaling statement from three physical volumes with aspect ratios 3 to 5 and four lattice spacings; the Nt=4 points lie off the a^2 scaling, and three volumes were reached by interpolation or extrapolation in volume.",
        "A calculation, not an observation of the cosmological transition: the source itself expects that observational evidence of a crossover will be difficult to find. Configurations, fits and extrapolations are not reproduced here."
      ]
    },
    {
      "id": "phys:hotqcd2019-simulation-context",
      "name": "HotQCD 2019 chiral-observable simulation",
      "kind": "context",
      "description": "Simulate QCD with two degenerate light quarks and a strange quark, m_u=m_d=m_s/27, using highly improved staggered quarks (HISQ) and the tree-level improved Symanzik gauge action along the collaboration's line of constant physics, which gives the physical kaon mass and a pion mass of 138 MeV in the continuum limit. Use lattices of temporal extent Nt=6, 8, 12 and 16 with spatial extent 4 Nt, with about 100, 500, 100 and 4 thousand configurations. Form the chiral order parameter Sigma, its susceptibility chi_Sigma and the disconnected susceptibility chi in units of the kaon decay constant, and their leading Taylor coefficients in the baryon chemical potential. Define Tc(0) by five criteria: the inflection of the order parameter, the maxima of the two susceptibilities, the extremum in temperature of the second Taylor coefficient of the order parameter and the zero of the second Taylor coefficient of the disconnected susceptibility. Interpolate in temperature with Pade approximants weighted by the Akaike criterion and extrapolate each criterion to the continuum linearly in 1/Nt^2.",
      "claimIds": [
        "M-phys-hotqcd2019-simulation-context"
      ],
      "status": "definition",
      "level": 1,
      "sourceCoordinates": [
        {
          "sourceId": "hotqcd2019-chiral-crossover",
          "locator": "Author version 1812.08235v2, pages 2-3, Sections 2.1 and 2.3, Equations 1-3 and 7: chiral order parameter, susceptibilities and the five criteria that define the pseudo-critical temperature"
        },
        {
          "sourceId": "hotqcd2019-chiral-crossover",
          "locator": "Author version 1812.08235v2, pages 3-4, Section 3: lattice actions, line of constant physics, lattice sizes, statistics, temperature interpolation and continuum extrapolation"
        }
      ],
      "openObligations": [
        "A pseudo-critical temperature of a crossover is defined by a criterion; the five criteria used here differ at finite lattice spacing and agree within errors only after the continuum extrapolation.",
        "Staggered (HISQ) quarks, a spatial extent fixed at four times the temporal extent and one line of constant physics; the temperature scale rests on the kaon decay constant as set in earlier work of the collaboration.",
        "A calculation at zero chemical potentials, not a measured temperature; the quoted error is the quadrature sum of the statistical errors of the five continuum extrapolations. Nothing is reproduced here."
      ]
    },
    {
      "id": "phys:yang2018-simulation-context",
      "name": "Yang 2018 energy-momentum decomposition setup",
      "kind": "context",
      "description": "Decompose the proton mass in its rest frame as M = <H_m> + <H_E>(mu) + <H_g>(mu) + <H_a>/4, the quark scalar condensate, quark energy, glue field energy and trace anomaly terms, with M = <H_m> + <H_a> from the trace of the energy-momentum tensor. Obtain the renormalized quark and glue energies from the momentum fractions, <H_E> = (3/4) <x>_q M - (3/4) <H_m> and <H_g> = (3/4) <x>_g M. Compute the proton mass and the momentum fractions with overlap valence quarks on four RBC/UKQCD ensembles with two light and one strange domain-wall sea quark (24I, 32I, 32ID and 48I), which cover three lattice spacings, three volumes and pion masses down to the physical one. Renormalize non-perturbatively and convert to the MS-bar scheme at 2 GeV. Extrapolate to the physical pion mass, zero lattice spacing and infinite volume with a partially quenched chiral fit, whose proton mass is 0.960(13) GeV. Take <H_m> from the collaboration's earlier calculation and <H_a> from the sum rule.",
      "claimIds": [
        "M-phys-yang2018-simulation-context"
      ],
      "status": "definition",
      "level": 1,
      "sourceCoordinates": [
        {
          "sourceId": "yang2018-proton-mass",
          "locator": "Author version 1808.08677v2, pages 1-2, Introduction and Equations 1-6: decomposition of the proton mass into quark condensate, quark energy, glue field energy and trace anomaly, and the relation of the energies to momentum fractions"
        },
        {
          "sourceId": "yang2018-proton-mass",
          "locator": "Author version 1808.08677v2, page 2, Numerical setup, caption of Table I, caption of Figure 1 and Equation 7: four ensembles, overlap valence quarks and the fit of the proton mass to the physical point"
        }
      ],
      "openObligations": [
        "The quark energy and the glue field energy separately depend on the renormalization scheme and scale; the values hold in the MS-bar scheme at 2 GeV. Only their sum, the condensate term and the anomaly term are scheme independent.",
        "The quark scalar condensate term, 9(2)(1) percent, is taken from an earlier calculation of the same collaboration, and the anomaly term is obtained from the sum rule, not computed directly.",
        "Overlap valence quarks on domain-wall sea-quark ensembles of one collaboration with a partially quenched global fit, whose proton mass is 0.960(13) GeV. A calculation, not a measurement, and nothing is reproduced here."
      ]
    },
    {
      "id": "phys:bess2012-search-context",
      "name": "BESS-Polar flights and antihelium selection",
      "kind": "context",
      "description": "Fly the BESS-Polar superconducting magnetic-rigidity spectrometer on long-duration balloons over Antarctica: BESS-Polar I in December 2004, observing for 8.5 days at an average altitude of 38.5 km, and BESS-Polar II in 2007-2008, observing for 24.5 days. Measure rigidity in a 0.8 T solenoid with drift chambers, with a resolution of 0.4 percent at 1 GV, and velocity and energy loss with time-of-flight scintillators. Keep events with a single good track and one hit in each of the upper and lower time-of-flight layers, with selections that do not depend on the sign of the charge. Identify helium and antihelium by absolute charge from energy loss and by mass from rigidity and velocity, with band cuts in 1/beta and dE/dx; the sign of the rigidity separates the two.",
      "claimIds": [
        "M-phys-bess2012-search-context"
      ],
      "status": "definition",
      "level": 1,
      "sourceCoordinates": [
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 1-2, The BESS-Polar spectrometer and Flight conditions: detectors, field, resolution, trigger and the two flights"
        },
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 2-3, Data analysis and Results, Equation 1 and captions of Figures 2-3: single-track selection, identification of nuclei of charge magnitude two, rigidity ranges and the absence of antihelium candidates"
        }
      ],
      "openObligations": [
        "A null search in a stated rigidity range near Earth: 1.0 to 20 GV for BESS-Polar I and 1.0 to 14 GV for BESS-Polar II. The limits bound antihelium among the cosmic-ray helium that reaches the instrument, not antimatter in distant regions of the universe.",
        "BESS-Polar I kept 66 percent of its geometric acceptance after several photomultipliers were turned off. The two flights are separate exposures, and earlier BESS flights enter only through their published results."
      ]
    },
    {
      "id": "phys:aoki2006-analytic-crossover",
      "name": "Aoki 2006 volume-independent susceptibility peak",
      "kind": "scoped-process",
      "description": "At Nt=4 and Nt=6 the light-quark susceptibility peaks of the three volumes coincide, although the largest volume is eight times the smallest. The continuum-extrapolated T^4/(m^2 Delta chi) shows no phase-transition-like volume dependence while the volume changes by a factor of five; its infinite-volume extrapolation is 22(2), 11 standard deviations from the zero expected for a true phase transition. Fits of the asymptotic behaviour expected for a first-order and for an O(4) second-order transition give chance probabilities of 10^-19 and 7 x 10^-13. The source concludes that the QCD transition at physical quark masses and zero chemical potential is an analytic crossover.",
      "claimIds": [
        "C-phys-aoki2006-analytic-crossover"
      ],
      "status": "evidence-scoped",
      "level": 1,
      "sourceCoordinates": [
        {
          "sourceId": "aoki2006-qcd-transition",
          "locator": "Author report hep-lat/0611014v1, pages 2-3 and 6-7, Figures 1-3: susceptibility peaks at Nt=4 and 6, continuum extrapolations at three physical volumes and the volume dependence of T^4/(m^2 Delta chi)"
        },
        {
          "sourceId": "aoki2006-qcd-transition",
          "locator": "Author report hep-lat/0611014v1, pages 1-2: cosmological setting, zero chemical potential, the two requirements of physical quark masses and a continuum limit, and the finite-size scaling criterion for the chiral susceptibility"
        }
      ],
      "openObligations": [
        "Staggered quarks with the fourth-root treatment of the fermion determinant; the source notes that the validity of this treatment is under discussion.",
        "The conclusion is a finite-size scaling statement from three physical volumes with aspect ratios 3 to 5 and four lattice spacings; the Nt=4 points lie off the a^2 scaling, and three volumes were reached by interpolation or extrapolation in volume.",
        "Zero chemical potential only. The source applies the result to the early universe and calls its relevance for heavy-ion collisions most probable; it reports no transition temperature here.",
        "A calculation, not an observation of the cosmological transition: the source itself expects that observational evidence of a crossover will be difficult to find. Configurations, fits and extrapolations are not reproduced here."
      ]
    },
    {
      "id": "phys:hotqcd2019-crossover-temperature",
      "name": "HotQCD 2019 chiral crossover temperature",
      "kind": "scoped-process",
      "description": "On the coarser lattices the five criteria give different values of Tc(0); the differences shrink as the lattice spacing decreases, and the five continuum-extrapolated values agree within errors. Their unweighted average, with the statistical errors of the five extrapolations added in quadrature, is Tc(0) = (156.5 +/- 1.5) MeV for the chiral crossover at zero chemical potentials. The source describes this temperature as marking the epoch at which massive hadrons were born in the early universe.",
      "claimIds": [
        "C-phys-hotqcd2019-crossover-temperature"
      ],
      "status": "evidence-scoped",
      "level": 1,
      "sourceCoordinates": [
        {
          "sourceId": "hotqcd2019-chiral-crossover",
          "locator": "Author version 1812.08235v2, page 4, Section 4.1 and caption of Figure 2: continuum extrapolation of the five criteria and the result Tc(0) = (156.5 +/- 1.5) MeV"
        },
        {
          "sourceId": "hotqcd2019-chiral-crossover",
          "locator": "Author version 1812.08235v2, page 1, abstract and Section 1: aim, quark content, the quoted crossover temperature and its cosmological reading"
        }
      ],
      "openObligations": [
        "A pseudo-critical temperature of a crossover is defined by a criterion; the five criteria used here differ at finite lattice spacing and agree within errors only after the continuum extrapolation.",
        "On the finest lattice, Nt=16, only three of the five criteria were evaluated, with about 4 thousand configurations against 100 to 500 thousand on the coarser lattices.",
        "Staggered (HISQ) quarks, a spatial extent fixed at four times the temporal extent and one line of constant physics; the temperature scale rests on the kaon decay constant as set in earlier work of the collaboration.",
        "A calculation at zero chemical potentials, not a measured temperature; the quoted error is the quadrature sum of the statistical errors of the five continuum extrapolations. Nothing is reproduced here.",
        "The statement that this temperature marks the epoch at which massive hadrons were born is the source's introductory framing, not a result of the calculation."
      ]
    },
    {
      "id": "phys:yang2018-mass-decomposition",
      "name": "Yang 2018 proton mass decomposition",
      "kind": "scoped-process",
      "description": "At the physical point the quark energy and the glue field energy contribute 32(4)(4) percent and 36(5)(4) percent of the proton mass in the MS-bar scheme at 2 GeV. With the quark scalar condensate contribution of 9(2)(1) percent, a quarter of the trace anomaly contributes 23(1)(1) percent, for two light and one strange flavour. The source reports that the quark energy, glue energy and anomaly contributions are fairly insensitive to the pion mass up to 400 MeV, while the main quark-mass dependence comes from the condensate term.",
      "claimIds": [
        "C-phys-yang2018-mass-decomposition"
      ],
      "status": "evidence-scoped",
      "level": 1,
      "sourceCoordinates": [
        {
          "sourceId": "yang2018-proton-mass",
          "locator": "Author version 1808.08677v2, pages 4-5, Final proton mass decomposition and summary: the four contributions at the physical point in the MS-bar scheme at 2 GeV"
        },
        {
          "sourceId": "yang2018-proton-mass",
          "locator": "Author version 1808.08677v2, page 1, abstract: quoted percentages of the four contributions"
        }
      ],
      "openObligations": [
        "The quark energy and the glue field energy separately depend on the renormalization scheme and scale; the values hold in the MS-bar scheme at 2 GeV. Only their sum, the condensate term and the anomaly term are scheme independent.",
        "The quark scalar condensate term, 9(2)(1) percent, is taken from an earlier calculation of the same collaboration, and the anomaly term is obtained from the sum rule, not computed directly.",
        "The abstract of the author version read here prints 33(4)(4) and 37(5)(4) percent for the quark and glue energies, the body 32(4)(4) and 36(5)(4) percent; the body values are recorded.",
        "Overlap valence quarks on domain-wall sea-quark ensembles of one collaboration with a partially quenched global fit, whose proton mass is 0.960(13) GeV. A calculation, not a measurement, and nothing is reproduced here."
      ]
    },
    {
      "id": "phys:bess2012-null-count",
      "name": "BESS-Polar absence of antihelium candidates",
      "kind": "scoped-process",
      "description": "No antihelium candidate was found in the rigidity range 1.0 to 20 GV among 8.4 x 10^6 nuclei of charge magnitude two identified by BESS-Polar I, or in the range 1.0 to 14 GV among 4.0 x 10^7 such nuclei identified by BESS-Polar II. The search range is bounded at low rigidity by falling efficiency and at high rigidity by the loss of charge-sign identification.",
      "claimIds": [
        "C-phys-bess2012-null-count"
      ],
      "status": "evidence-scoped",
      "level": 1,
      "sourceCoordinates": [
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 2-3, Data analysis and Results, Equation 1 and captions of Figures 2-3: single-track selection, identification of nuclei of charge magnitude two, rigidity ranges and the absence of antihelium candidates"
        }
      ],
      "openObligations": [
        "A null search in a stated rigidity range near Earth: 1.0 to 20 GV for BESS-Polar I and 1.0 to 14 GV for BESS-Polar II. The limits bound antihelium among the cosmic-ray helium that reaches the instrument, not antimatter in distant regions of the universe.",
        "BESS-Polar I kept 66 percent of its geometric acceptance after several photomultipliers were turned off. The two flights are separate exposures, and earlier BESS flights enter only through their published results."
      ]
    },
    {
      "id": "phys:bess2012-antihelium-limit",
      "name": "BESS antihelium-to-helium upper limits",
      "kind": "scoped-process",
      "description": "With 3.1 as the largest number of antihelium nuclei consistent at 95 percent confidence with a null detection and no background, and assuming for antihelium the energy spectrum of helium, the upper limit on the antihelium-to-helium ratio at the top of the atmosphere is 4.4 x 10^-7 for BESS-Polar I (1.0 to 20 GV) and 9.4 x 10^-8 for BESS-Polar II (1.0 to 14 GV); summing the null results of all BESS flights gives 6.9 x 10^-8 from 1.0 to 14 GV. Applying instead the lowest antihelium efficiency in the search range gives 5.3 x 10^-7 (1.5 to 20 GV) and 1.2 x 10^-7 (1.6 to 14 GV), and 1.0 x 10^-7 from 1.6 to 14 GV for the two BESS-Polar flights combined.",
      "claimIds": [
        "C-phys-bess2012-antihelium-limit"
      ],
      "status": "evidence-scoped",
      "level": 1,
      "sourceCoordinates": [
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 3-4, Equations 2-4 and caption of Figure 4: efficiency corrections, the two spectrum assumptions and the 95 percent confidence upper limits"
        }
      ],
      "openObligations": [
        "A null search in a stated rigidity range near Earth: 1.0 to 20 GV for BESS-Polar I and 1.0 to 14 GV for BESS-Polar II. The limits bound antihelium among the cosmic-ray helium that reaches the instrument, not antimatter in distant regions of the universe.",
        "The limit of 6.9 x 10^-8 assumes for antihelium the energy spectrum of helium and sums the null results of all BESS flights; without a spectrum assumption the combined BESS-Polar limit is 1.0 x 10^-7 from 1.6 to 14 GV.",
        "Survival through the atmosphere and the single-track efficiency of antihelium are taken from a GEANT3/GHEISHA simulation, not measured."
      ]
    },
    {
      "id": "phys:planck2018-baryon-density",
      "name": "Planck conditional baryon density",
      "kind": "scoped-process",
      "description": "For TT,TE,EE+lowE in the base spatially flat six-parameter LambdaCDM model, Planck reports the baryon density Omega_b h^2 = 0.02236 +/- 0.00015 as a marginalized 68 percent interval in Table 2. The value is conditional on the specified model, likelihood and priors.",
      "claimIds": [
        "C-phys-planck2018-baryon-density"
      ],
      "status": "evidence-scoped",
      "level": 1,
      "sourceCoordinates": [
        {
          "sourceId": "planck2018-cosmological-parameters",
          "locator": "Author v4 page 16, Table 2, TT,TE,EE+lowE column and caption: 68 percent base-parameter intervals and adopted BBN/reionization assumptions"
        }
      ],
      "openObligations": [
        "The baryon density is a parameter of the base LambdaCDM fit to the temperature and polarization spectra; it is not a count of baryons and does not by itself show that the baryons are matter and not antimatter.",
        "The helium fraction used in the fit is the nucleosynthesis prediction for the fitted baryon density, and the selected column uses no lensing reconstruction or external data."
      ]
    },
    {
      "id": "phys:matter-excess-evidence-boundary",
      "name": "Matter excess: antihelium limit and baryon density",
      "kind": "scoped-process",
      "description": "The BESS-Polar searches found no antihelium among 8.4 x 10^6 and 4.0 x 10^7 cosmic-ray nuclei of charge magnitude two, and all BESS flights together bound the antihelium-to-helium ratio near Earth below 6.9 x 10^-8 at 95 percent confidence; the source states that the discovery of a complex antinucleus in the cosmic radiation would indicate that antimatter domains still exist. Planck gives a baryon density Omega_b h^2 = 0.02236 +/- 0.00015 in its base model. Together they delimit the observational statement of a matter excess: baryons are present at the measured density, and antinuclei have not been found in the cosmic radiation at this sensitivity. They do not exclude antimatter beyond the region that cosmic rays sample, do not measure a baryon-to-photon ratio directly and do not identify the origin of the excess.",
      "claimIds": [
        "C-phys-matter-excess-evidence-boundary"
      ],
      "status": "evidence-scoped",
      "level": 1,
      "sourceCoordinates": [
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, pages 3-4, Equations 2-4 and caption of Figure 4: efficiency corrections, the two spectrum assumptions and the 95 percent confidence upper limits"
        },
        {
          "sourceId": "bess2012-antihelium",
          "locator": "Author version 1201.2967v1, page 1, abstract and Introduction: aim, antimatter domains, gamma-ray limits and the meaning of an antinucleus detection"
        },
        {
          "sourceId": "planck2018-cosmological-parameters",
          "locator": "Author v4 page 16, Table 2, TT,TE,EE+lowE column and caption: 68 percent base-parameter intervals and adopted BBN/reionization assumptions"
        }
      ],
      "openObligations": [
        "A null search in a stated rigidity range near Earth: 1.0 to 20 GV for BESS-Polar I and 1.0 to 14 GV for BESS-Polar II. The limits bound antihelium among the cosmic-ray helium that reaches the instrument, not antimatter in distant regions of the universe.",
        "The limit of 6.9 x 10^-8 assumes for antihelium the energy spectrum of helium and sums the null results of all BESS flights; without a spectrum assumption the combined BESS-Polar limit is 1.0 x 10^-7 from 1.6 to 14 GV.",
        "The baryon density is a parameter of the base LambdaCDM fit to the temperature and polarization spectra; it is not a count of baryons and does not by itself show that the baryons are matter and not antimatter.",
        "A bounded reading of two separate studies; it is not a combined fit, and neither study tests the quantity of the other."
      ]
    }
  ],
  "relations": [
    {
      "id": "physics:aoki2006-simulation-context-aoki2006-analytic-crossover",
      "source": "phys:aoki2006-simulation-context",
      "target": "phys:aoki2006-analytic-crossover",
      "kind": "descriptive",
      "role": "computation-context",
      "assertion": "The declared action, quark masses, lattice sizes and subtraction supply the susceptibility peaks of this finding.",
      "claimIds": [
        "M-phys-aoki2006-analytic-crossover"
      ],
      "contextIds": [
        "aoki2006-susceptibility"
      ]
    },
    {
      "id": "physics:lattice-continuum-limit-aoki2006-analytic-crossover",
      "source": "phys:lattice-continuum-limit",
      "target": "phys:aoki2006-analytic-crossover",
      "kind": "descriptive",
      "role": "interpretation-dependency",
      "assertion": "The finding is stated for peaks extrapolated to zero lattice spacing at fixed physical quantities, as the continuum-limit prescription requires.",
      "claimIds": [
        "M-phys-aoki2006-analytic-crossover"
      ],
      "contextIds": [
        "aoki2006-susceptibility"
      ]
    },
    {
      "id": "physics:hotqcd2019-simulation-context-hotqcd2019-crossover-temperature",
      "source": "phys:hotqcd2019-simulation-context",
      "target": "phys:hotqcd2019-crossover-temperature",
      "kind": "descriptive",
      "role": "computation-context",
      "assertion": "The declared ensembles, observables and criteria supply the values that are extrapolated and averaged.",
      "claimIds": [
        "M-phys-hotqcd2019-crossover-temperature"
      ],
      "contextIds": [
        "hotqcd2019-chiral-observables"
      ]
    },
    {
      "id": "physics:lattice-continuum-limit-hotqcd2019-crossover-temperature",
      "source": "phys:lattice-continuum-limit",
      "target": "phys:hotqcd2019-crossover-temperature",
      "kind": "descriptive",
      "role": "interpretation-dependency",
      "assertion": "The quoted temperature is the value extrapolated to zero lattice spacing at fixed physical quark masses.",
      "claimIds": [
        "M-phys-hotqcd2019-crossover-temperature"
      ],
      "contextIds": [
        "hotqcd2019-chiral-observables"
      ]
    },
    {
      "id": "physics:aoki2006-analytic-crossover-hotqcd2019-crossover-temperature",
      "source": "phys:aoki2006-analytic-crossover",
      "target": "phys:hotqcd2019-crossover-temperature",
      "kind": "descriptive",
      "role": "interpretation-dependency",
      "assertion": "Because the transition at physical quark masses is a crossover, which the source takes from earlier work including this finding, the temperature is a pseudo-critical one that depends on its defining criterion.",
      "claimIds": [
        "M-phys-hotqcd2019-crossover-temperature"
      ],
      "contextIds": [
        "hotqcd2019-chiral-observables"
      ]
    },
    {
      "id": "physics:yang2018-simulation-context-yang2018-mass-decomposition",
      "source": "phys:yang2018-simulation-context",
      "target": "phys:yang2018-mass-decomposition",
      "kind": "descriptive",
      "role": "computation-context",
      "assertion": "The declared decomposition, ensembles, renormalization and fit supply the four percentages.",
      "claimIds": [
        "M-phys-yang2018-mass-decomposition"
      ],
      "contextIds": [
        "yang2018-decomposition"
      ]
    },
    {
      "id": "physics:lattice-continuum-limit-yang2018-mass-decomposition",
      "source": "phys:lattice-continuum-limit",
      "target": "phys:yang2018-mass-decomposition",
      "kind": "descriptive",
      "role": "interpretation-dependency",
      "assertion": "The percentages are quoted at the physical point after a fit that removes lattice-spacing and finite-volume effects.",
      "claimIds": [
        "M-phys-yang2018-mass-decomposition"
      ],
      "contextIds": [
        "yang2018-decomposition"
      ]
    },
    {
      "id": "physics:hadron-correlator-mass-yang2018-mass-decomposition",
      "source": "phys:hadron-correlator-mass",
      "target": "phys:yang2018-mass-decomposition",
      "kind": "descriptive",
      "role": "interpretation-dependency",
      "assertion": "The proton mass that normalizes the percentages is obtained from the nucleon two-point function on the same ensembles.",
      "claimIds": [
        "M-phys-yang2018-mass-decomposition"
      ],
      "contextIds": [
        "yang2018-decomposition"
      ]
    },
    {
      "id": "physics:bess2012-search-context-bess2012-null-count",
      "source": "phys:bess2012-search-context",
      "target": "phys:bess2012-null-count",
      "kind": "descriptive",
      "role": "measurement-context",
      "assertion": "The stated flights, instrument and selection delimit the sample in which no antihelium candidate was found.",
      "claimIds": [
        "M-phys-bess2012-null-count"
      ],
      "contextIds": [
        "bess2012-polar-search"
      ]
    },
    {
      "id": "physics:bess2012-null-count-bess2012-antihelium-limit",
      "source": "phys:bess2012-null-count",
      "target": "phys:bess2012-antihelium-limit",
      "kind": "descriptive",
      "role": "interpretation-dependency",
      "assertion": "The limits follow from the null counts in the stated rigidity ranges.",
      "claimIds": [
        "M-phys-bess2012-antihelium-limit"
      ],
      "contextIds": [
        "bess2012-polar-search"
      ]
    },
    {
      "id": "physics:bess2012-search-context-bess2012-antihelium-limit",
      "source": "phys:bess2012-search-context",
      "target": "phys:bess2012-antihelium-limit",
      "kind": "descriptive",
      "role": "interpretation-dependency",
      "assertion": "The flights and the selection fix the exposure and the efficiencies that enter the limits.",
      "claimIds": [
        "M-phys-bess2012-antihelium-limit"
      ],
      "contextIds": [
        "bess2012-polar-search"
      ]
    },
    {
      "id": "physics:planck2018-primordial-inference-context-planck2018-baryon-density",
      "source": "phys:planck2018-primordial-inference-context",
      "target": "phys:planck2018-baryon-density",
      "kind": "descriptive",
      "role": "interpretation-dependency",
      "assertion": "The base model, priors and sampling that define the six parameters supply the baryon-density interval.",
      "claimIds": [
        "M-phys-planck2018-baryon-density"
      ],
      "contextIds": [
        "planck2018-primordial-inference"
      ]
    },
    {
      "id": "physics:bess2012-antihelium-limit-matter-excess-evidence-boundary",
      "source": "phys:bess2012-antihelium-limit",
      "target": "phys:matter-excess-evidence-boundary",
      "kind": "descriptive",
      "role": "interpretation-dependency",
      "assertion": "The null search contributes its upper limit with its rigidity range and spectrum assumptions.",
      "claimIds": [
        "M-phys-matter-excess-evidence-boundary"
      ],
      "contextIds": [
        "bess2012-polar-search",
        "planck2018-primordial-inference"
      ]
    },
    {
      "id": "physics:planck2018-baryon-density-matter-excess-evidence-boundary",
      "source": "phys:planck2018-baryon-density",
      "target": "phys:matter-excess-evidence-boundary",
      "kind": "descriptive",
      "role": "interpretation-dependency",
      "assertion": "The base-model fit contributes the baryon density with its model dependence.",
      "claimIds": [
        "M-phys-matter-excess-evidence-boundary"
      ],
      "contextIds": [
        "bess2012-polar-search",
        "planck2018-primordial-inference"
      ]
    }
  ],
  "studies": [
    {
      "id": "aoki2006-susceptibility",
      "sourceId": "aoki2006-qcd-transition",
      "studyType": "computational-analysis",
      "doi": "10.1038/nature05120",
      "journal": "Nature",
      "volume": "443",
      "issue": "7112",
      "pages": "675-678",
      "system": "Finite-temperature lattice QCD with two light and one strange quark flavour at physical quark masses and zero chemical potential",
      "preparation": "Simulate QCD with degenerate light quarks and a strange quark using a Symanzik-improved gauge action and stout-link improved staggered fermions with two smearing levels and the exact rational hybrid Monte Carlo algorithm. Fix the bare parameters along a line of constant physics defined by m_K/m_pi=3.689 and f_K/m_pi=1.185, so that the quark masses are physical. At finite temperature use temporal extents Nt=4, 6, 8 and 10 with aspect ratios Ns/Nt=3, 4 and 5 (also 6 at Nt=4), twelve lattice volumes from 4 x 12^3 to 10 x 48^3. Subtract the zero-temperature susceptibility, obtained on lattices from 24 x 12^3 to 56 x 28^3 at pion masses of about 235 to 405 MeV with chiral perturbation theory. Form m^2 Delta chi, the renormalized difference of the light-quark chiral susceptibility, and extrapolate T^4/(m^2 Delta chi) at its peak to zero lattice spacing at the fixed physical volumes V T_c^3 = 3^3, 4^3 and 5^3.",
      "observable": "Peak height of the renormalized light-quark chiral susceptibility, T^4/(m^2 Delta chi), in the continuum limit at three fixed physical volumes",
      "finding": "The continuum-extrapolated peak shows no phase-transition-like volume dependence while the volume changes by a factor of five; its infinite-volume extrapolation is 22(2).",
      "limitations": [
        "Staggered quarks with the fourth-root treatment of the fermion determinant; the source notes that the validity of this treatment is under discussion.",
        "The conclusion is a finite-size scaling statement from three physical volumes with aspect ratios 3 to 5 and four lattice spacings; the Nt=4 points lie off the a^2 scaling, and three volumes were reached by interpolation or extrapolation in volume.",
        "Zero chemical potential only. The source applies the result to the early universe and calls its relevance for heavy-ion collisions most probable; it reports no transition temperature here.",
        "A calculation, not an observation of the cosmological transition: the source itself expects that observational evidence of a crossover will be difficult to find. Configurations, fits and extrapolations are not reproduced here."
      ],
      "readExtent": "full-primary-author-report",
      "reviewedLocators": [
        "Author report hep-lat/0611014v1, pages 1-2: cosmological setting, zero chemical potential, the two requirements of physical quark masses and a continuum limit, and the finite-size scaling criterion for the chiral susceptibility",
        "Author report hep-lat/0611014v1, pages 2-3 and 6-7, Figures 1-3: susceptibility peaks at Nt=4 and 6, continuum extrapolations at three physical volumes and the volume dependence of T^4/(m^2 Delta chi)",
        "Author report hep-lat/0611014v1, page 3, Methods, and page 7, Figure 4: action, algorithm, line of constant physics, lattice sizes, zero-temperature subtraction and renormalization of the susceptibility"
      ],
      "metadataCheckedAt": "2026-12-13",
      "metadataUrl": "https://doi.org/10.1038/nature05120",
      "correctionCheck": "Crossref record checked on 2026-12-13: Nature 443 (7112), pages 675-678, with no update notice listed. The author version hep-lat/0611014v1 was read on arXiv; the published text was not compared."
    },
    {
      "id": "hotqcd2019-chiral-observables",
      "sourceId": "hotqcd2019-chiral-crossover",
      "studyType": "computational-analysis",
      "doi": "10.1016/j.physletb.2019.05.013",
      "journal": "Physics Letters B",
      "volume": "795",
      "issue": "",
      "pages": "15-21",
      "system": "Finite-temperature lattice QCD with two degenerate light quarks and a strange quark at physical pion and kaon masses and zero chemical potentials",
      "preparation": "Simulate QCD with two degenerate light quarks and a strange quark, m_u=m_d=m_s/27, using highly improved staggered quarks (HISQ) and the tree-level improved Symanzik gauge action along the collaboration's line of constant physics, which gives the physical kaon mass and a pion mass of 138 MeV in the continuum limit. Use lattices of temporal extent Nt=6, 8, 12 and 16 with spatial extent 4 Nt, with about 100, 500, 100 and 4 thousand configurations. Form the chiral order parameter Sigma, its susceptibility chi_Sigma and the disconnected susceptibility chi in units of the kaon decay constant, and their leading Taylor coefficients in the baryon chemical potential. Define Tc(0) by five criteria: the inflection of the order parameter, the maxima of the two susceptibilities, the extremum in temperature of the second Taylor coefficient of the order parameter and the zero of the second Taylor coefficient of the disconnected susceptibility. Interpolate in temperature with Pade approximants weighted by the Akaike criterion and extrapolate each criterion to the continuum linearly in 1/Nt^2.",
      "observable": "Pseudo-critical temperature of the chiral crossover from five criteria on the chiral order parameter, its susceptibilities and their leading Taylor coefficients",
      "finding": "The five continuum-extrapolated values agree within errors; their unweighted average is Tc(0) = (156.5 +/- 1.5) MeV.",
      "limitations": [
        "A pseudo-critical temperature of a crossover is defined by a criterion; the five criteria used here differ at finite lattice spacing and agree within errors only after the continuum extrapolation.",
        "On the finest lattice, Nt=16, only three of the five criteria were evaluated, with about 4 thousand configurations against 100 to 500 thousand on the coarser lattices.",
        "Staggered (HISQ) quarks, a spatial extent fixed at four times the temporal extent and one line of constant physics; the temperature scale rests on the kaon decay constant as set in earlier work of the collaboration.",
        "A calculation at zero chemical potentials, not a measured temperature; the quoted error is the quadrature sum of the statistical errors of the five continuum extrapolations. Nothing is reproduced here."
      ],
      "readExtent": "selected-primary-author-passages",
      "reviewedLocators": [
        "Author version 1812.08235v2, page 1, abstract and Section 1: aim, quark content, the quoted crossover temperature and its cosmological reading",
        "Author version 1812.08235v2, pages 2-3, Sections 2.1 and 2.3, Equations 1-3 and 7: chiral order parameter, susceptibilities and the five criteria that define the pseudo-critical temperature",
        "Author version 1812.08235v2, pages 3-4, Section 3: lattice actions, line of constant physics, lattice sizes, statistics, temperature interpolation and continuum extrapolation",
        "Author version 1812.08235v2, page 4, Section 4.1 and caption of Figure 2: continuum extrapolation of the five criteria and the result Tc(0) = (156.5 +/- 1.5) MeV"
      ],
      "metadataCheckedAt": "2026-12-13",
      "metadataUrl": "https://doi.org/10.1016/j.physletb.2019.05.013",
      "correctionCheck": "Crossref record checked on 2026-12-13: Physics Letters B 795, pages 15-21, with no update notice listed. The author version 1812.08235v2 was read on arXiv; the published text was not compared."
    },
    {
      "id": "yang2018-decomposition",
      "sourceId": "yang2018-proton-mass",
      "studyType": "computational-analysis",
      "doi": "10.1103/PhysRevLett.121.212001",
      "journal": "Physical Review Letters",
      "volume": "121",
      "issue": "21",
      "pages": "212001",
      "system": "Proton matrix elements of the QCD energy-momentum tensor in lattice QCD with two light and one strange sea-quark flavour",
      "preparation": "Decompose the proton mass in its rest frame as M = <H_m> + <H_E>(mu) + <H_g>(mu) + <H_a>/4, the quark scalar condensate, quark energy, glue field energy and trace anomaly terms, with M = <H_m> + <H_a> from the trace of the energy-momentum tensor. Obtain the renormalized quark and glue energies from the momentum fractions, <H_E> = (3/4) <x>_q M - (3/4) <H_m> and <H_g> = (3/4) <x>_g M. Compute the proton mass and the momentum fractions with overlap valence quarks on four RBC/UKQCD ensembles with two light and one strange domain-wall sea quark (24I, 32I, 32ID and 48I), which cover three lattice spacings, three volumes and pion masses down to the physical one. Renormalize non-perturbatively and convert to the MS-bar scheme at 2 GeV. Extrapolate to the physical pion mass, zero lattice spacing and infinite volume with a partially quenched chiral fit, whose proton mass is 0.960(13) GeV. Take <H_m> from the collaboration's earlier calculation and <H_a> from the sum rule.",
      "observable": "Fractions of the proton mass carried by the quark scalar condensate, the quark energy, the glue field energy and the trace anomaly",
      "finding": "At the physical point the quark energy is 32(4)(4) percent and the glue field energy 36(5)(4) percent of the proton mass in the MS-bar scheme at 2 GeV; with a quark scalar condensate term of 9(2)(1) percent, a quarter of the trace anomaly gives 23(1)(1) percent.",
      "limitations": [
        "The quark energy and the glue field energy separately depend on the renormalization scheme and scale; the values hold in the MS-bar scheme at 2 GeV. Only their sum, the condensate term and the anomaly term are scheme independent.",
        "The quark scalar condensate term, 9(2)(1) percent, is taken from an earlier calculation of the same collaboration, and the anomaly term is obtained from the sum rule, not computed directly.",
        "The abstract of the author version read here prints 33(4)(4) and 37(5)(4) percent for the quark and glue energies, the body 32(4)(4) and 36(5)(4) percent; the body values are recorded.",
        "Overlap valence quarks on domain-wall sea-quark ensembles of one collaboration with a partially quenched global fit, whose proton mass is 0.960(13) GeV. A calculation, not a measurement, and nothing is reproduced here."
      ],
      "readExtent": "selected-primary-author-passages",
      "reviewedLocators": [
        "Author version 1808.08677v2, page 1, abstract: quoted percentages of the four contributions",
        "Author version 1808.08677v2, pages 1-2, Introduction and Equations 1-6: decomposition of the proton mass into quark condensate, quark energy, glue field energy and trace anomaly, and the relation of the energies to momentum fractions",
        "Author version 1808.08677v2, page 2, Numerical setup, caption of Table I, caption of Figure 1 and Equation 7: four ensembles, overlap valence quarks and the fit of the proton mass to the physical point",
        "Author version 1808.08677v2, pages 4-5, Final proton mass decomposition and summary: the four contributions at the physical point in the MS-bar scheme at 2 GeV"
      ],
      "metadataCheckedAt": "2026-12-13",
      "metadataUrl": "https://doi.org/10.1103/PhysRevLett.121.212001",
      "correctionCheck": "Crossref record checked on 2026-12-13: Physical Review Letters 121 (21), article 212001, with no update notice listed. The author version 1808.08677v2 was read on arXiv; the published text was not compared."
    },
    {
      "id": "bess2012-polar-search",
      "sourceId": "bess2012-antihelium",
      "studyType": "primary-experiment",
      "doi": "10.1103/PhysRevLett.108.131301",
      "journal": "Physical Review Letters",
      "volume": "108",
      "issue": "13",
      "pages": "131301",
      "system": "Cosmic-ray nuclei of charge magnitude two recorded by the BESS-Polar magnetic spectrometer in two Antarctic balloon flights",
      "preparation": "Fly the BESS-Polar superconducting magnetic-rigidity spectrometer on long-duration balloons over Antarctica: BESS-Polar I in December 2004, observing for 8.5 days at an average altitude of 38.5 km, and BESS-Polar II in 2007-2008, observing for 24.5 days. Measure rigidity in a 0.8 T solenoid with drift chambers, with a resolution of 0.4 percent at 1 GV, and velocity and energy loss with time-of-flight scintillators. Keep events with a single good track and one hit in each of the upper and lower time-of-flight layers, with selections that do not depend on the sign of the charge. Identify helium and antihelium by absolute charge from energy loss and by mass from rigidity and velocity, with band cuts in 1/beta and dE/dx; the sign of the rigidity separates the two.",
      "observable": "Number of antihelium candidates among identified nuclei of charge magnitude two, and the upper limit on the antihelium-to-helium ratio at the top of the atmosphere",
      "finding": "No antihelium candidate among 8.4 x 10^6 nuclei at 1.0 to 20 GV (BESS-Polar I) or among 4.0 x 10^7 nuclei at 1.0 to 14 GV (BESS-Polar II); with all BESS flights the 95 percent confidence upper limit on the ratio is 6.9 x 10^-8.",
      "limitations": [
        "A null search in a stated rigidity range near Earth: 1.0 to 20 GV for BESS-Polar I and 1.0 to 14 GV for BESS-Polar II. The limits bound antihelium among the cosmic-ray helium that reaches the instrument, not antimatter in distant regions of the universe.",
        "The limit of 6.9 x 10^-8 assumes for antihelium the energy spectrum of helium and sums the null results of all BESS flights; without a spectrum assumption the combined BESS-Polar limit is 1.0 x 10^-7 from 1.6 to 14 GV.",
        "Survival through the atmosphere and the single-track efficiency of antihelium are taken from a GEANT3/GHEISHA simulation, not measured.",
        "BESS-Polar I kept 66 percent of its geometric acceptance after several photomultipliers were turned off. The two flights are separate exposures, and earlier BESS flights enter only through their published results."
      ],
      "readExtent": "full-author-text-and-figure-captions-figure-images-not-inspected",
      "reviewedLocators": [
        "Author version 1201.2967v1, page 1, abstract and Introduction: aim, antimatter domains, gamma-ray limits and the meaning of an antinucleus detection",
        "Author version 1201.2967v1, pages 1-2, The BESS-Polar spectrometer and Flight conditions: detectors, field, resolution, trigger and the two flights",
        "Author version 1201.2967v1, pages 2-3, Data analysis and Results, Equation 1 and captions of Figures 2-3: single-track selection, identification of nuclei of charge magnitude two, rigidity ranges and the absence of antihelium candidates",
        "Author version 1201.2967v1, pages 3-4, Equations 2-4 and caption of Figure 4: efficiency corrections, the two spectrum assumptions and the 95 percent confidence upper limits"
      ],
      "metadataCheckedAt": "2026-12-13",
      "metadataUrl": "https://doi.org/10.1103/PhysRevLett.108.131301",
      "correctionCheck": "Crossref record checked on 2026-12-13: Physical Review Letters 108 (13), article 131301, with no update notice listed. The author version 1201.2967v1 was read on arXiv; the published text was not compared."
    }
  ],
  "comparisons": [
    {
      "id": "aoki2006-transition-order",
      "candidate": "The finite-temperature QCD transition at physical quark masses and zero chemical potential is an analytic crossover.",
      "alternative": "It is a first-order or a second-order O(4) phase transition.",
      "sourceIds": [
        "aoki2006-qcd-transition"
      ],
      "claimIds": [
        "C-phys-aoki2006-analytic-crossover"
      ],
      "discriminator": "For a true transition the continuum-extrapolated T^4/(m^2 Delta chi) extrapolates to zero at infinite volume. The reported extrapolation is 22(2), and the first-order and O(4) forms have chance probabilities of 10^-19 and 7 x 10^-13.",
      "result": "specified-alternative-disfavored",
      "limit": "The comparison rests on this one staggered-quark calculation and its three volumes. It is not an independent replication, and it concerns zero chemical potential only.",
      "assumptions": [
        "Staggered quarks with the fourth-root treatment of the fermion determinant; the source notes that the validity of this treatment is under discussion.",
        "The conclusion is a finite-size scaling statement from three physical volumes with aspect ratios 3 to 5 and four lattice spacings; the Nt=4 points lie off the a^2 scaling, and three volumes were reached by interpolation or extrapolation in volume."
      ]
    }
  ],
  "readiness": [
    {
      "nodeId": "phys:aoki2006-simulation-context",
      "role": "model-context",
      "denotes": "The physical-mass staggered ensembles, the zero-temperature subtraction and the continuum extrapolation at fixed physical volumes.",
      "instanceAdmission": "none",
      "claimIds": [
        "M-phys-aoki2006-simulation-context"
      ]
    },
    {
      "nodeId": "phys:hotqcd2019-simulation-context",
      "role": "model-context",
      "denotes": "The HISQ ensembles at four lattice spacings, the chiral observables and the five criteria for the pseudo-critical temperature.",
      "instanceAdmission": "none",
      "claimIds": [
        "M-phys-hotqcd2019-simulation-context"
      ]
    },
    {
      "nodeId": "phys:yang2018-simulation-context",
      "role": "model-context",
      "denotes": "The decomposition formula, the momentum-fraction relations, the four ensembles, the renormalization and the global fit.",
      "instanceAdmission": "none",
      "claimIds": [
        "M-phys-yang2018-simulation-context"
      ]
    },
    {
      "nodeId": "phys:bess2012-search-context",
      "role": "experimental-context",
      "denotes": "The two balloon flights, the spectrometer and the selection of single-track nuclei of charge magnitude two.",
      "instanceAdmission": "none",
      "claimIds": [
        "M-phys-bess2012-search-context"
      ]
    },
    {
      "nodeId": "phys:aoki2006-analytic-crossover",
      "role": "scoped-phenomenon",
      "denotes": "The reported volume independence of the continuum-extrapolated susceptibility peak and the crossover conclusion drawn from it.",
      "instanceAdmission": "none",
      "claimIds": [
        "C-phys-aoki2006-analytic-crossover"
      ]
    },
    {
      "nodeId": "phys:hotqcd2019-crossover-temperature",
      "role": "scoped-phenomenon",
      "denotes": "The reported continuum value of the pseudo-critical temperature of the chiral crossover at zero chemical potentials.",
      "instanceAdmission": "none",
      "claimIds": [
        "C-phys-hotqcd2019-crossover-temperature"
      ]
    },
    {
      "nodeId": "phys:yang2018-mass-decomposition",
      "role": "scoped-phenomenon",
      "denotes": "The four reported fractions of the proton mass at the physical point in the stated scheme and scale.",
      "instanceAdmission": "none",
      "claimIds": [
        "C-phys-yang2018-mass-decomposition"
      ]
    },
    {
      "nodeId": "phys:bess2012-null-count",
      "role": "scoped-phenomenon",
      "denotes": "The reported numbers of identified nuclei of charge magnitude two and the absence of antihelium candidates among them.",
      "instanceAdmission": "none",
      "claimIds": [
        "C-phys-bess2012-null-count"
      ]
    },
    {
      "nodeId": "phys:bess2012-antihelium-limit",
      "role": "scoped-phenomenon",
      "denotes": "The reported 95 percent confidence upper limits on the antihelium-to-helium ratio under the two spectrum assumptions.",
      "instanceAdmission": "none",
      "claimIds": [
        "C-phys-bess2012-antihelium-limit"
      ]
    },
    {
      "nodeId": "phys:planck2018-baryon-density",
      "role": "scoped-phenomenon",
      "denotes": "The reported base-model interval of the baryon density in the selected Planck column.",
      "instanceAdmission": "none",
      "claimIds": [
        "C-phys-planck2018-baryon-density"
      ]
    },
    {
      "nodeId": "phys:matter-excess-evidence-boundary",
      "role": "scoped-phenomenon",
      "denotes": "The bounded joint reading of a null antihelium search and a model-dependent baryon density.",
      "instanceAdmission": "none",
      "claimIds": [
        "C-phys-matter-excess-evidence-boundary"
      ]
    }
  ]
};

/** Keep each lattice calculation, the null search and the joint bound inside the preparation that was read. */
export function validateMatterOriginContracts(context) {
  for (const [kind, expectedRecords] of Object.entries(contracts)) {
    const records = kind === "readiness" ? new Map(context.readiness.nodeRoles.map((record) => [record.nodeId, record])) : context[kind];
    for (const expected of expectedRecords) {
      const id = kind === "readiness" ? expected.nodeId : expected.id;
      assert.deepEqual(records.get(id), expected, `Matter-origin ${kind} changed ${id}: preserve the calculation, the search and their stated limits`);
    }
  }
}
