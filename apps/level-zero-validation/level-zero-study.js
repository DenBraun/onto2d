// The Level-0 page: reads the evidence tables of the case, writes their counts
// into the text, draws two charts and starts the scene player. The runs are
// not repeated here.

import { ENERGY_AXIS, branchLives, nodeEnergies, summarizeEvidence, valueAt } from "./level-zero-model.js?v=20261204.1";
import { mountScenePlayer } from "./scene-player.js?v=20261204.1";

const ARTIFACTS = "../../cases/level-0-oscillator/artifacts/";
const TABLES = {
  validation: "level-zero-validation-v3.json",
  charged: "charged-collective.json",
  finite: "finite-range.json",
  three: "three-dimensions.json"
};
const SVG = "http://www.w3.org/2000/svg";
const $ = (selector) => document.querySelector(selector);

function svg(name, attributes = {}, text = null) {
  const node = document.createElementNS(SVG, name);
  for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, String(value));
  if (text !== null) node.textContent = text;
  return node;
}

function table(headers, rows) {
  const node = document.createElement("table");
  const head = node.createTHead().insertRow();
  for (const header of headers) head.append(Object.assign(document.createElement("th"), { scope: "col", textContent: header }));
  const body = node.createTBody();
  for (const row of rows) {
    const line = body.insertRow();
    row.forEach((value, index) => {
      const cell = document.createElement(index === 0 ? "th" : "td");
      if (index === 0) cell.scope = "row";
      cell.textContent = value;
      line.append(cell);
    });
  }
  return node;
}

// One tooltip for both charts: filled when a mark is entered or focused, and
// moved with the pointer.
function tip(target, lines) {
  const box = $("#chart-tip");
  const place = (x, y) => {
    box.style.left = `${Math.min(window.innerWidth - box.offsetWidth - 12, Math.max(12, x + 14))}px`;
    box.style.top = `${Math.max(12, y - box.offsetHeight - 12)}px`;
  };
  const show = () => {
    box.replaceChildren(...lines.map((line, index) => Object.assign(document.createElement(index === 0 ? "strong" : "span"), { textContent: line })));
    box.hidden = false;
  };
  const hide = () => { box.hidden = true; };
  target.addEventListener("pointerenter", (event) => { show(); place(event.clientX, event.clientY); });
  target.addEventListener("pointermove", (event) => place(event.clientX, event.clientY));
  target.addEventListener("pointerleave", hide);
  target.addEventListener("focus", () => {
    const frame = target.getBoundingClientRect();
    show();
    place(frame.left + 0.5 * frame.width, frame.top);
  });
  target.addEventListener("blur", hide);
  target.setAttribute("tabindex", "0");
  target.setAttribute("aria-label", lines.join(". "));
}

// Charts are drawn one unit per pixel at the width of their container, so the
// text keeps its size; below the least width the plot scrolls sideways.
function plot(chart, least, draw) {
  let drawn = 0;
  const render = () => {
    const width = Math.max(least, Math.floor(chart.parentElement.clientWidth));
    if (width === drawn) return;
    drawn = width;
    chart.replaceChildren();
    const height = draw(chart, width);
    chart.setAttribute("viewBox", `0 0 ${width} ${height}`);
    chart.setAttribute("width", width);
    chart.setAttribute("height", height);
  };
  render();
  new ResizeObserver(render).observe(chart.parentElement);
}

// Vertical rules with their values below the plot; the rule at 1 is the
// reference and carries the caption.
function axis(chart, x, ticks, { top, base, height, label, caption }) {
  for (const tick of ticks) {
    chart.append(svg("line", { class: tick === 1 ? "rule rule-reference" : "rule", x1: x(tick), x2: x(tick), y1: top, y2: base }));
    chart.append(svg("text", { x: x(tick), y: base + 16, "text-anchor": "middle" }, label(tick)));
  }
  chart.append(svg("text", { x: x(1), y: height - 6, "text-anchor": "middle" }, caption));
}

const diamond = (x, y, size = 6.5) => `M${x} ${y - size}L${x + size} ${y}L${x} ${y + size}L${x - size} ${y}Z`;

function drawNodeEnergies(chart, rows, width) {
  const left = 158, right = 22, top = 14, line = 34, bottom = 40;
  const height = top + rows.length * line + bottom;
  const { low, high, ticks } = ENERGY_AXIS;
  const x = (value) => left + (width - left - right) * (value - low) / (high - low);
  axis(chart, x, ticks, { top, base: height - bottom, height, label: (tick) => tick.toFixed(1), caption: "free quanta" });
  rows.forEach((row, index) => {
    const y = top + (index + 0.5) * line;
    chart.append(svg("text", { class: "row-label", x: left - 12, y: y + 4, "text-anchor": "end" }, row.label));
    chart.append(svg("line", { class: "link", x1: x(row.three), x2: x(row.one), y1: y, y2: y }));
    const one = svg("circle", { class: "mark-one", cx: x(row.one), cy: y, r: 5.5 });
    const three = svg("path", { class: "mark-three", d: diamond(x(row.three), y) });
    tip(one, [row.label, `One space dimension: ${row.one.toFixed(3)} of the energy of free quanta`]);
    tip(three, [row.label, `Three space dimensions: ${row.three.toFixed(3)} of the energy of free quanta`]);
    chart.append(one, three);
  });
  return height;
}

function drawBranchLives(chart, rows, width) {
  const settings = [...new Set(rows.map((row) => row.setting))];
  const left = 172, right = 26, top = 8, line = 22, heading = 26, bottom = 44;
  const limit = 6; // preferred charges shown; longer branches run off the plot
  const x = (value) => left + (width - left - right) * Math.min(value, limit) / limit;
  const height = top + settings.length * heading + rows.length * line + bottom;
  axis(chart, x, Array.from({ length: limit + 1 }, (unused, tick) => tick), { top, base: height - bottom, height, label: String, caption: "preferred charge" });
  let y = top;
  for (const setting of settings) {
    chart.append(svg("text", { class: "group-label", x: 0, y: y + 17 }, setting));
    y += heading;
    for (const row of rows.filter((entry) => entry.setting === setting)) {
      const middle = y + 0.5 * line;
      chart.append(svg("text", { class: "row-label", x: left - 12, y: middle + 4, "text-anchor": "end" }, row.potential));
      const name = `${row.potential}, ${row.setting.toLowerCase()}`;
      const bar = svg("g");
      row.stages.forEach((stage, index) => {
        // A 2 px gap of surface separates neighbouring segments.
        const start = x(stage.from) + (index > 0 ? 1 : 0), end = x(stage.to) - (index < row.stages.length - 1 ? 1 : 0);
        if (end > start) bar.append(svg("rect", { class: `stage-${stage.name}`, x: start, y: middle - 5, width: end - start, height: 10, rx: 2 }));
      });
      if (row.end > limit) bar.append(svg("path", { class: "more", d: `M${x(limit) + 3} ${middle - 5}l6 5l-6 5` }));
      tip(bar, [
        name,
        `Computed up to ${row.end.toFixed(1)} preferred charges`,
        row.hollowFrom === null ? "The centre stays dense" : `Hollow centre from ${row.hollowFrom.toFixed(2)}`,
        row.shapeFrom === null ? "The sphere stays stable on this branch" : `Sphere unstable from ${row.shapeFrom.toFixed(2)}`
      ]);
      chart.append(bar);
      for (const test of row.tests) {
        const whole = test.fragments === 1;
        const mark = whole
          ? svg("circle", { class: "mark-whole", cx: x(test.charge), cy: middle, r: 4.5 })
          : svg("path", { class: "mark-split", d: diamond(x(test.charge), middle) });
        tip(mark, [name, `Stretched at ${test.charge.toFixed(2)} preferred charges`, whole ? "Stayed whole" : `Divided into ${test.fragments} nodes`]);
        chart.append(mark);
      }
      y += line;
    }
  }
  return height;
}

function fillTables(energies, lives) {
  $("#node-energy-table").replaceChildren(table(["Potential", "One dimension", "Three dimensions"], energies.map((row) => [row.label, row.one.toFixed(3), row.three.toFixed(3)])));
  const number = (value) => (value === null ? "none" : value.toFixed(2));
  $("#branch-life-table").replaceChildren(table(
    ["Repulsion", "Potential", "Hollow from", "Sphere unstable from", "Largest node computed", "Stretched nodes"],
    lives.map((row) => [row.setting, row.potential, number(row.hollowFrom), number(row.shapeFrom), row.end.toFixed(2),
      row.tests.length ? row.tests.map((test) => `${test.charge.toFixed(2)}: ${test.fragments === 1 ? "whole" : `${test.fragments} nodes`}`).join("; ") : "none"])
  ));
}

function fill(summary) {
  for (const node of document.querySelectorAll("[data-value]")) {
    const value = valueAt(summary, node.dataset.value);
    if (typeof value !== "string") throw new Error(`No value for ${node.dataset.value}`);
    node.textContent = value;
  }
}

async function loadEvidence() {
  const entries = await Promise.all(Object.entries(TABLES).map(async ([key, file]) => {
    const response = await fetch(ARTIFACTS + file, { cache: "no-cache" });
    if (!response.ok) throw new Error(`${file}: ${response.status}`);
    return [key, await response.json()];
  }));
  return Object.fromEntries(entries);
}

async function showEvidence() {
  const status = $("#load-status");
  try {
    const evidence = await loadEvidence();
    fill(summarizeEvidence(evidence));
    const energies = nodeEnergies(evidence.finite, evidence.three);
    const lives = branchLives(evidence.three);
    plot($("#node-energy-chart"), 420, (chart, width) => drawNodeEnergies(chart, energies, width));
    plot($("#branch-life-chart"), 520, (chart, width) => drawBranchLives(chart, lives, width));
    fillTables(energies, lives);
    status.dataset.state = "ready";
    status.textContent = "Evidence tables loaded.";
  } catch (error) {
    status.dataset.state = "error";
    status.textContent = `The evidence tables could not be shown: ${error.message}`;
  }
}

async function showScenes() {
  try {
    await mountScenePlayer({
      canvas: $("#scene-canvas"), tabs: $("#scene-tabs"), title: $("#scene-title"), caption: $("#scene-caption"),
      play: $("#scene-play"), speed: $("#scene-speed"), time: $("#scene-time"), clock: $("#scene-clock"), track: $("#scene-track"),
      cut: $("#scene-cut"), views: $("#scene-views"), bar: $("#scene-bar"), barLabel: $("#scene-bar-label"), ramp: $("#scene-ramp"),
      status: $("#scene-status")
    }, new URL("./scenes/index.json", import.meta.url));
  } catch (error) {
    $("#scene-status").hidden = false;
    $("#scene-status").textContent = error.message;
  }
}

// The scenes do not wait for the tables.
showScenes();
showEvidence();
