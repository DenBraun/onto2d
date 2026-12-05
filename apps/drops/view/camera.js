// The camera of the page. The fields live in a plane; the camera looks down
// on that plane at a slant, without perspective, and the picture gives every
// place a height that grows with the density there. Along the bottom of the
// window the plane is near, along the top it is far.
//
// A view is { visibleWidth, visibleHeight }: the part of the plane that the
// window shows, in the lengths of the model. Places in the window are
// measured from its middle, in shares of its sides: u to the right, v up,
// both from -0.5 to 0.5.

export const TILT = 0.66; // angle of the camera from straight down, in radians
export const BODY_HEIGHT = 5; // height of the picture of a full drop
export const GRIP_HEIGHT = 0.5 * BODY_HEIGHT; // a hand reaches for the middle of a body

const SLOPE = Math.tan(TILT);

/**
 * Width over height of the part of the plane that a window of this shape
 * shows: a length across the window shows as it is, a length away from the
 * camera shortened.
 */
export function planeShape(aspect) {
  return aspect * Math.cos(TILT);
}

/** The largest view of a window of this shape inside a plane of the given sides. */
export function fitView(widest, tallest, aspect) {
  const shape = planeShape(aspect);
  const visibleHeight = Math.min(tallest, widest / shape);
  return { visibleWidth: visibleHeight * shape, visibleHeight };
}

/** The place at height z above the plane that shows at (u, v) in the window. */
export function planeAt(view, u, v, z = 0) {
  return { x: u * view.visibleWidth, y: v * view.visibleHeight - z * SLOPE };
}

/** Where a place at height z above the plane shows in the window. */
export function windowOf(view, x, y, z = 0) {
  return { u: x / view.visibleWidth, v: (y + z * SLOPE) / view.visibleHeight };
}
