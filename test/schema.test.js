const test = require('node:test');
const assert = require('node:assert/strict');
const { validateFields, normalizeFields } = require('../src/schema.js');
const { PRESETS } = require('../src/vireo-decide.js');

test('every built-in template is a valid schema', () => {
  for (const [key, preset] of Object.entries(PRESETS)) {
    const r = validateFields(preset.fields);
    assert.ok(r.ok, `${key}: ${JSON.stringify(r.errors)}`);
  }
});

test('rejects bad names, duplicate names and unknown types', () => {
  const r = validateFields([
    { name: 'Team Name', type: 'enum', options: [{ v: 'a', k: 'x' }, { v: 'b', k: 'y' }] },
    { name: 'ok_field', type: 'boolean', options: [{ v: 'true', k: 'yes' }] },
    { name: 'ok_field', type: 'boolean', options: [{ v: 'true', k: 'yes' }] },
    { name: 'other', type: 'number', options: [{ v: '1', k: 'one' }] },
  ]);
  assert.equal(r.ok, false);
  const msgs = r.errors.map((e) => e.message).join(' | ');
  assert.match(msgs, /name must start with a letter/);
  assert.match(msgs, /used twice/);
  assert.match(msgs, /type must be boolean or enum/);
});

test('enum needs two options, boolean exactly one', () => {
  const r = validateFields([
    { name: 'one_option', type: 'enum', options: [{ v: 'a', k: 'x' }] },
    { name: 'flag', type: 'boolean', options: [{ v: 'true', k: 'a' }, { v: 'false', k: 'b' }] },
  ]);
  assert.equal(r.errors.length, 2);
});

test('every option needs a value and keywords', () => {
  const r = validateFields([{ name: 'tone', type: 'enum', options: [{ v: '', k: 'x' }, { v: 'b', k: ' , ' }] }]);
  assert.equal(r.ok, false);
  assert.equal(r.errors.length, 2);
});

test('empty and non-list input are reported, not thrown', () => {
  assert.equal(validateFields([]).ok, false);
  assert.equal(validateFields(null).ok, false);
});

test('normalize trims and dedupes keywords', () => {
  const [f] = normalizeFields([{ name: ' tone ', type: 'enum', options: [{ v: ' happy ', k: 'Great, great,  THANKS ,' }] }]);
  assert.equal(f.name, 'tone');
  assert.deepEqual(f.options[0], { v: 'happy', k: 'great, thanks' });
});
