import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FONT_COLOR_OPTIONS,
  isValidFontColor,
  normalizeFontColor,
} from './fontColor';

test('FONT_COLOR_OPTIONS includes default, green, red, blue, cyan, gold, and purple', () => {
  assert.deepEqual(
    FONT_COLOR_OPTIONS.map((o) => o.id),
    ['default', 'green', 'red', 'blue', 'cyan', 'gold', 'purple'],
  );
});

test('isValidFontColor and normalizeFontColor validate persisted choices', () => {
  assert.equal(isValidFontColor('green'), true);
  assert.equal(isValidFontColor('red'), true);
  assert.equal(isValidFontColor('purple'), true);
  assert.equal(isValidFontColor('neon-pink'), false);
  assert.equal(normalizeFontColor(null), 'default');
  assert.equal(normalizeFontColor('invalid'), 'default');
  assert.equal(normalizeFontColor('gold'), 'gold');
});
