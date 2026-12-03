# Never Bin Easier: interactive waste station

A static browser application for the individual evaluation and redesign of the original shared-opening waste sorting station. The digital interface is the primary redesigned interaction; the physical model complements it.

**Live site:** https://kamauneema-ux.github.io/Never-Bin-Easier/

## Run locally
Open `index.html` in a browser. Keep `styles.css`, `app.js` and `iteration-1.html` in the same folder. No installation, API keys, internet connection or build process is needed.

## Publishing
The site is published with GitHub Pages from the `main` branch, `/docs` folder (Settings → Pages → Deploy from a branch). Pushing changes to `docs/` on `main` updates the live site within a few minutes.

Direct links to each section:
- Experience: https://kamauneema-ux.github.io/Never-Bin-Easier/
- How it works: https://kamauneema-ux.github.io/Never-Bin-Easier/#how-it-works
- Session history: https://kamauneema-ux.github.io/Never-Bin-Easier/#session-history
- Iteration 1: https://kamauneema-ux.github.io/Never-Bin-Easier/iteration-1.html

## Iterations
- Iteration 1 (`iteration-1.html`): the original feedback-state prototype, retained with wording corrections only.
- Iteration 2 (`index.html`): explicit item selection and placement; guided recovery; sequential disposal for mixed items; busy and unavailable handling; a hooded station illustration with a status light strip and compartment indicators that mirror the confirmed destination; a session trace with timings; display-only mode; responsive interface; optional sound; manual or automatic processing.

## Demonstration
Use Experience. Choose an example, place it in the opening and follow the simulated actions. For screenshots, open the demonstration settings and turn automatic processing off. Finish processing manually; completion remains visible until you finish the item. Display-only mode hides the demonstration controls; Esc or "Return to the demonstration" restores them. The public display itself is non-touch.

Recommended journeys: dry paper; partly filled cup (empty, then retry); mixed items (separate, then dispose of each); oversized box; unrecognised item (one retry, then rejection); second item while processing; unavailable station (alternative disposal, then restore). Each journey can be launched directly from How it works → Seven scenarios to try. How it works also maps requirements R01–R16 to the evaluation themes F1–F7 and compares the two iterations. Session history records simulated events with timings and can export them as JSON. Reloading clears the history.

## Design rationale and boundaries
The implementation is based on the evaluation themes of discoverability, status visibility, completion, transparency, error recovery and hygiene. The rejection sound reflects participant P05's suggestion. Example items have predefined outcomes; the app does not give real recycling advice or perform recognition, sorting or environmental measurement. Retrieval, safe mechanical operation, screen cleaning and installation require physical development. Display protection is conceptual; timings are illustrative. No new participant testing is claimed. Do not present this as a production waste management system.

## Academic documentation
The supplied implementation was developed with ChatGPT assistance from the student's evaluation-informed requirements. The Iteration 2 visual redesign, guided journeys, traceability view and wording corrections were developed with assistance from an AI coding assistant (GitHub Copilot). Review, adapt and test the source yourself; acknowledge the assistance accurately in the report according to the lecturer's academic requirements. Do not describe the supplied code as independently authored. The visible station interface does not include authorship wording because it represents the user-facing product experience.

## Suggested report evidence
Capture Iteration 1, Iteration 2's complete layout and complete journeys from READY through the outcome and back to READY (or alternative disposal). Capture the physical model separately. Use the trace to document demonstration actions, not participant measurements.
