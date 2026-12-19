# HireLens

A single-role recruiting workspace that runs in the browser. Start a static server inside the folder containing index.html with `python -m http.server 8000` and open http://localhost:8000 in recent Chrome. No key or build required. Use HTTP instead of opening the file directly so PDF.js can load its worker.

## Demo

1. Explore 12 fictional applicants. Open one to inspect quotes and interview prompts.
2. Choose New role, paste a job description and suggest skills. Correct the criteria before saving.
3. Upload a batch of text-based PDF, DOCX or TXT resumes. Select a candidate, inspect evidence, bookmark and export the shortlist. Data lives in memory until refresh. Never commit applicant data.
4. Job studio produces editable template copy and rule-based channel suggestions.

## Method and limitations

engine.js matches exact phrases and selected aliases, counts each criterion once, and skips some negated phrases. It trains a small multinomial Naive Bayes classifier on built-in illustrative phrases to distinguish work examples from simple mentions. Example counts break coverage ties. Coverage does not assess proficiency, experience duration or suitability. This English-language prototype has no accuracy validation, no OCR and no automatic rejection. Verify every result. Names are inferred from first lines. Complex layouts may extract incorrectly.

app.js handles the interface, sample data, review actions, exports and job post templates. PDF.js and Lucide are third-party dependencies with licenses in vendor. The hosted build adds a source download in Help.

## Smoke test

Paste a resume containing “Built a React dashboard using TypeScript. Skills: HTML, CSS.” against the default role. Expect four of ten criteria, two work examples, two mentions and six unverified criteria. Shortlist and check the CSV export.
