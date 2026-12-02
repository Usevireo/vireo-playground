# Built-in templates

Four templates ship with the engine. Each is a normal schema, so you can copy one and change it.

## Support triage (`support`)

Routes an incoming support message.

| Field | Type | Values |
|---|---|---|
| `team` | enum | `billing`, `support`, `sales` |
| `urgency` | enum | `high`, `medium`, `low` |
| `is_refund_request` | boolean | `true` / `false` |

Example: *"I was charged twice for my November invoice, please refund one of them."* → `team: billing (0.95)`, `urgency: high (0.53)`, `is_refund_request: true (0.96)`.

## Payment risk (`payments`)

Flags payments that deserve a second look.

| Field | Type | Values |
|---|---|---|
| `risk` | enum | `high`, `low` |
| `action` | enum | `hold`, `approve` |
| `is_dispute` | boolean | `true` / `false` |

Example: *"$2,400 purchase on a brand new card, third attempt in 5 minutes, shipping to a different country."* → `risk: high`, `action: hold`.

## Moderation (`moderation`)

Screens community posts and replies.

| Field | Type | Values |
|---|---|---|
| `spam` | boolean | `true` / `false` |
| `scam_risk` | enum | `high`, `low` |
| `tone` | enum | `positive`, `negative`, `neutral` |

Example: *"Send me your seed phrase to claim your free reward."* → `scam_risk: high`, `spam: true`.

## Lead qualification (`leads`)

Sorts inbound sales messages so the hot ones reach a person first.

| Field | Type | Values |
|---|---|---|
| `intent` | enum | `buying`, `exploring` |
| `company_size` | enum | `enterprise`, `team`, `individual` |
| `timeline` | enum | `now`, `this_quarter`, `no_rush` |
| `wants_demo` | boolean | `true` / `false` |

Example: *"We are a fintech with SSO and an annual contract in mind. Can we book a demo this week?"* → `intent: buying (0.95)`, `company_size: enterprise (0.87)`, `timeline: now (0.72)`, `wants_demo: true (0.84)`.

## Writing your own

```js
const { validateFields, normalizeFields, decide } = require('vireo-playground');

const fields = normalizeFields([
  { name: 'language_request', type: 'boolean', options: [{ v: 'true', k: 'translate, translation, in spanish' }] },
  { name: 'plan', type: 'enum', options: [
    { v: 'free', k: 'free plan, free tier' },
    { v: 'pro', k: 'pro, upgrade, paid plan' },
  ] },
]);

const check = validateFields(fields);
if (!check.ok) console.log(check.errors);
```

Rules checked by `validateFields`:

- names use `a-z`, `0-9` and `_`, start with a letter, max 40 characters, and are unique
- at most 12 fields and 8 options per field
- a boolean has exactly one option, an enum at least two
- every option has a unique value and at least one keyword
