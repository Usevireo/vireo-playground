<p align="center">
  <a href="https://www.usevireo.dev"><img src="assets/cover.png" alt="Vireo: typed decisions with a confidence score" width="100%"></a>
</p>

<h1 align="center">Vireo</h1>

<p align="center">
  Typed decisions with a confidence score, so software knows when to act and when to ask a person.
</p>

<p align="center">
  <a href="https://www.usevireo.dev">Website</a> ·
  <a href="https://www.usevireo.dev/#playground">Live playground</a> ·
  <a href="https://www.usevireo.dev/changelog">Changelog</a> ·
  <a href="https://x.com/usevireo">X</a>
</p>

<p align="center">
  <a href="https://github.com/Usevireo/vireo-playground/actions/workflows/test.yml"><img src="https://github.com/Usevireo/vireo-playground/actions/workflows/test.yml/badge.svg" alt="test"></a>
  <img src="https://img.shields.io/badge/license-MIT-ffb547" alt="MIT license">
  <img src="https://img.shields.io/badge/dependencies-0-1b1a22" alt="zero dependencies">
  <a href="https://x.com/usevireo"><img src="https://img.shields.io/badge/follow-%40Usevireo-1b1a22?logo=x" alt="Follow @Usevireo on X"></a>
</p>

---

This repository is the engine behind the playground on [usevireo.dev](https://www.usevireo.dev/#playground). You give it a message and a set of fields. Each field comes back with a typed value, a confidence score and the words that produced it. A threshold then routes each field to **auto**, where software acts on it, or **review**, where a person checks it.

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

## Features

| Feature | Description |
|---|---|
| Typed decisions | Boolean and enum fields, each with a confidence between 0 and 1 |
| Threshold routing | Every field goes to auto or review |
| Explanations | Every answer lists the words it was based on |
| Batch | Up to 200 messages per run, with fully-auto and needs-review counts |
| Export | CSV and JSON |
| Share links | A decision encoded in the URL, no account or server |
| Custom fields | Validation that reports every problem in one pass |
| Templates | Support triage, payment risk, moderation |
| Runtime | Node 18+ and modern browsers, no dependencies |

## Quick start

```bash
git clone https://github.com/Usevireo/vireo-playground.git
cd vireo-playground
npm test
```

```bash
node examples/batch.js examples/messages.txt                 # readable output
node examples/batch.js examples/messages.txt --csv > out.csv  # CSV
node examples/custom-fields.js "Love it, what does the team plan cost?"
node examples/share-link.js "I was charged twice, please refund"
```

For the visual version, open `demo/index.html` in a browser or use the [live playground](https://www.usevireo.dev/#playground).

### Command-line options

`node examples/batch.js <file> [options]`

| Option | Default | Description |
|---|---|---|
| `--template` | `support` | `support`, `payments` or `moderation` |
| `--threshold` | `0.8` | Fields at or above this confidence are routed to auto |
| `--csv` | off | Print CSV instead of readable text |

## API

```js
const vireo = require('./src/index.js');
```

| Function | Returns |
|---|---|
| `decide(text, fields)` | `{ [field]: { value, p, why } }` |
| `route(result, threshold)` | `{ [field]: { value, confidence, route } }` |
| `decideBatch(messages, fields, threshold, limit = 200)` | `{ items, fullyAuto, needReview }` |
| `toCSV(batch, fields, threshold)` | CSV string, one row per message |
| `validateFields(fields)` | `{ ok, errors: [{ field, message }] }` |
| `normalizeFields(fields)` | Fields with trimmed names and deduplicated keywords |
| `encodeShare({ template, message, threshold })` | URL-safe string |
| `decodeShare(linkOrHash, templates?)` | `{ template, message, threshold }` or `null` |
| `shareUrl(base, decision)` | Full share URL |
| `PRESETS` | The three built-in templates |

### Example

```js
const { PRESETS, decide, route } = require('./src/index.js');

const result = decide('I was charged twice, please refund', PRESETS.support.fields);
// { team: { value: 'billing', p: 0.93, why: 'matched: charge, charged, refund' }, ... }

route(result, 0.8);
// { team: { value: 'billing', confidence: 0.93, route: 'auto' }, ... }
```

### Browser

```html
<script src="src/vireo-decide.js"></script>
<script src="src/share.js"></script>
<script>
  const r = Vireo.decide('Send me your seed phrase', Vireo.PRESETS.moderation.fields);
  const link = VireoShare.shareUrl(location.href, { template: 'moderation', message: '...', threshold: 0.8 });
</script>
```

### Custom fields

```js
const { normalizeFields, validateFields, decide } = require('./src/index.js');

const fields = normalizeFields([
  { name: 'sentiment', type: 'enum', options: [
    { v: 'positive', k: 'love, thanks, great' },
    { v: 'negative', k: 'angry, broken, refund' },
  ] },
  { name: 'mentions_price', type: 'boolean', options: [{ v: 'true', k: 'price, pricing, cost' }] },
]);

validateFields(fields); // { ok: true, errors: [] }
decide('Love the update, what does the team plan cost?', fields);
```

## Documentation

- [How the playground decides](docs/how-it-works.md): scoring, routing and known limits
- [Built-in templates](docs/templates.md): every field, plus rules for writing your own

## Project layout

```
src/
  vireo-decide.js   engine, batch, CSV, templates
  schema.js         field validation and normalization
  share.js          share links
  index.js          entry point for Node
demo/               browser playground built on src/
examples/           command-line examples
test/               node --test suites
docs/               scoring and template reference
```

## $VIREO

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

- Website: [usevireo.dev](https://www.usevireo.dev)
- Live playground: [usevireo.dev/#playground](https://www.usevireo.dev/#playground)
- Changelog: [usevireo.dev/changelog](https://www.usevireo.dev/changelog)
- X: [@Usevireo](https://x.com/usevireo)

## License

[MIT](LICENSE) © Vireo
