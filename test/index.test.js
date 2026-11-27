const test = require('node:test');
const assert = require('node:assert/strict');
const vireo = require('../src/index.js');

test('the package entry exposes the whole API', () => {
  for (const name of ['PRESETS', 'decide', 'route', 'decideBatch', 'toCSV', 'validateFields', 'normalizeFields', 'encodeShare', 'decodeShare', 'shareUrl']) {
    assert.ok(name in vireo, name);
  }
});

test('custom fields work end to end', () => {
  const fields = vireo.normalizeFields([
    { name: 'sentiment', type: 'enum', options: [{ v: 'positive', k: 'love, thanks, great' }, { v: 'negative', k: 'angry, broken' }] },
    { name: 'mentions_price', type: 'boolean', options: [{ v: 'true', k: 'price, pricing, cost' }] },
  ]);
  assert.ok(vireo.validateFields(fields).ok);
  const r = vireo.decide('Love the update, what does the team plan cost?', fields);
  assert.equal(r.sentiment.value, 'positive');
  assert.equal(r.mentions_price.value, true);
});
