import assert from "node:assert/strict";
import test from "node:test";
import {
  MATTER_ORIGIN_ADMISSION as admission,
  MATTER_ORIGIN_CHECKS,
  MATTER_ORIGIN_ANALYTICAL_SOURCES,
  validateMatterOriginContracts
} from "../../models/causal-emergence/canonical/matter-origin.mjs";

let sourcePromise;
async function source() {
  sourcePromise ??= import("../../models/causal-emergence/canonical/source.mjs").then(({ loadCanonicalSource }) => loadCanonicalSource());
  return sourcePromise;
}
function context(data) {
  return Object.fromEntries([
    ...["sources", "claims", "entities", "relations"].map((key) => [key, new Map(data.graph[key].map((record) => [record.id, record]))]),
    ...["studies", "comparisons"].map((key) => [key, new Map(data.physics[key].map((record) => [record.id, record]))]),
    ["readiness", data.readiness]
  ]);
}
const claim = (data, id, method = false) => data.graph.claims.find((record) => record.id === `${method ? "M" : "C"}-phys-${id}`);
function replace(data, id, from, to, method = false) {
  const record = claim(data, id, method);
  assert.ok(record.statement.includes(from), `Missing mutation target: ${from}`);
  record.statement = record.statement.replace(from, to);
}
function dropLimit(data, id, fragment, method = false) {
  const record = claim(data, id, method), count = record.limitations.length;
  record.limitations = record.limitations.filter((limit) => !limit.includes(fragment));
  assert.equal(record.limitations.length, count - 1, "The mutation removes exactly one reviewed boundary");
}
const study = (data, id) => data.physics.studies.find((record) => record.id === id);
async function rejects(mutations) {
  const original = await source();
  validateMatterOriginContracts(context(original));
  for (const [name, mutate] of mutations) {
    const changed = structuredClone(original);
    mutate(changed);
    assert.throws(() => validateMatterOriginContracts(context(changed)), undefined, name);
  }
}

test("the inventory keeps three calculations, one search and one joint bound apart", () => {
  assert.deepEqual([...MATTER_ORIGIN_CHECKS], []);
  assert.deepEqual([...MATTER_ORIGIN_ANALYTICAL_SOURCES], []);
  assert.deepEqual(admission.definitions, []);
  assert.deepEqual(admission.localStudySources, []);
  assert.deepEqual(admission.contexts.map(([id]) => id), [
    "aoki2006-simulation-context", "hotqcd2019-simulation-context", "yang2018-simulation-context", "bess2012-search-context"
  ]);
  assert.deepEqual(admission.observations.map(([id]) => id), [
    "aoki2006-analytic-crossover", "hotqcd2019-crossover-temperature", "yang2018-mass-decomposition",
    "bess2012-null-count", "bess2012-antihelium-limit", "planck2018-baryon-density", "matter-excess-evidence-boundary"
  ]);
  assert.deepEqual(admission.studyIds, ["aoki2006-susceptibility", "hotqcd2019-chiral-observables", "yang2018-decomposition", "bess2012-polar-search"]);
  assert.deepEqual(admission.comparisonIds, ["aoki2006-transition-order"]);
  const inputs = (target) => admission.dependencies.filter((record) => record[2] === target).map((record) => record[1]);
  assert.deepEqual(inputs("aoki2006-analytic-crossover"), ["aoki2006-simulation-context", "lattice-continuum-limit"]);
  assert.deepEqual(inputs("hotqcd2019-crossover-temperature"), ["hotqcd2019-simulation-context", "lattice-continuum-limit", "aoki2006-analytic-crossover"]);
  assert.deepEqual(inputs("yang2018-mass-decomposition"), ["yang2018-simulation-context", "lattice-continuum-limit", "hadron-correlator-mass"]);
  assert.deepEqual(inputs("bess2012-antihelium-limit"), ["bess2012-null-count", "bess2012-search-context"]);
  assert.deepEqual(inputs("planck2018-baryon-density"), ["phys:planck2018-primordial-inference-context"], "The Planck record of another module is reused by its full id");
  assert.deepEqual(inputs("matter-excess-evidence-boundary"), ["bess2012-antihelium-limit", "planck2018-baryon-density"]);
  const scopes = new Map(admission.observations.map(([id, , studies]) => [id, studies]));
  assert.deepEqual(scopes.get("matter-excess-evidence-boundary"), ["bess2012-polar-search", "planck2018-primordial-inference"], "The joint bound names both preparations");
  assert.ok([...scopes].filter(([id]) => id !== "matter-excess-evidence-boundary").every(([, studies]) => studies.length === 1));
  assert.deepEqual(admission.dependencies.filter((record) => record[4] === "measurement-context").map((record) => record[0]),
    ["bess2012-search-context-bess2012-null-count"], "Only the balloon search is a measurement");
});

test("the crossover finding keeps its masses, volumes, extrapolation and scope", async () => {
  await rejects([
    ["the quark masses are the physical ones on a stated line", (data) => replace(data, "aoki2006-simulation-context", "m_K/m_pi=3.689", "m_K/m_pi=1", true)],
    ["four lattice spacings carry the continuum limit", (data) => replace(data, "aoki2006-simulation-context", "Nt=4, 6, 8 and 10", "Nt=4", true)],
    ["the physical volumes are fixed before extrapolating", (data) => replace(data, "aoki2006-simulation-context", "V T_c^3 = 3^3, 4^3 and 5^3", "one volume", true)],
    ["a non-zero infinite-volume value is the criterion", (data) => replace(data, "aoki2006-analytic-crossover", "22(2), 11 standard deviations", "0(2), no deviation")],
    ["the rejected alternatives keep their probabilities", (data) => replace(data, "aoki2006-analytic-crossover", "10^-19 and 7 x 10^-13", "0.3 and 0.4")],
    ["a crossover is not a first-order transition", (data) => replace(data, "aoki2006-analytic-crossover", "an analytic crossover", "a first-order transition")],
    ["the staggered-quark caveat stays", (data) => dropLimit(data, "aoki2006-analytic-crossover", "fourth-root")],
    ["three volumes are not a proof for all volumes", (data) => dropLimit(data, "aoki2006-analytic-crossover", "three physical volumes")],
    ["the result is for zero chemical potential", (data) => dropLimit(data, "aoki2006-analytic-crossover", "Zero chemical potential only")],
    ["a calculation is not an observation of the early universe", (data) => dropLimit(data, "aoki2006-analytic-crossover", "not an observation of the cosmological transition")],
    ["a lattice calculation cannot become an experiment", (data) => { study(data, "aoki2006-susceptibility").studyType = "primary-experiment"; }],
    ["one calculation does not settle the comparison beyond its volumes", (data) => {
      data.physics.comparisons.find((record) => record.id === "aoki2006-transition-order").limit = "Independent replications agree.";
    }]
  ]);
});

test("the crossover temperature keeps its criteria, lattices and error meaning", async () => {
  await rejects([
    ["the light quarks are a stated fraction of the strange mass", (data) => replace(data, "hotqcd2019-simulation-context", "m_u=m_d=m_s/27", "m_u=m_d=m_s", true)],
    ["five criteria define the temperature", (data) => replace(data, "hotqcd2019-simulation-context", "by five criteria", "by one criterion", true)],
    ["the extrapolation law is declared", (data) => replace(data, "hotqcd2019-simulation-context", "linearly in 1/Nt^2", "without a functional form", true)],
    ["the value and its error are the reported ones", (data) => replace(data, "hotqcd2019-crossover-temperature", "(156.5 +/- 1.5) MeV", "(170 +/- 1) MeV")],
    ["the average is unweighted with quadrature errors", (data) => replace(data, "hotqcd2019-crossover-temperature", "unweighted average", "weighted average")],
    ["a crossover temperature depends on its definition", (data) => dropLimit(data, "hotqcd2019-crossover-temperature", "defined by a criterion")],
    ["the finest lattice carries fewer criteria and configurations", (data) => dropLimit(data, "hotqcd2019-crossover-temperature", "only three of the five")],
    ["the cosmological reading is framing, not a result", (data) => dropLimit(data, "hotqcd2019-crossover-temperature", "introductory framing")],
    ["the temperature is computed, not measured", (data) => dropLimit(data, "hotqcd2019-crossover-temperature", "not a measured temperature")],
    ["the crossover premise stays an input from earlier work", (data) => replace(data, "hotqcd2019-crossover-temperature", "as established by earlier work", "as shown here", true)]
  ]);
});

test("the proton mass decomposition keeps its scheme, inputs and the abstract discrepancy", async () => {
  await rejects([
    ["the decomposition has four named terms", (data) => replace(data, "yang2018-simulation-context", "+ <H_a>/4", "", true)],
    ["the scheme and scale are part of the result", (data) => replace(data, "yang2018-simulation-context", "MS-bar scheme at 2 GeV", "a scheme-free form", true)],
    ["the condensate term is an input", (data) => replace(data, "yang2018-simulation-context", "Take <H_m> from the collaboration's earlier calculation", "Compute <H_m> here", true)],
    ["the body values are the recorded ones", (data) => replace(data, "yang2018-mass-decomposition", "32(4)(4) percent and 36(5)(4) percent", "33(4)(4) percent and 37(5)(4) percent")],
    ["the anomaly share is a quarter of the trace anomaly", (data) => replace(data, "yang2018-mass-decomposition", "a quarter of the trace anomaly contributes 23(1)(1) percent", "the trace anomaly contributes 92 percent")],
    ["the quark-mass term is the small one", (data) => replace(data, "yang2018-mass-decomposition", "9(2)(1) percent", "90(2)(1) percent")],
    ["quark and glue energies are scheme dependent", (data) => dropLimit(data, "yang2018-mass-decomposition", "scheme and scale")],
    ["the sum rule is not a direct computation", (data) => dropLimit(data, "yang2018-mass-decomposition", "not computed directly")],
    ["the abstract and the body differ", (data) => dropLimit(data, "yang2018-mass-decomposition", "abstract of the author version")],
    ["a calculation is not a measurement", (data) => dropLimit(data, "yang2018-mass-decomposition", "not a measurement")],
    ["the abstract locator stays a limit, not support", (data) => {
      claim(data, "yang2018-mass-decomposition").citations.find((citation) => citation.role === "limits").role = "supports";
    }]
  ]);
});

test("the antihelium search and the joint bound keep their ranges, assumptions and model dependence", async () => {
  await rejects([
    ["the flights and their durations are stated", (data) => replace(data, "bess2012-search-context", "observing for 24.5 days", "observing for a year", true)],
    ["the selection does not depend on the charge sign", (data) => replace(data, "bess2012-search-context", "do not depend on the sign of the charge", "favour one sign of the charge", true)],
    ["the sample sizes are the reported ones", (data) => replace(data, "bess2012-null-count", "4.0 x 10^7", "4.0 x 10^9")],
    ["the rigidity range bounds the search", (data) => replace(data, "bess2012-null-count", "1.0 to 14 GV", "all rigidities")],
    ["the combined limit is the reported one", (data) => replace(data, "bess2012-antihelium-limit", "6.9 x 10^-8", "6.9 x 10^-12")],
    ["the confidence construction is stated", (data) => replace(data, "bess2012-antihelium-limit", "at 95 percent confidence", "with certainty")],
    ["a limit near Earth is not a statement about the whole universe", (data) => dropLimit(data, "bess2012-antihelium-limit", "near Earth")],
    ["the spectrum assumption stays", (data) => dropLimit(data, "bess2012-antihelium-limit", "energy spectrum of helium")],
    ["efficiencies are simulated", (data) => dropLimit(data, "bess2012-antihelium-limit", "GEANT3/GHEISHA")],
    ["the baryon density is the selected Planck interval", (data) => replace(data, "planck2018-baryon-density", "0.02236 +/- 0.00015", "0.05 +/- 0.01")],
    ["a fitted density is not a count of matter", (data) => dropLimit(data, "planck2018-baryon-density", "not a count of baryons")],
    ["the joint reading does not exclude distant antimatter", (data) => replace(data, "matter-excess-evidence-boundary", "They do not exclude antimatter beyond the region that cosmic rays sample", "They exclude antimatter everywhere")],
    ["the joint reading is not a combined fit", (data) => dropLimit(data, "matter-excess-evidence-boundary", "not a combined fit")],
    ["two preparations are a synthesis, not one experiment", (data) => { claim(data, "matter-excess-evidence-boundary").status = "publication-supported"; }],
    ["the balloon search stays an experiment", (data) => { study(data, "bess2012-polar-search").studyType = "computational-analysis"; }]
  ]);
});

test("matter-origin contracts protect sources, display records, roles and every declared input", async () => {
  await rejects(admission.dependencies.map(([id]) => [
    `missing declared input ${id}`, (data) => { data.graph.relations = data.graph.relations.filter((record) => record.id !== `physics:${id}`); }
  ]));
  await rejects([
    ["a display description cannot claim an observed transition", (data) => {
      data.graph.entities.find((record) => record.id === "phys:hotqcd2019-crossover-temperature").description = "The early universe was observed to form hadrons at 156.5 MeV.";
    }],
    ["displayed limits cannot be emptied", (data) => {
      data.graph.entities.find((record) => record.id === "phys:yang2018-mass-decomposition").openObligations = [];
    }],
    ["the exact publication remains the source", (data) => {
      data.graph.sources.find((record) => record.id === "aoki2006-qcd-transition").doi = "10.1038/nature00000";
    }],
    ["the read extent of a source is not enlarged", (data) => {
      data.graph.sources.find((record) => record.id === "bess2012-antihelium").review.extent = "full-primary-article";
    }],
    ["a role cannot turn a computed temperature into a located instance", (data) => {
      data.readiness.nodeRoles.find((record) => record.nodeId === "phys:hotqcd2019-crossover-temperature").instanceAdmission = "empirical";
    }],
    ["an unreviewed semantic field cannot be appended", (data) => {
      data.graph.relations.find((record) => record.id === `physics:${admission.dependencies[0][0]}`).necessity = "necessary";
    }]
  ]);
  const { validateCanonicalSource } = await import("../../models/causal-emergence/canonical/source.mjs");
  const changed = structuredClone(await source());
  changed.graph.relations.push({
    id: "physics:unreviewed-crossover-temperature-mass-input", source: "phys:hotqcd2019-crossover-temperature", target: "phys:yang2018-mass-decomposition",
    kind: "descriptive", role: "interpretation-dependency", assertion: "The crossover temperature fixes the composition of the proton mass.",
    claimIds: ["M-phys-yang2018-mass-decomposition"], contextIds: ["yang2018-decomposition"]
  });
  assert.throws(() => validateCanonicalSource(changed), undefined, "The full validator rejects an unreviewed edge between the two calculations");
  const altered = structuredClone(await source());
  claim(altered, "bess2012-antihelium-limit").statement = "No antimatter exists anywhere in the universe.";
  assert.throws(() => validateCanonicalSource(altered), /Matter-origin claims changed/,
    "The full source validator invokes the module's exact contract");
});

test("the three arisings hold these records as their subgraphs", async () => {
  const { graph } = await source();
  const arising = (code) => graph.arisings.find((record) => record.code === code);
  const expected = {
    "1.38": ["aoki2006-simulation-context", "aoki2006-analytic-crossover", "hotqcd2019-simulation-context", "hotqcd2019-crossover-temperature"],
    "1.39": ["yang2018-simulation-context", "yang2018-mass-decomposition"],
    "1.40": ["bess2012-search-context", "bess2012-null-count", "bess2012-antihelium-limit", "planck2018-baryon-density", "matter-excess-evidence-boundary"]
  };
  for (const [code, ids] of Object.entries(expected)) {
    const record = arising(code);
    assert.deepEqual(record.memberIds, ids.map((id) => `phys:${id}`).sort(), code);
    assert.equal(record.evidenceCoverage, "published-findings", code);
    assert.deepEqual(record.openObligations, [], `${code} owes no records`);
    assert.ok(record.anchorIds.every((id) => record.memberIds.includes(id)));
  }
  assert.equal(arising("1.38").status, "well-supported", "The recorded heavy-ion assessments do not claim deconfinement");
});
