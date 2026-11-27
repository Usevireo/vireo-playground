#!/usr/bin/env node
/*
 * Decide a file of messages (one per line) from the command line.
 *
 *   node examples/batch.js examples/messages.txt
 *   node examples/batch.js examples/messages.txt --template payments --threshold 0.7 --csv > out.csv
 */
const fs = require('node:fs');
const { PRESETS, decideBatch, toCSV } = require('../src/vireo-decide.js');

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf('--' + name);
  return i >= 0 ? args[i + 1] : fallback;
};
const file = args.find((a, i) => !a.startsWith('--') && !(args[i - 1] || '').startsWith('--'));
if (!file) {
  console.error('usage: node examples/batch.js <messages.txt> [--template support|payments|moderation] [--threshold 0.8] [--csv]');
  process.exit(1);
}

const template = opt('template', 'support');
const preset = PRESETS[template];
if (!preset) {
  console.error(`unknown template "${template}". Use one of: ${Object.keys(PRESETS).join(', ')}`);
  process.exit(1);
}
const threshold = Number(opt('threshold', '0.8'));
const batch = decideBatch(fs.readFileSync(file, 'utf8').split(/\r?\n/), preset.fields, threshold);

if (args.includes('--csv')) {
  process.stdout.write(toCSV(batch, preset.fields, threshold) + '\n');
} else {
  batch.items.forEach((it, i) => {
    const fields = Object.entries(it.result)
      .map(([k, x]) => `${k}=${x.value} (${x.p.toFixed(2)}${x.p >= threshold ? '' : ', review'})`)
      .join('  ');
    console.log(`${String(i + 1).padStart(2, '0')} ${it.auto ? 'AUTO  ' : 'REVIEW'} ${it.message}\n   ${fields}`);
  });
  console.log(`\n${batch.items.length} messages · ${batch.fullyAuto} fully auto · ${batch.needReview} need review · threshold ${threshold}`);
}
