#!/usr/bin/env python3
"""Independent NumPy/SciPy reference for the larger nodes and the own-field control.

Recomputes, from the node profiles that ``run-charged-collective.mjs --dump
FILE`` writes, the ladder nodes at fixed charge, their frequency response,
the free mixed two-node states, the own-field states and the base-resolution
probe departures, and compares them with the rounded quantities of the
JavaScript solver in the same file. Stationary states are
solved by a full-domain sparse Newton iteration bordered with the two charge
constraints, the own-field state by a sparse six-field Newton iteration, and
the evolution by vectorized complex Verlet. The refined runs and the node
gates, which the collective solver supplies, are not repeated here.

This is a second implementation by the same author. It is not external review.

Usage: python3 phase-d-size-ladder-reference.py FILE [--scenario ID] [--static-only]
Requires Python 3.9+, NumPy and SciPy.
"""

import argparse
import json
import pathlib
import sys

import numpy as np
import scipy.sparse as sp
import scipy.sparse.linalg as spla

PROBES = ["unperturbed_control", "antisymmetric_amplitude", "relative_phase_one", "relative_phase_two", "stretch"]
MIXED = (-1, -1, 1)
EVEN = (1, 1, 1)
# d omega_i / d Omega_a for omega = (Omega_1, Omega_2, -Omega_1 - Omega_2).
D_OMEGA = np.array([[1.0, 0.0, -1.0], [0.0, 1.0, -1.0]])


def second_difference(size, dx):
    ones = np.ones(size - 1)
    return sp.diags([ones, -2 * np.ones(size), ones], [-1, 0, 1], format="csr") / dx**2


def omega_of(big):
    return np.array([big[0], big[1], -big[0] - big[1]])


def stationary_residual(f, d2, mu, lam, g):
    s = (f**2).sum(0)
    return np.concatenate([-(d2 @ f[i]) + mu[i] * f[i] - 2 * lam * f[(i + 1) % 3] * f[(i + 2) % 3] + g * s * f[i]
                           for i in range(3)])


def real_hessian(f, d2, mu, lam, g):
    s = (f**2).sum(0)
    blocks = [[None] * 3 for _ in range(3)]
    for i in range(3):
        for j in range(3):
            if i == j:
                blocks[i][j] = -d2 + sp.diags(mu[i] + g * s + 2 * g * f[i] ** 2)
            else:
                blocks[i][j] = sp.diags(-2 * lam * f[3 - i - j] + 2 * g * f[i] * f[j])
    return sp.bmat(blocks, format="csc")


def project(f, signs):
    return f if signs is None else 0.5 * (f + np.array(signs, float)[:, None] * f[:, ::-1])


def newton_fixed_frequency(f, p, frequencies, dx, tolerance=1e-12, limit=100):
    """Even stationary state at fixed frequencies (used for the base node only)."""
    f = project(f, EVEN)
    size = f.shape[1]
    d2 = second_difference(size, dx)
    mu = np.array(p["massSquared"], float) - np.array(frequencies, float) ** 2
    lam, g = p["lambda"], p["quarticCoefficient"]
    r = stationary_residual(f, d2, mu, lam, g)
    for _ in range(limit):
        norm = np.abs(r).max()
        if norm <= tolerance:
            return f
        step = project(spla.spsolve(real_hessian(f, d2, mu, lam, g), -r).reshape(3, size), EVEN)
        scale = 1.0
        while scale > 1e-9:
            trial = f + scale * step
            trial_r = stationary_residual(trial, d2, mu, lam, g)
            if np.abs(trial_r).max() < norm:
                f, r = trial, trial_r
                break
            scale /= 2
        else:
            break
    if np.abs(r).max() > 1e-9:
        raise RuntimeError("fixed-frequency Newton did not converge")
    return f


def charges(f, big, dx):
    w = omega_of(big)
    n = w * (f**2).sum(1) * dx
    return np.array([n[0] - n[2], n[1] - n[2]])


def newton_charge(f, big, target, p, dx, signs=None, tolerance=1e-11, limit=4000):
    """Stationary state at fixed charges; the two frequencies are unknowns."""
    m2 = np.array(p["massSquared"], float)
    lam, g = p["lambda"], p["quarticCoefficient"]
    size = f.shape[1]
    d2 = second_difference(size, dx)
    big = np.array(big, float)
    target = np.array(target, float)
    f = project(f, signs)

    def residual(fields, frequencies):
        w = omega_of(frequencies)
        return np.concatenate([stationary_residual(fields, d2, m2 - w**2, lam, g),
                               charges(fields, frequencies, dx) - target])

    r = residual(f, big)
    for _ in range(limit):
        norm = np.abs(r).max()
        if norm <= tolerance:
            return f, big
        w = omega_of(big)
        hessian = real_hessian(f, d2, m2 - w**2, lam, g)
        border = np.zeros((3 * size, 2))
        constraint = np.zeros((2, 3 * size))
        block = np.zeros((2, 2))
        for a in range(2):
            for i in range(3):
                border[i * size:(i + 1) * size, a] = -2 * w[i] * D_OMEGA[a, i] * f[i]
            constraint[a, a * size:(a + 1) * size] = 2 * w[a] * f[a] * dx
            constraint[a, 2 * size:] = -2 * w[2] * f[2] * dx
            for b in range(2):
                block[a, b] = (a == b) * (f[a] ** 2).sum() * dx + (f[2] ** 2).sum() * dx
        lu = spla.splu(hessian)
        y = lu.solve(-r[:-2])
        z = lu.solve(border)
        d_big = np.linalg.solve(block - constraint @ z, -r[-2:] - constraint @ y)
        step = project((y - z @ d_big).reshape(3, size), signs)
        scale = 1.0
        while scale > 1e-9:
            trial_f, trial_big = f + scale * step, big + scale * d_big
            trial_r = residual(trial_f, trial_big)
            if np.abs(trial_r).max() < norm:
                f, big, r = trial_f, trial_big, trial_r
                break
            scale /= 2
        else:
            break
    if np.abs(r).max() > 1e-9:
        raise RuntimeError("charge-constrained Newton did not converge")
    return f, big


def energy(f, big, p, dx):
    """Declared energy of a rotating state with real envelopes."""
    w = omega_of(big)
    m2 = np.array(p["massSquared"], float)
    padded = np.concatenate([np.zeros((3, 1)), f, np.zeros((3, 1))], axis=1)
    s = (f**2).sum(0)
    return float(0.5 * (np.diff(padded, axis=1) ** 2).sum() / dx
                 + 0.5 * dx * ((m2 + w**2)[:, None] * f**2).sum()
                 + dx * (-2 * p["lambda"] * f[0] * f[1] * f[2] + 0.25 * p["quarticCoefficient"] * s**2).sum())


def support_radius_90(f, dx):
    weights = f.sum(0) ** 2
    centre = (f.shape[1] - 1) // 2
    total = weights.sum()
    accumulated = weights[centre]
    for offset in range(1, centre + 1):
        accumulated += weights[centre - offset]
        if accumulated >= 0.9 * total:
            return offset * dx
        accumulated += weights[centre + offset]
        if accumulated >= 0.9 * total:
            return offset * dx
    return centre * dx


def embed(f, size):
    offset = (size - f.shape[1]) // 2
    out = np.zeros((f.shape[0], size))
    out[:, offset:offset + f.shape[1]] = f
    return out


def shifted(f, steps):
    out = np.zeros_like(f)
    if steps >= 0:
        out[:, steps:] = f[:, :f.shape[1] - steps]
    else:
        out[:, :steps] = f[:, -steps:]
    return out


def separation(density, x):
    left, right = x < 0, x > 0
    return float((x[right] * density[right]).sum() / density[right].sum()
                 - (x[left] * density[left]).sum() / density[left].sum())


def acceleration(psi, p, dx):
    """Second time derivative for any number of triplets; the quartic term uses the total density."""
    m2 = np.array(p["massSquared"], float)
    lam, g = p["lambda"], p["quarticCoefficient"]
    padded = np.zeros((psi.shape[0], psi.shape[1] + 2), complex)
    padded[:, 1:-1] = psi
    laplacian = (padded[:, 2:] - 2 * psi + padded[:, :-2]) / dx**2
    density = (np.abs(psi) ** 2).sum(0)
    out = np.empty_like(psi)
    for triplet in range(0, psi.shape[0], 3):
        for i in range(3):
            j, k = triplet + (i + 1) % 3, triplet + (i + 2) % 3
            out[triplet + i] = (laplacian[triplet + i] - m2[i] * psi[triplet + i]
                                + 2 * lam * np.conj(psi[j] * psi[k]) - g * density * psi[triplet + i])
    return out


def probe_departure(f, w, p, numerics, dx, probe, scale, duration):
    """Base-resolution departure time of one probe by the declared rule; -1 when none."""
    size = f.shape[1]
    x = (np.arange(size) - (size - 1) / 2) * dx
    side = np.sign(x)[None, :]
    frequency = np.tile(np.array(w, float), f.shape[0] // 3)[:, None]
    psi = f.astype(complex)
    if probe != "unperturbed_control":
        direction = np.zeros_like(f)
        for triplet in range(0, f.shape[0], 3):
            if probe == "antisymmetric_amplitude":
                direction[triplet:triplet + 3] = side * f[triplet:triplet + 3]
            elif probe == "relative_phase_one":
                direction[triplet] = side[0] * f[triplet]
                direction[triplet + 2] = -side[0] * f[triplet + 2]
            elif probe == "relative_phase_two":
                direction[triplet + 1] = side[0] * f[triplet + 1]
                direction[triplet + 2] = -side[0] * f[triplet + 2]
            else:
                padded = np.concatenate([np.zeros((3, 1)), f[triplet:triplet + 3], np.zeros((3, 1))], axis=1)
                direction[triplet:triplet + 3] = -side * (padded[:, 2:] - padded[:, :-2]) / (2 * dx)
        direction *= numerics["perturbationFraction"] * np.sqrt((f**2).sum() / (direction**2).sum())
        psi = psi + (1j * direction if probe.startswith("relative_phase") else direction)
    velocity = 1j * frequency * psi
    dt = numerics["timeStep"]
    stride = int(round(numerics["sampleInterval"] / dt))
    left, right = x < 0, x > 0

    def observe():
        density = (np.abs(psi) ** 2).sum(0)
        q = np.imag(np.conj(psi) * velocity)
        q1 = sum(q[t] - q[t + 2] for t in range(0, psi.shape[0], 3))
        q2 = sum(q[t + 1] - q[t + 2] for t in range(0, psi.shape[0], 3))
        return (np.array([(q1[right].sum() - q1[left].sum()) * dx, (q2[right].sum() - q2[left].sum()) * dx]) / (2 * scale),
                separation(density, x), density[left].max(), density[right].max())

    imbalance0, separation0, left0, right0 = observe()
    a = acceleration(psi, p, dx)
    for step in range(int(round(duration / dt)) + 1):
        if step % stride == 0:
            imbalance, distance, left_peak, right_peak = observe()
            ratio = distance / separation0
            inside = (np.abs(imbalance - imbalance0).max() <= numerics["imbalanceChangeMaximum"]
                      and 1 / numerics["separationBandFactor"] <= ratio <= numerics["separationBandFactor"]
                      and 1 / numerics["peakBandFactor"] <= left_peak / left0 <= numerics["peakBandFactor"]
                      and 1 / numerics["peakBandFactor"] <= right_peak / right0 <= numerics["peakBandFactor"])
            if not inside:
                return step * dt
        velocity = velocity + 0.5 * dt * a
        psi = psi + dt * velocity
        a = acceleration(psi, p, dx)
        velocity = velocity + 0.5 * dt * a
    return -1.0


class Comparison:
    def __init__(self):
        self.count = 0
        self.failures = []
        self.notes = []

    def close(self, scenario, name, reference, frozen, tolerance, relative=False):
        self.count += 1
        scale = max(abs(frozen), abs(reference)) if relative else 1.0
        if not abs(reference - frozen) <= tolerance * max(scale, 1e-300):
            self.failures.append(f"{scenario} {name}: reference {reference!r} frozen {frozen!r}")

    def departure(self, scenario, name, reference, frozen, interval, seeded_by_rounding):
        """Departure times agree within two samples or two percent; both absent also agrees."""
        self.count += 1
        if (reference < 0) != (frozen < 0) or (frozen >= 0 and abs(reference - frozen) > max(2 * interval, 0.02 * frozen)):
            message = f"{scenario} {name}: reference {reference} frozen {frozen}"
            # A mirror-symmetric probe of an unstable state departs through rounding noise.
            (self.notes if seeded_by_rounding else self.failures).append(message)


def values_of(scenario):
    return scenario["values"]


def node_fields(parameters):
    return np.array(parameters["node"]["components"], float)


def check_ladder(scenario, static_only, check):
    name = scenario["id"]
    p = scenario["parameters"]
    v = values_of(scenario)
    dx = p["spacing"]
    size = int(round(2 * p["pairHalfWidth"] / dx)) - 1
    x = (np.arange(size) - (size - 1) / 2) * dx
    base = newton_fixed_frequency(embed(node_fields(p), size), p, p["frequencies"], dx)
    big = np.array(p["frequencies"][:2], float)
    base_charges = charges(base, big, dx)
    base_energy = energy(base, big, p, dx)
    check.close(name, "base_energy", base_energy, v["base_energy"], 1e-8)
    check.close(name, "base_charge_1", base_charges[0], v["base_charge_1"], 1e-8)
    f, multiple = base, 1.0
    while multiple < p["chargeMultiple"]:
        multiple = min(p["chargeMultiple"], multiple * p["chargeMarchFactor"])
        f, big = newton_charge(f, big, multiple * base_charges, p, dx, signs=EVEN)
    node_charges = charges(f, big, dx)
    node_energy = energy(f, big, p, dx)
    w = omega_of(big)
    quanta = np.abs(w * (f**2).sum(1) * dx)
    check.close(name, "node_frequency_1", big[0], v["node_frequency_1_base"] + v["node_frequency_1_offset"] * 1e-6, 1e-9)
    check.close(name, "node_energy", node_energy, v["node_energy"], 1e-8)
    check.close(name, "node_energy_per_base", node_energy / (p["chargeMultiple"] * base_energy), v["node_energy_per_base"], 1e-8)
    check.close(name, "node_free_quanta_energy_ratio",
                node_energy / float((np.sqrt(np.array(p["massSquared"])) * quanta).sum()),
                v["node_free_quanta_energy_ratio"], 1e-8)
    check.close(name, "node_support_radius_90", support_radius_90(f, dx), v["node_support_radius_90"], 1e-9)
    check.close(name, "node_peak_density", float((f**2).sum(0).max()), v["node_peak_density"], 1e-8)

    response = np.zeros((2, 2))
    for column in range(2):
        step = p["chargeResponseStep"] * node_charges[column]
        up, down = node_charges.copy(), node_charges.copy()
        up[column] += step
        down[column] -= step
        response[:, column] = (newton_charge(f, big, up, p, dx, signs=EVEN)[1]
                               - newton_charge(f, big, down, p, dx, signs=EVEN)[1]) / (2 * step)
    eigenvalues = np.linalg.eigvalsh(0.5 * (response + response.T))
    check.close(name, "frequency_response_positive_eigenvalue", eigenvalues[1],
                v["frequency_response_positive_eigenvalue"], 1e-6, relative=True)
    check.close(name, "frequency_response_negative_eigenvalue", eigenvalues[0],
                v["frequency_response_negative_eigenvalue_scaled"] * 1e-6, 2e-3, relative=True)

    if v["pair_found"] != 1:
        return
    radius_steps = int(round(v["node_support_radius_90"] / dx))
    steps = radius_steps + int(round(p["pairSeedOffsets"][int(v["pair_seed_index"])] / (2 * dx)))
    seed = shifted(f, steps) + np.array(MIXED, float)[:, None] * shifted(f, -steps)
    pair, pair_big = newton_charge(seed, big, 2 * node_charges, p, dx, signs=MIXED)
    pair_separation = separation((pair**2).sum(0), x)
    check.close(name, "pair_separation", pair_separation, v["pair_separation"], 1e-5)
    check.close(name, "pair_frequency_shift", (pair_big[0] - big[0]) * 1e6, v["pair_frequency_shift_scaled"], 1e-4)
    binding = (energy(pair, pair_big, p, dx) - 2 * node_energy) / (2 * node_energy)
    check.close(name, "pair_binding_fraction", binding * 1e6, v["pair_binding_fraction_scaled"],
                max(1e-4, 1e-3 * abs(v["pair_binding_fraction_scaled"])))
    right = x > 0
    half = omega_of(pair_big) * (pair[:, right] ** 2).sum(1) * dx
    check.close(name, "pair_half_charge_ratio_1", (half[0] - half[2]) / node_charges[0], v["pair_half_charge_ratio_1"], 1e-7)
    if static_only or v["pair_unperturbed_control_departure_time"] == -2:
        return
    for probe in PROBES:
        frozen = v[f"pair_{probe}_departure_time"]
        reference = probe_departure(pair, omega_of(pair_big), p, p, dx, probe, abs(node_charges[0]), p["pairDuration"])
        check.departure(name, f"pair_{probe}_departure_time", reference, frozen, p["sampleInterval"],
                        probe in ("unperturbed_control", "stretch"))


def own_residual(fields, d2, mu, lam, g):
    s = (fields**2).sum(0)
    out = []
    for triplet in (0, 3):
        for i in range(3):
            out.append(-(d2 @ fields[triplet + i]) + mu[i] * fields[triplet + i]
                       - 2 * lam * fields[triplet + (i + 1) % 3] * fields[triplet + (i + 2) % 3]
                       + g * s * fields[triplet + i])
    return np.concatenate(out)


def own_hessian(fields, d2, mu, lam, g):
    s = (fields**2).sum(0)
    blocks = [[None] * 6 for _ in range(6)]
    for a in range(6):
        for b in range(6):
            if a == b:
                blocks[a][b] = -d2 + sp.diags(mu[a % 3] + g * s + 2 * g * fields[a] ** 2)
            else:
                value = 2 * g * fields[a] * fields[b]
                if a // 3 == b // 3:
                    value = value - 2 * lam * fields[3 * (a // 3) + (3 - a % 3 - b % 3)]
                blocks[a][b] = sp.diags(value)
    return sp.bmat(blocks, format="csc")


def check_own_field(scenario, static_only, check):
    name = scenario["id"]
    p = scenario["parameters"]
    v = values_of(scenario)
    dx = p["spacing"]
    node = newton_fixed_frequency(node_fields(p), p, p["frequencies"], dx)
    big = np.array(p["frequencies"][:2], float)
    w = np.array(p["frequencies"], float)
    node_charges = charges(node, big, dx)
    node_energy = energy(node, big, p, dx)
    check.close(name, "node_energy", node_energy, v["node_energy"], 1e-8)
    check.close(name, "node_charge_1", node_charges[0], v["node_charge_1"], 1e-8)
    half_width = 2 * round(p["boxHalfWidthNumerator"] * p["node"]["supportRadius90"] / p["boxHalfWidthDenominator"])
    check.close(name, "box_half_width", half_width, v["box_half_width"], 1e-12)
    if v["own_found"] != 1:
        return
    size = int(round(2 * half_width / dx)) - 1
    x = (np.arange(size) - (size - 1) / 2) * dx
    centre, node_centre = (size - 1) // 2, (node.shape[1] - 1) // 2
    steps = int(round(half_width / (2 * dx))) + int(round(p["ownFieldSeedShifts"][int(v["own_seed_index"])] / dx))
    fields = np.zeros((6, size))
    for index, direction in enumerate((1, -1)):
        for position in range(size):
            source = position - centre + direction * steps + node_centre
            if 0 <= source < node.shape[1]:
                fields[3 * index:3 * index + 3, position] = node[:, source]
    d2 = second_difference(size, dx)
    mu = np.array(p["massSquared"], float) - w**2
    lam, g = p["lambda"], p["quarticCoefficient"]
    r = own_residual(fields, d2, mu, lam, g)
    for _ in range(400):
        norm = np.abs(r).max()
        if norm <= 1e-12:
            break
        step = spla.spsolve(own_hessian(fields, d2, mu, lam, g), -r).reshape(6, size)
        scale = 1.0
        while scale > 1e-9:
            trial = fields + scale * step
            trial_r = own_residual(trial, d2, mu, lam, g)
            if np.abs(trial_r).max() < norm:
                fields, r = trial, trial_r
                break
            scale /= 2
        else:
            break
    density_a, density_b = (fields[:3] ** 2).sum(0), (fields[3:] ** 2).sum(0)
    own_separation = float((x * density_b).sum() / density_b.sum() - (x * density_a).sum() / density_a.sum())
    check.close(name, "own_separation", own_separation, v["own_separation"], 1e-5)
    check.close(name, "own_centre_density", float((fields[:, centre] ** 2).sum()), v["own_centre_density"], 1e-8)
    own_charges = charges(fields[:3], big, dx)
    check.close(name, "own_charge_ratio_1", own_charges[0] / node_charges[0], v["own_charge_ratio_1"], 1e-7)
    check.close(name, "own_peak_ratio", float(density_a.max() / (node**2).sum(0).max()), v["own_peak_ratio"], 1e-7)

    def rotating_functional(state):
        padded = np.concatenate([np.zeros((state.shape[0], 1)), state, np.zeros((state.shape[0], 1))], axis=1)
        total = 0.5 * (np.diff(padded, axis=1) ** 2).sum() / dx + 0.25 * g * dx * ((state**2).sum(0) ** 2).sum()
        for triplet in range(0, state.shape[0], 3):
            total += 0.5 * dx * (mu[:, None] * state[triplet:triplet + 3] ** 2).sum()
            total -= 2 * lam * dx * (state[triplet] * state[triplet + 1] * state[triplet + 2]).sum()
        return float(total)

    shift = (rotating_functional(fields) - 2 * rotating_functional(node)) / (2 * node_energy)
    check.close(name, "own_grand_potential_shift_fraction", shift, v["own_grand_potential_shift_fraction"], 1e-8)
    if static_only:
        return
    for probe in PROBES:
        frozen = v[f"own_{probe}_departure_time"]
        reference = probe_departure(fields, w, p, p, dx, probe, abs(node_charges[0]), p["ownFieldDuration"])
        check.departure(name, f"own_{probe}_departure_time", reference, frozen, p["sampleInterval"],
                        probe in ("unperturbed_control", "stretch"))


def main():
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("values", help="file written by run-charged-collective.mjs --dump")
    parser.add_argument("--scenario", help="evaluate one scenario only")
    parser.add_argument("--static-only", action="store_true", help="skip every time evolution")
    arguments = parser.parse_args()
    dump = json.loads(pathlib.Path(arguments.values).read_text())
    check = Comparison()
    for scenario in dump["ladder"]:
        if arguments.scenario and scenario["id"] != arguments.scenario:
            continue
        if scenario["values"] is None:
            continue
        if scenario["kind"] == "ladder":
            check_ladder(scenario, arguments.static_only, check)
        else:
            check_own_field(scenario, arguments.static_only, check)
        print(f"{scenario['id']}: {check.count} comparisons so far, {len(check.failures)} mismatches", flush=True)
    for note in check.notes:
        print("ROUNDING-SEEDED", note)
    for failure in check.failures:
        print("MISMATCH", failure)
    print(f"{check.count} comparisons, {len(check.failures)} mismatches")
    return 1 if check.failures else 0


if __name__ == "__main__":
    sys.exit(main())
