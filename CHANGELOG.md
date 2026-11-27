# Changelog

The same releases, with links to try each one, are on [usevireo.dev/changelog](https://www.usevireo.dev/changelog).

## 1.1.1 · 27 Nov 2026

- **Safer CSV.** Cells that start with `=`, `+`, `-` or `@` are prefixed so spreadsheet apps never run them as formulas.
- **Docs.** Full README, contributing guide and security policy.

## 1.1.0 · 27 Nov 2026

- **Schema validation.** `validateFields` and `normalizeFields` for custom fields.
- **Share links.** `encodeShare`, `decodeShare` and `shareUrl`, compatible with links from usevireo.dev.
- **Browser demo** in `demo/`, with single and batch modes, share links, CSV and JSON.
- **More examples:** custom fields and share links from the command line.
- **Docs:** how the scoring works, and every built-in template.
- **CI:** tests run on Node 18, 20 and 22 for every push.

## 1.0.0 · 27 Nov 2026

- **Public repo.** The playground engine with tests and a command-line batch example.

## On usevireo.dev

### 27 Nov 2026

- **Batch mode.** Decide up to 200 messages at once. Shows which are fully auto and which need review. Export as CSV or JSON.
- **Share a decision by link.** The link reopens the same template, message, threshold and result. Copy JSON for the output.
- **Playground on the homepage.** The "Try It Here" section of usevireo.dev.
- **Playground v1.** Custom fields and three templates: support triage, payment risk, moderation.
- **Playground v0.** Typed fields, confidence scores, threshold routing and explanations for a support-triage schema.

### 26 Nov 2026

- usevireo.dev and docs live.
- $VIREO launched on Pons (Robinhood Chain).
