# How the playground decides

Vireo Decide returns a typed answer for every field, a confidence score, and lets a threshold decide whether software acts on its own or a person reviews it. This playground engine shows that behavior with a small, transparent set of rules, so you can see exactly why every answer came out the way it did.

## 1. Fields

A schema is a list of fields. There are two kinds:

| Type | Returns | Options |
|---|---|---|
| `boolean` | `true` or `false` | Exactly one option: the keywords that mean `true` |
| `enum` | One of the option values | Two or more options, each with its own keywords |

Keywords are comma separated and matched case-insensitively anywhere in the message. Multi-word keywords such as `charged twice` are matched as a phrase.

## 2. Confidence

**Boolean fields**

| Keyword matches | Value | Confidence |
|---|---|---|
| 0 | `false` | 0.80 |
| 1 | `true` | 0.84 |
| 2 | `true` | 0.96 |
| 3 or more | `true` | 0.97 (cap) |

**Enum fields**

The option with the most keyword matches wins. Its confidence is:

```
confidence = min(0.97, 0.35 + 0.62 × share × strength)
share      = matches for the winner / matches for all options
strength   = 1 − e^(−0.9 × matches for the winner)
```

- `share` is high when the winner is clear and low when two options compete.
- `strength` grows with the number of matching words, so one weak hit is not treated as certain.
- If no option matches at all, the first option is returned at **0.40**, which sends it to review instead of pretending to know.

The cap of 0.97 is deliberate: a keyword match is never proof.

## 3. Routing

Every field is compared with the threshold you choose:

- confidence ≥ threshold → **auto**
- confidence < threshold → **review**

In batch mode a message is **fully auto** only when every one of its fields clears the threshold. Raising the threshold sends more work to people and fewer mistakes through. Lowering it does the opposite. The playground lets you drag it and watch that trade-off happen.

## 4. Explanations

Every field carries a `why` string, for example `matched: charge, charged, refund`, or `no strong signals, low confidence`. Nothing is hidden.

## What this is not

This is not the trained Vireo Decide model. A keyword engine cannot understand negation ("I do **not** want a refund"), sarcasm or context. It exists so the interface, the schema format and the threshold workflow can be tried and discussed in public today.
