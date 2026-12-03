<p align="center">
  <a href="https://www.usevireo.dev"><img src="assets/cover.png" alt="Vireo: typed decisions with a confidence score" width="100%"></a>
</p>

<p align="center">
  <a href="https://www.usevireo.dev"><img src="assets/vireo-logo.png" width="72" alt="Vireo logo"></a>
</p>

<h1 align="center">Vireo</h1>

<p align="center">
  <b>Typed decisions with a confidence score, so software knows when to act and when to ask a person.</b>
</p>

<p align="center">
  <a href="https://www.usevireo.dev">Website</a> ·
  <a href="https://www.usevireo.dev/#playground">Live playground</a> ·
  <a href="https://www.usevireo.dev/docs">Docs</a> ·
  <a href="https://www.usevireo.dev/changelog">Changelog</a> ·
  <a href="https://x.com/usevireo">X</a>
</p>

<p align="center">
  <a href="https://github.com/Usevireo/vireo-playground/actions/workflows/test.yml"><img src="https://github.com/Usevireo/vireo-playground/actions/workflows/test.yml/badge.svg" alt="test"></a>
  <img src="https://img.shields.io/badge/node-%3E%3D18-1b1a22" alt="node >= 18">
  <img src="https://img.shields.io/badge/dependencies-0-1b1a22" alt="zero dependencies">
  <img src="https://img.shields.io/badge/license-MIT-ffb547" alt="MIT license">
  <a href="https://x.com/usevireo"><img src="https://img.shields.io/badge/follow-%40Usevireo-1b1a22?logo=x" alt="Follow @Usevireo on X"></a>
  <a href="https://heyresearch.xyz/project/vireo?utm_source=badge&utm_medium=readme"><img src="https://heyresearch.xyz/api/badge/vireo" alt="Vireo on HEY Research Lab"></a>
</p>

---

## Table of contents

- [Overview](#overview)
- [Why Vireo](#why-vireo)
- [How it works](#how-it-works)
- [Features](#features)
- [Getting started](#getting-started)
- [Usage](#usage)
- [Built-in templates](#built-in-templates)
- [Output format](#output-format)
- [Choosing a threshold](#choosing-a-threshold)
- [Negation](#negation)
- [Custom fields](#custom-fields)
- [Share links](#share-links)
- [API reference](#api-reference)
- [Project structure](#project-structure)
- [Testing](#testing)
- [Limitations](#limitations)
- [Roadmap](#roadmap)
- [FAQ](#faq)
- [Contributing](#contributing)
- [$VIREO](#vireo-token)
- [Links](#links)
- [License](#license)

## Overview

This repository is the engine behind the playground on [usevireo.dev](https://www.usevireo.dev/#playground).

You give it a message and a set of fields. Each field comes back with a **typed value**, a **confidence score** between 0 and 1, and **the words that produced it**. A threshold then routes each field to **auto**, where software acts on it, or **review**, where a person checks it.

```
$ node examples/batch.js examples/messages.txt --threshold 0.7

01 REVIEW I was charged twice for my November invoice, please refund one of them.
   team=billing (0.95)  urgency=high (0.53, review)  is_refund_request=true (0.96)
02 AUTO   The app crashes every time I upload a photo. I need this fixed today, it is blocking my whole team.
   team=support (0.93)  urgency=high (0.70)  is_refund_request=false (0.80)
...
8 messages · 4 fully auto · 4 need review · threshold 0.7
```

> [!NOTE]
> This is a rule-based reference implementation of the Vireo Decide interface: the schema format, confidence scores and threshold routing. It runs locally with no network calls. It is not the trained model.

## Why Vireo

Most automation that reads text returns an answer and nothing else. A support ticket gets a team, a payment gets a risk label, a post gets a moderation flag, and every answer looks equally certain. When one of them is wrong, nobody finds out until a customer does.

Vireo is built around a different contract:

1. **Every field has a type.** An enum can only be one of its options. A boolean is `true` or `false`. No free text to parse.
2. **Every field has a confidence.** The score says how sure the decision is, field by field.
3. **You choose the threshold.** Fields above it run automatically. Fields below it go to a person.
4. **Every answer explains itself.** You can see which words led to which value.

The result is automation you can turn up or down with one number, instead of all or nothing.

## How it works

```mermaid
flowchart LR
    A[Message] --> B[Schema<br/>fields and options]
    B --> C[Score each field<br/>value + confidence + why]
    C --> D{confidence<br/>at or above<br/>threshold?}
    D -- yes --> E[auto<br/>software acts]
    D -- no --> F[review<br/>a person checks]
```

1. **Match.** Each option lists keywords. The engine finds which keywords appear in the message.
2. **Score.** The option with the strongest evidence wins. Its confidence grows with the number of matches and with how clearly it beat the other options. No evidence means low confidence, not a guess.
3. **Route.** Each field is compared with the threshold and marked `auto` or `review`.
4. **Explain.** Every field records the words it matched.

The full formula is in [docs/how-it-works.md](docs/how-it-works.md).

## Features

| Feature | Description |
|---|---|
| Typed decisions | Boolean and enum fields, each with a confidence between 0 and 1 |
| Threshold routing | Every field goes to auto or review, with one bar for all fields or a separate bar per field |
| Negation handling | "I do not want a refund" is not counted as a refund request |
| Whole-word matching | Optional: "how" stops matching inside "show". On for every keyword, or per keyword with `=how` |
| Explanations | Every answer lists the words it was based on |
| Batch | Up to 200 messages per run, with fully-auto and needs-review counts |
| Import | Read messages from a CSV file: the message, text or body column is found automatically |
| Export | CSV with value, confidence and route per field, or JSON |
| Share links | A decision encoded in the URL, no account or server |
| Custom fields | Define your own schema, with validation that reports every problem in one pass |
| Templates | Support triage, payment risk, moderation, lead qualification |
| Runtime | Node 18+ and modern browsers |
| Dependencies | None |

## Getting started

### Requirements

- Node.js 18 or newer for the command line and tests
- Any modern browser for the demo

### Install

Clone the repository:

```bash
git clone https://github.com/Usevireo/vireo-playground.git
cd vireo-playground
npm test
```

Or add it to an existing project straight from GitHub:

```bash
npm install github:Usevireo/vireo-playground
```

```js
const vireo = require('vireo-playground');
```

### Try it in 30 seconds

```bash
node examples/batch.js examples/messages.txt --threshold 0.7
```

Or open the [live playground](https://www.usevireo.dev/#playground) in your browser.

## Usage

### Command line

```bash
node examples/batch.js examples/messages.txt                       # readable output
node examples/batch.js examples/messages.txt --csv > decisions.csv # CSV file
node examples/batch.js examples/tickets.csv                        # read a CSV of tickets
node examples/batch.js posts.txt --template moderation --threshold 0.85
node examples/custom-fields.js "Love it, what does the team plan cost?"
node examples/share-link.js "I was charged twice, please refund"
node examples/share-link.js --open "https://www.usevireo.dev/#d=..."
node examples/telegram-guard/bot.js --dry-run examples/telegram-guard/sample-chat.txt  # Telegram scam guard
```

`node examples/batch.js <file> [options]` reads one message per line, or a `.csv` file using its message, text or body column.

| Option | Default | Description |
|---|---|---|
| `--template` | `support` | `support`, `payments`, `moderation` or `leads` |
| `--threshold` | `0.8` | Fields at or above this confidence are routed to auto |
| `--field` | none | Per-field threshold, for example `--field urgency=0.6`. Repeat for more fields |
| `--no-negation` | off | Count negated keywords as normal matches |
| `--whole-words` | off | Match every keyword as a whole word only |
| `--csv` | off | Print CSV instead of readable text |

### Node

```js
const { PRESETS, decide, route } = require('vireo-playground');

const result = decide(
  'I was charged twice for my November invoice, please refund one of them.',
  PRESETS.support.fields
);

const routed = route(result, 0.8);

if (routed.team.route === 'auto') assignTo(routed.team.value);
else sendToReviewQueue(result);
```

### Browser

```html
<script src="src/vireo-decide.js"></script>
<script src="src/share.js"></script>
<script>
  const r = Vireo.decide('Send me your seed phrase', Vireo.PRESETS.moderation.fields);
  const link = VireoShare.shareUrl(location.href, {
    template: 'moderation',
    message: 'Send me your seed phrase',
    threshold: 0.8,
  });
</script>
```

### Visual demo

Open `demo/index.html` in a browser. It has single and batch modes, the threshold slider, share links, CSV download and JSON copy, all built on the files in `src/`.

## Built-in templates

Each template is a normal schema, so you can copy one and change it. Full field lists are in [docs/templates.md](docs/templates.md). All results below are at a threshold of 0.8.

### Support triage

Fields: `team` (billing, support, sales), `urgency` (high, medium, low), `is_refund_request` (boolean).

| Message | team | urgency | is_refund_request |
|---|---|---|---|
| I was charged twice for my November invoice, please refund one of them. | billing · 0.95 · auto | high · 0.53 · review | true · 0.96 · auto |
| The app crashes every time I upload a photo. I need this fixed today, it is blocking my whole team. | support · 0.93 · auto | high · 0.70 · review | false · 0.80 · auto |

### Payment risk

Fields: `risk` (high, low), `action` (hold, approve), `is_dispute` (boolean).

| Message | risk | action | is_dispute |
|---|---|---|---|
| $2,400 purchase on a brand new card, third attempt in 5 minutes, shipping to a different country. | high · 0.95 · auto | hold · 0.87 · auto | false · 0.80 · auto |
| Regular monthly $15 purchase from an existing customer, same card as usual. | low · 0.96 · auto | approve · 0.95 · auto | false · 0.80 · auto |
| Customer disputes a charge, says they never made this order. | high · 0.87 · auto | hold · 0.72 · review | true · 0.96 · auto |

### Moderation

Fields: `spam` (boolean), `scam_risk` (high, low), `tone` (positive, negative, neutral).

| Message | spam | scam_risk | tone |
|---|---|---|---|
| Send me your seed phrase to claim your free reward. | true · 0.97 · auto | high · 0.87 · auto | positive · 0.40 · review |
| Great update today, looking forward to v2! | false · 0.80 · auto | low · 0.93 · auto | positive · 0.87 · auto |

### Lead qualification

Fields: `intent` (buying, exploring), `company_size` (enterprise, team, individual), `timeline` (now, this_quarter, no_rush), `wants_demo` (boolean).

| Message | intent | company_size | timeline | wants_demo |
|---|---|---|---|---|
| We are a fintech with SSO and an annual contract in mind. Can we book a demo this week? | buying · 0.95 · auto | enterprise · 0.87 · auto | now · 0.72 · review | true · 0.84 · auto |
| Just a student looking around, how does the free plan work? | exploring · 0.95 · auto | individual · 0.72 · review | no_rush · 0.72 · review | false · 0.80 · auto |

Notice the `tone` of the scam message: with no real signal, the engine returns 0.40 and sends it to review instead of guessing.

## Output format

### `decide()`

```json
{
  "team":              { "value": "billing", "p": 0.95, "why": "matched: charge, charged, invoice, refund" },
  "urgency":           { "value": "high",    "p": 0.53, "why": "matched: twice" },
  "is_refund_request": { "value": true,      "p": 0.96, "why": "matched: refund, charged twice" }
}
```

| Key | Type | Meaning |
|---|---|---|
| `value` | `string` or `boolean` | The decided option |
| `p` | `number` | Confidence from 0 to 1, rounded to two decimals |
| `why` | `string` | The matched words, or why confidence is low |

### `route()`

```json
{
  "team":              { "value": "billing", "confidence": 0.95, "route": "auto" },
  "urgency":           { "value": "high",    "confidence": 0.53, "route": "review" },
  "is_refund_request": { "value": true,      "confidence": 0.96, "route": "auto" }
}
```

### CSV

One row per message. For every field there are three columns: the value, `<field>_confidence` and `<field>_route`. The last column, `route`, is `auto` only when every field cleared the threshold.

```csv
message,team,team_confidence,team_route,urgency,urgency_confidence,urgency_route,is_refund_request,is_refund_request_confidence,is_refund_request_route,route
"I was charged twice for my November invoice, please refund one of them.",billing,0.95,auto,high,0.53,review,true,0.96,auto,review
```

### Importing CSV

`fromCSV` reads messages from any CSV file. It uses a column named `message`, `text`, `body`, `content`, `comment`, `ticket`, `description`, `note` or `post` when the header has one, and the first column otherwise. Quotes, escaped quotes and line breaks inside a cell are handled, and a file exported by `toCSV` reads straight back in.

```js
const { messages } = fromCSV(fs.readFileSync('tickets.csv', 'utf8'));
decideBatch(messages, PRESETS.support.fields, 0.8);
```

On usevireo.dev, drop a `.csv` file on the playground or use **Import CSV** in batch mode.

Values with commas, quotes or line breaks are quoted and escaped, and cells that start with `=`, `+`, `-` or `@` are prefixed so spreadsheet apps never run them as formulas. The file opens cleanly in Excel, Google Sheets and pandas.

## Choosing a threshold

The threshold is the trade-off between automation and safety. Here is the effect on the eight sample messages in `examples/messages.txt` with the support template:

| Threshold | Fully auto | Need review |
|---|---|---|
| 0.60 | 4 | 4 |
| 0.70 | 4 | 4 |
| 0.80 | 0 | 8 |
| 0.90 | 0 | 8 |

How to pick one:

- **Start high** (0.85 or more) where a wrong action is expensive: refunds, payment holds, account bans.
- **Go lower** (around 0.7) where a mistake is cheap and easy to undo: tagging, routing to a queue, sorting.
- **Look at what lands in review.** If most of it turns out to be correct, lower the threshold. If wrong answers slip through as auto, raise it.
- **Watch individual fields.** In the table above, `urgency` is the field that holds messages back at 0.8. Give it its own bar instead of lowering the bar for everything.

### Per-field thresholds

Pass an object instead of a number. Fields that are not listed use `'*'`, or 0.8 when there is no `'*'`.

```js
route(result, { urgency: 0.5, '*': 0.8 });
decideBatch(messages, fields, { urgency: 0.5, '*': 0.8 });
```

```bash
node examples/batch.js examples/messages.txt --threshold 0.8 --field urgency=0.5
```

On the same eight messages:

| Thresholds | Fully auto | Need review |
|---|---|---|
| `0.8` for every field | 0 | 8 |
| `0.8`, but `urgency` at `0.5` | 4 | 4 |

`team` and `is_refund_request` keep the strict 0.8 bar, while `urgency`, which is cheap to get wrong, is allowed through earlier. Share links and CSV export carry per-field thresholds too.

## Negation

A keyword does not count when a negation word appears up to four words before it, in the same clause.

| Message | `is_refund_request` | Why |
|---|---|---|
| Please refund me | `true` · 0.84 | matched: refund |
| I do not want a refund, just fixing the invoice address | `false` · 0.89 | negated: refund |
| No problem with the app. Please refund my last invoice. | `true` | the negation is in a different sentence |
| It's not the login, but I need a refund | `true` | "but" starts a new clause |

Negation words: `not`, `no`, `never`, `without`, `nor`, `neither`, `don't`, `didn't`, `doesn't`, `isn't`, `wasn't`, `aren't`, `haven't`, with or without the apostrophe. `can't` and `cannot` are left out on purpose: "I can't log in" describes a problem, it does not deny one.

Negated words are listed in `why`, so you can always see what was ignored. To turn the feature off, pass `{ negation: false }` to `decide` or `decideBatch`, or `--no-negation` on the command line.

## Whole words

By default a keyword matches anywhere in the message, so `how` also matches inside `show`. Two ways to make it stricter:

```js
decide('Please show me the invoice', fields, { wholeWords: true }); // every keyword
{ v: 'low', k: '=how, quick question' }                             // one keyword
```

Punctuation and the start or end of the message count as word boundaries, so `how?` and `(how)` still match. The option is off by default, and the built-in examples give the same answers either way. On the command line use `--whole-words`, and in the playground tick **Whole words only**.

## Custom fields

A schema is a list of fields. Each field is a `boolean` or an `enum`, and each option lists the comma-separated keywords that point to it.

```js
const { normalizeFields, validateFields, decide, route } = require('vireo-playground');

const fields = normalizeFields([
  { name: 'sentiment', type: 'enum', options: [
    { v: 'positive', k: 'love, thanks, great, nice' },
    { v: 'negative', k: 'angry, broken, worst, refund' },
    { v: 'neutral',  k: 'question, how, when' },
  ] },
  { name: 'mentions_price', type: 'boolean', options: [{ v: 'true', k: 'price, pricing, cost, plan' }] },
]);

const check = validateFields(fields);
if (!check.ok) throw new Error(check.errors.map((e) => `${e.field}: ${e.message}`).join('\n'));

route(decide('Love the update, what does the team plan cost?', fields), 0.8);
```

### Validation rules

| Rule | Limit |
|---|---|
| Field names | Start with a letter, then `a-z`, `0-9` or `_`, up to 40 characters, unique |
| Fields per schema | 1 to 12 |
| Options per field | Boolean: exactly 1 (the keywords for `true`). Enum: 2 to 8 |
| Options | Every option needs a unique value and at least one keyword |

`validateFields` never throws. It returns every problem at once, so an editor can show each error next to the right field:

```json
{
  "ok": false,
  "errors": [
    { "field": "Bad Name", "message": "name must start with a letter and use only a-z, 0-9 and _ (max 40)" },
    { "field": "Bad Name", "message": "an enum field needs at least two options" }
  ]
}
```

## Share links

A decision can be shared as a single URL. Everything is stored in the link itself, so there is no account, database or server involved.

```
https://www.usevireo.dev/#d=eyJ0Ijoic3VwcG9ydCIsIm0iOiJSZWZ1bmQgcGxlYXNlIiwidGgiOjAuOH0
```

The part after `#d=` is URL-safe base64 of a small JSON object:

```json
{ "t": "support", "m": "Refund please", "th": 0.8 }
```

| Key | Meaning |
|---|---|
| `t` | Template name |
| `m` | Message, up to 4,000 characters |
| `th` | Threshold, kept between 0.5 and 0.99 |

Because the data lives after `#`, browsers never send it to the server. Links made by this library and links made on usevireo.dev are interchangeable. Broken or tampered links return `null` instead of throwing.

## API reference

All functions are pure and synchronous. Wherever a `threshold` is accepted, it can be a number or a per-field object such as `{ urgency: 0.5, '*': 0.8 }`.

| Function | Returns |
|---|---|
| `decide(text, fields, { negation = true, wholeWords = false })` | `{ [field]: { value, p, why } }` |
| `route(result, threshold = 0.8)` | `{ [field]: { value, confidence, threshold, route } }` |
| `decideBatch(messages, fields, threshold = 0.8, limit = 200, options)` | `{ items: [{ message, result, auto }], fullyAuto, needReview }` |
| `thresholdFor(threshold, field)` | The bar that applies to one field |
| `toCSV(batch, fields, threshold = 0.8)` | CSV string, one row per message |
| `fromCSV(text, column?)` | `{ messages, column, header }`, the messages read from a CSV file |
| `parseCSV(text)` | Rows of cells, with quotes and line breaks handled |
| `validateFields(fields)` | `{ ok, errors: [{ field, message }] }` |
| `normalizeFields(fields)` | Fields with trimmed names and values, lowercased and deduplicated keywords |
| `encodeShare({ template, message, threshold })` | URL-safe string |
| `decodeShare(linkOrHash, templates?)` | `{ template, message, threshold }` or `null` |
| `shareUrl(base, decision)` | Full share URL |
| `PRESETS` | The built-in templates: `support`, `payments`, `moderation`, `leads` |

In the browser the same functions are available as `window.Vireo` (engine), `window.VireoShare` (share links) and `window.VireoSchema` (validation).

## Project structure

```
vireo-playground/
├── src/
│   ├── vireo-decide.js   engine, batch, CSV and the built-in templates
│   ├── schema.js         field validation and normalization
│   ├── share.js          share links
│   └── index.js          single entry point for Node
├── demo/                 browser playground built on src/
├── examples/             command-line examples and sample messages
├── test/                 node:test suites
├── docs/                 scoring formula and template reference
└── .github/workflows/    CI on Node 18, 20 and 22
```

## Testing

```bash
npm test
```

The suite uses the built-in `node:test` runner, so there is nothing to install. It covers:

- every built-in example producing its expected answer
- confidence always staying between 0 and 1
- low confidence when there is no evidence
- threshold routing
- batch limits, blank lines and counts
- CSV quoting, escaping and formula protection
- negation inside and across clauses
- per-field thresholds in routing, batch, CSV and share links
- CSV import: column detection, quoting, line breaks and round trips with `toCSV`
- whole-word matching, the `=` keyword prefix and boundaries at punctuation
- schema validation and normalization
- share link round trips, URL safety and broken links

GitHub Actions runs the suite and the command-line examples on Node 18, 20 and 22 for every push.

## Limitations

This engine matches keywords. That keeps it fast, predictable and easy to read, but it means:

- **Simple negation only.** "I do not want a refund" is handled, but double negatives and long-range negation ("I would never, after all this, ask for a refund") are not.
- **No context or sarcasm.** "Great, it crashed again" reads as positive.
- **English keywords only** in the built-in templates.
- **Substring matching.** A short keyword can match inside a longer word, so prefer specific phrases.

These are the gaps the trained Vireo Decide model is designed to close. The schema format, the output shape and the threshold workflow stay the same.

## Roadmap

Planned, in no fixed order:

- [x] Per-field thresholds, so `urgency` and `team` can use different bars (1.2.0)
- [x] Simple negation handling ("not", "no", "never" before a keyword) (1.2.0)
- [x] Whole-word matching option for short keywords (1.4.0)
- [x] CSV import (1.3.0)
- [ ] TypeScript type definitions

Shipped work is listed in [CHANGELOG.md](CHANGELOG.md) and on [usevireo.dev/changelog](https://www.usevireo.dev/changelog). Ideas and requests are welcome as [issues](https://github.com/Usevireo/vireo-playground/issues) or replies on [X](https://x.com/usevireo).

## FAQ

<details>
<summary><b>Is this the Vireo Decide model?</b></summary>

No. It is a transparent, rule-based reference implementation of the same interface. It lets you design schemas, try thresholds and build the surrounding workflow today.
</details>

<details>
<summary><b>Does it send my data anywhere?</b></summary>

No. Everything runs in your process or your browser tab. There are no network calls, and share links keep their data after the `#`, which browsers do not send to servers.
</details>

<details>
<summary><b>Why does a field with no matches get 0.40 instead of 0?</b></summary>

The engine still has to return a value of the right type, so it returns the first option, with a confidence low enough to land in review at any sensible threshold.
</details>

<details>
<summary><b>Why is confidence capped at 0.97?</b></summary>

A keyword match is evidence, not proof. Capping below 1.0 keeps that honest and means a threshold of 0.98 or 0.99 always sends everything to review.
</details>

<details>
<summary><b>Can I use it in production?</b></summary>

It is MIT licensed, has no dependencies and is fully tested, so you can. Treat it as a keyword classifier with a clean interface, and keep the threshold high for anything that is expensive to get wrong.
</details>

## Contributing

Bug reports, ideas and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md) for setup, tests and how to submit a change. To report a security issue privately, see [SECURITY.md](SECURITY.md).

## $VIREO token

$VIREO is the Vireo community token on Robinhood Chain.

| Detail | Value |
|---|---|
| Contract | `0x1db2985a29fcd16a6c70f1c9f169440bd299bddf` |
| Chain | Robinhood Chain |
| Supply | 1,000,000,000 |
| Launch | Pons, 26 Nov 2026 |
| Links | [Pons](https://ponsfamily.com/launchpad/0x1db2985a29fcd16a6c70f1c9f169440bd299bddf) · [DEX Screener](https://dexscreener.com/robinhood/0x5e4f605338b6dbfcdc8bb96273a3d6054c456b9a4485e3baf16cf02bbce1da63) · [FOMO](https://fomo.family/tokens/robinhood/0x1db2985a29fcd16a6c70f1c9f169440bd299bddf) |

Always check the contract address against [usevireo.dev](https://www.usevireo.dev/#token) before interacting with it. Nothing in this repository is financial advice.

## Links

| Resource | Link |
|---|---|
| Website | [usevireo.dev](https://www.usevireo.dev) |
| Live playground | [usevireo.dev/#playground](https://www.usevireo.dev/#playground) |
| Documentation | [usevireo.dev/docs](https://www.usevireo.dev/docs) |
| Changelog | [usevireo.dev/changelog](https://www.usevireo.dev/changelog) |
| Public build record | [HEY Research Lab](https://heyresearch.xyz/project/vireo) |
| X | [@Usevireo](https://x.com/usevireo) |

## License

Released under the [MIT License](LICENSE). © 2026 Vireo.
