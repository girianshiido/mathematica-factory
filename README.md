# Algebelt

*Factories for the Working Mathematician*

[Play on GitHub Pages](https://girianshiido.github.io/mathematica-factory/)

A browser game about building production lines. Turn a handful of raw materials into a continuous stream of mathematical objects. The first workshop is nearly complete. Fill the missing conveyor tile to send your first batch of fives to the depot.

## Game modes

Choose **New Game** to create a named local save, **Load Game** to resume or manage saved games, or **Continue** to open the most recent one. Existing 1.x saves appear under Original factory. Each game is stored in this browser on this device. Choose Save & quit from the factory map to return to the title.

## Save management

Version 3.4 uses an IndexedDB database instead of the former localStorage-only store. On first launch the browser copies the existing save records in one transaction, retaining the original legacy records as a recovery copy. The database is authoritative afterward; the old records are never automatically imported a second time. A save commits the workshop and profile index together. Saves are cached in memory while writing, and conflicting writes from another tab are rejected instead of silently overwriting newer progress. If writing fails, the game displays a persistent warning and lets you export your in-memory progress.

Open **Load Game** from the title, or **Saved games** in Factory map or Settings. Choose **Manage** beside a profile to resume, rename, duplicate, export or delete it. **Export backup** produces a portable JSON file containing that profile’s saved layouts, best factories, stars, daily records, hint purchases, probes and camera positions. **Import backup** validates the file and always creates a new profile; it never replaces another game. **Duplicate game** creates an independent local copy without a file. Deleting a profile also removes its retained legacy records when the deletion commits. **Protect local saves**, where the browser supports the request, asks for persistent storage. The browser may decline.

Autosave does not synchronize devices or protect against deliberate browser-data deletion. Keep exported backups somewhere safe, especially before clearing site data or changing devices. IndexedDB is normally much larger than localStorage, but remains subject to browser quotas and eviction. Browsers without IndexedDB use limited local storage if available. If a previously migrated database cannot open, the game prevents editing the stale legacy copy and asks you to retry. Update waits for pending saves to commit; if that fails, export a backup before reloading. The 64 MB import limit protects mobile devices from oversized files.

The campaign includes 224 orders in seven branches, the current Input Lab, 11 Industrial Contracts and 12 Logistics Lab contracts. Finish the first eight foundations in sequence, then commission the industrial checkpoint (pilot 1 in the five core worlds, foundry 1 in Sequences and Functions) to unlock the next world. The mathematical mastery orders are optional. The first core pilot also unlocks the independent large foundry. Orders 25–32 expand a plant from two depots to twelve in sequence. In the five core worlds, these are now continuous foundries (see Foundries 4.6 below). Previously started current orders remain playable. Opening a new expansion copies the preceding archived best successful layout where space permits. You can also import previously completed lines. Legacy layouts without archived successful plans are explicitly marked unverified. Each finite-batch campaign depot needs its full batch on the same layout; the revised foundries require certified continuous rates. Changing the layout flushes the conveyors and restarts unfinished batches. Loading an industrial or sequence order also restarts its batch, as does loading an unfinished factory containing stateful machines such as a register or accumulator.

In the original **Foundry 1**, the goal was twelve 16s to D1 and twelve 36s to D2. Revised foundries instead carry forward a sustained production network. The two lines can run at different speeds. The depot selector opens **Production lines**. Select a depot to zoom in or choose **Show all depots**. The eight expansions have 2, 3, 4, 5, 6, 8, 10 and 12 depots respectively. New expansion depots are placed every 12 tiles in every domain. Existing builds keep their original positions. You may move depots and input stations, without changing their identity or machine cost. New expansions preserve existing depot locations and place the next depot near the last one if space permits.

One star rewards completion. Three stars require matching or beating the machine count of a tested factory. Two stars allow 125% of that count, rounded up. Industrial orders also accept the sum of optimized independent lines for two stars if that allowance is higher. For example, Foundry 8 accepts 135 machines for two stars and 76 for three across all twelve depots. Belts, crossings and fixed stations are free. Every source you place, splitter and processor counts once.

Version 3.1 reevaluates all local profiles at startup using the best recorded machine counts, even during an unfinished replay. An early save with a win and no recorded cost keeps one star until the next successful run. Earned hint credits remain available and star milestones pay only once. Layouts, purchased hints and level access stay intact. The calendar scores the current challenge for each date.

Sandbox, Daily challenge and the order editor remain available from the factory map.

- Integers include Euclidean quotient and remainder.
- Rationals use exact reduced fractions.
- Complex numbers support a shared square-root factor. Division by an irrational modulus, conjugation, multiplication and comparison are exact. Addition and subtraction require a common radical up to rational scaling. Nonzero angles travel as symbolic results.
- Polynomials use rational coefficients, with formal differentiation and composition up to degree 16.
- Matrices are 2 × 2 over the rationals. Combine elementary matrices or pack two rows with Assemble. A scalar added to a matrix denotes a multiple of the identity.
  Tap a matrix in the order or inspector to enlarge it. Belts show the coefficients when they fit and a small grid otherwise. The order editor accepts fractions in a 2 × 2 input grid.

- Campaign sequences use the first twelve consecutive outputs of a production line. Difference computes forward differences. Recurrence starts with 0 and 1 and takes two multipliers for the last two terms. Tap View sequence for the full list.

- Functions support finite sums of polynomials times exp(kX), with rational coefficients, degree up to 16, integer rates from −32 to 32 and up to 64 terms. Exponential takes kX, Integral starts at zero and At zero evaluates the initial value. Compose accepts kX as the inner argument for exponential sums. The depot checks differential equations and initial values symbolically. The preview graph samples the curve only for display.

## Daily calendar

**Factory map → Daily calendar** opens today's order. The calendar retains previous dates on which you committed a construction edit; untouched past dates are locked. Month arrows skip months without playable dates. A dot marks an attempt and a check marks a win. The selected day shows the objective, two- and three-star limits, best cost and stars. **Resume** reopens an unfinished line. **Replay** starts a fresh batch with your layout and record intact. Reset the floor in Settings to start from scratch. Continue on the title screen restores the exact date you were playing if it remains accessible.

Each eight-day block visits all seven campaign domains and Input Lab. Everyone playing the same civil date gets the same goal and Lab inputs, including offline. The calendar contains 480 orders per campaign domain plus the 60 non-tutorial Lab challenges. Campaign goals repeat after 3,840 days. Lab rules rotate after 60 Lab appearances, at least 473 days apart. Each sequence asks for ten consecutive terms. Difficulty estimates build complexity from a tested machine budget. You may find a cheaper construction.

Only the current challenge for each date is playable. Every four distinct new daily victories earn one hint credit, and every ten earn one research point; earlier awarded credits and research income are retained. Calendar results are local to the current save and do not advance the campaign.

## Hint credits

Tap the light bulb to view the goal and both machine limits for free. **Hint** gives a mathematical lead for 1 credit. **Advanced hint** gives a construction method for 2 credits. You can choose either directly. The game asks for confirmation before spending credits. Each purchase stays unlocked for that order across all its depots, even after a reset. Hints never reduce your stars.

Each new save starts with 3 credits. Earn 1 for every 10 different orders completed, 1 for every 30 stars, 1 for every 4 distinct daily victories, 1 for every 2 Industrial Frontier phases, 1 for each additional world unlocked and 3 for finishing all 32 orders in a world. Campaign and Input Lab orders both count. Only the best rating for each order and the first win on each daily challenge count.

Open the credit counter to see the breakdown. Existing saves retain the grants and purchases accumulated at the previous rates. The new milestones count progress from the first opening of that save under 6.3.8; old awards are never repeated.

## Input Lab

Open **Factory map → Input Lab** or use the shortcut in Integers. Choose **Integer Lab** (64 challenges), **Object Lab** (32 challenges) or **Routing Lab** (8 challenges). Choose any section immediately, even before unlocking its campaign world. Each challenge has two optional hints, a saved record and a three-star machine target. Eight retired warm-ups are excluded from the available orders and completion count.

| Lab | Section | Challenges |
| --- | --- | --- |
| 01–04 | Basics | Digit extraction, rounding up, splitting time, quotient and remainder |
| 05–16 | Arithmetic | Digital roots, divisors, GCD, LCM, congruences, primality, factorials and binomial coefficients |
| 17–28 | Binary Logic | AND, OR, XOR, NAND, bit counts, Hamming distance, Gray code and interleaving with integer machines |
| 29–40 | Algorithms | Signed comparisons, rounding ties to even, change-making, palindromes, square roots and Cantor pairing |
| 41–48 | Streams | Inversions, local peaks, sliding variance, signed area and triangle counts |
| 49–60 | Mystery Lab | Infer twelve rules from examples and your own experiments |
| 61–64 | Mystery Streams | Infer four rules that depend on the input history |
| 65–72 | Rationals | Harmonic mean, Newton step, floor and fraction, clamping, hyperbolic addition and reciprocal secant |
| 73–80 | Complex numbers | Normalization, dot product and area, reflection, orthogonal decomposition, Cayley map and circle inversion |
| 81–88 | Polynomials | Wronskian, Taylor remainder, parity, finite difference, discriminant, composition commutator, double roots and tangent |
| 89–96 | Matrices | Adjugate, commutator, symmetric/skew parts, spectral discriminant, change of basis, rank-one projector, Frobenius inner product and Cayley transform |

**Object Lab (4.1).** The blue terminals send full mathematical values, not integer encodings. Each domain grants its conventional machines and all the engineering control machines. The green raw X source remains the formal indeterminate on polynomial levels, distinct from the blue inputs P, Q carrying polynomials. Batch log displays every exact input, requested result and received result in separate cards; matrices have proper brackets and magnification. Expand **Input banks** to inspect the finite domain. The ten practice rows sample admissible cases; independent certification tests every allowed value or pair, with no approximations. The 32 new orders cover 5,784 admissible cases and all have a physically wired, independently certified reference factory, which sets the three-star budget. These budgets are constructive upper bounds, not proofs of optimality. The original 64 order numbers, archived exercises, saved results, hint credits and the deterministic daily-calendar schedule are unchanged. Object Lab orders are also reachable directly from their campaign branch.

**Practice batches.** Blue input stations are mandatory, movable and free, and send ten numbers or mathematical objects each. Paired orders require matching rows from both inputs. Parallel outputs can arrive at different times. Each depot checks its own rows in order. A bad delivery stops the batch. Tap a station and choose **Batch log** to see expected and actual results. **Retry** replays the same batch. **New batch** resamples the random cases, keeping the layout and best score. Editing the layout restarts the batch. **Fast-forward batch** advances the simulation until an error, completion of practice or a time limit. Press pause to stop early.

**Independent validation.** Passing practice starts a separate simulation of the same layout, before recording a new result. All declared finite independent domains are exhausted in a shuffled order (including all 78 GCD pairs); older single-input exercises are tested over 0–999 and older large paired domains use 320 additional boundary and random cases. Stream orders are tested against independent histories of the prescribed length, with resets, extremes, repeats, alternating values and shuffled coverage; binary streams also cover every six-bit prefix. Mystery puzzles use a separate test ordering or additional 24-row histories. Tests run in short time slices and can be paused. A failure shows a counterexample (mystery tests omit the expected answer). The validator also checks for surplus deliveries during a bounded drain period after the last row. A stalled or excessively slow run may time out. Legacy stars and credits are retained; new attempts must pass certification.

**Streams.** Send an updated answer after each row, including the first one. Each batch starts with empty accumulators. Lag returns the previous value, starting at zero. In **Triangle census**, the last answer includes all 120 triples of the ten points. Repeated coordinates still represent different rows.

**Black boxes.** Open **Ask the box** to examine six examples and choose up to five free probes per puzzle. Each probe in Mystery Streams accepts a sequence of one to six digits separated by spaces and starts with empty memory. Duplicate or invalid probes cost nothing. Your probes stay in the save, even after resetting the floor. Choose **Test factory** to check every possible input in shuffled order for Mystery Lab or a hidden sequence of 24 values for Mystery Streams.

Choose **Crossing** from the machine library to run two straight belts through one tile. Rotate until both arrows point along the intended routes. A jam on one lane leaves the other lane running.

The engine uses BigInt with up to 48 digits per reduced numerator or denominator. Campaign sources initially emit every three ticks, then every two ticks after eight completed orders and every tick after 24. An unavailable output blocks a machine until the downstream tile accepts its item. Ordinary orders require consecutive correct deliveries to each depot. A wrong shipment resets that depot’s streak. Manually restarting an accumulator restarts the entire scored batch.

## Production engineering (4.0)

Choose **Machine library → Control & logistics**. These machines each count as one machine for the existing three-star score. Their port descriptions refer to a right-facing machine; rotating the machine rotates those ports. The inspector names the actual sides.

| Machine | Behavior |
| --- | --- |
| Comparator | Two inputs; exact equality or inequality for all supported objects, and <, ≤, >, ≥ for rational scalars. Returns 0 or 1. Tap the mode button to cycle. |
| Selector | A at top, B at rear, C at bottom. Consumes all three items. Outputs A if C=1, B if C=0. |
| Switch | Data at rear and C at top. Sends data forward if C=1 or clockwise (down) if C=0. An unconnected selected outlet blocks; no copy is emitted on the other outlet. |
| Merger | Accepts one, two or three incoming lines, selecting a ready input in round-robin order. Does not wait for empty inputs. |
| Buffer | FIFO queue with 4, 8, 16 or 32 internal slots; absorbs bursts and preserves order. Its ordinary input/output ports add their usual staging slots. |
| Delay | FIFO pipeline with an extra 1, 2, 4 or 8 simulation ticks per item. Backpressure may increase the delay. |
| Counter | Emits the number of items consumed since the last factory reset, starting with 1. |

Selector and Switch require an exact Boolean condition, 0 or 1. Data and control remain row-tagged in Input Lab. Routing that reorders rows or combines distinct rows fails validation. Merger arbitration and machine queues reset whenever the floor restarts.

**Engineering licences.** Four campaign wins unlock Comparator and Merger; eight unlock Selector and Switch; sixteen unlock Buffer, Delay and Counter. Buffer capacity increases from 4/8 to 16 at 24 campaign wins, and to 32 at 32 wins. These licences are retroactive; existing source speed upgrades and completion rewards remain in effect. Daily orders, Input Lab, the custom editor and Sandbox grant all baseline control machines and capacities so their results are independent of campaign progress.

**Production report.** Tap the rate / machine panel (or use Settings or Order complete). Compact records track the fewest occupied tiles in a verified successful layout. The compact distinction requires at most twice the three-star machine target plus the fixed stations, independent of stars.

On continuous orders, **Run benchmark** copies the current floor into an independent simulator with standardized sources emitting once every three ticks, regardless of campaign upgrades. One ordinary line can earn Bronze; reaching Silver or Gold generally calls for greater parallel capacity and Mergers. This makes industrial distinctions comparable across saves and genuinely distinct from minimizing machine count. It warms up for at least 60 ticks (or twice the occupied cells plus 30, if longer), then measures 180 ticks. Each depot must deliver at least a complete order-sized batch, with no rejected shipments anywhere in the test. The slowest depot determines the Speed distinction: Bronze (60 accepted items, about 57/min), Silver (120, about 114/min), Gold (180, about 171/min). Campaign targets increase from Bronze through Silver to Gold on later expansions; daily targets use the difficulty rating. A reliable benchmark is a bounded production test, not a proof of indefinite correctness. Sequence orders use their existing finite-term check; Input Lab uses independent certification instead.

Version 4.0.1 replaces the initial full-source-speed protocol. Any initial untagged result is retained as a restorable layout until the first qualified standard-speed benchmark, but is no longer ranked. The best benchmark is archived separately from the lowest-machine factory and can be restored or exported with the save. Ties prefer greater total throughput, then fewer machines and occupied tiles. The benchmark does not mark the ordinary mission complete or alter its three-star record. No stars or hint credits are removed from existing saves. Existing thresholds remain valid upper bounds from the previous tested constructions; the new control machines create further optimization opportunities.

## Controls

| Action | Mouse, keyboard and touch |
| --- | --- |
| Choose a source | S, then select an item and tap a free tile |
| Lay belts | B, then drag from an outlet to a machine |
| Inspect or change a machine | Tap it |
| Move an element | Hold a machine, belt, depot or input for about half a second, then drag to an empty tile and release. Alternatively, inspect it and select Move (G), then tap an empty tile. |
| Pan the map | Hand tool (V), Shift-drag, or arrow keys (hold for continuous movement) |
| Zoom the floor | Pinch, scroll, or use the plus and minus controls |
| Fit the whole line | 0 or the frame icon |
| Minimap | N or Minimap button; tap or drag to recenter without changing magnification. Tap a numbered depot marker to select its order. |
| Rotate output | R |
| Machine library | E |
| Copy a block | C or the copy icon, drag a rectangle or tap two corners, then tap a free destination. Use C to finish. |
| Move a block | T or the four-arrow icon, drag a rectangle or tap two corners, then tap the new top-left tile. Includes mandatory stations. Overlap with the original area is allowed. |
| Remove | X or right-click |
| Pause | Space |
| Undo / redo | Ctrl or Command + Z / Shift + Z |

The minimap shows the whole constructed factory, orange processors, green sources, blue inputs, yellow depots, grey belts and red fault indicators. The green rectangle shows the current camera view. It expands automatically on larger screens or large/industrial floors and can always be collapsed. Settings cycles between Auto, Expanded and Collapsed. Each order remembers its camera center and magnification; rotating the device preserves that view.

A short drag keeps the usual belt drawing or camera behavior. To cancel a relocation, tap its banner, press Escape or select another tool. Undo restores the previous layout. Clear floor retains the mandatory stations at their current positions; Reset floor restores the original defaults. Mandatory stations cannot be removed or copied. Moving a station, machine or block restarts the batch and preserves the best score. An invalid destination changes nothing. Undo restores the entire block in one step.

**Best factory.** Each successful result archives its lowest-cost verified factory (ties prefer fewer occupied tiles) separately from the active floor. Restore it from Settings, order details or the completion panel. Restoration is undoable and starts a fresh batch. The archive is compact and does not duplicate the active layout when identical. The older numerical record is retained even if its original layout cannot be recovered; subsequent successes archive a real working layout.

Feed the sides of each machine other than its outlet. Tap a machine to check A and B or swap them. The original fifth matrix order (in Original saved orders) needs two independent feeds to the same depot. Splitters copy items arriving at the rear to connected front and side outlets. Use a register to start a feedback loop with a seed value. The Program machine applies up to four unary operations.

## Install and update

Choose **Install** to launch the browser prompt or see platform instructions. The app caches its files after a successful online visit. **Update** checks the service worker and applies a waiting version after saving the current layout. The button highlights when a newer build is waiting.

## Development

Use Node.js 22 or later. Run `npm ci`, `npm test` and `npm run build`. Serve the repository root over localhost or HTTPS. GitHub Pages serves the root of `main`. Commit the rebuilt `app.js` and bump the version in both `src/main.ts` and `sw.js` for a release.

The tests cover exact arithmetic, matrix identities, polynomial evaluation, every campaign order on a wired factory layout, splitter behavior, feedback and programmable machines. Input Lab tests use real belts, splitters and crossings to verify all 78 GCD pairs, 10,686 individual cases for advanced layouts and 1,058 stream batches including all 1,024 binary histories. The release validation tests run every one of the 72 integer Lab and archive reference circuits through the independent certification suites at the slowest source cadence. The 32 Object Lab factories pass every admissible case (5,784 total) at both standard and fastest source cadence, plus practice batches at all three cadences; the suite also tests repeated object provenance. Control tests cover orientation, conditional routing, exact comparisons, fair merging, FIFO delay and backpressure, Input Lab provenance, speed ranking, backup validation and restoration. Storage tests cover fallback writes, rollback, stale-tab conflicts, validation of imported backups, map coordinates and rotation. Machine targets come from working layouts and may be improved.

Daily tests cover the full 3,840-day cycle and exercise the reference circuits in the simulator. Object Lab is an additional campaign branch within Input Lab, not a change to the original daily deck. The frozen parameter choices in `src/daily-index.ts` are generated by `build-daily.ts`. Preserve them when updating the game so earlier dates retain their objectives.

Space Grotesk and IBM Plex Mono are distributed under their respective SIL Open Font Licenses included in this repository.

To rebuild machine targets after editing orders, run `npx esbuild build-scores.ts --platform=node --bundle --outfile=.test.cjs && node .test.cjs` before testing and building. This generates `src/budgets.ts` offline. The search compares arithmetic decompositions, programmable operations and shared intermediate products with real splitters. Each reference factory must fit within 2,500 cells and deliver its batches in the game simulator. The targets are achievable upper bounds on minimum cost. The bounded search does not establish global optimality.

To regenerate Object Lab machine targets after editing typed orders, bundle and run `build-object-pars.ts` with esbuild for Node. Each candidate is independently simulated on all admissible rows before its machine count can set a target.

## Industrial Contracts (4.2)

From **Factory map → Industrial Contracts**, open two dedicated projects in each of the five core mathematical domains. Complete the eight foundations of a domain to unlock its six-depot project; pass it to unlock its 12-depot megafactory. Certifying all five first projects unlocks the 15-depot Grand Industrial Exchange, with mixed integer, rational, complex, polynomial and matrix departments. These projects have new independent save slots; campaign orders, daily challenges, laboratories and old records are unchanged.

Each department has three related but distinct exact cargo targets and a sustained minimum rate: 20, 40 or 60 deliveries per 60 simulation ticks (approximately 57, 114 or 171 items/min). Source cadence is always three ticks in this mode, regardless of campaign upgrades. All control/logistics machines are available. Feed multiple raw sources into Mergers to increase the speed of common subassemblies, use Splitters to share intermediates among depots, or build parallel circuits and merge finished products.

Tap **Commission** to open the production dashboard: live versus required rates per depot, current bottlenecks, rejected shipments, and buttons to locate each depot or view the entire site. Tap **Commission factory** to test a snapshot of the current layout without altering its simulation. Acyclic layouts warm up according to their longest connected path, including delay machines; feedback layouts use the conservative tile-count warm-up. The test checks the same three successive 60-tick windows for every depot, plus zero rejected shipments throughout warm-up and measurement. Overproduction at one depot or in one window never makes up for underproduction elsewhere. Only a passing commissioning test completes the contract. Speed settings do not affect measured rates.

Star targets are machine counts of physically wired, tested reference factories, with competing shared high-rate or parallel designs where feasible. They are constructive benchmarks, not certified global minima. Two stars allow 125% of that count. Best machine-count plans and qualified production records (including the three measurement windows) are archived separately. The construction limit is now 7,000 occupied tiles; free belts and crossings still do not count as machines. Use the existing block tools and movable depot groups to organize very large floors.

Run `npm test` to verify every contract with actual simulated conveyor plants, including failure when a depot or window misses its quota, rejection of wrong cargo, backup validation and unlock progression. To regenerate industrial pars offline: bundle `build-industrial.ts` with esbuild for Node and run with `--generate`.

## Industrial engineering (4.3)

**Blueprints.** Select **Copy block** (C), drag a rectangle or tap two corners, then choose **Save blueprint** and name the module. The Blueprint library (P) is available in the Factory map, machine library and Settings. Preview, rename, delete, rotate and repeatedly place reusable modules across orders. Depots and Input Lab stations are excluded; configuration and orientation are retained, but not cargo. A blueprint cannot bypass domain restrictions or machine licences. Occupied destinations never overwrite equipment; each copy is undoable. Up to 100 blueprints per saved game travel with its exported backup.

**Measured flow.** After benchmarking or commissioning, choose **Inspect measured flow**. The report measures transfers, activity, output held by back-pressure, missing input connections and faults across the actual 180-tick sample. Filter by machine issues, conveyors, or all tiles; for multi-depot orders isolate the upstream network of any depot (crossings maintain independent channels). Tap a row to inspect that tile, or enable the colored overlay. These are measurements of the tested snapshot, not inferred theoretical bottlenecks. Any construction edit or change of order invalidates the report.

**Engineering records.** Each industrial contract has three additional, independent distinctions: Compact (occupied tiles including conveyors), Supply efficiency (number of raw source machines) and Reserve capacity (one extra 20-delivery tier per eligible depot, up to 60 per window). All require valid commissioning, including zero rejected shipments; reserve quotas apply independently in each measurement window. The best compact, supply-efficient and reserve/throughput layouts are archived and can be restored separately. Existing certified factories count automatically toward the new targets; campaign stars and unlocks do not change.

Compact and supply targets match verified reference plants, not proven optima. Every boosted reserve contract was also simulated with a physical reference plant fitting the construction limit. Regenerate these targets with the bundled `build-industrial.ts` and `--engineering`. Tests exercise blueprint validation, independent crossing diagnostics, archival ranking and backup validation.

## Industrial Frontier (4.4)

From **Factory map → Industrial Frontier**, start a separate evolving industrial site available from the beginning of each saved game. Ten phases introduce two new customers each, progressively unlocking integers, rationals, complexes, polynomials and matrices. All former customers keep their exact products, and specified earlier quotas rise on expansion. The final phase has 20 simultaneous depots. Recipes share many intermediates across phases; no prescribed construction method is required.

Commission all active depots with the existing three-window, zero-rejection test. **Expand factory → Accept contracts** adds new depots in vacant space on the *same* floor, keeping all existing machinery, settings and depot coordinates. Expansion is explicit and requires a certified current layout. The working floor, active phase, phase history and archives are written together into the saved game. Undo does not cross a contract boundary, but archived checkpoints can be restored as a construction base for the current phase; any later required depots are automatically added. Active contracts and earned records never regress. Phase stars are tracked separately (30 possible), and first certification earns one hint credit, without changing ordinary campaign scores or source cadence. Hint purchases are phase-specific.

Each phase preserves its independently verified best machine-count, compact, supply-efficient and throughput layouts. Compact and source thresholds are constructive simulation benchmarks. Frontier reserve capacity raises only the two newest customers by one tier while retaining all existing quotas in all three windows. This avoids making reserve production an oversized independent duplication exercise. Blueprints, minimap, measured flow, depot relocation and backup import/export work on the persistent site.

Run the bundled `build-growth.ts --generate` to regenerate the constructive stage targets after changing recipes. Tests simulate every phase at base and reserve rates, verify that a previously complete site fails when newly introduced depots are unsupplied, verify exact persistence of old floor tiles and depot IDs, and check backups at every phase including the twenty-depot metropolis.

## Revised campaign (4.5)

75 contracts in the five core worlds have new mathematical objectives, while short discovery orders teach new machines. Most new contracts require simultaneous related shipments on a single factory floor; sharing intermediates is often more efficient than independent lines. Complex order 7 retains the reciprocal discovery; order 9 now asks for 3/10 + 11i/10. Each new three-star target is compiled from a physically wired, simulated reference factory (`build-revised.ts`), not asserted to be a proven minimum.

Revised orders use separate `revN` workshop keys. Only the latest objective appears in the world. Earlier records remain readable for earned unlocks, not for current medals. In 4.5, the laboratories, daily challenges, foundry expansions and industrial projects kept their existing objectives. Version 4.6 revises the core foundries separately. Exports include both editions.

## Foundries (4.6)

The eight campaign expansions (orders 25–32) in each of the five core worlds are now persistent, staged **continuous production** contracts. This replaces the 40 original finite-batch orders with 40 revised workshops. Each world grows from two customers to twelve (2, 3, 4, 5, 6, 8, 10, 12). Earlier customer products remain unchanged; selected earlier rates increase on every expansion. Each world has its own connected mathematical production network: integer reduction and binary packing, rational pressure control, complex signal interference, polynomial profiling, and noncommuting matrix assemblies and projections.

Open **Production lines → Commission factory**. Every depot must independently meet its quota in each of three consecutive 60-tick windows (twelve for circuits with memory or feedback), with zero rejections anywhere in the test. Sources emit once per three ticks, independently of campaign speed upgrades. All control/logistics machines are available. Faster streams require real production capacity rather than using the speed toggle. A passing test earns the regular campaign completion and machine-count stars, plus optional independent compact, supply-efficiency and reserve records. Reserve raises the newest customers by one rate tier while preserving every older quota. Targets are constructive physical simulation benchmarks, not proven optima.

After a successful commissioning, **Expand foundry** previews new products and increased quotas. **Accept contracts** opens the next campaign stage, copying the currently certified floor and keeping its machines, routes, settings and depot coordinates. Additional depots are placed in free space. Existing saved stages are resumed without overwriting them. You can also restore the previous certified checkpoint as an undoable construction base. Prior stages remain independently saved; campaign unlocks, stars and hint credits continue to count once per order. The original finite-batch foundries are no longer playable; their old certificates do not count for a revised contract. Sequences, functions, daily challenges, Industrial Contracts and Industrial Frontier are unchanged.

Run `build-foundries.ts --generate` (bundled for Node with esbuild) to regenerate all 40 machine, compact and supply targets from real base/reserve commissioning plants; temporary fixture layouts are stored in `/tmp`. The generator compares multiple shared-subexpression designs and throughput strategies. Run the bundled `foundry-tests.ts --foundries --full` for the complete reference-plan regression suite, or `--foundries --fixtures` to validate all previously generated fixtures directly. Standard `npm test` checks the invariants of all contracts, two actual complex foundries, archive migration and the commissioning rules.

## Technology (4.7)

Open **Factory map → Technology** to see a permanent research tree with two branches. The original source-speed milestones, control machine licences and Buffer capacity upgrades are still automatic and retroactive. Research points are a separate currency derived from unique completed orders, not from time spent playing: one point per four campaign orders, eight Input Lab orders, industrial contract, Frontier phase or five distinct daily orders. Original/revised editions count once, and replays never earn additional points. Existing saves receive their full historical points automatically. All purchases are tied to the profile, carried by its backup and retained across floors.

| Technology | Cost | Requirements | Capability |
| --- | ---: | --- | --- |
| Balanced distribution | 1 RP | 4 campaign wins | Distributor |
| Priority supply | 2 RP | 8 wins, Balanced distribution | Priority merger |
| Overflow management | 2 RP | 12 wins, Priority supply | Overflow valve |
| Underground transport | 3 RP | 16 wins, Balanced distribution | Tunnel entrance and exit |
| Modular construction | 2 RP | 8 wins, Balanced distribution | Blueprint arrays |

* **Distributor:** connect the rear input and up to three outlets. Items go to connected outlets in strict round-robin order (front, clockwise, counterclockwise), one item per destination, without copies. The next selected outlet may back-pressure the line. Unlike Splitter, the total rate remains bounded by its input.
* **Priority merger:** combine three independent streams, preferring rear, counterclockwise, then clockwise. A continuously full preferred input can intentionally starve the others; use ordinary Merger if fairness is required.
* **Overflow valve:** send cargo forward if the next slot is free, otherwise use the clockwise output. If neither outlet can receive the item, back-pressure the input. No item is discarded.
* **Underground transport:** place both endpoints facing the same direction, one to twelve tiles apart. The first intervening tunnel endpoint determines pairing; ordinary machinery above the tunnel does not interfere. An entrance never leaks cargo to a neighboring belt. The exit only accepts cargo from its paired entrance. Inspect either endpoint to show the connection and jump to its partner. Both endpoints count as occupied tiles but, from 5.2, not as machines; both participate in deterministic simulation, production diagnostics, blueprints, rotations and saves.
* **Modular construction:** save a blueprint, choose Place array and enter 1–8 rows and columns plus a 0–12 tile gap. A preview gives the occupied footprint and machine count before placing. Rotate the full array or paste it into free space in one action. Collisions and the construction limit reject the entire placement. Undo removes the whole stamp.

The new research tools are usable in campaign, foundries, Industrial Contracts and Industrial Frontier after research. All are available in Sandbox and custom orders for experimentation. Daily challenges retain their original equipment roster and unchanged score targets; From 4.7.1, Distributor is also available without research in every Input Lab order; from 5.1.1, the other researched technologies are available there too. The baseline control machines remain available there as before. No existing records or thresholds are reset; advanced equipment may improve future campaign/industrial records.

**Minimap:** Settings → Minimap offers Auto, Expanded, Collapsed and Off. Off hides the entire panel including its collapsed button and disables the shortcut until explicitly re-enabled. Previous collapsed preferences remain collapsed.

Run the bundled `research-tests.ts --research` to validate technology prerequisites and permissions, routing in each orientation, exact no-copy behavior, backpressure, tunnel pairing and diagnostics, atomic array placement, and backup validation. The same tests are included in `npm test`.


## Routing Lab (4.7.1)

Distributor is now available without research in every Input Lab order and in Sandbox. Open the machine library (four-square icon): its shortcut appears at the top whenever it is available. The new Routing Lab tab contains eight challenges about routing by stream position, independent prefix sums and processing complete blocks of two, three or four integers. Practice uses four complete blocks, with unused output positions marked by a dash. Certification tests independent histories, including repeated values and boundary cases, and checks the exact set of source rows contributing to each shipment; repeated equal values cannot substitute for one another. Surplus shipments are rejected during the bounded drain period. All eight orders have working physical reference layouts at their three-star targets, tested at two source cadences. They are appended after existing industrial slots: earlier layouts, orders, records and the daily deck remain unchanged. The targets are constructive, not proven optimal.

Run the bundled `routing-tests.ts --routing` to validate all eight reference circuits, permissions, provenance and backup compatibility.

## Optimization (4.8)

The offline synthesis engine now enumerates exact mathematical objects by weighted construction cost, using the operations available in each world (including up to four unary operations inside a Program). It combines these indices with algebraic residual searches and a bounded beam over shared multi-output graphs. Source equipment and every physical fan-out Splitter contribute to the cost. The search is deterministic and bounded; it is not an exhaustive proof of optimality over arbitrary temporal factories, feedback, or all possible algebraic expressions.

The five core worlds' 120 ordinary active orders and 2,400 daily-calendar objectives were examined. The new reference factories lower 25 ordinary and 305 daily machine targets (689 machines saved in aggregate). Each tightened target has a stored physical layout independently verified at cadences 1, 2 and 3. The 40 continuous foundries were also re-examined with shared-expression candidates and actual commissioning: six lower machine thresholds pass all customer quotas in three consecutive windows, without rejected deliveries. Compact and source thresholds are independently tightened only when a passing witness supports the improvement. The other targets, Lab, sequences, functions, original archived orders and daily calendar identities are unchanged. Existing best costs, completed orders, layouts, research and purchased hints remain; stars are recomputed against the new thresholds and already-earned hint-credit milestones are retained.

**Optimization report.** Open it from the completion dialog's Optimize button, Production report, or Settings. The report compares current machine count, verified personal best and reference target; sources, processors, logistics and free conveyors are distinguished. It identifies structurally disconnected equipment (including independent lanes at crossings and tunnels) and equal constant outputs in the acyclic portion of a fixed-object factory. Tap a machine to inspect it on the floor. Equal values are not automatically merged: shared production can lose throughput, and Input Lab/sequence provenance is not interchangeable. The report never edits the floor or reveals the reference circuit. Retry for a better record reopens the order without erasing its best score. Both paid hints are recalibrated for changed ordinary and daily contracts; advanced hints describe the actual working reference.

Reproduce the search with the bundled `build-optimization.ts --generate all`, `build-optimization-hints.ts` and `build-foundry-optimization.ts --search48`. Run the bundled `optimization-tests.ts --optimization-tests` to revalidate every tightened ordinary/daily reference and re-commission the improved foundries. The offline witness tables are not shipped in the PWA itself; only the targets and optional paid hints are bundled.

## Large factories (4.9)

The simulation keeps immutable neighbor and routing tables for each floor, reduces allocations on transport tiles, and reuses exact results of pure operations on identical constant inputs outside certified batches. Stateful machines and Input Lab provenance keep their existing semantics. The renderer indexes tiles and cargo spatially, caches a bounded set of machine and animated belt sprites, and reuses the minimap background until the floor changes. Dragging belts or erasing now previews the pending path and commits one undoable layout change on release; starting a pinch cancels the draft without restarting production.

* Tap the zoom percentage to open **Factory navigator**. Fit the whole floor, return to the last navigation view, zoom into the construction area, jump to a depot/input or exact coordinates, and keep up to 12 named viewpoints per workshop. The views persist with the working layout, including export/import.
* Tap the order title to collapse/expand the order panel. The compact panel keeps the title, delivery/rate count and progress bar visible. The preference is saved per game.
* **Graphics** in Settings offers Auto (cached sprites, adaptive overview detail), Full (original vector rendering at construction scales), and Economy (approximately 30 fps and earlier simplified rendering at distant zoom). Graphics choices do not affect production cadence, scores, mathematical precision, or certification.

Existing save data, archives, mission identities and scoring thresholds are unchanged. The new save fields are optional. The transport regression covers a 6,401-tile floor with 440 machines; spatial queries are checked against brute force, including negative coordinates and extreme zooms. The Node timing benchmark is illustrative and not a measurement on real iPhone hardware.

## Campaign 5.0 — Mathematical mastery and industrial progression

The five core worlds now have four eight-order sections. Foundations (1–8) unlock sequentially and unlock the next mathematical world. The first four orders retain their introductory role; the two useful complex-inversion puzzles also remain. **58** redesigned orders replace repetitive fixed targets with compound constructions, exact property constraints, paired shipments and simultaneous outputs. Mastery (9–16) is non-linear; four completions plus all eight foundations open the pilot plant.

**Pilot plants (17–24)** provide 40 new continuous-production stages in five distinct factories. Each expansion inherits the previous certified floor, including moved depots and routes. Some stages add customers, others increase quotas without adding any depot. Certification requires all customers to meet their quotas independently in three consecutive 60-tick windows, with zero rejections. The five schedules differ in their customers, dependencies and rate increases. The final pilot phase opens the large foundries (25–32), with earlier foundry access preserved for pre-5.0 profiles. The existing foundries, daily calendar, Input Lab, Frontier and other industrial modes are unchanged. Sequences and functions remain available as optional advanced mathematics.

Every replaced order has a new save key. Only the current edition is visible. Retired editions count solely toward previously earned unlocks and rewards; current stars depend on current objectives. All new machine thresholds are backed by physical simulations; they are constructive targets, not proofs of global optimality. The offline references are not included in the running PWA.

Generate the mathematical and industrial reference layouts with the bundled `build-campaign5.ts --generate50 --math` and `--generate50 --pilot`, then tighten them with `optimize-campaign5.ts --optimize50` (all bundled for Node using esbuild). The offline witness tables and generated target table are committed; `npm test` revalidates the 58 mathematical layouts at all three cadences and commissions all 40 pilot layouts, alongside prior regression tests and save compatibility checks.

## Congruence Lab (5.1)

Open **Input Lab → Routing Lab → Congruences**. Ten new orders (stable Lab slots 113–122, appended after the previous industrial and routing orders) use bounded variable integer inputs and simultaneous modular conditions. Seven classification orders route every item to one of two, three or four depots; one reconstructs an integer from two residues. Two sieves deliver only matching inputs and discard the others, including a zero-safe sieve in which zero is a valid solution.

Practice batches contain multiple classes and draw additional random inputs; full finite domains are independently certified. Sieves additionally certify all-reject, repeated-solution and mixed batches. Delivery checks enforce original row provenance, ordering within each depot, correct cargo and destination, and reject surplus deliveries during a bounded drain. For paired orders both source rows must contribute. All input stations must emit their complete batch before a selective order can finish. No earlier mission IDs, records, scores or hints are changed. Three-star targets have tested physical references, not proofs of global minimality.

The depot inspector also displays the expected value of a fixed multi-depot order. The existing *Reciprocal pair* requires 5/6 at D1 and 6/5 at D2.

Bundle `congruence-tests.ts` with esbuild for Node and run with `--congruences` to revalidate all ten physical references at two source cadences. The same tests are part of `npm test`.

## Engineering library (5.1.1)

All usable researched machines appear together in **Advanced logistics**, directly at the top of the Machine library (including Replace machine), in research-tree order. This list is generated from the technology definitions, not a set of hardcoded shortcuts. Control & logistics also lists every advanced machine with its availability and description. Input Lab grants Distributor for free and honors the saved game's other research unlocks, including blueprint arrays; Daily retains a fixed roster. No saved research, records or thresholds are reset.

**5.1.2:** Advanced logistics cards in the main Machine library now use the same icon, name and complete catalogue description as other machine cards. This automatically applies to every future research machine; availability rules are unchanged.

## Logistics Lab (5.2.0)

Open **Factory map → Logistics Lab**. Thirty-two new independent contracts in four groups (8 Distribution, 8 Priority, 8 Overflow, 8 Underground) append to the existing workshop slots 357–388. The first contract in each group is playable immediately; complete each subsequent contract in sequence. All advanced logistics are loaned in this mode, without altering purchased research in other modes. Logistics completions count toward hint and research rewards, at the same rate as Input Lab.

Fixed blue stations emit unique freight on deterministic availability schedules; depots accept at their own service schedules and specify permitted origins and minimum origin contributions. The whole plant must honor every depot rate, source-origin quota and minimum total freight in three consecutive 60-tick windows, with no fabricated, duplicated, transformed or wrong-origin shipments, including during warm-up. On bounded protected sites the fixed terminals cannot move and forbidden surfaces cannot be built on, even by paste or block move. Underground passages are still allowed beneath protected land. Walls also appear on the minimap.

Machine targets are costs of successfully commissioned physical reference layouts; tests replace the intended advanced machine class with a conventional alternative at the same location and verify that it fails for every contract. These constructive targets are not claimed to be universal global optima. The final distribution plant has 27 depots and 14 counted machines in the reference.

**Free tunnels.** Entrance and exit cost zero counted machines, but still occupy two tiles. Zero-machine solutions now earn stars, progression and saved records. Existing verified archived layouts are repriced from their actual tiles; historical records lacking an archived plan are preserved. No mission IDs or old score thresholds change. Previous exported saves import under the new pricing.

Run `python build-logistics.py` to generate fixed contract definitions and separate physical witnesses. The 32 tests run through `npm test` or bundle `logistics-tests.ts` with esbuild and pass `--logistics`.

## Logistics Lab — revised (5.3.0)

The active lab is a curated set of twelve contracts, three per technology,
rather than eight increasingly repetitive configurations. The former 32
contracts are no longer playable. Revised contracts append at
389–400; old scores never transfer to a different contract.

Each technology has one introductory task. The advanced tasks test parallel
arithmetic presses with limited processor throughput, serial-position routing,
a shared reserve pool, premium machining, multi-stage demand cascades, dynamic
thermal constraints, express delivery deadlines, and a mixed protected-site
factory. Every freight shipment has a unique identity and emission time;
arithmetic transformations may preserve identity, but duplicate deliveries,
unrelated cargo and wrong results are rejected, including during warm-up.
Multiple operating regimes commission the identical factory independently;
each regime must pass all three 60-tick measurement windows. Contract rules
display the exact schedules, rates, source requirements and processing limits.
Revised exported certificates are replayed on import.

Reference targets are verified physical constructions, not proofs of global
optimality. For all twelve contracts the direct substitution of the intended
technology with its standard counterpart fails commissioning. Generate the
data and separate reference layouts with `python build-logistics-revision.py`;
the full test suite checks both the archive and revised lab.

## Mathematical processors (5.4.0)

Two independent Mathematics technologies are available in the Technology tree:
**Constant processing** (8 campaign wins, 2 RP) and **Dual processing**
(12 campaign wins, 2 RP). The Constant Processor embeds one available raw
resource, not an arbitrary number; select the operation and operand order
in the inspector. The Dual Processor consumes A and B together, produces
quotient/remainder, sum/difference, or product/quotient, and requires both
physical result outlets. Backpressure on either branch eventually stalls
the machine. An invalid operation releases neither result. Both count as
one machine, and all calculations preserve exact arithmetic and row identity.

Both are available once researched in campaign, industrial and Input Lab
orders, and automatically in Sandbox and Logistics Lab. Daily challenges
retain a fixed machine roster. The regression suite checks 73 existing
contracts with cheaper real factories, including independent Input Lab
validation. Those references are engineering tests only: the game does
not disclose which contracts can benefit, and standard star thresholds are
unchanged.

The game exposes only the current level catalogue. Earlier daily, campaign,
Input Lab and Logistics Lab editions are no longer selectable. Current
scores are recomputed from current objectives. Older save data remains
readable for prior unlocks and earned credits, without transferring old
scores to different challenges. Best verified factories and ongoing
industrial phase checkpoints for current orders remain available.

## Achievements and mastery challenges (5.5.0)

The Factory map has an **Achievements** collection for each saved game.
Three-star engineering and Beyond the reference track verified machine
records; Direct assembly requires a contract with a reference of at least
four machines, a three-star result, and no belts, crossings or tunnel
endpoints. Compact industry, Lean supply and Reserve power track qualified
industrial layouts against their corresponding engineering goals. Fixed
freight supply does not award Lean supply or Reserve power automatically.

Each distinction is awarded once per distinct current contract, daily date
or Frontier phase. Different successful layouts may earn different
distinctions. The count survives replay, clearing a floor and reload, and
is included in backups. Old current scores and genuine archived layouts
are reconciled on load; a historical numerical score alone cannot prove
the geometry of a factory. Retired editions, the Sandbox and custom orders
do not contribute. No achievement grants hint credits, research points
or extra stars.

Seven selected existing orders have optional contract-specific mastery
challenges: alternative mathematical constructions with restricted
operations, source resources or routing. The game reveals their rules
only after the player first completes the respective order; there is no
list of unearned special contracts. Each has a bounded machine budget and
a physically verified witness. Hidden Input Lab validation still applies.
A first solution that already satisfies its extra constraint earns the
mastery distinction immediately. See `mastery-tests.ts` for offline
verification, not player-facing solutions.

## Conditional multiplexing, free logistics and golden stars (5.6.0)

The **Multiplexer** is a research machine (16 campaign wins, 3 RP). Facing
right, A arrives from above, B from the left and C from below. A Boolean
command selects A (1) or B (0); the machine consumes that object and the
command only. The inactive stream stays queued. An empty selected branch
waits; an empty inactive branch does not matter. Unlike a Selector, the
Multiplexer can combine sparse, independently paced branches in command
order. It appears automatically in the Machine library when available.
The simulation tests certify improved physical layouts for two existing
contracts at all three source cadences. Their objectives, hints and
three-star thresholds remain unchanged; the game provides no indicators
of which contracts benefit. These are constructive improvements, not
claims of globally minimal solutions.

Distributor, Priority merger and Overflow valve are free automatic
licences after four campaign wins; underground transport and blueprint
arrays after eight. Input Lab, Logistics Lab, custom orders and Sandbox
grant all logistics licences. The three mathematical research purchases
remain profile-specific. Former logistics purchases stay readable for
backward compatibility but no longer consume research points, refunding
their entire historical cost without repeated credit awards. Daily
challenges retain their fixed machine roster.

A separate **golden star** is displayed beside the three normal stars
when the best validated cost is strictly below the current three-star
threshold. Existing verified records qualify retroactively. The
distinction is visible in order lists, results, daily details and
Frontier checkpoints. It does not contribute to progression, research
points, hint credits or the ordinary star total. Matching the threshold
exactly still earns three ordinary stars.

## Progressive machining times (5.7.0)

Large industrial sites now use real processing cycles. Early foundries and
Frontier phases introduce industrial machining, followed by precision
machining. Ordinary campaign orders, pilot factories, daily challenges,
Input Lab, Logistics Lab and Sandbox retain their existing rules.

| Operation | Industrial | Precision |
| --- | ---: | ---: |
| Basic arithmetic, transport, assembly | 1 tick | 1 tick |
| Multiplication, Euclidean operations, powers, determinant, modulus, derivative | 2 | 2 |
| Division, scalar inverse, composition, integration, exponential | 2 | 3 |
| Matrix inverse | 2 | 4 |

A machine consumes its inputs once, makes its output available at the end
of the cycle, then waits for output space before taking new inputs. Raw
source cadence is unchanged. Constant Processors use the configured
operation's duration, Dual Processors use the slower operation, and
programmed chains use the sum of their operations' durations. Machine
library and inspection show the active cycle durations.

Industrial quotas are now 15/30/45 objects per 60 ticks (43/86/129 per
minute). Reference layouts are commissioned against three consecutive
windows; reserve requirements and machine, footprint and source budgets
are regenerated using the new simulation. Reference budgets are achieved
construction targets, not proofs of global optimality. Old factories
and unlocks are retained; earlier commissioning evidence is marked as
legacy until validated under the new rules. Earned research/hint credits
are not confiscated.

## Commissioning and checkpoint review (5.7.2)

Warm-up follows the actual connected production departments, including back-pressure paths, paired portals and independent Crossing channels. Detached machinery or conveyor loops cannot change the measured window or verdict. A normal industrial certificate uses three consecutive 60-tick windows. Non-freight circuits with memory or feedback are observed for twelve consecutive windows; the first three remain the comparable throughput sample, while every additional window must meet the depot quotas and counts towards reserve checks. A finite observation cannot prove indefinite production. Logistics Lab still validates its defined freight schedules and every operating regime.

Historic records and progression remain accessible; an already completed industrial working floor needs updated commissioning before it can expand. Earlier Frontier phases offer **Review phase** from the roadmap. This opens a separately saved construction floor with that phase's original customers and current rules. Recommission it to update its checkpoint and medals, then return to the main factory. Later contracts and their working layout are unaffected. A review does not grant another completion credit. Reviews are included in profile exports.

Daily size ratings use the final calibrated machine target. Completion counters show the currently available orders; prior wins retain their unlocking and reward value. Flow reports can page through every result, and failed production tests initially focus on the first depot below quota. Backup exports use compact JSON and check the same 64 MiB limit as imports.

## 5.8.0 — Evolving tooling workshop and industrial balance

After integer orders 1–2, open **Tooling workshop** from the completion screen or the Integers map. The workshop is optional and has three successive contracts on the same expandable floor:

- ordinary reproducible stock (two simultaneous customers);
- a numbered production run, combining the existing stock orders with individually tracked freight at a rate that exceeds one square press;
- a priority order at two independent supply schedules, maintaining the existing fleet and increasing ordinary-stock demand.

Numbered freight must retain its identity and may be delivered only once. Ordinary manufactured values remain freely reproducible. The workshop permits relocated terminals and always keeps earlier certified phases separately available. Free logistics machines are available there immediately; paid mathematical technologies still require research.

The 40 foundries, 11 standalone industrial projects and 10 Frontier phases now use individually measured customer quotas and explicit reserve quotas. Quotas are nondecreasing through successive stages; they may reach 60 shipments per 60 simulated ticks when supported by a physical reference. Two machine-count targets use cheaper previously verified layouts, while compactness and source-efficiency records remain separate. Existing saves, earned credits, achievements and unlocked content remain available. Records from earlier demand regimes retain their historical completion; recommission the factory to establish its machine record under current quotas. Earlier backup certificates are validated against their original quotas.

Calibration references demonstrate attainable targets, not globally minimal machine counts. The additional reserve targets require a different throughput allocation from the normal references. Extended checks sample four successive 180-tick epochs. Ordinary industrial sites retain normal commissioning and longer stability checks for memory/feedback circuits.

## 5.9.0 — Mathematical commissions

The first eight discovery orders of Sequences and Functions are unchanged. Orders 9–24 of both branches have been replaced with authored commissions: shared streams and finite differences, cumulative and telescoping sequences, complex and matrix clocks, weighted functions, reflection, Wronskians, initial-value problems and coupled differential systems. The targets are evaluated against exact ordered output sequences or exact mathematical identities. A multi-depot commission must produce every required batch on one floor.

The calendar contains 56 new authored mathematical orders across the seven mathematical worlds, scheduled from 27 December 2026 through 28 February 2027, together with the existing eight Input Lab dates. Commissions vary between single-object properties, pairs of related objects and up to four simultaneous depots; the calendar previews all depot goals. Previously published dates keep their objectives, layouts and records. The existing deterministic calendar deck resumes after this tranche.

All 88 new mathematical contracts have a physically routed factory verified at three source cadences. Their three-star thresholds are witnessed costs, not claims of mathematical optimality. Reference factories use ordinary machines rather than requiring research. Existing progression, research and previously granted hint credits remain; replaced objectives have new current slots and must be solved anew for their own stars. Earlier saved layouts are not offered as obsolete selectable levels. Old exported saves containing achievement records for the retired objectives are importable; the current achievement catalogue does not award those records to the new objectives.

Regenerate the test-only reference floors and machine targets with `build-quality.ts --generate` (shards `c5`, `c6`, `d0`–`d6`). The original calendar generation and optimization regression suites explicitly retain their historical deck for comparisons.

## 6.0.0 — Sequence clockworks and calculus refineries

Orders 25–32 of both Sequences and Functions are now evolving industrial foundries, unlocked after the eight foundations and four commissions among orders 9–24. Each site starts with two customers and expands to twelve over eight phases. The preceding certified plan is carried forward, and customers and quotas are never removed or reduced. Later phases move from industrial machining to precision machining.

The Sequence clockworks require indefinitely repeated indexed streams instead of finite batches or constant targets: residue clocks, mixed-radix encoding, rotating complex signals, and matrix products. Each customer independently expects the exact next term starting at n = 1. Wrong, skipped or duplicate terms fail commissioning, including warm-up. Periodic customers are always tested for twelve consecutive rate windows; their inspector displays the next expected term. The Calculus refinery builds a shared network of exponential-polynomial responses, derivatives, zero-based primitives, reflected signals and a Wronskian.

All sixteen phases have physically verified ordinary-machine references for their machine, compactness and source targets, as well as independently checked reserve plans. These are constructive upper bounds, not proofs of optimality. Historic scores, research and credits are retained, but the replaced orders now require their own current certifications. Previous objectives are no longer selectable. Imported periodic industrial certificates are replayed against the actual archived plan.

Regenerate the test-only reference floors and targets with `build-late-foundries.ts`. 

## 6.1.0 — Industrial research that pays off

Research remains optional. Existing orders, quotas, stars and machine-count targets are unchanged. No current contract reveals which technology can optimize it.

- **Dual Processor:** the original binary pairs keep their saved configuration indices. New one-input configurations provide square/cube, square/inverse, real/imaginary, conjugate/modulus, transpose/inverse, trace/determinant, and derivative/integral. Feed unary modes from behind. Both outputs are atomic and both need a physical outlet.
- **Pipelined machining:** research after 24 campaign wins for 4 RP, after Dual processing. The Pipeline Processor has exactly two overlapping machining slots, one input transaction per tick, FIFO output, and unchanged latency per mathematical operation. A completed result awaiting transport occupies its slot. Configure expensive binary or unary operations in the inspector. On a continuous industrial line the ideal capacity is 60, 40 or 30 items per 60 ticks for operations taking 2, 3 or 4 ticks respectively, subject to supply and backpressure. In an untimed puzzle it provides no mathematical shortcut.
- **Synchronous signal exchange:** a new optional industrial contract, unlocked by the eight Sequences foundations (no research requirement). Six customers demand two independent periodic clocks, their telemetry products, an asymmetric 2:1 scheduled export and its checksum. Exact order is certified across twelve windows, including reserve quotas.

The test-only engineering suite contains 24 lower-cost certified constructions across 11 existing foundries, including independent constant, dual and pipeline examples. Ten pipeline layouts fail commissioning if their overlapping processors are replaced by ordinary processors on the exact same floor: the throughput benefit is therefore causal, rather than a difference in routing alone. The new signal contract has an independently certified ordinary-machine solution and a smaller multiplexed solution under identical quotas. No listed comparison is a claim of global optimality.

Research and saved processor configurations retain backwards-compatible IDs. The new contract is appended after the existing storage slots. The standard daily roster is unchanged. Regenerate the test-only engineering comparisons with `build-industrial-tech.ts` and `build-signal-exchange.ts`.

## 6.2.0 — Load resilience

Selected existing foundries now offer an independent **Load resilience** test,
accessible from Production lines or Engineering records. No extra campaign
level, research requirement, star threshold or compulsory quota was added.

A customer may collect shipments only during part of each repeating 60-tick
period. In **Staggered collection** the customers' collection windows differ;
in **Batch collection** they start together. Depots with quotas near the
physical maximum remain continuously open. All original mathematical
specifications (including ordered streams) and minimum rates still apply.
A closed depot holds its input instead of consuming or discarding cargo, so
congestion can propagate back through the factory.

Both schedules are independently simulated from an empty factory. After
warm-up, each of 12 consecutive windows must meet every depot quota with no
rejections, including during warm-up. The report shows minimum shipments per
window and the most frequently blocked machines. It gives measurements, not
technology recommendations. The best successful load-tested factory is
archived separately (machine cost first, footprint as tiebreaker). It can
be restored without sacrificing the normal commissioning records or stars;
the restore can be undone. Imported load-trial archives are replayed rather
than trusting numeric results.

All supported sites have independently verified standard-machine solutions.
The trials are optional engineering experiments; previously successful
factories and the ordinary live simulation are not altered.

Reference comparisons also verify that researched processors can lower the
machine cost of resilient factories. A smaller layout that wins conventional
commissioning can nevertheless fail a load trial: the reduced machine count
and resilience records intentionally remain independent. No contract
advertises which research could improve its solution.

## 6.2.1 — Construction and campaign usability

- Factory Map starts with the current campaign contract and seven compact world cards. Side challenges, research, blueprints and save management follow. Each world displays one eight-order stage at a time; all existing availability rules and scores are unchanged.
- The Machine library places ordinary arithmetic and frequent routing tools first, then the current family's operators. Other mathematical families expand independently. Mathematical research and logistics/control have dedicated, directly accessible tabs; freight-only trials open on logistics. Existing technology permissions are unchanged.
- Press R while placing a machine to rotate its direction in place without losing the cursor preview. Keyboard tool changes preserve a valid hovered tile as well.
- Short landscape screens start with a compact order card; expand it via the title. Depots, commissioning, batch and review actions remain accessible. Independent portrait and landscape preferences and the last campaign contract are saved and included in validated backups. The bottom editing, construction and camera controls share a single dock on suitably wide short landscapes.
- No changes to order specifications, quotas, technology prices, machine counting, progression gates, simulation or star thresholds.

## 6.2.2 — Certification, mastery and simulation performance

- Mastery restrictions use the primitive operations of every configured mathematical processor (including Pipeline, Dual, Constant and Program). Existing mastery distinctions are revalidated against their archived layout; unsupported legacy mastery distinctions can be earned again. Other achievements, stars and research remain unchanged. A separately validated mastery layout survives later machine-count records and is checked when importing a backup.
- Industrial reports distinguish finite validation from demonstrated continuous operation. For deterministic non-freight sites, identical complete simulation states at measurement boundaries establish a repeating cycle only if all intervening quotas pass and no shipments are rejected. Absolute counters, order cursors, queues, delays, routing memory, exact mathematical objects and schedule phases are included. When exact repetition is established, redundant complete cycles can be calculated without replay, including their diagnostic totals. Freight and finite batches retain their own independent validation protocols. Archived results establish their tested windows, not an indefinite guarantee.
- Independent simulations avoid visual-only movement allocations and inspector data, reuse immutable connections and sample diagnostics without repeated coordinate lookups. Commissioning and load trials run in short cancellable time slices independent of display refresh. On the audit's 4,199-tile Foundry 8, the Chromium mobile-emulation load trial took about 9 seconds instead of 66 seconds; identical quotas and diagnostic totals were confirmed against the earlier engine. Actual speed varies by device.
- No new orders, machines, star thresholds, quotas, technology prices or progression gates.


## 6.2.3 — Campaign path and mathematical foundations

- Eight unchanged contract positions now have replacement objectives and new, distinct save keys. Sequences: Binary clock (quotient and remainder), Signed clock (sign and signed index), Quadratic clock (squares and differences), Geometric totals (terms and partial sums), Harmonic dispatch (reciprocals and sums). Functions: Growth rates (two powers of the same exponential), Product rule (first and second derivatives), Back to zero (the exact second derivative as a function, and its value at zero at a paired depot). Each three-star target is backed by a physical layout passing at all three source cadences. Existing distinct discovery orders, including Counting, Triangle, Fibonacci, First growth, Cooling, Pulse, First integral and Initial value, remain.
- Eight foundations plus a certified first industrial site unlock the next world. The core pilot opens at order 17 without requiring four mastery completions, and its first successful certification also opens the large foundry at order 25. For the two advanced worlds, the first foundry opens directly after foundations. Later stages still require previous certified phases and extend the same site. The pilot and large foundry are parallel projects with different products; the player can reuse saved blueprint modules rather than having to finish or replace the entire pilot before starting a different factory.
- The win dialog and campaign map expose the industrial checkpoint and the next world. Previously unlocked worlds and started current factories remain accessible. Historical scores from replaced objectives count towards earned progression but do not claim a new completion or efficiency record. Retired hints for these eight replaced contracts are refunded; old variants are not selectable.
- There are still 224 campaign orders; no new machine, research, achievement, quota or unrelated score target is introduced.

## 6.2.4 — Industrial balance and resilient architecture

- The former two largely equivalent collection regimes have been reduced to one batch-collection schedule on nine proven discriminating foundries. Five ordinary-machine layouts need explicit buffering to pass; five sites have a nominally commissioned compact alternative that fails under back-pressure (one site overlaps). Each of the nine has a standard, unresearched passing layout. No technology is prescribed and the trial remains optional. Previously certified load-tested layouts are retained, including at the nineteen sites without a new trial. A v1 certificate already passed the identical batch schedule; the original two-schedule evidence is still replayed on backup import, and new records store only the batch result. Retired regimes are not playable variants.
- All forty pilot phases were rechecked. Six optional reserve targets are tightened after standard reference plants were shown to meet their old reserve without modification. For each new target, two distinct physically commissioned layouts prove that nominal and reserve capacity require different engineering choices; the stronger layout uses only ordinary machines. The remaining targets stay unchanged where there is no evidence for a useful adjustment. No compulsory quota, output object, processing time, progression gate or campaign machine threshold is changed. Existing reserve distinctions are evaluated against the current quotas; previously earned achievement ledger entries remain.
- The Frontier now uses stronger machine-count and supply-efficiency references for phases 2–4 (29, 46 and 64 machines versus 38, 53 and 87 in the separated reference designs). Compactness references remain independent: the shared factories use fewer machines and raw sources but more occupied tiles. The phase-4 shared construction retains every tile of the phase-3 shared factory and adds two customers; the previous unextended floor fails the new demand. All ten phases and their reserve alternatives remain certified. The new references are constructive upper bounds, not global optima. Existing best layouts and records are retained and displayed stars use the current references.
- The Technology tree clarifies that source-speed progression applies to ordinary puzzle sources, not fixed-rate industrial lines. Expanded order titles wrap instead of escaping their panels, including long daily names; the collapsed HUD retains its deliberate ellipsis and can be expanded.

## 6.2.5 — Structural daily calendar

- The calendar preserves all objective identities through 28 February 2027, including the commissioned winter tranche. From 1 March 2027 it uses twelve structural families in each of seven mathematical worlds, with five separate commissioned instances per family. The eighth calendar category rotates sixty distinct Input Lab contracts spanning arithmetic, logic, algorithms, history, mystery, typed objects, serial dispatch and congruence validation. The fixed, research-independent daily roster includes Distributor only on serial-routing days.
- Every eight-day block visits each category once. The same mathematical family cannot recur within a 96-day block; the rotating weekday positions are checked across cycle boundaries as well. The 480-date objective bank has no repeated exact signature (including unordered sets of multiple shipments). It is finite and repeats after all instances have been scheduled; there is no fallback to the old coefficient generator. Historical dates still resolve to their original objectives.
- A reproducible offline witness compiler verifies all 420 mathematical instances using actual factory simulation at three source cadences. Their star targets are proven construction counts, not asserted mathematical minima. Existing Lab contracts reuse their certified thresholds. All 60 are also tested with the daily machine roster.
- The Gaussian square constraint for 27 December 2026 now awards three stars at seven machines instead of eight: its factored Gaussian integer is a physically tested witness. Saved factories and their actual best machine counts remain intact; displayed ratings reflect the revised threshold.
- Expanded order headings have an explicitly bounded two-column grid to prevent clipping on narrow screens.

## 6.2.5.1 — Touch interaction hotfix

- Static interface text, results and matrices can no longer be accidentally selected or invoke the iOS touch callout. Editable fields and share links retain normal text editing and selection.
- Native page enlargement by pinch and double tap is disabled across the title, panels and dialogs. Normal one-finger scrolling remains available. Pinching on the construction floor continues to operate the game camera; browser gesture cancellation does not intercept the camera handlers. No game rules, records or progress are changed.

## 6.2.5.2 — Keyboard camera navigation

- Arrow keys pan the construction floor without changing the selected tool or zoom. Tap for a step, hold for smooth continuous movement and combine two arrows to move diagonally. Menus and editable fields retain their standard keyboard behavior; the placement preview stays beneath the mouse. Camera position is saved as usual.

## 6.2.6 — Unified factory report and measured diagnostics

- One Factory report replaces the overlapping Production, Optimization, Engineering and Load resilience screens. Production sorts measured failures first (rejections, origin shortages and normalized quota deficits), then live deficits; each row identifies the actual lowest window and retains a link to the depot and a complete window breakdown. Normal commissioning, freight regimes and optional batch collection use an operating-condition selector, with separate measured snapshots; live rates are explicitly labeled and never attributed to a load trial. Records shows archived verified plans, machine-count stars, footprint, commissioned rate, supply, reserve and load-tested layouts independently of the current floor.
- Diagnostics follows physically connected input and output ports upstream from a selected depot, then traces observed held output into congested shared branches. Crossings remain independent and tunnel portals are traversed. It identifies missing required connections, execution errors, rejected values by depot (including warm-up), held outlets without receivers, and queued cargo during closed service periods. Processing or supply constraints without definite evidence are marked Possible. Raw per-tile measurements remain available on demand, with 14 tiles per page, and the map highlights traced findings. Observations aggregate the full measured condition, not just its worst window; they are not proofs of a unique bottleneck. If no cause is established the report says so.
- All new diagnostic counters are transient, including per-outlet transport and held cargo, waiting inputs and closed-service waits. They replicate with exact accelerated cycles and do not alter simulation, verification, records, stars, achievement ledgers or saved-game formats. The latest load-trial and per-regime measurements stay available while the working layout is unchanged; changing the working layout (including through restore) or switching orders invalidates measured overlays and diagnostics. Archived results remain restorable in Records.
- No new orders, machines, thresholds, quotas, technology prices or progression gates.

## 6.2.7 — Industrial architecture and evidence-based targets

- Re-examined all eleven standalone Industrial Contracts and the last six phases of Industrial Frontier, using their actual nominal quotas, timing, fixed source cadence and exact arithmetic. The offline search compares individually shortened calculations, common expression subgraphs, replicated production tiers and faster shared input trunks. The accepted layouts are real conveyor plants, not abstract expression counts. No paid processor is needed for any three-star reference.
- Eleven of the seventeen machine-count targets become tighter (five standalone contracts and all six late Frontier phases). Thirteen compactness targets and eight supply-efficiency targets likewise become tighter. Ironworks moves from 75 to 61 machines, Steel megafactory from 219 to 165, and Industrial metropolis from 374 to 271. Each target has its own physically commissioned witness; where a more compact or more supply-efficient layout uses additional machines, the distinct targets are retained. The other targets are deliberately unchanged. These are constructive upper bounds, not mathematical minima.
- Frontier expansions 5→6, 7→8 and 9→10 have physically certified anticipatory layouts: the earlier factory passes its own contract, and the next factory retains every earlier tile and reuses six, seven and twelve existing mathematical processors respectively. The new customers require only six, nine and eight additional machines in these paired witnesses. The earlier factory prepared for the next contract may cost more than the best witness for its present contract; this is a real trade-off rather than a mandatory solution. Existing milestones still allow any certified architecture.
- All selected nominal machine references fail at least one reserve quota, so reserve remains an independent engineering target. Existing reserve quotas, mandatory quotas, objective values, processing times, research gates and all certification rules stay unchanged. Thirteen of the recalibrated reference factories can be further reduced by legitimate Constant Processor substitutions, physically verified; no contracts advertise which research is advantageous.
- The previous certified floors and actual best counts remain valid; the profile's displayed grades and current compact/supply distinctions use the new targets. The score migration retains previously earned credits and does not invalidate commissioning, order identities, achievement history or saved layouts.
- Offline reproduction: bundle and run `build-industry627.ts --industry 0 11` and `MF627_OUTPUT=/tmp/frontier627.json … --frontier 4 10`, then `compile-industry627.ts`. The compressed witness bank is imported only by offline generators and regression tests, not by the PWA. Every selected target is checked against the physical simulator at two sampling phases, along with archive compatibility and the three preserved-layout expansions.

## 6.2.8 — Algorithmic Input Lab

The current Input Lab contains **113 contracts**: 64 integer and mystery
orders, 32 object orders, and 17 routing/congruence orders. Fourteen
objectives replace weak or overlapping ones, rather than adding more levels.
The pair-subtraction routing exercise is removed because Butterfly already
teaches the same operation. The revised set includes signed balanced digits,
a lattice-square census, modular inverses by extended Euclid, a variable
binary rotation, and packet-wise polynomial evaluation. Nine new mystery
rules exercise number theory, binary algorithms and stateful processing.
Mystery rules are not disclosed in the order list; the five free probes
remain available. New independent mystery batches use 12 practice inputs,
then certify the whole domain. History certification additionally tests
late changes after a shared prefix, repeated runs and a return to a previous
symbol. All fourteen three-star targets are based on ordinary, physically
routed factories that pass independent certification at two source cadences;
they are not claims of mathematical optimality.

Existing changed Lab contracts use separate edition-specific save keys:
earned progression, credit milestones, and historical achievements remain,
while the new objective requires a new certificate. Hint purchases on
replaced or retired Lab contracts are refunded. Old objectives are not
selectable in the Lab. Calendar dates already playable through December 27,
2026 retain their original contract; later dates use the updated Lab when
applicable. Backups continue to recognize the original save slots.

## 6.2.9 — Algebraic production in Object Lab

Thirteen of the 32 Object Lab orders are replaced, without expanding the
catalogue or introducing specialized machines. Rationals include exact
Newton enclosures, nearest bounded-denominator rational quantization and
continued-fraction extraction. Complex orders now include real-linear
conjugate equations, circumcentres and Gaussian Euclidean division.
Polynomial orders include truncated formal reciprocals, discrete
antiderivatives and resultants. Matrix orders include complementary
spectral projectors, the Moore–Penrose pseudoinverse for all ranks,
Cayley–Hamilton polynomial evaluation and shared geometric sums/powers.

Each new reference is physically wired, checked against an independent
mathematical evaluation on the complete finite bank and certified at two
source cadences. Alternative layouts and algebraic factorizations were
tested to tighten the three-star thresholds; the targets are feasible
references, not proofs of global optimality. Representative pathological
cases appear in the visible practice batch before the seeded random rows.
The mixed matrix/polynomial task uses a deliberately bounded bank to keep
certification practical while including singular and rational matrices.

All thirteen revised orders are included in the future structural daily
cycle; the 480-objective schedule retains its category spacing. Past dates
are unchanged. Earlier Object Lab results retain earned account progression
and achievements, but don't clear the new objectives. Indices purchased for
replaced orders are refunded when a profile is opened.

## 6.2.10 — Serial packets and modular algorithms

Seven repetitious Input Lab objectives have been replaced without increasing the 113-contract catalogue. The Routing Lab now includes median and range of a triple, four-field instruction packets with checksum validation, and two synchronized streaming cross-correlations. The congruence section adds a three-way quadratic-character sorter, modular linear equations with least solution and root count, multiplication in packed residue channels with reconstruction, and inclusive interval counts and sums of simultaneous congruences. Introductory routing, CRT reconstruction, multiway routing and zero-safe sieves remain.

Batch logs for serial inputs now show one line per logical pair, triple or packet, with the original input positions together and every required depot's expected and received outputs. Error reports identify the block and its item position. The grouping is presentation only: certification still validates the original ordered stream and its provenance. Practice sets include boundary cases and fresh randomized rows, independent of validation.

All seven replacements have certified physical references with ordinary machines (including the standard Distributor in serial routing). The thresholds are the measured costs of achievable factories, not claims of globally minimal costs. Earlier achievements and progression are retained; old contract saves are readable for backup imports only and cannot certify a different objective. Previously spent hints on replaced objectives are refunded on profile load. The future structural daily roster includes the seven new contracts; earlier published dates remain unchanged.

## 6.2.11 — Distributor outlet labels

The Distributor's live pictogram numbers only connected, valid outlets, in exactly the strict round-robin order used by the simulator (front, clockwise, counterclockwise, skipping disconnected outlets). Digits remain upright on rotation. Labels are recomputed whenever the layout changes and are included in the sprite-cache key; the library icon has no fictitious topology. The machine inspector lists the corresponding numbered directions. This is exclusively a presentation change: routing, certification, machine costs and saved layouts are unchanged.

### Version 6.2.12 — Logistics Lab

The twelve fixed-site contracts have been rebuilt around distinct industrial problems: heterogeneous products, finite processing capacity, shipment positions and provenance, changing reserve and service schedules, protected sites and deadlines. Exact sixth-power and reciprocal-square freight specifications enable multi-stage production. Every three-star benchmark has a physically simulated reference factory, certified in every required regime. Belts, crossings and both tunnel endpoints remain free. The three evolving Tooling Workshop phases now form the fifth group within the Logistics Lab (15 contracts/phases total). Workshop checkpoints and equipment carry forward unchanged. Earlier fixed-site achievements and unlocks are retained, but do not certify new objectives; hints bought for replaced objectives are refunded.

### Version 6.2.13 — Campaign depth

All 224 campaign positions were reviewed; 28 repetitive or shallow non-industrial objectives were replaced without adding levels, machines or research requirements. The new contracts emphasize distinct mathematical ideas, shared intermediate stock, exact identities, paired outputs and synchronized streams. They include number-theoretic certificates, rational brackets, Gaussian division, polynomial composition, anticommuting matrices, interleaved sequences and symbolic differential constraints. The 96 industrial phases remain unchanged.

Every replacement has a physically simulated ordinary-machine reference factory, certified at source cadences of one, two and three ticks. The combined three-star reference budgets fall from 423 to 254 machines; these are witnessed upper bounds, not asserted mathematical minima. No particular architecture or paid technology is required. Previous completion-based access, awarded credits and earned achievements are retained; obsolete factories no longer certify new objectives, and purchased hints for retired objectives are refunded. Only the current campaign editions are playable.

### Version 6.2.14 — Industrial campaign depth

All 96 industrial campaign phases were reviewed. The 40 pilot phases in the five core worlds now have distinct production architectures: modular exchange, continued-fraction cascades, rotation composition, interpolation and matrix-unit assembly. Successive orders retain the existing factory and require new products or meaningful capacity increases rather than independent copies of the same line. Six explicit incremental expansion witnesses demonstrate reuse of the earlier production network. The large foundries retain their nominal products and quotas; in the revised pilots, one capacity-phase depot quota was raised to prevent an unchanged reference factory from clearing the next phase.

All 40 new pilot phases have ordinary-machine reference factories physically certified at two measurement offsets, including their optional reserve targets. Their combined three-star reference budgets fall from 2,818 to 2,346 machines. Fifteen alternative research-enabled layouts achieve the same nominal contracts for 313 fewer machines in aggregate than the reference layouts, with no paid technology required and no optimization recipes disclosed in the order descriptions. Reference costs are feasible upper bounds, not proofs of global optimality.

All 56 large foundry phases were audited against their certified references: four redundant reserve targets were strengthened and recertified, and one redundant reserve distinction was removed. Old pilot achievements, earned access and credits remain intact; retired objective hints are refunded, and replaced contracts require new certification. Only the current editions are playable.

### Version 6.3.0 — Sound

An original electronic title theme and a different factory soundtrack accompany the game. Both are edited into loops; the soft industrial ambience responds to visible cargo transfers, not the total number of machines on the map. Pausing, opening a dialog, or leaving the page quiets the factory ambience. Music stops when the app is hidden and resumes on return. Six short cues distinguish interface interactions, committed construction, rotation, removal, warnings and genuine order completion; long conveyor edits and block operations trigger one cue, not one per tile. The number of simultaneous effects and the repetition of warnings are bounded.

Open **Audio** from the title header or **Settings → Audio** in the factory. Music, sound effects and factory ambience have separate volume sliders, a global mute, previews and a reset. Preferences are stored on this device independently of save profiles; browsers that block local storage still allow adjustment for the current session. Audio begins after a user gesture, as required by mobile autoplay policies. The four compressed MP3 assets are included in the offline PWA cache (approximately 1.7 MB). Audio has no effect on simulation, certification, machine limits, progression or save compatibility.


### Version 6.3.1 — Certification & factory stability

- Finite input batches now verify exact deterministic cessation of shipments (including input provenance), rather than accepting after a short grace period. A late duplicate or unverifiable tail fails validation.
- Full finite packet coverage up to 14,641 combinations, with bounded independent batches and seeded history tests.
- All non-freight industrial orders require twelve consecutive quota windows; passing floors without an exact repeating state are observed for up to twenty-four. Optional batch-collection tests retain their twelve-window schedule. Freight retains its independent operating regimes.
- Prior commissioning and input validation records retain earned access and can be restored; current tests use revision 2. The final Frontier reserve reference was rebuilt under the same quotas and construction limit. Finite observations are explicitly distinguished from deterministic cycle proofs.

### Version 6.3.2 — Reference factories & industrial distinctions

- Recalibrate 50 current campaign contracts without changing their identifiers, mathematical goals, demands, or certification protocol. Fourteen ordinary contracts and two pilot contracts have lower three-star budgets (202 → 153 machines in total across these sixteen contracts). Every tightened machine bound has an executable ordinary-machine proof; none requires paid research.
- Tighten the occupied-tile targets for 36 of the 40 pilot phases (35,349 → 30,627 reference tiles). Five entry phases use independently built compact layouts; further targets are derived by removing redundant straight transport rows and columns from the physical references and re-certifying the resulting factory.
- Make the first five pilot phases meaningful engineering trade-offs: compactness and low-source supply are not simultaneously awarded by the compact reference at three-star cost. Each separate goal, including reserve, has a certified no-research witness. Two source-count targets are tightened.
- The ordinary references are tested at source cadences of 1, 2 and 3; industrial ones use current commissioning at offsets 0 and 37. Reference budgets are achieved constructions, not mathematical minima.
- Existing saves keep their factories, measured costs, certifications, earned credits and achievements. Current grades, gold distinctions and engineering comparisons use the new bounds; prior completion-based access is preserved. No specific optimization routes or research shortcuts are shown to players.

### Version 6.3.3 — Research and early industrial capacity

- Constant processing now requires 24 campaign victories and costs 8 research points. Existing purchases retain their original price of 2 RP; the profile's versioned research wallet preserves that cost through subsequent purchases, export and import. The other technology prices, legacy logistics licence refunds and earned research rewards are unchanged.
- The technology tree prioritizes unresearched processors, explains each requirement and the exact research income breakdown, and distinguishes free logistics licences from purchased processors and game-specific availability. Once all four technologies are acquired, the interface shows Research complete rather than advertising unused points.
- The industrial checkpoint offers two equal options: expand the existing site or enter the next mathematical world. The expansion preview displays the actual new customers, raised quotas and total output before the decision.
- The first three integer pilot phases offer an optional Capacity trial through the existing Factory report. Timed machining and (in the first two phases) simultaneously increased quotas distinguish these trials from normal commissioning. Each has a test-only, independently certified ordinary-machine reference; previous nominal references fail the new condition. An independently certified pipelined layout also proves a real throughput advantage without increasing its machine count. The trial archives its own measured layout and does not alter normal stars, access or certification. All other nominal quotas and processing schedules remain unchanged.

### Version 6.3.4 — Shared production and foundry expansion

- Audit all 56 large foundry phases across the seven mathematical worlds. Search for shared intermediate values across non-adjacent customers, with rate-aware routing and parallel capacity where required. Tighten machine budgets in 26 phases only when certified standard-machine layouts genuinely share measured mathematical processors (2,468 → 2,161 machines across those phases). Corresponding feasible isolated-line references cost 4,149 machines in aggregate. These are comparisons between tested constructions, not global minima or a claim that every independent solution must cost that much.
- In 19 of the revised phases, a certified preceding factory can be retained unchanged and extended at a lower marginal machine cost than a separate department for the new customers. All shared and isolated witnesses pass simultaneous commissioning at offsets 0 and 37. Compactness and source targets are tightened only where achieved; existing throughput, depot identities, contract objectives and technologies are unchanged. No required shared-machine count or optimization recipe is shown.
- The Factory report's Diagnostics section can show observed shared mathematical processors, their connected depots and shared raw sources after a successful industrial measurement. Paths use actual cargo transfers and distinguish crossing channels; they are not per-item provenance or a claim of optimality.
- The early integer order for 665 now has a tested ordinary-machine three-star budget of 10, independent of research. Existing certifications, saved factories, earned credits and access are preserved; stars and engineering comparisons use the new reference budgets.

### Version 6.3.5 — Rectangular block deletion

- Choose **Delete block (D)**, the outlined selection/trash icon beside Copy block and Move block. Drag between two opposite corners or tap each corner. The selected rectangle is highlighted in red; only removable tiles are marked after selection. Confirm **Remove N tiles**, choose **Reselect**, or Cancel. Right-click or Escape cancels the mode.
- Machines, placed sources, conveyors, crossings and tunnel endpoints inside the rectangle can be removed. Required depots and input stations retain their locations and identities, in every mode. Empty and terminal-only selections do not change the floor. The entire deletion is one Undo/Redo transaction and resets the current production test or batch exactly like an ordinary edit; archived best factories and scores remain intact.
- Copy block (C) and Move block (T) use the same corner selection, followed by a tap on the new top-left tile; copy excludes terminals and move can include movable terminals. The edit dock and selection prompts fit small portrait and landscape screens.

### Version 6.3.6 — Personal custom records and direct desktop editing

Custom orders no longer have an arbitrary three-star target or award stars. Their
personal best is the lowest successful machine count; restore the archived
factory from the completion screen, order details or Records. Existing share
links, save keys and archived factories are preserved.

Hover over equipment and press **R** to rotate or **Delete / Backspace** to
remove it; R over an empty tile still rotates the build preview. **Ctrl-drag**
(or **⌘-drag**) selects a rectangle without laying belts or changing tools.
Use **C** (or Ctrl/⌘+C) to copy, **T** (or Ctrl/⌘+X) to move, **Delete /
Backspace** to delete, or **Escape** to cancel. Copy and move still use a click
to place the block. Protected terminals cannot be deleted or copied; movable
terminals can be included in a move. Undo reverses the complete edit.
The touch controls and the existing explicit block tools remain available.

### Version 6.3.7 — Reliable offline updates and audio recovery

- The service worker installs only the essential playable shell. A missing,
  slow or failed audio download can no longer prevent a new version from
  installing. A missing essential file still prevents activation of an
  incomplete release.
- The four soundtrack/ambience/effect files are downloaded into the current
  version's cache independently after the shell is active. **Audio settings →
  Offline audio** displays actual cached-file availability and lets the player
  retry missing files without re-downloading healthy ones. Reconnection
  triggers another attempt. Offline gameplay and saves do not require sound.
- Failed fetches, incomplete/partial responses and HTML error pages do not
  count as cached audio. Concurrent requests share the same download; offline
  storage quota errors still permit online playback. Failed audio loading or
  decoding can recover without a reload; automatic retries have a cooldown,
  and a successful download or reconnection retries missing sounds immediately.
- Update checks are serialized and handle a worker that finished installing
  before its state-change listener was attached. Saves are flushed before
  switching to the new worker, as before. No rules, records, research balances
  or factory layouts are changed.
- Moving cargo labels now use a zoom-dependent legibility budget and up to
  86% of tile width. For example, 729/125 is printed in full at normal or
  close zoom; wider fractions may be stacked. Extremely long values still
  use a type symbol when they cannot be read, with exact values in the
  inspector. No mathematical operations or data values are changed.


### Version 6.3.8 — A longer research and hint economy

| Technology | RP | Campaign victories |
| --- | ---: | ---: |
| Dual processing | 4 | 16 |
| Conditional multiplexing | 6 | 28 |
| Pipelined machining | 8 | 40 (requires Dual) |
| Constant processing | 16 | 64 |

Free logistics licences are unchanged. Calendar research now grants 1 RP per 10 distinct new daily wins instead of 5; other RP rates are unchanged. New saves begin with 3 hint credits and the revised hint milestones above. Hint prices remain 1/2 credits and hints never penalize stars.

Existing saves keep owned technologies, original purchase prices, existing hint purchases, previously earned hint credits and research income. Each save records a permanent migration checkpoint; only new results count toward the revised calendar and hint milestones. The checkpoint and purchase prices survive export, import and duplication.

### Version 6.3.9 — Diagnose the critical production window

- **Factory report → Diagnostics** automatically selects the lowest-output
  measured window for a depot below its quota. When output quotas are met,
  a rejected shipment or origin-specific deficit can select the critical
  window instead. Warm-up rejections are not silently attributed to a
  measured window.
- Choose any measured 60-tick window or the full test in **Measurement**.
  The window chips in each depot's Production report open its exact
  diagnostic interval. The report, cause tracing, raw counters and floor
  overlay use that same interval, including the correct independent crossing
  channel and the operating condition (normal, load trial or freight
  regime). Aggregate shared production remains explicitly all-window.
- A blocked Dual Processor identifies the first or second result, its
  physical outlet and the fraction of ticks it held cargo. A held output is
  evidence to inspect, not proof of the unique downstream cause.
- Window observations use bounded packed counters rather than copies of
  factories. Exact accelerated cycles reuse the physically observed window
  records, preserving the measurement of each window. Editing or
  restarting the tested floor invalidates diagnostics as before; archived
  best factories, stars, commission criteria, research and saves do not
  change. Window-level flow observations are session-only, so rerun the
  measurement after reopening a save.
- Regression tests reproduce the 3,819-tile tunnel-modified integer Foundry
  VIII (healthy initial windows followed by a deficit), intermittent
  back-pressure through a Dual Processor, and equality of accelerated and
  fully simulated per-window counters.


### 6.3.10 — Mathematical input notation

Object Lab input stations now use mathematical symbols consistently on the
factory floor, in the inspector, minimap, navigator, batch input cards,
input banks and certification feedback. Complex inputs use z and w (a
and b in the conjugate equation); polynomials use P and Q, with a for a
scalar evaluation point; matrices use A and B, with λ for an eigenvalue
or P for a polynomial in mixed-input contracts. Integer and rational
streams retain X and Y; delivery depots retain D1, D2, etc.
The green raw X still denotes the formal polynomial indeterminate.
The multiple-root detector tests P(a)=P′(a)=0; for nonzero P this is
equivalent to multiplicity at least two, and the zero polynomial also
satisfies the identities. Input lane identifiers, serialized resources,
object domains, production goals, scores and saved factories do not change.


### 6.3.11 — Consistent numerical notation and clockwise rotation

Integer inputs normally use n and m, a and b for Euclidean division,
n and k for binomial or exponent tasks, r and s for input residues,
and L and U for interval bounds. Rational inputs use q and r; sequential
values use u and v. Other object types retain their mathematical
symbols introduced in 6.3.10. All editions of the Input Lab, daily
challenges (including archived dates), hints, batch logs, mystery
probes, diagnostics and the station display use the corresponding
symbols. The green X source remains the formal indeterminate; the X
keyboard shortcut remains the erase command. Internal X/Y feed keys,
save keys, challenge domains, mathematical rules and scores are
unchanged. The Rotate toolbar icon now points clockwise, matching the
existing clockwise quarter-turn of machines and selected blocks.


### 6.3.12 — Daily challenge availability

The single Daily calendar entry is now directly below the campaign
resume area. An amber indicator marks an available or in-progress
daily order; a green check marks today's completion. The size estimate
is no longer shown, and the separate Today's challenge shortcut is
removed. A daily order can only be started on its local calendar date.
A committed floor edit or actual shipment records a durable attempt,
so players may finish, replay or optimize that order later, even after
clearing the floor. Merely opening a pristine floor or its preview does
not reserve it. Missed dates are disabled, and month navigation skips
months without accessible orders. Legacy saves with actual equipment,
changed terminals, deliveries or completion records retain access.
Older empty saves cannot establish an attempt unless a record remains.
All objectives, score targets and earned research/hint rewards stay
unchanged; no existing saved factories are deleted.

### 6.3.13 — Input Lab navigation

Open Input Lab to resume the active or most recently visited Lab contract
immediately. A completed last contract remains available for review; a
separate Next unfinished action continues through the catalogue, including
earlier skipped contracts. The per-profile navigation pointer is saved with
the working factory and included in backup exports and duplicates. Older
profiles without a pointer offer an existing unfinished construction when
one remains, or suggest an unfinished order; they do not invent a visit
history. Retired contracts are never offered.

Three compact family buttons show actual progress and a single section
selector replaces the previous wall of category buttons. Related-world
shortcuts still open the appropriate section. The category explanation
remains below the order list and names, goals, reference stars and completion
records remain visible. Selecting the current factory closes the menu
without restarting its batch. All 113 mathematical contracts, scores,
certification, research and saved plans remain unchanged.

### 6.3.14 — Golden soundtrack milestones

The original title and factory tracks remain available. Earn golden stars on distinct verified contracts to unlock three original factory songs: **Recurrence** (5), **Complex Orbit** (15), and **Matrix Horizon** (30). Replays do not count twice; daily dates and Frontier phases count separately. Existing achievements are recognized at load. Unlocks are permanent, have no research or hint cost, and are saved and exported per profile. Choose a song in Settings → Audio; it never changes automatically on unlock. Volume and mute remain device-wide. All seven sound assets can be downloaded for offline play and are optional for installation.

### 6.3.15 — Responsive order card

Expanding or collapsing the order card and resizing or rotating the viewport use a stable, block-flow card with a flex title/counter row. The expanded title uses the full card width instead of sharing grid cells with its metadata or goal. Layout-only transitions preserve live progress, batch controls and the independent portrait/short-landscape preferences.

### 6.3.16 — Audio recovery

Touch-down no longer starts a pending Web Audio resume on mobile. Trusted releases and clicks can retry unresolved resume requests; context state changes reconcile paused or interrupted loops, including when a previously decoded track has not started. Explicit sound tests wait for the engine and report loading failures instead of being silently dropped. Settings → Audio shows engine/asset status and offers Restart audio to recreate the graph without resetting the mixer, selected track, rewards or game. The device's system volume, Silent mode and audio routing remain under user control. An independent audio cache preserves unchanged downloaded sound files across game updates; the playable shell stays independent of audio.

### 6.3.17 — Industrial progression under timed machining

All 40 phases of the original five evolving pilot plants now commission under
**Industrial machining**. The first industrial checkpoint in each of the five
worlds requires sustained output, not merely a correct mathematical object:
sources still emit every three ticks, mathematical processors have their real
one- or two-tick cycles, and Programs add their operation times. All customers
must be supplied simultaneously. Ordinary mathematical machines and the
free Merger suffice; no paid research or advanced logistics licence is
required.

Demand grows monotonically within each site, with deliberately asymmetric
rates and capacity-only phases in which no new customer appears. Later
quotas are recalibrated for timed production rather than mechanically keeping
the old untimed rates. The Factory report shows the next phase's actual
new products, increased quotas and total demand even before commissioning.
All depot identities and product specifications remain unchanged, and the
existing floor carries over into the next stage. The first pilot still unlocks
the next mathematical world and the large foundry.

Every phase has at least two independently tested ordinary-machine layouts
and a distinct attainable reserve requirement. Machine-count, occupied-tile
and physical-source goals come from successful layouts. Each layout is
verified over the current industrial commissioning protocol, including an
independent measurement offset. Isolated customer departments remain a
valid solution; the cheaper references often share mathematical processors
and production capacity. No machine recipe or technology recommendation is
shown in the new planning preview. The larger foundries and ordinary
mathematical orders retain their existing rules.

Older pilot layouts, completed access, earned achievements, purchased hints,
research and soundtrack unlocks remain. Earlier untimed commissioning records
no longer certify the new operating conditions: until recommissioning, the
completion is preserved but the displayed current score is one completion
star. The previous best layout remains restorable until a new current record
replaces it. Earlier optional Capacity trials for the first three integer
phases are now incorporated into normal timed machining; their archived
layouts remain restorable in Records, but the redundant trial is no longer
offered as a separate playable condition. Existing exports remain importable.

Physical references are kept in test-only files. To regenerate, bundle
`build-capacity637.ts` with esbuild, run it once for each world (0–4), then
run `pack-capacity637.py`. The current proof bank is independently replayed
in `capacity637-tests.ts`.

### 6.3.18 — Mystery Lab experiment journal

- In Mystery Streams, **Compare experiments** aligns two public examples or
  previously asked probes step by step. The table shows the length of the
  shared input prefix, the first different input and the first different
  output. If one sequence ends, unmatched positions are shown as missing,
  not counted as a divergence. The default comparison uses the latest
  observation and the earlier observation with the longest shared prefix.
- **Reuse input A/B** fills the next probe with an observed sequence so a
  player can change one value without retyping the prefix. This does not
  spend a probe. Submitting a distinct admissible input still spends one of
  the existing five free probes; duplicates and invalid inputs do not.
- **Check observed cases** tests a headless copy of the current factory
  against only the public examples and the player's saved probes. It uses
  the real transport, provenance, memory and tail-quiescence checks, resetting
  memory independently for each observed experiment. The first failing
  observation identifies its step, known output and received value when
  available. Tests can be cancelled and yield between frames.
- Passing all observations is explicitly not a certificate. Only the
  existing independent hidden validation awards stars; the diagnostic
  cannot change the active batch, factory layout, speed, score, hint balance
  or probe count. No hidden oracle result is exposed. Previously stored
  probes are reused; no save format or challenge rules change.
- The current 16 black boxes have 155 public or player-supplied probe examples
  replay-tested at source cadences 1 and 3. Tests also cover unequal sequence
  lengths, the distinction between input and output divergence, bounded
  probe history, and failing isolated tests.

### 6.3.19 — Input provenance and foundry engineering

- Batch logs distinguish wrong numerical results from correct values produced
  from the wrong input rows. In the latter case the log shows the required
  row, the source rows that actually contributed, and the received value.
  Arithmetic exceptions record the consumed operands, machine, tick and
  associated input rows. A zero divisor explicitly identifies operand B.
  Locate machine opens the relevant machine on the floor. If a batch has
  stopped making progress, the log can show observed arithmetic errors even
  before any wrong delivery occurs. An observed error on unrelated inputs is
  labelled as such, rather than asserted to be the cause. Intentional cargo
  discards are not automatically failures; acceptance and certification rules
  remain unchanged.
- Replay-tested ordinary-machine layouts cover all 56 large foundry phases.
  Tighten 52 occupied-tile references (54,431 to 48,689 tiles in aggregate),
  two raw-source references and two reserve targets. At least twelve phases
  have independently demonstrated compact-versus-supply trade-offs.
  Targets are achieved references, not proved global optima; unchanged
  targets are not newly certified by these tests. No paid research is required,
  no base customer quotas or machine star targets change, and earned
  achievements and existing save data are retained.
- Records shows each independent engineering layout's machines, sources,
  occupied tiles and unscored enclosing rectangle area. Reserve comparisons
  and restoration also consider the independently archived compact and supply
  records, so a valid reserve layout is not hidden by another throughput record.
  Previously awarded achievements remain permanent; current engineering
  indicators use the revised targets.
- Reproduce the optional distinction references using the offline
  `build-distinction639.ts` (bundle with esbuild and run for worlds 0–6)
  and `pack-distinction639.py`. The proof bank is replayed by
  `distinction639-tests.ts` at two phase offsets. The actual Intersection
  circuit from the reported issue is covered by `batch639-tests.ts`,
  including certification of the corrected circuit at two source cadences.

### 6.3.19.1 — Coherent machine inspector

- The operand rows display the inputs consumed by the same recorded
  calculation as the result, never a mixture with the newer inlet queue.
  Waiting inputs appear separately; an identical complete waiting set is
  summarized to keep the inspector compact. A failed operation or a filter
  discard displays **No output**, rather than a stale result.
- Dual and pipeline processors preserve coherent per-calculation snapshots;
  pipeline results are labelled calculated, since their release may still
  be pending. Buffered transport explicitly distinguishes acceptance from
  release. Simulation, certification, quotas, save format and scoring are
  unchanged. The new inspector metadata is held only by live factories.
- Regression tests reproduce a Tester that has just compared 1 with 1,
  while 1 and 0 are already waiting. They also cover zero divisors after a
  successful operation, filter rejection, dual outputs, overlapping pipeline
  jobs and identical headless certification results.

### 6.3.19.2 — Distinct priority merger

The Priority merger now has a bold, upright **P** badge and a separate arrow
that follows the output direction. The ordinary round-robin Merger retains
its symmetric converging paths. The distinction does not rely on a thin
coloured stroke, and is shared by the toolbar, library and all map graphics
modes. No routing logic, scores, progression or saves change. Canvas
regression tests check the badge at all four rotations.

### 6.3.20 — Logistics engineering and daily HUD

The active Logistics Lab still has twelve fixed contracts and three evolving
Tooling Workshop phases. The review retains differentiated objectives rather than
adding repetitions. Shared reserve finishing and Cooling allocation are replaced
by versioned contracts 5 and 7:

- **Signed material sorting:** grade numbered cargo by its original sign, not by
  arrival position or transformed value. Use the inspection reference stream;
  both products must retain S1 provenance. A second irregular material mix is
  independently commissioned. The ordinary-machine reference uses five machines.
- **Burst consolidation:** absorb simultaneous half-window supply bursts, then
  operate through a staggered shift. Both origins need 30 deliveries, each within
  35 ticks. The three-machine reference passes both shifts; a direct line, a
  smaller buffer and a tested long conveyor reservoir do not. The latter can
  meet the rate without the delivery deadline.

Contract-by-contract reference decisions (not mathematical proofs of optimality):

| # | Contract | Distinct industrial decision | Reference machines |
|---|---|---|---:|
| 1 | Three finishers | Allocate unique freight among three processes | 4 |
| 2 | Compound machining fleet | Parallel multi-stage capacity | 8 |
| 3 | Four-position production schedule | Preserve serial position through unequal branches | 6 |
| 4 | Three-grade finishing plant | Prefer multiple origins through changing shifts | 4 |
| 5 | Signed material sorting | Inspect actual incoming value and synchronise conditional dispatch | 5 |
| 6 | Reserve-to-production fleet | Recover unused supply for parallel finishing | 8 |
| 7 | Burst consolidation | Queue capacity versus delivery age in two supply schedules | 3 |
| 8 | Flexible product cascade | Adapt to independent customer demand changes | 5 |
| 9 | Adaptive reserve bottleneck | Reserve provenance under variable primary demand | 4 |
| 10 | Crossed finishing galleries | Independent protected crossings with tight deadlines | 7 |
| 11 | Express two-speed plant | Separate urgent compound production from regular transport | 6 |
| 12 | Adaptive underground refinery | Combine priority, a protected trunk and variable processing capacity | 7 |
| 13 | Tooling contracts | Build a shared reproducible-stock backbone | 7 |
| 14 | Numbered production run | Extend the same site with conserved freight and parallel presses | 11 |
| 15 | Priority tooling order | Expand the backbone and add priority sourcing without losing existing orders | 13 |

All fifteen reference layouts pass every stated regime at warm-up offsets
0, 1, 2, 7, 13 and 31 without paid processors. Historical slots for contracts 5
and 7 remain readable for imports and earned progression, but only the new
contracts are displayed. Historical hint purchases for replaced contracts are
refunded and a golden distinction cannot be earned twice for the same slot.

The paired daily-order note occupies its own flexible row; Calendar and other
actions wrap instead of being compressed by long notes. Long supply schedules
are displayed as exact ON/OFF runs for readability.

### 6.3.21 — Algorithmic efficiency in Input Lab

The catalogue remains at 113 contracts. This release improves the constructive
three-star budgets of 25 existing integer, stream and mystery contracts without
changing their input domains, mathematical rules, history, provenance or output
requirements. The updated references use ordinary machines and the free
Distributor only; none requires paid research.

The main gains come from safe Euclidean iteration, carry counting instead of
repeated factorial valuations, exact comparisons and conditional selection,
integer root algorithms, and sharing a binary decomposition pipeline between
synchronized input stations. Stream circuits use strict comparisons and
pairwise differences instead of repeating arithmetic subcircuits. No solution
suggestions or optimization flags are added to the order catalogue. The optional
paid hints now describe viable constructive methods within the new targets.

| Example | Previous three-star budget | New budget |
|---|---:|---:|
| Diagonal address | 91 | 43 |
| Vanishing digits | 89 | 58 |
| Square cutter | 52 | 34 |
| Last seat | 53 | 35 |
| Exclusive choice | 43 | 30 |
| Mismatch | 39 | 25 |
| Intersection | 25 | 22 |
| Interleave | 29 | 23 |
| Sorting gate | 13 | 6 |
| Peak watch | 19 | 11 |

Across the 25 reference factories, total machine count decreases by 243 and
the physical layouts decrease from 28,529 to 13,167 occupied tiles. The
committed reference suite certifies 42,450 rows (two independent seeds at
each of three source cadences), including strict provenance checks for shared
streams and negative tests of priority arbitration. These machine targets are
verified upper bounds, not claims of global optimality.

The edition keys, layouts, verified personal records, purchased hints, and
previously earned achievements remain intact; current stars are recalculated
against the new thresholds. Existing reward progression is preserved, and
the date-fixed daily challenge budgets stay unchanged. Fixed Logistics Lab
contracts 5 and 7 also use first-tier hints specific to their revised rules.
The offline generator and packed, certified layouts are test-only, never
included in the application bundle.

### 6.3.22 — Mathematical mastery and meaningful achievements

Three new optional mastery challenges extend the existing catalogue to ten,
covering every campaign domain and Input Lab:

- Two sequence contracts require explicit constructions without cumulative
  state (Counter remains permitted).
- One function contract requires the requested derivative streams without
  Derivative or Integral, including operations concealed in advanced
  processors.

The extra constraints appear only after a contract is first completed. Its
normal goal, machine-score threshold, progression and research rules remain
unchanged. All ten mastery constraints have physically simulated witness
factories; the three additions need no research-paid machines. The two
sequence alternatives were also tested over 64 terms per depot at all three
source cadences. Their budgets are achievable bounds, not asserted minima.
Mastery replay now enforces consecutive correct shipments, as live depots
do; disordered streams cannot establish a mastery certificate.

The completion dialog prioritizes the current factory's result, saved best
and reference, and explicitly identifies saved-best stars on a slower
replay. Score milestones are grouped separately in Achievements instead
of generating redundant achievement notifications. The same permanent
achievement bits, earned progress, golden-star music entitlements and
ordinary records are preserved.

Mastery has its own archived layout, now restorable from the mastered
order's details or Factory report → Records. Restoring it uses the standard
undoable floor replacement and starts a fresh batch without replacing the
unrestricted best. Qualifying archived factories in existing saves receive
the new optional distinction after verification. Save/backup schema remains
unchanged. No additional reward currency or mandatory contract is added.

### 6.3.23 — Large-factory rendering and construction performance

- Batch floor-grid strokes and decorations, retaining the existing workshop
  texture at each zoom. Reuse bounded, high-resolution cargo sprites in
  Auto/Economy mode only for repeated visual labels; one-off values remain
  vector-rendered. Full graphics remains vector-rendered. Fraction and matrix
  detail follows the exact zoom, not an approximate zoom bucket.
- Index the copied/moved/deleted selection once and draw only tiles
  intersecting the viewport, including translated previews. The actual
  placement checks still cover the complete selection, even off-screen.
- Keep reversible layout splices rather than entire floors in the 60-entry
  undo/redo history. Machine traversal order and independent Program arrays
  are preserved. Replacing an entire floor still supports undo.
- Reuse the minimap image while the simulation and its camera are unchanged.
  Rebuild or resize invalidates the appropriate cache.

On a synthetic 375 × 667 viewport, 300 repeated visible pallets at 20 px per
tile took 11,421 recorded Canvas method calls per warm frame before the
change, versus 959 after it. This is a draw-call count using a recording
context (not a browser FPS or iPhone battery benchmark). The new tests also
cover a maximum-size 7,000-tile preview, 60 edits/undo/redo, actual text
labels across six zoom transitions, and the unchanged 6,401-tile transport
simulation. No simulation, contract, machine-score or save schema changes.

### 6.3.24 — Interrupted-save recovery and safe PWA updates

A mobile browser can suspend a page before an asynchronous IndexedDB
transaction completes. On visibility loss, freeze or page hide, the game
now attempts a small, synchronous local recovery journal for outstanding
committed construction edits and their associated profile metadata. Ordinary
successful saves do not create an additional journal. The journal captures
the whole pending transaction, its acknowledged baseline and its in-flight
intermediate state.

On reopening, reconciliation occurs within one IndexedDB read/write
transaction. The complete baseline or in-flight state must match before
the journal is replayed; a fully saved transaction is simply acknowledged.
A conflicting or malformed journal never replaces existing game records.
Saved games → Review interrupted saves allows export of retained recovery
data or an explicitly validated recovery copy when game metadata is
available. Such a copy combines the interrupted changes with the remaining
stored records and never replaces an existing profile. Retention and
discard are explicit. A stale legacy store is not used if an opened
primary database fails initialization, or if a recovery journal shows
that the primary has been used.

The Update button waits for outstanding saves before worker activation
and again before reloading after activation. It does not reload during an
unfinished construction stroke; a stalled save check returns control after
eight seconds rather than discarding queued changes. Save now uses the same
bounded wait. This does not change the standard backup or database schema.

Recovery is best-effort: localStorage may be unavailable, full, or cleared;
the journal has a 2,000,000-character limit and cannot protect against device
loss or storage eviction. Keep periodic exported backups. Automated tests
exercise all three transaction states, atomic abort/retry, quota and timeout,
concurrent tabs, deletion, malformed records and stale legacy protection
with a controllable IndexedDB test double. Physical iOS interruption testing
remains outstanding.

### 6.3.25 — Unified Comparator

The machine library offers a single Comparator in Common machines. It
starts in exact equality mode; the five other relations unlock after four
campaign wins (or immediately in unrestricted modes, including Input Lab).
The inspector displays the active relation and a direct six-choice picker.
All relations produce a Boolean integer. Equality and inequality support
all objects; ordered comparisons still require rational scalars.

Both historical tile IDs remain supported, with identical appearance and
equality processing. Equality uses the original Tester ID internally;
selecting a different relation changes the ID and mode without changing
the tile's position, orientation or operand order. Existing saved plans,
records, research and machine counts are preserved. Blueprint permissions
check the selected relation rather than the historical ID. Hints and licence
labels use the unified name.

### 6.3.26 — Conveyor deletion and frame recovery

A failed auxiliary Canvas allocation (for example under graphics-memory
pressure) previously threw from sprite generation before the next animation
frame was scheduled. The resulting frozen drawing could retain deleted
belts even though the editable floor had changed, and all visible cargo
stopped moving. This is a reproduced failure mechanism, not a diagnosis of
every reported freeze.

The frame callback now schedules its successor independently of the drawing
work. Sprite, cargo and minimap caches are optional: allocation/context/blit
failures release cached native backing stores and switch to vector drawing
for the session, without changing the simulation or saved preferences.
Cache eviction, clearing and transient machine icons release backing stores
explicitly. An unexpected frame drawing error resets the drawing state and
permits repainting; an unexpected simulation error pauses rather than
silently continuing a partially executed tick. Main Canvas context loss
waits for restoration before advancing production.

Cancelled, lost-capture or interrupted pointer gestures now use the same
stroke-finalization path; a partially drawn/erased stroke cannot leave the
simulation using stale topology after the pointer disappears. Stale tile
references cannot erase unrelated equipment through splice(-1, 1).
No gameplay rules, score thresholds or save formats are changed.

The new recording-Canvas regression injects allocation failure into a
running factory, deletes a belt, checks that only the surviving belt is
drawn and cargo continues, verifies undo/redo and confirms that a thrown
frame cannot stop subsequent callbacks. Actual memory-pressure/gesture-loss
behavior on physical iOS devices still requires field testing.

### 6.4.0 — Discovery and construction ergonomics

- Move is a direct drag tool: drag equipment (including movable customer and
  input terminals) to a free tile; drag empty floor to pan. A tap opens the
  inspector. Shift/middle-button drag still pans; Ctrl/Cmd-drag selects
  blocks. Interrupted and invalid drops do not commit a relocation.
- Conveyor strokes display the actual prospective belt arms, including
  changed neighboring junctions, while the simulation is stopped. A drawn
  segment declares its intended inlet (tap a belt for Auto or a different
  inlet); red marks a blocked edge. Hover, touch placement and inspection
  show blue incoming ports and orange outgoing ports, with operand letters
  when their assignment is determined by the topology.
- Every multi-depot contract exposes each target and progress directly on
  the floor HUD, including industrial live rates and multi-output Lab
  batches. Tap Dn to locate the depot. On very large sites the list scrolls
  inside the card; short targets use two columns on compact screens.
  Commissioning and the batch validation rules are unchanged.
- New campaigns introduce Multiply after integer order 1, Subtract after 2,
  Splitter after 3, Crossing and Merger after 4, Quotient/Remainder after 5,
  Comparator and Filter after 6, stateful equipment and Distributor after
  7, and later routing licences after 8. The original targets, scoring
  references and world progression are unchanged. Existing profiles keep
  their previous basic-equipment access; the new profile flag survives
  backup/import/duplication. Special modes retain their rosters.
- The library lists only usable machines and hides empty category tabs.
  Future equipment is described in the Technology tree instead.

### 6.4.1 — Mathematical Factory and interactive training

- The displayed title, HTML metadata and application manifest now use
  **Mathematical Factory**. The original GitHub Pages path, service-worker
  scope, manifest identity, IndexedDB and local-storage namespaces, backup
  schema and audio cache remain unchanged, so previous installations and
  exported saves stay compatible. An installed launcher may retain its
  original label until the operating system refreshes its web-app metadata.
- New games open a four-lesson interactive training site before the campaign:
  connect a belt, draw a corner, add two inputs, and drag/rotate a source.
  Each lesson uses the actual construction controls and delivery simulation,
  including directional belt geometry, inspector, and undo. The orange tile
  guides are suggestions rather than a solution restriction, except the
  relocation lesson specifically checks the new source position and direction.
- Skip at any time, restart a lesson, or replay training from How to play.
  Training uses an ephemeral floor, has no stars, credits or research, and
  does not alter the previous saved layout or record. Returning loads the
  previous order through the ordinary resume path; unfinished batches restart
  as on an ordinary reload.
- The teaching panel and camera fit adapt to desktop, portrait phones and
  short landscape screens. No existing campaign objectives or thresholds change.

### 6.4.2 — Operand order and a stable inspector

- The five-lesson tutorial now includes a reversed subtraction. Inspect
  Subtract and use **Swap A / B**: the same inputs change from 2 − 3 to
  3 − 2. Training checks the actual swapped machine and its correct deliveries.
- The inspector has a fixed viewport-relative height and a separate, scrollable
  live-reading pane. Rotate, Swap A / B, Move, Remove and configuration controls
  remain anchored even when rapidly changing readings, errors or matrices
  change the size of their contents. Conveyor shape controls are also anchored.
- Existing saves, PWA identity and campaign progression are unchanged.

### 6.4.3 — Algebelt

- The game is now **Algebelt**, with the title-screen subtitle *Factories for the Working Mathematician*.
  The short name, manifest, installation instructions and backup filenames use Algebelt.
  The GitHub Pages URL, manifest ID, save formats and storage/cache namespaces remain unchanged.
- Order completion and Frontier certification screens no longer include a Technology shortcut.
  Research is still available from the Factory map, Settings and the machine library; all stars,
  research points and existing unlocks are retained.
