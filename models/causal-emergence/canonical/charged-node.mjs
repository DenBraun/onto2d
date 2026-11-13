// Finite checks of the charged-node case of Level 0 and the claims that own them.
// The checks replay the evidence tables of the declared three-field model in
// one and in three space dimensions (verify-charged-node.py); they admit no
// physical instance.
export const CHARGED_NODE_VERIFIER = "charged-node-verifier";
export const CHARGED_NODE_CHECKS = new Map([
  ["charged-node-count-criterion", "F13"],
  ["shared-field-no-ensemble", "F14"],
  ["own-field-pair-persistence", "F15"],
  ["triad-resonance-mass-threshold", "F16"],
  ["closure-phase-symmetry", "CE-0.6-0.25-closure-symmetry-fixes-two-charges"],
  ["node-saddle-at-free-charge", "CE-0.25-0.8-node-is-a-saddle-held-at-fixed-charge"],
  ["closure-coupling-binding", "CE-0.6-0.8-no-node-without-the-closure-coupling"],
  ["node-frequencies-below-mass", "CE-0.18-0.8-nodes-rotate-below-the-mass"],
  ["node-in-three-dimensions", "F19"],
  ["repulsion-preferred-charge", "F20"],
  ["large-node-division", "F21"],
  ["node-saddle-in-three-dimensions", "CE-0.25-0.8-node-in-three-dimensions-is-held-at-fixed-charge"]
]);
export const CHARGED_NODE_ANALYTICAL_SOURCES = new Map([...CHARGED_NODE_CHECKS.values()].map((claimId) => [claimId, CHARGED_NODE_VERIFIER]));
