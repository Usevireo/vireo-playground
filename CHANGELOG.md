# Changelog

The same releases, with links to try each one, are on [usevireo.dev/changelog](https://www.usevireo.dev/changelog).

## 1.5.2 · 3 Dec 2026

- **Telegram guard points to Scam Check.** Every warning now ends with a line telling members they can check a DM they got privately at usevireo.dev/scam-check. Covered by the existing warning-text test.

## 1.5.1 · 3 Dec 2026

- **Telegram guard example** (`examples/telegram-guard`). A zero-dependency bot that checks group messages with the Vireo API and warns about, or deletes, likely scams and spam. Strict per-field thresholds and whole-word matching, so it only acts when the API is confident. `--dry-run` tries it on a text file without Telegram.
- 6 new tests, 65 in total.

## 1.5.0 · 2 Dec 2026

- **Lead qualification template** (`leads`): `intent` (buying, exploring), `company_size` (enterprise, team, individual), `timeline` (now, this quarter, no rush) and `wants_demo`. Sorts inbound sales messages so the hot ones reach a person first.
- Available in the playground on usevireo.dev, the full playground, the engine and the command line (`--template leads`).

## 1.4.0 · 1 Dec 2026

- **Whole-word matching.** `{ wholeWords: true }` makes every keyword match whole words only, so "how" no longer matches inside "show". Prefix a single keyword with `=` (for example `=how`) to make just that one strict. Punctuation and the start or end of a message count as boundaries.
- Off by default: existing results do not change, and the built-in examples give the same answers either way.
- `--whole-words` on the command line, and a Whole words only switch in the playground on usevireo.dev.
- 8 new tests, 58 in total.

## 1.3.0 · 1 Dec 2026

- **CSV import.** `fromCSV(text, column?)` reads the messages out of a CSV file, picking the message, text or body column automatically, and `parseCSV` handles quotes and line breaks inside cells. Files exported by `toCSV` read straight back in.
- **Command line.** `examples/batch.js` reads `.csv` files directly. `examples/tickets.csv` is a sample.
- **Playground.** Drop a CSV on the playground at usevireo.dev, or use Import CSV in batch mode.
- 8 new tests, 50 in total.

## 1.2.0 · 1 Dec 2026

- **Per-field thresholds.** Every function that takes a threshold also accepts `{ field: number, '*': number }`. On the sample messages, keeping 0.8 but giving `urgency` a 0.5 bar moves 4 of 8 messages from review to auto. Works in `route`, `decideBatch`, `toCSV`, share links and the command line (`--field urgency=0.5`).
- **Negation handling.** A keyword preceded by "not", "no", "never", "don't" and similar words, within four words in the same clause, no longer counts. Ignored words are shown in `why`. Turn it off with `{ negation: false }` or `--no-negation`.
- **Templates.** "not urgent" and "whenever" now read as low urgency.
- 15 new tests, 42 in total.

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
