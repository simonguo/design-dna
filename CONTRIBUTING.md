# Contributing

Use Node 20+ and Chrome, Edge or Chromium with a working sandbox. Run `npm ci`, `npm test` and `npm run demo`. Tests only use local pages. Open the generated report, switch languages and themes, and download the ZIP before changing the export format.

## Where to start

- `src/capture.js` controls page loading and browser contexts. Keep captures read-only and isolated.
- `src/sample.js` runs in the browser. Use a small local fixture for new measurements. Avoid collecting page text, identifiers, URL queries or network payloads.
- `src/export.js` produces CSS, Markdown, skills and localized ZIPs. Keep machine keys stable and document format changes.
- `src/report.html` must work as a standalone file without network access. Render page-derived content with textContent.
- Add translations under `src/locales` and register them in `src/i18n.js`. Keep placeholders and table column counts intact. Include a narrow-screen test and update help.

## Pull requests

Explain the use case, how to reproduce it and how you tested the change. Include a screenshot for UI changes using the built-in fixture. Redact any private site details. Update both README files when changing the CLI. Maintainers can regenerate the public demo with `npm run build:demo`.

For a bug involving a security boundary, report it privately to the maintainer using GitHub's private reporting option if available. Keep private details out of public issues.
