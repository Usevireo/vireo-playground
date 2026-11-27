# Vireo Playground

[![test](https://github.com/Usevireo/vireo-playground/actions/workflows/test.yml/badge.svg)](https://github.com/Usevireo/vireo-playground/actions/workflows/test.yml)
![license](https://img.shields.io/badge/license-MIT-ffb547)
![dependencies](https://img.shields.io/badge/dependencies-0-1b1a22)

The engine behind the playground on [usevireo.dev](https://www.usevireo.dev/#playground).

Give it a message and a set of fields. Every field comes back with a typed value, a confidence score and the words that led to it. A threshold then routes each field to **auto** (software acts) or **review** (a person looks).

```
$ node examples/batch.js examples/messages.txt --threshold 0.7

01 REVIEW I was charged twice for my November invoice, please refund one of them.
   team=billing (0.95)  urgency=high (0.53, review)  is_refund_request=true (0.96)
02 AUTO   The app crashes every time I upload a photo. I need this fixed today, it is blocking my whole team.
   team=support (0.93)  urgency=high (0.70)  is_refund_request=false (0.80)
...
8 messages · 4 fully auto · 4 need review · threshold 0.7
```

> **What this is, honestly:** a small, transparent, rule-based prototype. It shows how Vireo Decide behaves (typed fields, confidence, threshold routing) so you can try the idea today. It is not the trained model, and it never calls a server.

## Features

- **Typed decisions:** boolean and enum fields, each with a confidence between 0 and 1
- **Threshold routing:** every field is sent to auto or review
- **Explanations:** every answer lists the words it was based on
- **Batch:** up to 200 messages at once, with a fully-auto / needs-review count
- **CSV and JSON export**
- **Share links:** a decision packed into a URL, no account or server
- **Custom fields:** with validation that reports every problem at once
- **Three templates:** support triage, payment risk, moderation
- **Zero dependencies:** works in Node 18+ and in the browser

## Quick start

```bash
git clone https://github.com/Usevireo/vireo-playground.git
cd vireo-playground
npm test                                              # 26 tests
node examples/batch.js examples/messages.txt          # readable output
node examples/batch.js examples/messages.txt --csv    # CSV
node examples/custom-fields.js "Love it, what does the team plan cost?"
node examples/share-link.js "I was charged twice, please refund"
```

Open `demo/index.html` in a browser for the visual playground.

### Command-line options

`examples/batch.js <file> [options]`

| Option | Default | Meaning |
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
| `normalizeFields(fields)` | Trimmed fields with lowercased, deduped keywords |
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

### In the browser

```html
<script src="src/vireo-decide.js"></script>
<script src="src/share.js"></script>
<script>
  const r = Vireo.decide('Send me your seed phrase', Vireo.PRESETS.moderation.fields);
  const link = VireoShare.shareUrl(location.href, { template: 'moderation', message: '...', threshold: 0.8 });
</script>
```

### Your own fields

```js
const { normalizeFields, validateFields, decide } = require('./src/index.js');

const fields = normalizeFields([
  { name: 'sentiment', type: 'enum', options: [
    { v: 'positive', k: 'love, thanks, great' },
    { v: 'negative', k: 'angry, broken, refund' },
  ] },
  { name: 'mentions_price', type: 'boolean', options: [{ v: 'true', k: 'price, pricing, cost' }] },
]);

validateFields(fields);  // { ok: true, errors: [] }
decide('Love the update, what does the team plan cost?', fields);
```

## Docs

- [How the playground decides](docs/how-it-works.md): the scoring formula, routing and its limits
- [Built-in templates](docs/templates.md): every field, and the rules for writing your own

## Project layout

| Path | What |
|---|---|
| `src/vireo-decide.js` | Engine, batch, CSV and the three templates |
| `src/schema.js` | Field validation and normalization |
| `src/share.js` | Share links |
| `src/index.js` | Single entry point for Node |
| `demo/` | Browser playground built on `src/` |
| `examples/` | Command-line examples |
| `test/` | Tests, run with `npm test` |
| `docs/` | How it works, templates |

## Links

- Try it: [usevireo.dev/#playground](https://www.usevireo.dev/#playground)
- Changelog: [usevireo.dev/changelog](https://www.usevireo.dev/changelog)
- Updates: [@Usevireo on X](https://x.com/usevireo)

## License

[MIT](LICENSE)
