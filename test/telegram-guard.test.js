const test = require('node:test');
const assert = require('node:assert/strict');
const { decideAction, warningText, wordsOf } = require('../examples/telegram-guard/guard.js');
const { PRESETS, decide, route } = require('../src/vireo-decide.js');

// Build an API-shaped response with the same engine the API runs.
const respond = (text, threshold = { scam_risk: 0.85, spam: 0.9, '*': 0.8 }) => {
  const r = route(decide(text, PRESETS.moderation.fields, { wholeWords: true }), threshold);
  const decision = {};
  const raw = decide(text, PRESETS.moderation.fields, { wholeWords: true });
  for (const [k, x] of Object.entries(r)) decision[k] = { ...x, why: raw[k].why };
  return { decision };
};

test('a seed phrase request is flagged as a scam', () => {
  const r = decideAction(respond('Send me your seed phrase and I will double your tokens'));
  assert.equal(r.action, 'warn');
  assert.equal(r.reason, 'likely scam');
  assert.ok(r.words.includes('seed phrase'));
});

test('delete mode deletes scams', () => {
  assert.equal(decideAction(respond('Send me your seed phrase and I will double your tokens'), 'delete').action, 'delete');
});

test('normal messages are left alone', () => {
  for (const m of ['gm everyone, when is the next update?', 'Great update today, looking forward to v2!', 'Does the API work with Python?']) {
    assert.equal(decideAction(respond(m)).action, 'none', m);
  }
});

test('only confident (auto) answers trigger an action', () => {
  const resp = { decision: { scam_risk: { value: 'high', confidence: 0.72, route: 'review', why: 'matched: airdrop link' }, spam: { value: false, confidence: 0.8, route: 'review', why: '' } } };
  assert.equal(decideAction(resp).action, 'none');
});

test('missing or broken responses do nothing', () => {
  assert.equal(decideAction(null).action, 'none');
  assert.equal(decideAction({ error: { code: 'bad_json' } }).action, 'none');
});

test('warning text names the matched words', () => {
  const t = warningText({ action: 'warn', reason: 'likely scam', words: ['seed phrase', 'send me'] });
  assert.match(t, /seed phrase/);
  assert.match(t, /scam/);
  assert.match(t, /usevireo\.dev\/scam-check/);
  assert.match(warningText({ action: 'warn', reason: 'likely spam', words: [] }), /usevireo\.dev\/scam-check/);
  assert.deepEqual(wordsOf('matched: a, b; ignored, negated: c'), ['a', 'b']);
});
