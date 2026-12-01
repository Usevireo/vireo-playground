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

## 3. Negation

Before a keyword counts, the engine looks at up to four words in front of it, inside the same clause. If one of them is a negation word (`not`, `no`, `never`, `without`, `don't`, `didn't`, `doesn't`, `isn't`, `wasn't`, `aren't`, `haven't`, `nor`, `neither`), that occurrence is ignored. Commas, full stops and the word "but" end a clause.

- A boolean field with only negated matches returns `false` with confidence `0.84 + 0.05 × negated words`, capped at 0.95, because an explicit "no refund" is stronger evidence than silence.
- An enum field with only negated matches returns the first option at 0.40, so it goes to review.
- `can't` and `cannot` are not negation words here: "I can't log in" reports a problem.

## 4. Routing

Every field is compared with its threshold. The threshold is one number for every field, or an object with a bar per field, for example `{ urgency: 0.5, '*': 0.8 }`, where `'*'` covers the fields you did not list:

- confidence ≥ threshold → **auto**
- confidence < threshold → **review**

In batch mode a message is **fully auto** only when every one of its fields clears the threshold. Raising the threshold sends more work to people and fewer mistakes through. Lowering it does the opposite. The playground lets you drag it and watch that trade-off happen.

## 5. Explanations

Every field carries a `why` string, for example `matched: charge, charged, refund`, or `no strong signals, low confidence`. Nothing is hidden.

## What this is not

This is not the trained Vireo Decide model. A keyword engine handles simple negation, but not double negatives, sarcasm or wider context. It exists so the interface, the schema format and the threshold workflow can be tried and discussed in public today.
