# Contributing to HireLens

Use Node.js 22 or newer. Run `node --test tests/engine.test.mjs` and `node --check app.js`. To try the interface, serve the repository root using `python -m http.server 8000` and open http://localhost:8000.

Useful review areas:
- reproducible extraction or exact-phrase matching errors;
- misleading evidence labels, unsupported resume formats, and edge cases;
- keyboard navigation, accessible labels, CSV quoting and privacy warnings.

Use fictional resumes only; never upload or commit real applicant data in a reproduction. Describe the browser/version, exact synthetic input, expected vs actual behavior and test results. Coverage is not a hiring decision or a measure of candidate quality. Keep changes focused and avoid claims of model fairness or accuracy without appropriate evidence.

No redistribution license is currently declared for the original project; vendor dependencies retain their separate notices. Contact the owner before redistributing or integrating the project.
