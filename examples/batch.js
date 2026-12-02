#!/usr/bin/env node
/*
 * Decide a file of messages (one per line) from the command line.
 *
 *   node examples/batch.js examples/messages.txt
 *   node examples/batch.js examples/messages.txt --template payments --threshold 0.7 --csv > out.csv
 *   node examples/batch.js examples/messages.txt --threshold 0.85 --field urgency=0.6
 *   node examples/batch.js examples/messages.txt --no-negation
 *   node examples/batch.js examples/messages.txt --whole-words
 *   node examples/batch.js examples/tickets.csv   (reads the message, text or body column)
 */
const fs = require('node:fs');
const { PRESETS, decideBatch, toCSV, fromCSV, thresholdFor } = require('../src/vireo-decide.js');

const args = process.argv.slice(2);
const takesValue = new Set(['--template', '--threshold', '--field']);
const opt = (name, fallback) => {
  const i = args.indexOf('--' + name);
  return i >= 0 ? args[i + 1] : fallback;
};
const file = args.find((a, i) => !a.startsWith('--') && !takesValue.has(args[i - 1]));
if (!file) {
  console.error('usage: node examples/batch.js <messages.txt> [--template support|payments|moderation|leads] [--threshold 0.8] [--field name=0.6 ...] [--no-negation] [--whole-words] [--csv]');
  process.exit(1);
}

const template = opt('template', 'support');
const preset = PRESETS[template];
if (!preset) {
  console.error(`unknown template "${template}". Use one of: ${Object.keys(PRESETS).join(', ')}`);
  process.exit(1);
}

// --threshold sets the default bar, each --field name=value overrides one field
const base = Number(opt('threshold', '0.8'));
const perField = {};
args.forEach((a, i) => {
  if (a !== '--field') return;
  const [name, value] = String(args[i + 1] || '').split('=');
  if (!preset.fields.some((f) => f.name === name) || !Number.isFinite(Number(value))) {
    console.error(`--field expects name=value with a field from "${template}": ${preset.fields.map((f) => f.name).join(', ')}`);
    process.exit(1);
  }
  perField[name] = Number(value);
});
const threshold = Object.keys(perField).length ? { ...perField, '*': base } : base;
const options = { negation: !args.includes('--no-negation'), wholeWords: args.includes('--whole-words') };

const raw = fs.readFileSync(file, 'utf8');
const messages = /\.csv$/i.test(file) ? fromCSV(raw).messages : raw.split(/\r?\n/);
const batch = decideBatch(messages, preset.fields, threshold, 200, options);

if (args.includes('--csv')) {
  process.stdout.write(toCSV(batch, preset.fields, threshold) + '\n');
} else {
  batch.items.forEach((it, i) => {
    const fields = Object.entries(it.result)
      .map(([k, x]) => `${k}=${x.value} (${x.p.toFixed(2)}${x.p >= thresholdFor(threshold, k) ? '' : ', review'})`)
      .join('  ');
    console.log(`${String(i + 1).padStart(2, '0')} ${it.auto ? 'AUTO  ' : 'REVIEW'} ${it.message}\n   ${fields}`);
  });
  const label = typeof threshold === 'object'
    ? `thresholds ${Object.entries(threshold).map(([k, v]) => `${k}=${v}`).join(' ')}`
    : `threshold ${threshold}`;
  console.log(`\n${batch.items.length} messages · ${batch.fullyAuto} fully auto · ${batch.needReview} need review · ${label}`);
}
