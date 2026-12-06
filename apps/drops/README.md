# Drops

The live background of the site's main page (`index.html` in the repository
root): a field of the Level-0 model in a plane. Every drop is a node of three coupled fields.
The page steps the equations of the model on the graphics card. It opens
empty, and the visitor creates nodes, fills them, carries them, squeezes them
together, shakes them, listens to them and changes the settings of the field.

Run the repository site and open the page:

```sh
npm run dev:site
```

```text
http://127.0.0.1:8080/
```

## What is computed and what is added

The fields follow the equations of
[`TWO_DIMENSIONS.md`](../../cases/level-0-oscillator/TWO_DIMENSIONS.md) with
the parameters of that study (`inspected-stable-branch`, setting `range-10`):
a leapfrog with the five-point Laplacian on a periodic grid, 32-bit fields, and
the potential of the repulsion solved at every step on a grid four times
coarser. These are the numerics of the `page` variant of the study, which give
the same outcomes there as the numerics of the study itself.
[`field/kernel.js`](field/kernel.js) is the reference of the scheme and the
kernel that the study runs; [`field/gpu.js`](field/gpu.js) steps the same
scheme in WebGL 2. The kernel solves the potential with a fast Fourier
transform; the graphics card takes the same transform as plain sums over rows
and columns, which costs it far fewer passes.

Added by the page, and not part of the model:

- **The cell.** A wall: a potential that rises outside a rounded box, and
  behind its top a rim that swallows the waves that climb it. At rest the wall
  lies beyond the edge of the window, so the field looks open. The Squeeze
  slider brings it in from all sides and presses the drops together; Shake
  swings it.
- **The tweezers.** A shallow well under every pointer. It follows the pointer
  no faster than about a third of the speed of the waves; a well that moves
  faster tears a drop or leaves it behind. A held drop swings in its well like
  a pendulum, so the well makes half of every move at once and the other half
  one swing later: the two pushes cancel and the drop arrives at rest. The
  drop therefore trails the pointer and settles under it a moment later.
- **Creating and filling.** A click on the empty plane inside the frame
  plants a node there. The New drop slider sets its charge, from a tenth of
  the preferred charge to ten of them, evenly over the powers of ten; the
  page opens at a tenth. The node is the circular node of the study that is
  nearest in charge, a little higher or lower; past the largest of them it is
  that node laid wider, which is not a node of the study: it becomes a ring
  or bursts into several drops. Twist turns the phase of the first field of
  a new node that many times around it and the phase of the third field
  back, so that the three stay closed; both fields are brought to zero in
  the middle. Such a node is not a node of the study: a twisted drop of a few
  preferred charges stands as a ring for a while and then breaks into drops,
  a smaller one flies apart at once. With In step a new node starts at the
  phase that a drop of the preferred charge has by then, so that new drops
  are in step with each other; otherwise its phases are drawn at random. A
  pointer held still on a drop fills it after a moment: the fields
  are scaled up around the pointer, at a rate that gives a drop of any size
  the same gain of charge in a second. A drop filled to a few preferred
  charges divides once it is let go; filled past about four, it becomes a
  ring that holds, as in the study. Once the pointer moves, it only carries
  until it is lifted. Nothing is created or filled while the drops hold forty
  preferred charges.
- **The settings of the field.** Repulsion and Bond set the strength of the
  repulsion and of the closure as multiples of those of the study, under the
  drops that are there: Repulsion from none to four times, Bond from a half
  to one and a half. The page then no longer steps the model of the study.
  Without repulsion a drop that would divide holds and merged drops stay
  merged; with more of it drops divide into smaller ones. With less Bond the drops lose
  charge and fade. With more they divide sooner, and from about a third more
  the empty field is no longer the state of least energy: the filled state
  spreads over the plane from every drop, and breaks into small lumps when
  Bond is brought back. Tilt adds a potential that rises evenly from one side
  of the frame to the other, so the drops roll to the low side. Time slows
  the field down to a tenth of its pace. Start over keeps these settings.
- **The sound.** Each drop is a voice. Its pitch follows the frequency at which
  the drop's waves turn (`N_i / integral |psi_i|^2` over the drop), with the
  intervals stretched fourfold so that sizes can be told apart by ear. The
  third field turns twice as fast and sounds an octave above.

The page is an illustration. It adds nothing to the evidence of the study and
makes no statement about nature.

## The picture

The fields live in a plane. The camera looks down on the plane at a slant,
without perspective, and the picture gives every place a height:

- **Height** grows with the density of the waves, smoothed over a few cells. A
  drop at rest is dense and even inside, so it stands as a rounded body; a
  large drop is thinner in the middle and shows a hollow.
- **Hue** is the phase of the first field, seen from the turn of a drop of the
  preferred charge. Such a drop keeps its hue; a drop that turns faster or
  slower runs through the hues, and a moving drop shows them side by side.
- **Light** is change. The lamp only shows the shape of a body; the light of
  the body itself grows with the rate at which its third wave grows or fades
  there, for a unit of density. A drop at rest only turns its phases and has
  none. A drop that is filled, carried, struck, just merged or about to
  divide lights up, and the light fades as the drop comes to rest. The picture
  keeps the change of the pictures before it for a moment, so that waves that
  swing between growing and fading show an even light.
- **The frame** is the wall, drawn as a low glass rim where its potential
  starts to rise.
- **The tag** at the drop under the pointer is its charge, counted in the
  charge of the node of least energy per charge. While Repulsion or Bond is
  off the value of the study, the tag says that this is the preferred charge
  of the unchanged model.
- **The invitation** in the middle of the empty field says what the field is
  (homogeneous and fully symmetric: zero everywhere), invites the visitor to
  create something in it and says how to create and fill a node; it leaves
  with the first node and comes back with Start over.

A pointer picks the place of the plane under the middle height of a body, so a
drop is taken where it is seen.

## The controls

The settings stand in one corner as a grid of sliders. A slider is one pill
that holds its name, its value and its track
([`slider.js`](slider.js)): a pointer moves the value from anywhere on the
pill, and the range input inside it keeps the keyboard and the assistive
tools. The pill fills from the value it opened at to its present value, so an
empty pill is a setting that was not changed, and a pointer near the opening
value snaps to it.

The bug in the other corner opens the bug form of the repository in a new tab
([`report.js`](report.js)) with the field "Environment and version" filled in:
the address and the revision of the page, the drops and the settings, the
window, the graphics card and the browser. The page sends nothing itself; the
visitor reads the form, writes what happened and submits it.

## Files

| File | Role |
|---|---|
| `drops.js` | Entry of the page: joins world, cell, hands, sound, the controls and the settings, the tag, the invitation of an empty field and the bug report; builds a new world when the window is turned |
| `world.js` | The fields, the drops read from them, the wall; `beyondWall` is the shape of the wall |
| `pace.js` | How many steps of the field a frame gets: the same pace on screens of any frame rate, fewer steps on a slow graphics card |
| `cell.js` | The wall around the drops: open beyond the window, squeezed, shaken |
| `hands.js` | Pointers: the nodes they create, the wells that carry drops, the pour that fills them, and the drop that a mouse points at |
| `slider.js` | The slider of the settings: a pill with its name, its value and its track |
| `report.js` | The address of a bug report with what the page knows about itself |
| `field/kernel.js`, `field/fft.js` | Reference of the scheme in plain arrays; run by the plane study and its test |
| `field/gpu.js` | The same scheme in WebGL 2, with the wall, the tilt, the wells, the pour, twisted nodes, the strengths that the settings change, and the block means for the tracker |
| `field/tracker.js` | Finds the drops in a density and follows them through time: charge, radius, shape, frequency, divisions and mergers |
| `view/camera.js` | The slanted camera: which part of the plane a window shows, and the two ways between window and plane |
| `view/renderer.js` | The picture: density, phase and change, the smooth relief of the bodies, then the window |
| `sound/synth.js` | Web Audio voices of the drops and the short notes of divisions and mergers |
| `data/field.json` | Model, grid, the preferred node, circular nodes by charge and the profiles that are planted |

`data/field.json` is written by
`npm run case:level-0:two-dimensions:drops` from the declaration of the plane
study. Sizes are charges in units of the charge of the node of least energy per
charge.

## Limits

- The page needs WebGL 2 with floating-point render targets. Without them it
  shows a short note and the links to the other pages.
- The number of steps in a frame follows the speed of the graphics card, so a
  slow card runs the same field more slowly. The wall, the tweezers and the
  filling work in the time of the field and slow down with it; a node is
  created also while the field stands still.
- A window of more pixels than the page draws at full sharpness is drawn
  coarser.
- The long side of the grid lies along the long side of the window. When the
  window is turned onto its other side, the grid is laid anew and the field
  starts over empty.
- The wall follows the edge of the window, so a window that is made smaller
  presses the drops together like the slider does.
- The frequency of a drop is read from block means while the drop moves and
  breathes, so the pitch wavers around the frequency of the circular node.
- Charge that leaves a drop as small waves is not counted to any drop, and
  waves fast enough to climb the wall are lost behind it.
- The drops are counted by their charge. The filled state that spreads at a
  strong Bond carries almost none, so its bodies are not counted as drops.
- The tilt has one direction, from side to side of the window.

`test/apps/drops.test.mjs` checks the tracker, the cell, the camera, the pace,
the sliders, the bug report and the page data against the study; `test/cases/level-0-two-dimensions.test.mjs`
checks the kernel. The step on the graphics card is compared with the kernel
in a browser by hand, not by an automated test.
