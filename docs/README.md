# Never Bin Easier — interactive waste station

A static browser application for the individual evaluation and redesign of the original shared-opening waste sorting station. The digital interface is the primary redesigned interaction; the physical model complements it.

## Run locally
Open `index.html` in a browser. Keep `styles.css`, `app.js`, and `iteration-1.html` in the same folder. No installation, API keys, internet connection or build process is needed.

## Publish using GitHub Pages
1. Extract the ZIP. Create a GitHub repository (for example `Never-Bin-Easier-Prototype`).
2. Upload the files **inside** the extracted project folder to the repository root, not the enclosing ZIP or directory. The root must contain `index.html`.
3. In repository Settings → Pages, select Deploy from a branch, choose `main` and `/ (root)`, then Save. A public repository is usually simplest for a student demonstration.
4. Open the published site after deployment. Copy the actual URL displayed by GitHub Pages into the report introduction and Section 9.2. Test the link in a private browser window. No deployment has been performed by this package.

## Iterations
- Iteration 1 (`iteration-1.html`): the existing feedback-state prototype, retained without rewriting its history.
- Iteration 2 (`index.html`): explicit item selection and placement; guided recovery; sequential disposal for mixed items; busy and unavailable handling; session trace; display-only mode; responsive interface; optional sound; manual or automatic processing.

## Demonstration
Use Experience. Choose an example, place it in the opening, and follow the simulated actions. For screenshots, open demonstration settings and turn automatic processing off. Finish processing manually; completion remains visible until you finish the item. Display only hides the demonstration controls; Escape or Return to demonstration restores them. The public display itself is non-touch.

Recommended journeys: dry paper; partly filled cup (empty then retry); mixed items (separate then dispose each); oversized box; unrecognised item (one retry then reject); second item while processing; unavailable station (alternative disposal then restore). Session history records simulated events and can export JSON. Reloading clears history.

## Design rationale and boundaries
The implementation is based on the evaluation themes of discoverability, status visibility, completion, transparency, error recovery, and hygiene. Rejection sound reflects participant P05's suggestion. Example items have predefined outcomes; the app does not give real recycling advice or perform recognition, sorting, or environmental measurement. Retrieval, safe mechanical operation, screen cleaning and installation require physical development. Display protection is conceptual; timings are illustrative. No new participant testing is claimed. Do not present this as a production waste management system.

## Academic documentation
The supplied implementation was developed with ChatGPT assistance from the student's evaluation-informed requirements. Review, adapt and test the source yourself; acknowledge the assistance accurately in the report according to the lecturer's academic requirements. Do not describe the supplied code as independently authored. The visible station interface does not include authorship wording because it represents the user-facing product experience.

## Suggested report evidence
Capture Iteration 1, Iteration 2's complete layout, and complete journeys from Ready through outcome and return to Ready (or alternative disposal). Capture the physical model separately. Use the trace to document demonstration actions, not participant measurements. Add the actual published link once deployed.
