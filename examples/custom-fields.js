#!/usr/bin/env node
/*
 * Define your own fields, check them, and decide a message.
 *
 *   node examples/custom-fields.js "Love the update, what does the team plan cost?"
 */
const { validateFields, normalizeFields, decide, route } = require('../src/index.js');

const fields = normalizeFields([
  { name: 'sentiment', type: 'enum', options: [
    { v: 'positive', k: 'love, thanks, great, nice' },
    { v: 'negative', k: 'angry, broken, worst, refund' },
    { v: 'neutral', k: 'question, how, when' },
  ] },
  { name: 'mentions_price', type: 'boolean', options: [{ v: 'true', k: 'price, pricing, cost, plan' }] },
  { name: 'wants_demo', type: 'boolean', options: [{ v: 'true', k: 'demo, call, walkthrough' }] },
]);

const check = validateFields(fields);
if (!check.ok) {
  for (const e of check.errors) console.error(`${e.field}: ${e.message}`);
  process.exit(1);
}

const text = process.argv.slice(2).join(' ') || 'Love the update, what does the team plan cost?';
console.log(JSON.stringify(route(decide(text, fields), 0.8), null, 2));
