#!/usr/bin/env node
/*
 * Make a share link for a decision, or open one.
 *
 *   node examples/share-link.js "I was charged twice, please refund"
 *   node examples/share-link.js --open "https://www.usevireo.dev/#d=..."
 */
const { PRESETS, decide, route, shareUrl, decodeShare } = require('../src/index.js');

const args = process.argv.slice(2);

if (args[0] === '--open') {
  const d = decodeShare(args[1], PRESETS);
  if (!d) {
    console.error('That link is broken or uses an unknown template.');
    process.exit(1);
  }
  console.log(`template:  ${d.template}\nthreshold: ${d.threshold}\nmessage:   ${d.message}\n`);
  console.log(JSON.stringify(route(decide(d.message, PRESETS[d.template].fields), d.threshold), null, 2));
} else {
  const message = args.join(' ') || 'I was charged twice for my November invoice, please refund one of them.';
  console.log(shareUrl('https://www.usevireo.dev/', { template: 'support', message, threshold: 0.8 }));
}
