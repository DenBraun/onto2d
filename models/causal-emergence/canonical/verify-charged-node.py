"""Finite checks over the charged-node evidence tables of the Level-0 case.

Reads three tables under cases/level-0-oscillator/artifacts and recomputes their
conclusions from the stored rows: charged-collective.json (one space dimension),
finite-range.json (one space dimension with a repulsion between densities) and
three-dimensions.json (three space dimensions, without and with that repulsion).
Thresholds and the roles of settings come from the declarations of the three
studies, next to the tables. The solvers are not rerun here: each table is reproduced by its case runner with
`--verify`. The checks concern the declared three-field model only; no physical
instance or empirical result is claimed.
"""

import cmath
import json
import math
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[3]
CASE = ROOT / "cases/level-0-oscillator"
STUDIES = ("charged-collective", "finite-range", "three-dimensions")
CONTROL = "no-repulsion"  # the setting without a repulsion, in both added tables
RELEASED = 2.5  # separation of a released pair in node radii; closer is contact, wider is far


def require(condition, message):
    if not condition:
        raise ValueError(message)


def declared(rows):
    return [row for row in rows if not row.get("control")]


def response_positive_count(matrix):
    """Positive eigenvalues of minus the symmetrized 2 by 2 charge response dQ/dOmega.

    The count criterion uses d'' = -dQ/dOmega, so these are the negative
    eigenvalues of the stored response.
    """
    a, d = matrix[0][0], matrix[1][1]
    b = 0.5 * (matrix[0][1] + matrix[1][0])
    mean, radius = 0.5 * (a + d), math.hypot(0.5 * (a - d), b)
    return sum(1 for value in (mean - radius, mean + radius) if value < 0)


def free_quanta_energy(mass_squared, charge1, charge2):
    """Least energy of free quanta that carry the two conserved charges.

    Particle numbers are not conserved: N_1 = Q_1 + t, N_2 = Q_2 + t, N_3 = t for
    any t, and a quantum of field i costs sqrt(m2_i) per unit of |N_i|. The
    minimum over t lies at t = 0, -Q_1 or -Q_2.
    """
    masses = [math.sqrt(value) for value in mass_squared]
    return min(masses[0] * abs(charge1 + t) + masses[1] * abs(charge2 + t) + masses[2] * abs(t)
               for t in (0.0, -charge1, -charge2))


def count_criterion(evidence):
    """A qualified node has as many negative directions as positive charge responses."""
    nodes = declared(evidence["nodes"])
    qualified = [node for node in nodes if node["status"] == "qualified"]
    above = []
    for node in qualified:
        require(node["failedGates"] == [] and node["failedNumericalChecks"] == [], f"Qualified node fails a gate: {node['id']}")
        positive = response_positive_count(node["chargeResponse"])
        require(positive == node["chargeResponsePositiveCount"], f"Stored response count differs: {node['id']}")
        require(node["negativeDirections"] == positive, f"Count criterion fails: {node['id']}")
        require(node["departedProbes"] == 0, f"Qualified node departs: {node['id']}")
        free = free_quanta_energy(node["massSquared"], node["charge1"], node["charge2"])
        require(node["energy"] > 0 and free > 0, f"Node energy or charges vanish: {node['id']}")
        if node["energy"] >= free:
            above.append(node["id"])
        require(node["gamma"] > 0 and node["supportRadius90"] > 0, f"Node is not localized: {node['id']}")
    ids = [node["id"] for node in qualified]
    require(ids == evidence["summary"]["qualifiedNodeIds"], "Qualified nodes differ from the summary")
    require(len(nodes) == evidence["summary"]["declaredNodeCount"], "Declared node count differs from the summary")
    # The inspected unstable branch is the negative control of the criterion.
    unstable = [node for node in evidence["nodes"] if node.get("control") and node["status"] == "rejected"]
    require(unstable and all(node["negativeDirections"] != response_positive_count(node["chargeResponse"]) for node in unstable),
            "The unstable control does not violate the count criterion")
    return {"declaredNodes": len(nodes), "qualifiedNodes": ids, "negativeDirections": sorted({node["negativeDirections"] for node in qualified}),
            "unstableControls": [node["id"] for node in unstable], "qualifiedAboveFreeQuantaOfSameCharges": above}


def no_shared_field_ensemble(evidence, binding_minimum):
    """No two-node state persists in one shared field and no pair of larger nodes binds.

    The binding fraction is (E_pair - 2 E) / (2 E): a pair is bound when it is
    negative and at least `binding_minimum` in size.
    """
    states = [(row["node"], state) for row in declared(evidence["pairs"]) for state in row["states"] if "separation" in state]
    require(all(state["status"] == "departs" for _, state in states), "A two-node state does not depart")
    require(len(states) == evidence["summary"]["twoNodeStateCount"], "Two-node state count differs from the summary")
    steps = [(entry["node"], step) for entry in declared(evidence["ladder"]) for step in entry["steps"] if step["node"] == "qualified"]
    require(all(step["pair"] != "collective" for _, step in steps), "A pair of larger nodes forms a collective")
    require(all(step["bindingFraction"] is None or -step["bindingFraction"] < binding_minimum for _, step in steps), "A pair of larger nodes is bound")
    require(len(steps) == evidence["summary"]["evaluatedLargerNodePairCount"], "Larger-node pair count differs from the summary")
    require(evidence["summary"]["persistentTwoNodeStates"] == [] and evidence["summary"]["collectives"] == [], "The summary lists a persistent state")
    qualified = [node for node in declared(evidence["nodes"]) if node["status"] == "qualified"]
    # Concave energy in charge: the symmetrized charge response has a negative eigenvalue at every qualified node.
    require(all(node["concavity"] is not None and node["concavity"] > 0 for node in qualified), "A qualified node is not concave in charge")
    fusion = declared(evidence["fusion"])
    require(fusion and all(row["releaseFraction"] > 0 and row["mergeTime"] > 0 for row in fusion), "Merging does not release energy")
    return {"twoNodeStates": len(states), "largerNodePairs": len(steps), "mergedPairs": len(fusion),
            "smallestReleaseFraction": min(row["releaseFraction"] for row in fusion)}


def own_field_persistence(evidence):
    """Pairs persist when each node has its own fields, while the shared-field pairs in the same box depart."""
    rows = declared(evidence["ownField"])
    require(rows and all(row["status"] == "persistent" for row in rows), "An own-field pair does not persist")
    require(all(row["sharedFieldBoxed"] for row in rows), "An own-field pair has no shared-field pair in the same box to compare with")
    require(all(state["status"] == "departs" for row in rows for state in row["sharedFieldBoxed"]), "A shared-field boxed pair persists")
    require([row["node"] for row in rows] == evidence["summary"]["persistentOwnFieldPairs"], "Own-field pairs differ from the summary")
    require(len(rows) == evidence["summary"]["ownFieldPairCount"], "Own-field pair count differs from the summary")
    return {"ownFieldPairs": len(rows), "largestChargeTransfer": max(row["largestChargeTransfer"] for row in rows)}


def closure_phase_symmetry(evidence):
    """The closure term Re(psi1 psi2 psi3) is invariant exactly under phase rotations whose phases sum to zero."""
    fields = (complex(0.7, -0.2), complex(-0.4, 0.9), complex(0.3, 0.5))
    def closure(phases):
        product = 1
        for value, phase in zip(fields, phases):
            product *= value * cmath.exp(1j * phase)
        return product.real
    def quadratic(phases):
        return sum(abs(value * cmath.exp(1j * phase)) ** 2 for value, phase in zip(fields, phases))
    reference = closure((0, 0, 0))
    generators = ((1, 0, -1), (0, 1, -1))
    for scale in (0.3, 1.1, 2.9):
        for generator in generators:
            phases = tuple(scale * component for component in generator)
            require(math.isclose(closure(phases), reference, abs_tol=1e-12), "A zero-sum rotation changes the closure term")
        for index in range(3):
            phases = tuple(scale if position == index else 0 for position in range(3))
            require(not math.isclose(closure(phases), reference, abs_tol=1e-6), "A single-field rotation leaves the closure term unchanged")
            require(math.isclose(quadratic(phases), quadratic((0, 0, 0)), abs_tol=1e-12), "A rotation changes the quadratic terms")
    # The rotating-phase ansatz of every declared node lies in the symmetry group.
    nodes = declared(evidence["nodes"])
    require(all(math.isclose(sum(node["frequencies"]), 0, abs_tol=1e-12) for node in nodes), "Declared frequencies do not sum to zero")
    return {"independentRotations": len(generators), "conservedCharges": ["N1-N3", "N2-N3"], "declaredNodes": len(nodes)}


def saddle_at_free_charge(evidence):
    """Every qualified node has nonzero charges and one negative direction that only the charge constraint removes."""
    qualified = [node for node in declared(evidence["nodes"]) if node["status"] == "qualified"]
    for node in qualified:
        require(node["negativeDirections"] >= 1, f"Node is an unconstrained minimum: {node['id']}")
        require(abs(node["charge1"]) > 0 and abs(node["charge2"]) > 0, f"Node carries no charge: {node['id']}")
        require(node["chargeResponsePositiveCount"] == node["negativeDirections"], f"The constraint does not remove the negative direction: {node['id']}")
    return {"qualifiedNodes": len(qualified), "negativeDirections": sorted({node["negativeDirections"] for node in qualified})}


def closure_coupling_binding(evidence):
    """Without the closure coupling the declared functional admits no localized stationary state.

    Multiplying each stationary equation by its field, integrating and summing gives
    sum int(f_i'^2 + (m_i^2 - w_i^2) f_i^2) + g int(sum f_i^2)^2 = 6 lambda int f1 f2 f3.
    With lambda = 0, g >= 0 and w_i^2 < m_i^2 every term on the left is nonnegative, so f = 0.
    """
    nodes = declared(evidence["nodes"])
    for node in nodes:
        gaps = [mass - frequency ** 2 for mass, frequency in zip(node["massSquared"], node["frequencies"])]
        require(all(gap > 0 for gap in gaps) and node["quarticCoefficient"] >= 0, f"The sign argument does not apply: {node['id']}")
        require(node["lambda"] > 0, f"Declared node has no closure coupling: {node['id']}")
    # Closed-form witness of the identity: -f'' + a f - b f^2 = 0 has f = (3a/2b) sech^2(sqrt(a) x / 2),
    # and int(f'^2 + a f^2) = b int f^3; the amplitude diverges as b -> 0.
    a, b = 1.0, 2.0
    amplitude, rate = 3 * a / (2 * b), math.sqrt(a) / 2
    step, left, right = 0.001, 0.0, 0.0
    for index in range(-40000, 40001):
        x = index * step
        sech2 = 1 / math.cosh(rate * x) ** 2
        value = amplitude * sech2
        slope = -2 * rate * math.tanh(rate * x) * value
        left += (slope ** 2 + a * value ** 2) * step
        right += b * value ** 3 * step
    require(math.isclose(left, right, rel_tol=1e-9), "The integral identity fails on the closed-form profile")
    return {"declaredNodes": len(nodes), "identityLeft": round(left, 9), "identityRight": round(right, 9)}


def frequencies_below_mass(evidence):
    """Every qualified node rotates below the mass of each field, which sets its exponential decay."""
    qualified = [node for node in declared(evidence["nodes"]) if node["status"] == "qualified"]
    rates = []
    for node in qualified:
        gaps = [mass - frequency ** 2 for mass, frequency in zip(node["massSquared"], node["frequencies"])]
        require(all(gap > 0 for gap in gaps), f"A frequency reaches the mass: {node['id']}")
        rates.append(min(math.sqrt(gap) for gap in gaps))
    return {"qualifiedNodes": len(qualified), "smallestDecayRate": round(min(rates), 9)}


def triad_resonance_mass_threshold(evidence):
    """Propagating modes w = sqrt(m^2 + k^2) close a resonant triad only if the sum mode has m3 >= m1 + m2.

    By the Minkowski inequality sqrt(m1^2+k1^2) + sqrt(m2^2+k2^2) >= sqrt((m1+m2)^2 + (k1+k2)^2),
    with equality only for k1/m1 = k2/m2, so w1 + w2 = sqrt(m3^2 + (k1+k2)^2) needs m3 >= m1 + m2.
    """
    def frequency(mass, wave_number):
        return math.hypot(mass, wave_number)
    masses = (0.5, 1.0, 1.7)
    wave_numbers = [0.25 * index for index in range(-16, 17)]
    smallest_equal_mass_detuning = math.inf
    for m1 in masses:
        for m2 in masses:
            for k1 in wave_numbers:
                for k2 in wave_numbers:
                    total = frequency(m1, k1) + frequency(m2, k2)
                    require(total >= frequency(m1 + m2, k1 + k2) - 1e-12, "The Minkowski bound fails")
                    if m1 == m2:
                        detuning = total - frequency(m1, k1 + k2)
                        require(detuning > 0, "Three modes of one mass are resonant")
                        smallest_equal_mass_detuning = min(smallest_equal_mass_detuning, detuning)
    # At the threshold the triad closes exactly on the ray k1/m1 = k2/m2.
    m1, m2 = 1.0, 0.5
    for slope in (0.0, 0.6, 2.0):
        require(math.isclose(frequency(m1, slope * m1) + frequency(m2, slope * m2), frequency(m1 + m2, slope * (m1 + m2)), rel_tol=1e-12),
                "The threshold triad does not close")
    # Above the threshold a resonant pair exists: bisect on k1 with k2 = 0.
    m3 = 1.8
    def detuning(k1):
        return frequency(m1, k1) + m2 - frequency(m3, k1)
    low, high = 0.0, 50.0
    require(detuning(low) < 0 < detuning(high), "No sign change above the threshold")
    for _ in range(200):
        middle = 0.5 * (low + high)
        low, high = (middle, high) if detuning(middle) < 0 else (low, middle)
    require(abs(detuning(low)) < 1e-9, "No resonant wave number above the threshold")
    # Declared nodes: which ones have masses that admit a resonant triad of propagating modes.
    admitting = []
    for node in declared(evidence["nodes"]):
        roots = sorted(math.sqrt(value) for value in node["massSquared"])
        if roots[2] >= roots[0] + roots[1]:
            admitting.append(node["id"])
    return {"smallestEqualMassDetuning": round(smallest_equal_mass_detuning, 9), "resonantWaveNumberAboveThreshold": round(low, 9),
            "declaredNodesAdmittingPropagatingTriads": admitting}


def with_repulsion(rows):
    return [row for row in rows if row["setting"] != CONTROL]


def without_repulsion(rows):
    return [row for row in rows if row["setting"] == CONTROL]


def weighted_negative(row):
    """Negative directions of a spherical state: sector l counts 2l + 1 times."""
    return sum((2 * l + 1) * count for l, count in enumerate(row["negativeDirections"]))


def symmetry_kernel(row):
    """The kernel holds the symmetries only: two phase rotations (l = 0) and the translations (l = 1)."""
    return all(kernel == ([0, 2] if l == 0 else [1, 0] if l == 1 else [0, 0]) for l, kernel in enumerate(row["kernel"]))


def negative_curvature(row):
    return sum(1 for value in row["curvature"] if value < 0)


def node_saddle_in_three_dimensions(three):
    """In three space dimensions every declared node carries both charges and has one negative direction that only the charge constraint removes."""
    nodes = three["declaredNodes"]
    for node in nodes:
        require(all(abs(charge) > 0 for charge in node["charges"]), f"Node carries no charge: {node['potential']}")
        require(node["negativeDirections"][0] == 1 and weighted_negative(node) == 1, f"Node is not a saddle with one spherical negative direction: {node['potential']}")
        require(negative_curvature(node) == 1, f"The constraint does not remove the negative direction: {node['potential']}")
    require(len(nodes) == three["summary"]["declaredNodes"], "Declared node count differs from the summary")
    return {"declaredNodes": len(nodes), "negativeDirections": sorted({weighted_negative(node) for node in nodes}),
            "sectorsEvaluated": len(nodes[0]["negativeDirections"])}


def node_in_three_dimensions(three):
    """Every declared node exists in three space dimensions and is stable by count; without a repulsion nothing bounds it and two nodes merge."""
    nodes = three["declaredNodes"]
    for node in nodes:
        require(0 < node["energyPerFreeQuanta"] < 1, f"Node is not below the energy of free quanta: {node['potential']}")
        require(node["radius90"] > 0, f"Node is not localized: {node['potential']}")
        require(symmetry_kernel(node), f"The kernel is not the symmetries only: {node['potential']}")
        require(weighted_negative(node) == negative_curvature(node), f"Count criterion fails: {node['potential']}")
        require(node["stableByCount"], f"Stored verdict differs: {node['potential']}")
    summary = three["summary"]
    require(len(nodes) == summary["declaredNodes"] == summary["declaredStableByCount"] and summary["declaredAboveFreeQuanta"] == [],
            "Declared nodes differ from the summary")
    # Without the repulsion the least energy per charge lies at the largest charge reached.
    start = {node["potential"]: node["energyPerFreeQuanta"] for node in nodes}
    branches = without_repulsion(three["branches"])
    for row in branches:
        require(row["interiorOptimum"] is False and row["optimumMultiple"] == row["upperMultiple"], f"A branch without repulsion has a minimum: {row['potential']}")
        require(row["energyPerFreeQuanta"] < start[row["potential"]], f"The energy per charge does not fall: {row['potential']}")
    require(len(branches) == len(nodes), "A branch without repulsion is missing")
    pairs = without_repulsion(three["pairs"])
    near = [row for row in pairs if row["factor"] <= RELEASED]
    far = [row for row in pairs if row["factor"] > RELEASED]
    require(near and all(row["outcome"] == "merges" for row in near), "A near pair without repulsion does not merge")
    require(all(row["outcome"] != "separates" for row in far), "A pair without repulsion moves apart")
    ratios = [node["energyPerFreeQuanta"] for node in nodes]
    return {"declaredNodes": len(nodes), "energyPerFreeQuanta": [round(min(ratios), 4), round(max(ratios), 4)],
            "branchesWithoutMinimum": len(branches), "nearPairsMerged": len(near), "farPairsUndecided": len(far)}


def preferred_charge_under_repulsion(finite, three, defect_maximum):
    """With a repulsion between densities the energy per charge has a minimum at a finite charge; the node there is stable, nodes part and none are bound.

    `defect_maximum` holds, per study, the declared bound on |E - w1 Q1 - w2 Q2| / E
    at a charge of least energy per charge.
    """
    # One space dimension.
    branches1 = with_repulsion(finite["branches"])
    optima1 = [row for row in branches1 if row["interiorOptimum"]]
    for row in optima1:
        label = f"{row['potential']} {row['setting']}"
        require(row["identityDefect"] <= defect_maximum["finite-range"], f"E = w.Q fails at the minimum: {label}")
        require(row["negativeDirections"] == 0 and row["kernel"] == [1, 2] and min(row["curvature"]) > 0 and row["stableByCount"],
                f"The node at the minimum is not stable by count: {label}")
    require(all(not row["interiorOptimum"] for row in without_repulsion(finite["branches"])), "A branch without repulsion has a minimum")
    probes1 = with_repulsion(finite["nodeProbes"])
    require(len(probes1) == len(optima1) and all(row["departed"] == 0 for row in probes1), "A node at the minimum departs in one dimension")
    pairs1 = with_repulsion(finite["pairs"])
    require(len(pairs1) == len(optima1) and all(row["outcome"] == "separates" for row in pairs1), "A pair under repulsion does not part in one dimension")
    merged1 = without_repulsion(finite["pairs"])
    require(merged1 and all(row["outcome"] == "merges" for row in merged1), "A pair without repulsion does not merge in one dimension")
    deepest = min(0.0, min(value for row in with_repulsion(finite["overlap"]) for value in row["values"]))
    require(-deepest < finite["summary"]["bindingFractionMinimum"], "The overlap energy binds a pair in one dimension")
    require(math.isclose(deepest, finite["summary"]["deepestAttraction"], rel_tol=1e-9, abs_tol=1e-15), "The deepest attraction differs from the summary")
    boxed1 = with_repulsion(finite["boxed"])
    require(len(boxed1) == len(optima1) and all(row["separate"] is True and row["departed"] == 0 for row in boxed1), "A pair between walls does not persist")
    require(all(row["outcome"] == "merges" for row in without_repulsion(finite["boxed"])), "A pair between walls without repulsion does not merge")
    # Three space dimensions.
    branches3 = with_repulsion(three["branches"])
    optima3 = [row for row in branches3 if row.get("interiorOptimum")]
    for row in optima3:
        label = f"{row['potential']} {row['setting']}"
        require(row["identityDefect"] <= defect_maximum["three-dimensions"], f"E = w.Q fails at the minimum: {label}")
        require(symmetry_kernel(row) and weighted_negative(row) == negative_curvature(row) == 0 and row["stableByCount"],
                f"The node at the minimum is not stable by count: {label}")
    probes3 = with_repulsion(three["nodeProbes"])
    require(probes3 and all(row["departed"] == 0 for row in probes3), "A node at the minimum departs in three dimensions")
    overlap3 = with_repulsion(three["overlap"])
    least = min(value for row in overlap3 for value in row["values"])
    require(len(overlap3) == len(probes3) and least > 0, "The overlap energy is attractive in three dimensions")
    pairs3 = with_repulsion(three["pairs"])
    released = [row for row in pairs3 if row["factor"] == RELEASED]
    contact = [row for row in pairs3 if row["factor"] < RELEASED]
    far = [row for row in pairs3 if row["factor"] > RELEASED]
    require(len(released) == len(probes3) and all(row["outcome"] == "separates" for row in released), "A released pair does not part in three dimensions")
    require(all(row["outcome"] != "merges" for row in far), "A far pair merges in three dimensions")
    for setting, counts in finite["summary"]["settings"].items():
        rows = [row for row in finite["branches"] if row["setting"] == setting]
        require(counts["interiorOptimum"] == sum(1 for row in rows if row["interiorOptimum"]), f"Summary differs: {setting}")
    for setting, counts in three["summary"]["settings"].items():
        rows = [row for row in three["branches"] if row["setting"] == setting]
        require(counts["interiorOptimum"] == sum(1 for row in rows if row.get("interiorOptimum")), f"Summary differs: {setting}")
    defects = [row["identityDefect"] for row in optima1 + optima3]
    return {
        "oneDimension": {"branches": len(branches1), "preferredCharge": len(optima1), "pairsPart": len(pairs1), "pairsMergeWithoutRepulsion": len(merged1),
                         "pairsBetweenWalls": len(boxed1), "deepestAttraction": deepest},
        "threeDimensions": {"branches": len(branches3), "preferredCharge": len(optima3), "followedInTime": len(probes3), "releasedPairsPart": len(released),
                            "contactPairsFuse": sum(1 for row in contact if row["outcome"] == "merges"), "contactPairs": len(contact),
                            "farPairsPart": sum(1 for row in far if row["outcome"] == "separates"), "farPairs": len(far),
                            "leastOverlapEnergy": least},
        "largestIdentityDefect": max(defects),
    }


def large_node_divides(finite, three):
    """Well above the preferred charge a node is hollow, loses its spherical shape in the quadrupole sector and divides; below the onset it stays whole."""
    optima = [row for row in with_repulsion(three["branches"]) if row.get("interiorOptimum")]
    hollow = [row["hollowFrom"] for row in optima if row["hollowFrom"] is not None]
    onsets = [row for row in optima if row["shapeUnstableFrom"] is not None]
    require(hollow and onsets, "No hollow or unstable node on any branch")
    for row in onsets:
        require(row["shapeUnstableSector"] == 2, f"The sphere does not fail in the quadrupole sector: {row['potential']} {row['setting']}")
        require(1 < row["shapeUnstableFrom"] <= row["branchEnd"], f"The onset is not above the preferred charge: {row['potential']} {row['setting']}")
    with_onset = {(row["potential"], row["setting"]) for row in onsets}
    tested = [row for row in three["fission"] if row.get("available")]
    above = [row for row in tested if row["onsetFactor"] > 1]
    below = [row for row in tested if row["onsetFactor"] < 1]
    for row in tested:
        key = (row["potential"], row["setting"])
        require(key in with_onset, f"A node was tested on a branch without an onset: {key}")
    require(above and all(row["fragments"] >= 2 and row["unstableSector"] == 2 for row in above), "A node above the onset stays whole")
    require(below and all(row["fragments"] == 1 and row["unstableSector"] is None for row in below), "A node below the onset divides")
    for row in above:
        charges = row["fragmentCharges"]
        require(math.isclose(charges[0], charges[-1], rel_tol=1e-4), f"The outer fragments are not equal: {row['potential']} {row['setting']}")
    lumps = [row for row in with_repulsion(finite["fission"]) if row["lumpAvailable"]]
    require(lumps and all(row["fragments"] > 1 for row in lumps), "A lump stays whole in one dimension")
    by_setting = {}
    for row in onsets:
        by_setting.setdefault(row["setting"], []).append(row["shapeUnstableFrom"])
    return {
        "branchesWithPreferredCharge": len(optima), "hollowBranches": len(hollow), "hollowFrom": [round(min(hollow), 2), round(max(hollow), 2)],
        "shapeOnset": {setting: {"branches": len(values), "from": round(min(values), 2), "to": round(max(values), 2)} for setting, values in sorted(by_setting.items())},
        "dividedAboveOnset": len(above), "fragmentsAboveOnset": sorted({row["fragments"] for row in above}),
        "wholeBelowOnset": len(below), "largestElongationBelowOnset": round(max(row["elongation"] for row in below), 4),
        "lumpsDividedInOneDimension": len(lumps), "fragmentsInOneDimension": [min(row["fragments"] for row in lumps), max(row["fragments"] for row in lumps)],
    }


def declared_roles(declarations):
    """The roles this file reads by name are the declared ones."""
    for study in STUDIES[1:]:
        controls = [setting["id"] for setting in declarations[study]["settings"] if setting.get("control")]
        require(controls == [CONTROL], f"The setting without a repulsion is not {CONTROL}: {study}")
    require(RELEASED in declarations["three-dimensions"]["numerics"]["pairSeparationFactors"], "No pair is released at the named separation")


def charged_node_checks():
    evidence, finite, three = (json.loads((CASE / "artifacts" / f"{study}.json").read_text()) for study in STUDIES)
    declarations = {study: json.loads((CASE / f"{study}.json").read_text()) for study in STUDIES}
    declared_roles(declarations)
    binding_minimum = declarations["charged-collective"]["ladder"]["thresholds"]["bindingFractionMinimum"]
    defect_maximum = {study: declarations[study]["thresholds"]["identityDefectMaximum"] for study in STUDIES[1:]}
    return {
        "charged-node-count-criterion": count_criterion(evidence),
        "shared-field-no-ensemble": no_shared_field_ensemble(evidence, binding_minimum),
        "own-field-pair-persistence": own_field_persistence(evidence),
        "closure-phase-symmetry": closure_phase_symmetry(evidence),
        "node-saddle-at-free-charge": saddle_at_free_charge(evidence),
        "closure-coupling-binding": closure_coupling_binding(evidence),
        "node-frequencies-below-mass": frequencies_below_mass(evidence),
        "triad-resonance-mass-threshold": triad_resonance_mass_threshold(evidence),
        "node-in-three-dimensions": node_in_three_dimensions(three),
        "node-saddle-in-three-dimensions": node_saddle_in_three_dimensions(three),
        "repulsion-preferred-charge": preferred_charge_under_repulsion(finite, three, defect_maximum),
        "large-node-division": large_node_divides(finite, three),
    }


if __name__ == "__main__":
    try:
        print(json.dumps({"chargedNodeChecks": charged_node_checks()}, sort_keys=True))
    except (ValueError, KeyError, OSError) as error:
        print(str(error), file=sys.stderr)
        sys.exit(1)
