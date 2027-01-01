# Security and privacy

Resume processing is browser-local in the provided prototype. Real applicant names, extracted text, and downloaded CSVs can contain personal data. Keep those out of issue reports, logs and commits. A CSV remains on disk after the tab closes; only export when authorized. Spreadsheet import behavior varies; treat untrusted cells as text.

For suspected vulnerabilities or unintended data exposure, use GitHub's private vulnerability reporting feature if available, or contact the repository owner privately through their publicly available profile contact information. Do not post exploit details, credentials, or personal data in public issues. Report ordinary bugs with a minimal fictional reproduction.

HireLens is a prototype without a published security support or response-time guarantee. Do not use it as a production service handling sensitive data without an appropriate security and privacy review.
