// The slider of the page: one pill that holds its name, its value and its
// track. The range input inside it keeps the keyboard and the assistive
// tools; a pointer moves the value from anywhere on the pill. The pill fills
// from the value it opened at to its present value, so an empty pill reads
// as a setting that was not changed, and a pointer near the opening value
// snaps to it.

const PULL = 0.03; // share of the track around the opening value that snaps to it

/**
 * The value for a pointer at a share of the track of a slider.
 * @param {number} share from 0 at the left end to 1 at the right end
 * @param {{min: number, max: number, step: number, home: number}} slider `home` is the value it opened at
 */
export function valueAt(share, { min, max, step, home }) {
  const at = Math.min(1, Math.max(0, share));
  if (Math.abs(at - (home - min) / (max - min)) < PULL) return home;
  return Math.min(max, Math.max(min, Number((min + Math.round(at * (max - min) / step) * step).toFixed(6))));
}

/**
 * Binds the sliders inside an element: labels of the class `drops-slider`
 * with a range input in them. Returns a function that draws them again
 * after their values were set by the page.
 * @param {HTMLElement} root
 */
export function bindSliders(root) {
  const sliders = [...root.querySelectorAll(".drops-slider")].map((pill) => {
    const input = pill.querySelector("input");
    return { pill, input, min: Number(input.min), max: Number(input.max), step: Number(input.step), home: Number(input.defaultValue) };
  });

  function paint({ pill, input, min, max, home }) {
    const at = (Number(input.value) - min) / (max - min), from = (home - min) / (max - min);
    pill.style.setProperty("--at", at.toFixed(4));
    pill.style.setProperty("--from", Math.min(at, from).toFixed(4));
    pill.style.setProperty("--span", Math.abs(at - from).toFixed(4));
  }

  for (const slider of sliders) {
    const { pill, input } = slider;
    const reach = (event) => {
      const box = pill.getBoundingClientRect();
      const value = String(valueAt((event.clientX - box.left) / box.width, slider));
      if (value === input.value) return;
      input.value = value;
      input.dispatchEvent(new Event("input", { bubbles: true }));
    };
    pill.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault(); // no text is selected by a drag
      pill.setPointerCapture(event.pointerId);
      input.focus({ preventScroll: true });
      reach(event);
    });
    pill.addEventListener("pointermove", (event) => {
      if (pill.hasPointerCapture(event.pointerId)) reach(event);
    });
    input.addEventListener("input", () => paint(slider));
    paint(slider);
  }
  return () => sliders.forEach(paint);
}
