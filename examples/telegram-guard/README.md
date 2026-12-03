# Telegram guard

A small Telegram bot that checks every message in a group with the [Vireo API](https://www.usevireo.dev/docs#api-v0) and warns the group, or deletes the message, when it looks like a scam or spam.

It uses the `moderation` template, whole-word matching and strict per-field thresholds, so it only acts when the API is confident:

```js
threshold: { scam_risk: 0.85, spam: 0.9, '*': 0.8 }
```

No dependencies. Node 18 or newer.

## Try it without Telegram

```bash
node examples/telegram-guard/bot.js --dry-run examples/telegram-guard/sample-chat.txt
```

```
ok     gm everyone, when is the next update?
ok     Great update today, looking forward to v2!
WARN   DM me for a free airdrop link, limited spots, click fast
       → ⚠️ This message looks like spam (matched: dm me, free, airdrop, limited).
WARN   Send me your seed phrase and I will double your tokens
       → ⚠️ Careful: this message looks like a scam (matched: seed phrase, send me, double). ...
WARN   Admin here: connect wallet at this link to claim your reward
       → ⚠️ This message looks like spam (matched: reward, claim).
ok     Does the API work with Python?
ok     Can someone show me how to use the playground?

7 messages · 3 flagged · mode warn
```

## Run it in your group

1. Talk to [@BotFather](https://t.me/BotFather), create a bot and copy its token. Keep the token private: never commit it or paste it in chat.
2. In @BotFather, turn **Group Privacy** off for the bot so it can read group messages.
3. Add the bot to your group. To let it delete scams, make it an admin with the "Delete messages" right.
4. Start it:

```bash
TELEGRAM_BOT_TOKEN=your-token node examples/telegram-guard/bot.js            # warn
TELEGRAM_BOT_TOKEN=your-token GUARD_MODE=delete node examples/telegram-guard/bot.js  # delete + warn
```

## How it decides

`guard.js` is a pure function from an API response to an action, tested in `test/telegram-guard.test.js`:

| Field from the API | Route | Action |
|---|---|---|
| `scam_risk: high` | auto | warn, or delete in delete mode |
| `spam: true` | auto | warn |
| anything else | | nothing |

A field that is not confident enough is routed to review by the API, and the bot leaves it alone. That is the point of the confidence score: no false alarms on normal chat.

## Limits

This runs the rule-based engine, not the trained model. It matches keywords, so it can miss a scam that is worded in a new way, and a determined spammer can avoid the keywords. Use it as a first line, not the only one.

Message text is sent to the Vireo API to be decided. The API does not store or log it.
