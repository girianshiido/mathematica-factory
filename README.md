# Mathematica Factory

[Play on GitHub Pages](https://girianshiido.github.io/mathematica-factory/)

A browser game about building production lines. Turn a handful of raw materials into a continuous stream of mathematical objects. The first workshop is nearly complete. Fill the missing conveyor tile to send your first batch of fives to the depot.

## Game modes

Open **Campaign** to choose any of the 25 orders, enter the sandbox, play the daily challenge, compare efficiency scores or create an order. Each layout is stored in this browser on this device. Changing the layout flushes the conveyors and restarts an unfinished batch. The best completed machine count is retained.

- Integers include Euclidean quotient and remainder.
- Rationals use exact reduced fractions.
- Complex numbers support a shared square-root factor. Division by an irrational modulus, conjugation, multiplication and comparison are exact. Addition and subtraction require a common radical up to rational scaling. Nonzero angles travel as symbolic results.
- Polynomials use rational coefficients, with formal differentiation and composition up to degree 16.
- Matrices are 2 × 2 over the rationals. Combine elementary matrices or pack two rows with Assemble. A scalar added to a matrix denotes a multiple of the identity.
  Tap a matrix in the order or inspector to enlarge it. Belts show the coefficients when they fit and a small grid otherwise. The order editor accepts fractions in a 2 × 2 input grid.

The engine uses BigInt with up to 48 digits per reduced numerator or denominator. Source lines emit every three ticks. An unavailable output blocks a machine until the downstream tile accepts its item. A batch counts only items matching the exact target or order predicate.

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
| Remove | X or right-click |
| Pause | Space |
| Undo / redo | Ctrl or Command + Z / Shift + Z |

Feed the sides of each machine other than its outlet. Tap a machine to check A and B or swap them. The last campaign order needs two independent feeds to the same depot. Splitters copy items arriving at the rear to connected front and side outlets. Use a register to start a feedback loop with a seed value. The Program machine applies up to four unary operations.

## Install and update

Choose **Install** to launch the browser prompt or see platform instructions. The app caches its files after a successful online visit. **Update** checks the service worker and applies a waiting version after saving the current layout. The button highlights when a newer build is waiting.

## Development

Use Node.js 22 or later. Run `npm ci`, `npm test` and `npm run build`. Serve the repository root over localhost or HTTPS. GitHub Pages serves the root of `main`. Commit the rebuilt `app.js` and bump the version in both `src/main.ts` and `sw.js` for a release.

The tests cover exact arithmetic, matrix identities, polynomial evaluation, every campaign order on a wired factory layout, splitter behavior, feedback and programmable machines.

Space Grotesk and IBM Plex Mono are distributed under their respective SIL Open Font Licenses included in this repository.

