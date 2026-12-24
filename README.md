# Mathematica Factory

[Play on GitHub Pages](https://girianshiido.github.io/mathematica-factory/)

A browser game about building production lines. Turn a handful of raw materials into a continuous stream of mathematical objects. The first workshop is nearly complete. Fill the missing conveyor tile to send your first batch of fives to the depot.

## Game modes

Choose **New Game** to create a named local save, **Load Game** to resume or manage saved games, or **Continue** to open the most recent one. Existing 1.x saves appear under Original factory. Each game is stored in this browser on this device. Choose Save & quit from the factory map to return to the title.

The campaign includes 224 orders in seven branches plus 32 Input Lab challenges. Finish the first eight orders of a branch in sequence to unlock the next branch, free choice of orders 9–24 and the first expansion. Orders 25–32 expand a plant from two depots to twelve in sequence. Previously started orders remain playable. Opening a new expansion copies the preceding completed layout where space permits. You can also import previously completed lines. Each depot needs its full batch on the same layout. Changing the layout flushes the conveyors and restarts unfinished batches. Loading an industrial or sequence order also restarts its batch.

One star rewards completion, two reward a build within 125% of the machine target rounded up, and three reward meeting the target. Belts, crossings and fixed stations are free. The best machine count is retained. Sandbox, Daily challenge and the order editor remain available from the factory map.

- Integers include Euclidean quotient and remainder.
- Rationals use exact reduced fractions.
- Complex numbers support a shared square-root factor. Division by an irrational modulus, conjugation, multiplication and comparison are exact. Addition and subtraction require a common radical up to rational scaling. Nonzero angles travel as symbolic results.
- Polynomials use rational coefficients, with formal differentiation and composition up to degree 16.
- Matrices are 2 × 2 over the rationals. Combine elementary matrices or pack two rows with Assemble. A scalar added to a matrix denotes a multiple of the identity.
  Tap a matrix in the order or inspector to enlarge it. Belts show the coefficients when they fit and a small grid otherwise. The order editor accepts fractions in a 2 × 2 input grid.

- Sequences use the first twelve consecutive outputs of a production line. Difference computes forward differences. Recurrence starts with 0 and 1 and takes two multipliers for the last two terms. Tap View sequence for the full list.

- Functions support finite sums of polynomials times exp(kX), with rational coefficients, degree up to 16, integer rates from −32 to 32 and up to 64 terms. Exponential takes kX, Integral starts at zero and At zero evaluates the initial value. Compose accepts kX as the inner argument for exponential sums. The depot checks differential equations and initial values symbolically. The preview graph samples the curve only for display.

## Hint credits

Tap the light bulb to view the goal and three-star target for free. **Hint** gives a mathematical lead for 1 credit. **Advanced hint** gives a construction method for 2 credits. You can choose either directly. The game asks for confirmation before spending credits. Each purchase stays unlocked for that order across all its depots, even after a reset. Hints never reduce your stars.

Each save starts with 5 credits. Earn 1 for every 5 different orders completed, 1 for every 10 stars, 1 per daily challenge won, 2 for each additional world unlocked and 5 for finishing all 32 orders in a world. Campaign and Input Lab orders both count. Only the best rating for each order and the first win on each daily challenge count.

Open the credit counter to see the breakdown. Existing saves automatically receive credit for all results still stored in that browser.

## Input Lab

Open **Factory map → Input Lab** or use the shortcut in Integers. Blue stations are fixed, free and send ten numbers each. For Last digit, deliver the units digit of each X to depot 1. Paired orders require matching rows from both inputs. Parallel outputs can arrive at different times. Each depot checks its own rows in order. A bad delivery stops the batch. Tap a station or **Batch log** to see expected and actual results. **Retry** replays the same batch. **New batch** resamples the random cases, keeping the layout and best score. Editing the layout restarts the batch.

Choose any section immediately. Each challenge has two optional hints, a saved record and a three-star machine target. Open **Batch log** to see the full rules and input bounds for free. On orders 14–32, **Fast-forward batch** advances the running factory until the first error, a win or a time limit. Press pause to stop early.

| Lab | Section | Challenges |
| --- | --- | --- |
| 01–12 | Basics | Digit extraction, Euclidean division, routing to two depots |
| 13–17 | Number theory | GCD, lowest terms, simultaneous congruences, primality, trailing zeros of binomial coefficients |
| 18–22 | Decisions | Sort signed pairs, round ties to even, iterate Collatz, minimize postage, solve the Josephus problem |
| 23–27 | Digits & roots | Count set bits, find the next palindrome, perform a Kaprekar step, extract the integer square root, invert Cantor pairing |
| 28–32 | Streams | Count inversions, sum squared gaps, track signed area, sum squared parallelogram areas, track triangles |

In **Streams**, send an updated answer after each row, including the first one. Each batch starts with empty accumulators. In **Triangle census**, for instance, the last answer includes all 120 triples of the ten points. Repeated coordinates still represent different rows.

Choose **Crossing** from the machine library to run two straight belts through one tile. Rotate until both arrows point along the intended routes. A jam on one lane leaves the other lane running.

The engine uses BigInt with up to 48 digits per reduced numerator or denominator. Campaign sources initially emit every three ticks, then every two ticks after eight completed orders and every tick after 24. An unavailable output blocks a machine until the downstream tile accepts its item. A batch counts only items matching the exact target or order predicate.

## Controls

| Action | Mouse, keyboard and touch |
| --- | --- |
| Choose a source | S, then select an item and tap a free tile |
| Lay belts | B, then drag from an outlet to a machine |
| Inspect or change a machine | Tap it |
| Pan the map | Move tool (V) or Shift-drag |
| Zoom the floor | Pinch, scroll, or use the plus and minus controls |
| Fit the whole line | 0 or the frame icon |
| Rotate output | R |
| Machine library | E |
| Copy a block | C or the copy icon, drag a rectangle or tap two corners, then tap a free destination. Use C to finish. |
| Remove | X or right-click |
| Pause | Space |
| Undo / redo | Ctrl or Command + Z / Shift + Z |

Feed the sides of each machine other than its outlet. Tap a machine to check A and B or swap them. The fifth matrix order needs two independent feeds to the same depot. Splitters copy items arriving at the rear to connected front and side outlets. Use a register to start a feedback loop with a seed value. The Program machine applies up to four unary operations.

## Install and update

Choose **Install** to launch the browser prompt or see platform instructions. The app caches its files after a successful online visit. **Update** checks the service worker and applies a waiting version after saving the current layout. The button highlights when a newer build is waiting.

## Development

Use Node.js 22 or later. Run `npm ci`, `npm test` and `npm run build`. Serve the repository root over localhost or HTTPS. GitHub Pages serves the root of `main`. Commit the rebuilt `app.js` and bump the version in both `src/main.ts` and `sw.js` for a release.

The tests cover exact arithmetic, matrix identities, polynomial evaluation, every campaign order on a wired factory layout, splitter behavior, feedback and programmable machines. Input Lab tests use real belts, splitters and crossings to verify all 78 GCD pairs, all 5,266 cases for Lab 14–27 and a suite of 1,049 stream batches including all 1,024 binary histories. Machine targets come from working layouts and may be improved.

Space Grotesk and IBM Plex Mono are distributed under their respective SIL Open Font Licenses included in this repository.

