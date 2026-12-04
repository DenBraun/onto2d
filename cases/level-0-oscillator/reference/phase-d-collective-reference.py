#!/usr/bin/env python3
"""Independent NumPy/SciPy reference for two nodes in one shared field.

Recomputes, from the node profiles that ``run-charged-collective.mjs --dump
FILE`` writes, the pair potential and first displacement, the stationary
two-node states, the probe departures, the double-charge node, its bound
modes and the fusion run, and compares them with the rounded quantities of
the JavaScript solver in the same file. The stationary solves use a
full-domain sparse Newton iteration with a parity projection, the bound modes
a dense symmetric eigensolver, and the evolution vectorized complex Verlet.

This is a second implementation by the same author. It is not external review.

Usage: python3 phase-d-collective-reference.py FILE [--scenario ID] [--static-only]
Requires Python 3.9+, NumPy and SciPy.
"""

import argparse
import json
import pathlib
import sys

import numpy as np
import scipy.linalg
import scipy.sparse as sp
import scipy.sparse.linalg as spla

ROOT = pathlib.Path(__file__).resolve().parent.parent
MODEL = ROOT / "charged-collective.json"
CONFIGURATIONS = {"in_phase": (1, 1, 1), "mixed": (-1, -1, 1), "locked_one": (-1, 1, -1), "locked_two": (1, -1, -1)}
SLOTS = [("free_mixed", "mixed", False), ("free_locked_one", "locked_one", False),
         ("free_locked_two", "locked_two", False), ("boxed_locked_one", "locked_one", True),
         ("boxed_locked_two", "locked_two", True)]
PROBES = ["unperturbed_control", "antisymmetric_amplitude", "relative_phase_one", "relative_phase_two", "stretch"]


class Model:
    """Declared energy on a Dirichlet grid of `size` interior points."""

    def __init__(self, p, frequencies, size, dx):
        self.m2 = np.array(p["massSquared"], float)
        self.lam, self.g = p["lambda"], p["quarticCoefficient"]
        self.w = np.array(frequencies, float)
        self.mu = self.m2 - self.w**2
        self.size, self.dx = size, dx
        ones = np.ones(size - 1)
        self.d2 = sp.diags([ones, -2 * np.ones(size), ones], [-1, 0, 1], format="csr") / dx**2
        self.x = (np.arange(size) - (size - 1) / 2) * dx

    def residual(self, f):
        s = (f**2).sum(0)
        return np.concatenate([-(self.d2 @ f[i]) + self.mu[i] * f[i] - 2 * self.lam * f[(i + 1) % 3] * f[(i + 2) % 3]
                               + self.g * s * f[i] for i in range(3)])

    def hessian(self, f, sector):
        s = (f**2).sum(0)
        blocks = [[None] * 3 for _ in range(3)]
        for i in range(3):
            for j in range(3):
                if sector == "real":
                    blocks[i][j] = (-self.d2 + sp.diags(self.mu[i] + self.g * s + 2 * self.g * f[i] ** 2)) if i == j \
                        else sp.diags(-2 * self.lam * f[3 - i - j] + 2 * self.g * f[i] * f[j])
                else:
                    blocks[i][j] = (-self.d2 + sp.diags(self.mu[i] + self.g * s)) if i == j \
                        else sp.diags(2 * self.lam * f[3 - i - j])
        return sp.bmat(blocks, format="csc")

    def newton(self, f, signs, tol=1e-10, max_iterations=100):
        """Newton iteration with the state and every update projected on a parity sector."""
        sg = np.array(signs, float)[:, None]
        f = 0.5 * (f + sg * f[:, ::-1])
        r = self.residual(f)
        for _ in range(max_iterations):
            norm = np.abs(r).max()
            if norm <= tol:
                return f
            step = spla.spsolve(self.hessian(f, "real"), -r).reshape(3, self.size)
            step = 0.5 * (step + sg * step[:, ::-1])
            scale = 1.0
            for _ in range(29):
                trial = f + scale * step
                r_trial = self.residual(trial)
                if np.abs(r_trial).max() < norm:
                    f, r = trial, r_trial
                    break
                scale /= 2
            else:
                return None
        return f if np.abs(r).max() <= tol else None

    def grand(self, f):
        pad = np.concatenate([np.zeros((3, 1)), f, np.zeros((3, 1))], axis=1)
        s = (f**2).sum(0)
        return float(0.5 * (np.diff(pad, axis=1) ** 2).sum() / self.dx + 0.5 * self.dx * (self.mu[:, None] * f**2).sum()
                     + self.dx * (-2 * self.lam * f[0] * f[1] * f[2] + 0.25 * self.g * s**2).sum())

    def charges(self, f, mask=slice(None)):
        n = self.w * (f[:, mask] ** 2).sum(1) * self.dx
        return np.array([n[0] - n[2], n[1] - n[2]])

    def energy(self, f):
        return self.grand(f) + float((self.w**2 * (f**2).sum(1)).sum() * self.dx)

    def acceleration(self, psi):
        lap = np.empty_like(psi)
        lap[:, 1:-1] = psi[:, 2:] - 2 * psi[:, 1:-1] + psi[:, :-2]
        lap[:, 0] = psi[:, 1] - 2 * psi[:, 0]
        lap[:, -1] = psi[:, -2] - 2 * psi[:, -1]
        s = (np.abs(psi) ** 2).sum(0)
        return np.stack([lap[i] / self.dx**2 - self.m2[i] * psi[i]
                         + 2 * self.lam * np.conj(psi[(i + 1) % 3] * psi[(i + 2) % 3]) - self.g * s * psi[i] for i in range(3)])

    def evolve(self, psi, velocity, duration, dt, stride, observe):
        """Velocity Verlet; `observe(time, psi, velocity)` returns True to stop."""
        a = self.acceleration(psi)
        steps = int(round(duration / dt))
        for step in range(steps + 1):
            if step % stride == 0 and observe(step * dt, psi, velocity):
                return
            if step == steps:
                return
            velocity = velocity + 0.5 * dt * a
            psi = psi + dt * velocity
            a = self.acceleration(psi)
            velocity = velocity + 0.5 * dt * a


def embed(f, size):
    out = np.zeros((3, size))
    offset = (size - f.shape[1]) // 2
    if offset >= 0:
        out[:, offset:offset + f.shape[1]] = f
        return out
    return f[:, -offset:-offset + size].copy()


def shifted(f, steps):
    out = np.zeros_like(f)
    if steps > 0:
        out[:, steps:] = f[:, :-steps]
    elif steps < 0:
        out[:, :steps] = f[:, -steps:]
    else:
        out[:] = f
    return out


def pair_seed(node, steps, signs):
    return shifted(node, steps) + np.array(signs, float)[:, None] * shifted(node, -steps)


def separation(density, x):
    left, right = x < 0, x > 0
    return float((x[right] * density[right]).sum() / density[right].sum() - (x[left] * density[left]).sum() / density[left].sum())


def half_charges(psi, velocity, x, dx):
    n = np.imag(np.conj(psi) * velocity)
    return [np.array([(n[0] - n[2])[mask].sum(), (n[1] - n[2])[mask].sum()]) * dx for mask in (x < 0, x > 0)]


def probe_departure(model, f, probe, p, scale, duration):
    """Departure time of one probe of a two-node state, by the declared rule."""
    sg, x, dx = np.sign(model.x)[None, :], model.x, model.dx
    psi = f.astype(complex)
    if probe != "unperturbed_control":
        direction = {"antisymmetric_amplitude": sg * f,
                     "relative_phase_one": sg * np.array([f[0], 0 * f[1], -f[2]]),
                     "relative_phase_two": sg * np.array([0 * f[0], f[1], -f[2]]),
                     "stretch": -sg * np.gradient(np.pad(f, ((0, 0), (1, 1))), dx, axis=1)[:, 1:-1]}[probe]
        direction = direction * p["perturbationFraction"] * np.sqrt((f**2).sum() / (direction**2).sum())
        psi = psi + (1j * direction if probe.startswith("relative_phase") else direction)
    velocity = 1j * model.w[:, None] * psi
    reference, result = {}, {"time": -1.0}

    def observe(time, state, rate):
        density = (np.abs(state) ** 2).sum(0)
        left, right = half_charges(state, rate, x, dx)
        current = dict(sep=separation(density, x), peaks=(density[x < 0].max(), density[x > 0].max()),
                       imbalance=(right - left) / (2 * scale))
        if not reference:
            reference.update(current)
        ratio = current["sep"] / reference["sep"]
        peak = [current["peaks"][k] / reference["peaks"][k] for k in range(2)]
        inside = (np.abs(current["imbalance"] - reference["imbalance"]).max() <= p["imbalanceChangeMaximum"]
                  and 1 / p["separationBandFactor"] <= ratio <= p["separationBandFactor"]
                  and all(1 / p["peakBandFactor"] <= value <= p["peakBandFactor"] for value in peak))
        if not inside:
            result["time"] = time
        return not inside

    model.evolve(psi, velocity, duration, p["timeStep"], int(round(p["sampleInterval"] / p["timeStep"])), observe)
    return result["time"]


def search_pair(p, frequencies, node, radius_steps, signs, size, dx, factors):
    model = Model(p, frequencies, size, dx)
    for factor in factors:
        f = model.newton(pair_seed(embed(node, size), int(round(factor * radius_steps / 2)), signs), signs)
        if f is not None and separation((f**2).sum(0), model.x) >= p["minimumSeparationFactor"] * radius_steps * dx:
            return model, f
    return model, None


class Comparison:
    def __init__(self):
        self.count, self.failures, self.notes = 0, [], []

    def close(self, scenario, name, value, frozen, tolerance):
        self.count += 1
        if not abs(value - frozen) <= tolerance * max(1.0, abs(frozen)):
            self.failures.append(f"{scenario}: {name} reference {value!r} frozen {frozen!r}")

    def departure(self, scenario, name, value, frozen, seeded):
        """Compares a departure flag, and its time within two time units.

        Only probes that break the mirror symmetry of a two-node state are
        compared. The unperturbed and stretch probes keep that symmetry, so an
        unstable state leaves it only through rounding error: whether and when
        it departs then depends on the implementation and is listed, not judged.
        """
        if not seeded:
            if (value >= 0) != (frozen >= 0) or (value >= 0 and abs(value - frozen) > 2.0):
                self.notes.append(f"{scenario}: {name} reference {value} frozen {frozen}")
            return
        self.count += 1
        if (value >= 0) != (frozen >= 0) or (value >= 0 and abs(value - frozen) > 2.0):
            self.failures.append(f"{scenario}: {name} reference {value} frozen {frozen}")


def check_pairs(scenario, static_only, check, acceptance):
    p, v = scenario["parameters"], scenario["values"]
    dx, sid = p["spacing"], scenario["id"]
    seed = np.array(p["node"]["components"], float)
    base = Model(p, p["frequencies"], seed.shape[1], dx)
    node = base.newton(seed, (1, 1, 1))
    energy, grand, charge = base.energy(node), base.grand(node), base.charges(node)
    check.close(sid, "node_energy", energy, v["node_energy"], 1e-8)
    check.close(sid, "node_charge_1", charge[0], v["node_charge_1"], 1e-8)
    radius_steps = int(round(p["node"]["supportRadius90"] / dx))
    free_size = int(round(2 * p["pairHalfWidth"] / dx)) - 1
    free = Model(p, p["frequencies"], free_size, dx)
    steps = int(round(p["interactionSeparationFactor"] * radius_steps / 2))
    for name, signs in CONFIGURATIONS.items():
        potential = [free.grand(pair_seed(embed(node, free_size), k, signs)) - 2 * grand for k in (steps - 1, steps, steps + 1)]
        slope = (potential[2] - potential[0]) / (4 * dx)
        check.close(sid, f"{name}_predicted_potential", potential[1], v[f"{name}_predicted_potential"], 1e-8)
        check.close(sid, f"{name}_predicted_displacement", -slope * p["interactionDuration"] ** 2 / energy,
                    v[f"{name}_predicted_displacement"], 1e-7)
        if static_only:
            continue
        psi = pair_seed(embed(node, free_size), steps, signs).astype(complex)
        seps = []
        free.evolve(psi, 1j * free.w[:, None] * psi, p["interactionDuration"], p["timeStep"],
                    int(round(p["interactionDuration"] / p["timeStep"])),
                    lambda time, state, rate: seps.append(separation((np.abs(state) ** 2).sum(0), free.x)) and False)
        check.close(sid, f"{name}_measured_displacement", seps[-1] - seps[0], v[f"{name}_measured_displacement"], 1e-6)
    scale = max(abs(charge[0]), abs(charge[1]))
    for slot, configuration, boxed in SLOTS:
        signs = CONFIGURATIONS[configuration]
        if boxed:
            size = int(round(2 * v["box_half_width"] / dx)) - 1
            factors = [int(round(v["box_half_width"] / (radius_steps * dx)))]
        else:
            size, factors = free_size, p["seedSeparationFactors"]
        model, f = search_pair(p, p["frequencies"], node, radius_steps, signs, size, dx, factors)
        frozen_exists = v[f"{slot}_found"] == 1
        if not boxed:
            # A free state must survive on the wider domain with the same separation.
            limit = acceptance["freePairDomainSeparationChangeMaximum"]
            frozen_exists = frozen_exists and v[f"{slot}_domain_separation_change"] <= limit
            if f is not None:
                wide_size = int(round(2 * p["pairExtendedHalfWidth"] / dx)) - 1
                wide_model = Model(p, p["frequencies"], wide_size, dx)
                wide = wide_model.newton(embed(f, wide_size), signs)
                narrow = separation((f**2).sum(0), model.x)
                if wide is None or abs(separation((wide**2).sum(0), wide_model.x) - narrow) > limit * narrow:
                    f = None
        check.count += 1
        if (f is not None) != frozen_exists:
            check.failures.append(f"{sid}: {slot} exists reference {f is not None} frozen {frozen_exists}")
            continue
        if f is None:
            continue
        check.close(sid, f"{slot}_separation", separation((f**2).sum(0), model.x), v[f"{slot}_separation"], 1e-7)
        check.close(sid, f"{slot}_grand_potential_shift", model.grand(f) - 2 * grand, v[f"{slot}_grand_potential_shift"], 1e-8)
        if static_only:
            continue
        for probe in PROBES:
            check.departure(sid, f"{slot}_{probe}_departure_time", probe_departure(model, f, probe, p, scale, p["pairDuration"]),
                            v[f"{slot}_{probe}_departure_time"], probe not in ("unperturbed_control", "stretch"))


def check_fusion(scenario, static_only, check):
    p, v = scenario["parameters"], scenario["values"]
    dx, sid = p["spacing"], scenario["id"]
    seed = np.array(p["node"]["components"], float)
    size = seed.shape[1]
    base = Model(p, p["frequencies"], size, dx)
    node = base.newton(seed, (1, 1, 1))
    energy, charge = base.energy(node), base.charges(node)
    # The larger node is solved at the frozen frequency by continuation from the node.
    target = v["large_frequency_base"] + v["large_frequency_offset"] * 1e-6
    f, w = node, p["frequencies"][0]
    while w > target:
        gap = w - target
        for step in (0.01, 0.002, 0.0005, 1e-4, 2e-5, 4e-6, 1e-6, 1e-7, 1e-8):
            trial_w = max(target, w - min(step, gap))
            trial = Model(p, [trial_w, trial_w, -2 * trial_w], size, dx).newton(f, (1, 1, 1))
            if trial is not None and abs(trial[:, 0]).max() <= 1e-6 * abs(trial).max():
                f, w = trial, trial_w
                break
        else:
            check.failures.append(f"{sid}: reference continuation stalled at {w}")
            return
    large = Model(p, [target, target, -2 * target], size, dx)
    large_energy = large.energy(f)
    check.close(sid, "large_charge_ratio", large.charges(f)[0] / charge[0], v["large_charge_ratio"], 1e-6)
    check.close(sid, "large_energy", large_energy, v["large_energy"], 1e-7)
    check.close(sid, "fusion_release_fraction", 1 - large_energy / (p["chargeMultiple"] * energy), v["fusion_release_fraction"], 1e-7)
    for label, model, state in (("node", base, node), ("large", large, f)):
        threshold = p["boundModeEdgeFraction"] * model.mu.min()
        for sector in ("real", "phase"):
            values = scipy.linalg.eigvalsh(model.hessian(state, sector).toarray())
            count = int(((values > p["kernelTolerance"]) & (values < threshold)).sum())
            check.close(sid, f"{label}_bound_mode_count_{sector}", count, v[f"{label}_bound_mode_count_{sector}"], 0)
    if static_only:
        return
    radius_steps = int(round(p["node"]["supportRadius90"] / dx))
    steps = int(round(p["interactionSeparationFactor"] * radius_steps / 2))
    fusion_size = int(round(2 * p["fusionHalfWidth"] / dx)) - 1
    box = Model(p, p["frequencies"], fusion_size, dx)
    psi = pair_seed(embed(node, fusion_size), steps, (1, 1, 1)).astype(complex)
    column = 0 if abs(charge[0]) >= abs(charge[1]) else 1
    record = {"merge": -1.0, "minimum": 1.0}

    def observe(time, state, rate):
        density = (np.abs(state) ** 2).sum(0)
        centroid = (np.arange(fusion_size) * density).sum() / density.sum()
        n = np.imag(np.conj(state) * rate)
        q = n[column] - n[2]
        share = q[np.abs(np.arange(fusion_size) - centroid) <= p["lumpRadiusFactor"] * radius_steps].sum() / q.sum()
        if record["merge"] < 0 and share >= p["lumpShareMinimum"]:
            record["merge"] = time
        if time >= p["fusionEvaluationStart"]:
            record["minimum"] = min(record["minimum"], share)
        return False

    box.evolve(psi, 1j * box.w[:, None] * psi, p["fusionDuration"], p["timeStep"],
               int(round(p["conservationSampleInterval"] / p["timeStep"])), observe)
    check.close(sid, "fusion_merge_time", record["merge"], v["fusion_merge_time"], 0.5)
    check.close(sid, "fusion_minimum_lump_share", record["minimum"], v["fusion_minimum_lump_share"], 0.02)
    # Mixed pair of two larger nodes.
    large_radius = int(round(v["large_support_radius_90"] / dx))
    free_size = int(round(2 * p["pairHalfWidth"] / dx)) - 1
    model, pair = search_pair(p, [target, target, -2 * target], f, max(1, large_radius), CONFIGURATIONS["mixed"],
                              free_size, dx, p["seedSeparationFactors"])
    check.count += 1
    if (pair is not None) != (v["large_pair_found"] == 1):
        check.failures.append(f"{sid}: large_pair_found reference {pair is not None} frozen {v['large_pair_found']}")
    elif pair is not None:
        check.close(sid, "large_pair_separation", separation((pair**2).sum(0), model.x), v["large_pair_separation"], 1e-6)
        check.departure(sid, "large_pair_phase_departure_time",
                        probe_departure(model, pair, "relative_phase_one", p, abs(large.charges(f)[0]), p["largePairDuration"]),
                        v["large_pair_phase_departure_time"], True)


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("values", help="file written by run-charged-collective.mjs --dump")
    parser.add_argument("--scenario", help="evaluate one scenario only")
    parser.add_argument("--static-only", action="store_true", help="skip every time evolution")
    arguments = parser.parse_args()
    dump = json.loads(pathlib.Path(arguments.values).read_text())
    model = json.loads(MODEL.read_text())
    acceptance = model["collective"]["thresholds"]
    check = Comparison()
    for scenario in dump["collective"]:
        if arguments.scenario and scenario["id"] != arguments.scenario:
            continue
        if scenario["values"] is None:
            continue
        # The file also holds the larger nodes of the size ladder. Only the
        # node of the declared charge multiple is recomputed here.
        if scenario["kind"] == "fusion" and scenario["parameters"]["chargeMultiple"] != model["collective"]["numerics"]["chargeMultiple"]:
            continue
        if scenario["kind"] == "pairs":
            check_pairs(scenario, arguments.static_only, check, acceptance)
        else:
            check_fusion(scenario, arguments.static_only, check)
        print(f"{scenario['id']}: {check.count} comparisons so far, {len(check.failures)} mismatches", flush=True)
    for note in check.notes:
        print("ROUNDING-SEEDED", note)
    for failure in check.failures:
        print("MISMATCH", failure)
    print(f"{check.count} comparisons, {len(check.failures)} mismatches")
    return 1 if check.failures else 0


if __name__ == "__main__":
    sys.exit(main())
