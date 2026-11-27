const test = require('node:test');
const assert = require('node:assert/strict');
const { encodeShare, decodeShare, shareUrl } = require('../src/share.js');
const { PRESETS } = require('../src/vireo-decide.js');

const decision = { template: 'payments', message: 'Regular monthly $15 purchase, same card as usual. 🎉 ünïcode', threshold: 0.9 };

test('a share link round-trips', () => {
  assert.deepEqual(decodeShare(encodeShare(decision)), decision);
});

test('links are URL-safe', () => {
  assert.match(encodeShare(decision), /^[A-Za-z0-9_-]+$/);
});

test('reads a full URL or a hash', () => {
  const url = shareUrl('https://www.usevireo.dev/#playground', decision);
  assert.ok(url.startsWith('https://www.usevireo.dev/#d='));
  assert.deepEqual(decodeShare(url), decision);
  assert.deepEqual(decodeShare(url.slice(url.indexOf('#'))), decision);
});

test('broken links return null instead of throwing', () => {
  assert.equal(decodeShare('#d=garbage!!'), null);
  assert.equal(decodeShare(''), null);
  assert.equal(decodeShare('#d='), null);
});

test('unknown templates are rejected when templates are given', () => {
  const s = encodeShare({ ...decision, template: 'nope' });
  assert.equal(decodeShare(s, PRESETS), null);
  assert.ok(decodeShare(encodeShare(decision), PRESETS));
});

test('threshold is kept in range and long messages are cut', () => {
  const d = decodeShare(encodeShare({ template: 'support', message: 'x'.repeat(5000), threshold: 3 }));
  assert.equal(d.threshold, 0.99);
  assert.equal(d.message.length, 4000);
});
