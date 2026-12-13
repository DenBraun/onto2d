import { withoutBridgeReadings } from "./bridges.mjs";
import { SOCIAL_SYSTEMS_CLAIM_IDS, SOCIAL_SYSTEMS_STUDY_TYPES } from "./level-seven.mjs";
import { NEURAL_SYSTEMS_CLAIM_IDS, NEURAL_SYSTEMS_STUDY_TYPES } from "./level-six.mjs";
import { ORGANISMAL_CLAIM_IDS, ORGANISMAL_STUDY_TYPES } from "./level-five.mjs";
import { CELLULAR_CLAIM_IDS, CELLULAR_STUDY_TYPES } from "./level-four.mjs";
import { BIOCHEMISTRY_CLAIM_IDS, BIOCHEMISTRY_STUDY_TYPES } from "./level-three.mjs";
import { LEVEL_TWO_ADMISSION, LEVEL_TWO_STUDY_TYPES } from "./level-two.mjs";
import { MATTER_ORIGIN_ADMISSION } from "./matter-origin.mjs";
import { SCALAR_PROPAGATION_ADMISSION } from "./scalar-propagation.mjs";
import { DIRECTIONAL_STABILITY_SCOPE_ADMISSION } from "./directional-stability-scope.mjs";
import { POLARIZATION_STATE_SCOPE_ADMISSION } from "./polarization-state-scope.mjs";
import { SCALAR_DISPERSION_ISOTROPY_ADMISSION } from "./scalar-dispersion-isotropy.mjs";
import { FIELD_ANISOTROPY_BOUNDARY_ADMISSION } from "./field-anisotropy-boundary.mjs";
import { GAUGE_SECTOR_MODEL_ADMISSION } from "./gauge-sector-model.mjs";
import { GAUGE_SECTOR_BOUNDARY_ADMISSION } from "./gauge-sector-boundary.mjs";
import { GAUGE_SECTOR_SCOPE_ADMISSION } from "./gauge-sector-scope.mjs";
import { NEUTRINO_MASS_FORMAL_ADMISSION } from "./neutrino-mass-formal.mjs";
import { NEUTRINO_MASS_IDENTIFIABILITY_ADMISSION } from "./neutrino-mass-identifiability.mjs";
import { NEUTRINO_MASS_SCOPE_ADMISSION } from "./neutrino-mass-scope.mjs";
import { PHOTON_FORMAL_ADMISSION } from "./photon-formal.mjs";
import { PHOTON_ANTICORRELATION_ADMISSION } from "./photon-anticorrelation.mjs";
import { PHOTON_SCOPE_ADMISSION } from "./photon-scope.mjs";
import { RG_FORMAL_ADMISSION } from "./rg-formal.mjs";
import { EFT_MATCHING_ADMISSION } from "./eft-matching.mjs";
import { RG_SCOPE_ADMISSION } from "./rg-scope.mjs";
import { COSMOLOGY_FORMAL_ADMISSION } from "./cosmology-formal.mjs";
import { COSMOLOGY_CLASSICAL_ADMISSION } from "./cosmology-classical.mjs";
import { COSMOLOGY_CMB_ADMISSION } from "./cosmology-cmb.mjs";
import { COSMOLOGY_SCOPE_ADMISSION } from "./cosmology-scope.mjs";
import { NUCLEAR_LATTICE_ADMISSION } from "./nuclear-lattice.mjs";
import { NUCLEAR_STATE_REVIEW_ADMISSION } from "./nuclear-state-review.mjs";
import { NUCLEAR_BRIDGE_ADMISSION } from "./nuclear-bridge.mjs";
import { GLUON_FLUX_ADMISSION } from "./gluon-flux.mjs";
import { GLUON_STRUCTURE_ADMISSION } from "./gluon-structure.mjs";
import { OSCILLATION_COHERENCE_ADMISSION } from "./oscillation-coherence.mjs";
import { OSCILLATION_SOLAR_ADMISSION } from "./oscillation-solar.mjs";
import { OSCILLATION_FORMAL_ADMISSION } from "./oscillation-formal.mjs";
import { CONFINEMENT_FORMAL_ADMISSION } from "./confinement-formal.mjs";
import { CONFINEMENT_LATTICE_ADMISSION } from "./confinement-lattice.mjs";
import { CONFINEMENT_STRING_BREAKING_ADMISSION } from "./confinement-string-breaking.mjs";
import { CONFINEMENT_CHARGE_SEARCH_ADMISSION } from "./confinement-charge-search.mjs";
import { ENTANGLEMENT_FORMAL_ADMISSION } from "./entanglement-formal.mjs";
import { ENTANGLEMENT_VACUUM_ADMISSION } from "./entanglement-vacuum.mjs";
import { ENTANGLEMENT_BELL_ADMISSION } from "./entanglement-bell.mjs";
import { ENTANGLEMENT_TELEPORTATION_ADMISSION } from "./entanglement-teleportation.mjs";
import { GLUON_FORMAL_ADMISSION } from "./gluon-formal.mjs";
import { GLUON_SPIN_ADMISSION } from "./gluon-spin.mjs";
import { GLUON_COLOR_ADMISSION } from "./gluon-color.mjs";
import { GLUON_DIS_ADMISSION } from "./gluon-dis.mjs";
import { LEPTON_FORMAL_ADMISSION } from "./lepton-formal.mjs";
import { LEPTON_TAU_ADMISSION } from "./lepton-tau.mjs";
import { LEPTON_ELECTRON_ADMISSION } from "./lepton-electron.mjs";
import { QUARK_FORMAL_ADMISSION } from "./quark-formal.mjs";
import { QUARK_DIS_ADMISSION } from "./quark-dis.mjs";
import { QUARK_TOP_WIDTH_ADMISSION } from "./quark-top-width.mjs";
import { WEAK_SECTOR_ADMISSION } from "./weak-sector.mjs";
import { Z_LINESHAPE_ADMISSION } from "./z-lineshape.mjs";
import { W_DECAY_ADMISSION } from "./w-decay.mjs";
import { ACCELERATOR_NEUTRINO_ADMISSION } from "./accelerator-neutrino.mjs";
import { WEAK_BOSON_ADMISSION } from "./weak-boson.mjs";
import { HIGGS_COUPLING_ADMISSION } from "./higgs-coupling.mjs";
import { SOLAR_NEUTRINO_ADMISSION } from "./solar-neutrino.mjs";
import { ATMOSPHERIC_NEUTRINO_ADMISSION } from "./atmospheric-neutrino.mjs";
import { MATTER_NEUTRINO_ADMISSION } from "./matter-neutrino.mjs";
import { HIGGS_TAU_ADMISSION } from "./higgs-tau.mjs";
import { FIELD_DYNAMICS_ADMISSION } from "./field-dynamics.mjs";
import { ELECTROWEAK_ADMISSION } from "./electroweak.mjs";
import { NEUTRINO_ADMISSION } from "./neutrino.mjs";
import { HADRON_FAMILY_ADMISSION } from "./hadron-family.mjs";
import { MESON_FAMILY_ADMISSION } from "./meson-family.mjs";
import { VIRTUAL_PROCESS_ADMISSION } from "./virtual-process.mjs";
import { PION_DECAY_ADMISSION } from "./pion-decay.mjs";
import { ELECTRON_MOMENT_ADMISSION } from "./electron-moment.mjs";
import { VACUUM_POLARIZATION_ADMISSION } from "./vacuum-polarization.mjs";
import { NUCLEON_ALGEBRA_ADMISSION } from "./nucleon-algebra.mjs";
import { NEUTRON_FORM_FACTOR_ADMISSION } from "./neutron-form-factor.mjs";
import { NUCLEAR_ENERGETICS_ADMISSION } from "./nuclear-energetics.mjs";
import { HADRON_PRODUCTION_ADMISSION } from "./hadron-production.mjs";
import assert from "node:assert/strict";
const localStudySources = new Map([...NUCLEON_ALGEBRA_ADMISSION.localStudySources, ...NEUTRON_FORM_FACTOR_ADMISSION.localStudySources, ...NUCLEAR_ENERGETICS_ADMISSION.localStudySources, ...HADRON_PRODUCTION_ADMISSION.localStudySources, ...PION_DECAY_ADMISSION.localStudySources, ...ELECTRON_MOMENT_ADMISSION.localStudySources, ...VACUUM_POLARIZATION_ADMISSION.localStudySources, ...HADRON_FAMILY_ADMISSION.localStudySources, ...MESON_FAMILY_ADMISSION.localStudySources, ...VIRTUAL_PROCESS_ADMISSION.localStudySources, ...FIELD_DYNAMICS_ADMISSION.localStudySources, ...ELECTROWEAK_ADMISSION.localStudySources, ...NEUTRINO_ADMISSION.localStudySources, ...SOLAR_NEUTRINO_ADMISSION.localStudySources, ...ATMOSPHERIC_NEUTRINO_ADMISSION.localStudySources, ...MATTER_NEUTRINO_ADMISSION.localStudySources, ...HIGGS_TAU_ADMISSION.localStudySources, ...ACCELERATOR_NEUTRINO_ADMISSION.localStudySources, ...WEAK_BOSON_ADMISSION.localStudySources, ...HIGGS_COUPLING_ADMISSION.localStudySources, ...WEAK_SECTOR_ADMISSION.localStudySources, ...Z_LINESHAPE_ADMISSION.localStudySources, ...W_DECAY_ADMISSION.localStudySources, ...QUARK_FORMAL_ADMISSION.localStudySources, ...QUARK_DIS_ADMISSION.localStudySources, ...QUARK_TOP_WIDTH_ADMISSION.localStudySources, ...LEPTON_FORMAL_ADMISSION.localStudySources, ...LEPTON_TAU_ADMISSION.localStudySources, ...LEPTON_ELECTRON_ADMISSION.localStudySources, ...GLUON_FORMAL_ADMISSION.localStudySources, ...GLUON_SPIN_ADMISSION.localStudySources, ...GLUON_COLOR_ADMISSION.localStudySources, ...GLUON_DIS_ADMISSION.localStudySources, ...ENTANGLEMENT_FORMAL_ADMISSION.localStudySources, ...ENTANGLEMENT_VACUUM_ADMISSION.localStudySources, ...ENTANGLEMENT_BELL_ADMISSION.localStudySources, ...ENTANGLEMENT_TELEPORTATION_ADMISSION.localStudySources, ...CONFINEMENT_FORMAL_ADMISSION.localStudySources, ...CONFINEMENT_LATTICE_ADMISSION.localStudySources, ...CONFINEMENT_STRING_BREAKING_ADMISSION.localStudySources, ...CONFINEMENT_CHARGE_SEARCH_ADMISSION.localStudySources, ...OSCILLATION_COHERENCE_ADMISSION.localStudySources, ...OSCILLATION_SOLAR_ADMISSION.localStudySources, ...OSCILLATION_FORMAL_ADMISSION.localStudySources, ...GLUON_FLUX_ADMISSION.localStudySources, ...GLUON_STRUCTURE_ADMISSION.localStudySources, ...NUCLEAR_LATTICE_ADMISSION.localStudySources, ...NUCLEAR_STATE_REVIEW_ADMISSION.localStudySources, ...NUCLEAR_BRIDGE_ADMISSION.localStudySources, ...COSMOLOGY_FORMAL_ADMISSION.localStudySources, ...COSMOLOGY_CLASSICAL_ADMISSION.localStudySources, ...COSMOLOGY_CMB_ADMISSION.localStudySources, ...COSMOLOGY_SCOPE_ADMISSION.localStudySources, ...RG_FORMAL_ADMISSION.localStudySources, ...EFT_MATCHING_ADMISSION.localStudySources, ...RG_SCOPE_ADMISSION.localStudySources, ...PHOTON_FORMAL_ADMISSION.localStudySources, ...PHOTON_ANTICORRELATION_ADMISSION.localStudySources, ...PHOTON_SCOPE_ADMISSION.localStudySources, ...NEUTRINO_MASS_FORMAL_ADMISSION.localStudySources, ...NEUTRINO_MASS_IDENTIFIABILITY_ADMISSION.localStudySources, ...NEUTRINO_MASS_SCOPE_ADMISSION.localStudySources, ...GAUGE_SECTOR_MODEL_ADMISSION.localStudySources, ...GAUGE_SECTOR_BOUNDARY_ADMISSION.localStudySources, ...GAUGE_SECTOR_SCOPE_ADMISSION.localStudySources, ...SCALAR_DISPERSION_ISOTROPY_ADMISSION.localStudySources, ...FIELD_ANISOTROPY_BOUNDARY_ADMISSION.localStudySources, ...POLARIZATION_STATE_SCOPE_ADMISSION.localStudySources, ...SCALAR_PROPAGATION_ADMISSION.localStudySources, ...DIRECTIONAL_STABILITY_SCOPE_ADMISSION.localStudySources, ...LEVEL_TWO_ADMISSION.localStudySources, ...MATTER_ORIGIN_ADMISSION.localStudySources]);
const sorted = (values) => [...values].sort();

const preprintStudySources = new Map(NUCLEAR_STATE_REVIEW_ADMISSION.preprintStudySources);

export function validateRetinalPilot({ graph, pilot, routing, optics, visual, neural, physics, biochemistry, cellular = { studies: [] }, organismal = { studies: [] }, neuralSystems = { studies: [] }, socialSystems = { studies: [] }, causeEvidence = { studies: [] } }, { sources, claims, entities, relations }) {
  for (const [source, target] of [
    ["pigment-preparation", "photochemistry"], ["photochemistry", "rod-response"],
    ["catalytic-machinery", "rod-response"], ["cgmp-conductance", "rod-response"],
    ["recording-context", "rod-response"], ["ocular-optics", "spatial-sampling"],
    ["retinal-circuit", "retinal-filtering"], ["cone-drive", "retinal-filtering"],
    ["retinal-filtering", "ganglion-spiking"], ["excitable-membrane", "ganglion-spiking"],
    ["cone-drive", "ganglion-spiking"]
  ]) {
    const relation = relations.get(`retinal:${source}-${target}`);
    assert.equal(relation?.source, `ret:${source}`, "Retinal intervention or boundary changed");
    assert.equal(relation.target, `ret:${target}`, "Retinal observable changed");
    assert.deepEqual(relation.claimIds, [`C-retinal-${source}-${target}`], "Retinal evidence binding changed");
  }
  const causeEvidenceStudies = new Set(causeEvidence.studies.map((s) => s.id));
  const studyRecords = [...pilot.studies, ...routing.studies, ...optics.studies, ...visual.studies, ...neural.studies, ...physics.studies, ...biochemistry.studies, ...cellular.studies, ...organismal.studies, ...neuralSystems.studies, ...socialSystems.studies, ...causeEvidence.studies];
  const studies = new Map(studyRecords.map((s) => [s.id, s]));
  assert.equal(studies.size, studyRecords.length, "Duplicate study");
  for (const s of studies.values()) {
    const source = sources.get(s.sourceId);
    if (localStudySources.has(s.id)) {
      assert.equal(s.sourceId, localStudySources.get(s.id), `Local calculation changed executable owner ${s.id}`);
      assert.equal(source?.kind, "executable-check", `Local study lacks executable evidence ${s.id}`);
      assert.equal(s.studyType, "computational-analysis", `Local calculation became an experiment ${s.id}`);
      for (const key of ["journal", "volume", "pages", "doi", "metadataUrl"]) assert.equal(s[key], null, `Local calculation acquired publication metadata ${s.id}: ${key}`);
      assert.equal(s.issue, "");
    } else if (preprintStudySources.has(s.id)) {
      assert.equal(s.sourceId, preprintStudySources.get(s.id), `Preprint changed reviewed owner ${s.id}`);
      assert.equal(source?.kind, "research-publication", `Missing preprint source ${s.id}`);
      assert.equal(s.studyType, "computational-analysis", `Reviewed computational preprint became an experiment ${s.id}`);
      assert.match(source.url, /^https:\/\/arxiv\.org\/abs\/[0-9.]+v[0-9]+$/, `Preprint needs an exact reviewed version ${s.id}`);
      assert.match(source.doi, /^10\.48550\/arXiv\./, `Preprint archival identifier changed ${s.id}`);
      for (const key of ["journal", "volume", "pages"]) assert.equal(s[key], null, `Preprint acquired journal metadata ${s.id}: ${key}`);
      assert.equal(s.issue, "");
    } else {
      assert.equal(source?.kind, "research-publication", `Missing study publication ${s.id}`);
      for (const key of ["journal", "volume", "pages"]) assert.ok(typeof s[key] === "string" && s[key].length, `Published study lacks metadata ${s.id}: ${key}`);
    }
    assert.equal(source.doi, s.doi, `Study DOI differs ${s.id}`);
    assert.equal(source.review.extent, s.readExtent);
    if (s.id === s.sourceId) assert.deepEqual(withoutBridgeReadings(source).review.locators, s.reviewedLocators);
    else assert.ok(s.reviewedLocators.every((locator) => source.review.locators.includes(locator)),
      `Assay reading exceeds its publication review: ${s.id}`);
  }
  const admittedStatuses = new Set(["publication-supported", "literature-synthesis"]);
  for (const c of claims.values()) {
    if (admittedStatuses.has(c.status)) assert.ok(c.contextIds?.length, `Published claim lacks study context ${c.id}`);
    if (!c.contextIds) continue;
    for (const id of c.contextIds) {
      const s = studies.get(id);
      assert.ok(causeEvidenceStudies.has(id) && ["primary-experiment", "primary-observation"].includes(s?.studyType) || SOCIAL_SYSTEMS_STUDY_TYPES.has(id) && SOCIAL_SYSTEMS_STUDY_TYPES.get(id) === s?.studyType || NEURAL_SYSTEMS_STUDY_TYPES.has(id) && NEURAL_SYSTEMS_STUDY_TYPES.get(id) === s?.studyType || ORGANISMAL_STUDY_TYPES.has(id) && ORGANISMAL_STUDY_TYPES.get(id) === s?.studyType || CELLULAR_STUDY_TYPES.has(id) && CELLULAR_STUDY_TYPES.get(id) === s?.studyType || BIOCHEMISTRY_STUDY_TYPES.get(id) === s?.studyType || LEVEL_TWO_STUDY_TYPES.has(id) && LEVEL_TWO_STUDY_TYPES.get(id) === s?.studyType || s?.studyType === "computational-analysis" && ["grangier1986-anticorrelation-inference", "pajot2026-quadrilaterals", "pajot2026-memory", "pajot2026-cross-format", "tan2024-decoder", "creutz1980", "bali2005", "durr2008", "borsanyi2015", "borsanyi2015-volume", "schuh2019-geometry", "korobov2017-hd", "rau2020-figure-replay", "korobov2017-h2", "mass-constraint-replay", "takenaka2020-response", "proton-decay-replay", "takenaka2020-inference", "beam-neutron-replay", "yue2018-normalization", "alpha-gamma-replay", "bernauer2014-mainz-fit", "bernauer2014-rosenbluth", "bernauer-data-replay", "schneider2017-moment-inference", "proton-moment-replay", "afach2014-conversion", "neutron-moment-replay", "nucleon-algebra", "neutron-form-factor-replay", "lachniet2009-extraction", "riordan2010-extraction", "deuteron-beta-energetics", "sld1999-neutral-extrapolation", "hadron-production-replay", "pienu2015-timing-fit", "pienu2015-correction", "pion-decay-replay", "fan2023-moment-inference", "electron-moment-replay", "l3-2000-running-fit", "vacuum-polarization-replay", "barnes1964-reconstruction", "hadron-family-replay", "kloe2007-meson-response", "kloe2007-meson-mixing", "meson-family-replay", "virtual-process-replay", "field-dynamics-replay", "atlas2012-inference", "electroweak-replay", "kamland2005-response", "kamland2005-oscillation-fit", "neutrino-replay", "sno2002-response", "sno2002-channel-fit", "sno2002-flavor-fit", "superk1998-response", "superk1998-oscillation-fit", "cms2016-tau-rate-inference", "cms2016-tau-coupling-inference", "opera2015-response", "opera2015-inference", "ua1-1983-w-response", "ua1-1983-w-inference", "ua1-1983-z-response", "ua1-1983-z-inference", "lep1-z-response", "lep1-z-combination", "lep2013-w-width-response", "lep2013-w-width-inference", "lep2013-w-branching-response", "lep2013-w-branching-inference", "whitlow1990-separation", "whitlow1990-comparison", "cdf2013-top-response", "cdf2013-top-inference", "belle2014-tau-response", "belle2014-tau-inference", "borexino2015-electron-response", "borexino2015-electron-inference", "sld1997-spin-response", "sld1997-spin-inference", "opal2001-color-response", "opal2001-color-inference", "h1-2001-dis-response", "h1-2001-dis-evolution", "bulava2019-ensemble", "bulava2019-spectrum", "bulava2019-mixing", "bali1995-flux-ensemble", "bali1995-field-extraction", "bali1995-profile-inference", "beane2013-nuclear-ensemble", "beane2013-nuclear-extraction", "beane2013-nuclear-binding", "detmold2026-state-identification", "planck2018-cmb-response", "planck2018-primordial-inference", "cms2013-fcp-response", "cms2013-fcp-inference", "srednicki1993-region-entropy", "shalm2015-response", "shalm2015-inference", "boschi1998-teleportation-response", "boschi1998-teleportation-inference", "aoki2006-susceptibility", "hotqcd2019-chiral-observables", "yang2018-decomposition"].includes(id) || s?.studyType === "experimental-reanalysis" && ["liontrap2019-reanalysis", "liontrap2019-double-dip", "liontrap2019-oxygen", "rau2020-local-fit", "rau2020-joint-fit", "kessler2017-ill", "rau2020-capture-recalibration", "fink2021-state-fit", "codata2022-mass-inputs", "codata2022-lattice", "yue2013-update", "whitlow1990-reanalysis"].includes(id) || s?.studyType === "primary-experiment" || s?.studyType === "primary-observation" && ["witvliet2021", "disouky2026", "eriksson1998", "spalding2013", "kornack1999", "gould1999-primate", "rakic1985", "eckenhoff1988", "miller1996", "rose2016-pooled-behavior", "gallese1996-f5", "gallese1996-emg", "gallese1996-f1", "singer2004-partner-pain", "mukamel2010-action-units", "tan2024-ieeg", "tan2024-ratings", "planck2018-cmb-acquisition"].includes(id), `Claim lacks reviewed primary evidence ${c.id}: ${id}`);
      assert.ok(c.citations.some((ref) => ref.sourceId === s.sourceId && s.reviewedLocators.includes(ref.locator)), `Unreviewed or missing study locator ${c.id}: ${id}`);
    }
    if (admittedStatuses.has(c.status)) {
      assert.ok(c.citations.some((ref) => ref.role === "supports" && c.contextIds.some((id) => {
        const study = studies.get(id);
        return study.sourceId === ref.sourceId && study.reviewedLocators.includes(ref.locator);
      })), `Publication support missing ${c.id}`);
      const singlePublicationFinding = (SOCIAL_SYSTEMS_CLAIM_IDS.has(c.id) || NEURAL_SYSTEMS_CLAIM_IDS.has(c.id) || ORGANISMAL_CLAIM_IDS.has(c.id) || CELLULAR_CLAIM_IDS.has(c.id) || BIOCHEMISTRY_CLAIM_IDS.has(c.id)
        || LEVEL_TWO_ADMISSION.observations.some(([, claimId]) => claimId === c.id))
        && new Set(c.contextIds.map((id) => studies.get(id).sourceId)).size === 1;
      if (c.contextIds.length > 1 && !singlePublicationFinding) {
        assert.equal(c.status, "literature-synthesis", `Multiple preparations presented as one experiment ${c.id}`);
      }
    }
  }
  for (const r of relations.values()) {
    if ((r.id.startsWith("optical:") || r.id.startsWith("visual:") || r.id.startsWith("neural:") || r.id.startsWith("physics:") || r.id.startsWith("biochemistry:") || r.id.startsWith("cellular:") || r.id.startsWith("organismal:") || r.id.startsWith("neural-systems:") || r.id.startsWith("social-systems:"))) continue; // Checked by the respective domain contracts.
    if (!r.id.startsWith("retinal:")) {
      assert.equal(r.kind, "descriptive", "This pilot does not promote Level-0 definitions to physical support");
      continue;
    }
    assert.ok(r.source.startsWith("ret:") && r.target.startsWith("ret:"), "No empirical Level-0 bridge has been admitted");
    assert.ok(r.contextIds?.length, `Relation lacks contexts ${r.id}`);
    const supported = r.claimIds.filter((id) => r.kind === "descriptive" ? claims.get(id).status === "definition" : admittedStatuses.has(claims.get(id).status));
    assert.ok(supported.length, `Relation lacks an appropriate claim ${r.id}`);
    for (const id of r.contextIds) assert.ok(supported.some((cid) => claims.get(cid).contextIds?.includes(id)), `Relation context is not supported ${r.id}`);
    for (const cid of supported) assert.deepEqual(sorted(claims.get(cid).contextIds), sorted(r.contextIds), `Relation drops claim context ${r.id}`);
  }
  for (const e of entities.values()) {
    if ((e.id.startsWith("opt:") || e.id.startsWith("vis:") || e.id.startsWith("neur:") || e.id.startsWith("phys:") || e.id.startsWith("bio:") || e.id.startsWith("cell:") || e.id.startsWith("org:") || e.id.startsWith("cog:") || e.id.startsWith("soc:"))) continue; // Checked by the respective domain contracts.
    if (!e.id.startsWith("ret:")) { assert.equal(e.level, 0); continue; }
    if (e.status === "evidence-scoped") assert.ok(e.claimIds.some((id) => admittedStatuses.has(claims.get(id).status)), `Entity lacks scoped evidence ${e.id}`);
  }
  for (const c of pilot.comparisons) {
    for (const id of c.sourceIds) assert.equal(studies.get(id)?.studyType, "primary-experiment");
    if (c.result !== "not-tested") assert.ok(c.sourceIds.length, "Comparison result lacks evidence");
  }

}
