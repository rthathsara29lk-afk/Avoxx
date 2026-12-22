import test from 'node:test';
import assert from 'node:assert/strict';
import {
  THEME_OPTIONS,
  getThemeMode,
  isValidThemeChoice,
  normalizeThemeChoice,
  resolveTheme,
} from './theme';

test('THEME_OPTIONS includes all 4 color mixes plus System (no Christmas)', () => {
  const ids = THEME_OPTIONS.map((t) => t.id);
  assert.deepEqual(ids, [
    'green-mix',
    'red-mix',
    'blue-mix',
    'neon-mix',
    'system',
  ]);
});

test('isValidThemeChoice and normalizeThemeChoice validate persisted values', () => {
  assert.equal(isValidThemeChoice('green-mix'), true);
  assert.equal(isValidThemeChoice('red-mix'), true);
  assert.equal(isValidThemeChoice('blue-mix'), true);
  assert.equal(isValidThemeChoice('neon-mix'), true);
  assert.equal(isValidThemeChoice('system'), true);
  assert.equal(isValidThemeChoice('christmas'), false);
  assert.equal(isValidThemeChoice('invalid-theme'), false);
  assert.equal(normalizeThemeChoice('christmas'), 'neon-mix');
  assert.equal(normalizeThemeChoice(null), 'neon-mix');
  assert.equal(normalizeThemeChoice('red-mix'), 'red-mix');
});

test('resolveTheme maps system theme to OS color scheme preference', () => {
  assert.equal(resolveTheme('system', true), 'system-dark');
  assert.equal(resolveTheme('system', false), 'system-light');
  assert.equal(resolveTheme('green-mix', false), 'green-mix');
  assert.equal(resolveTheme('red-mix', false), 'red-mix');
  assert.equal(resolveTheme('blue-mix', true), 'blue-mix');
  assert.equal(resolveTheme('neon-mix', false), 'neon-mix');
});

test('getThemeMode returns light only for system-light', () => {
  assert.equal(getThemeMode('system-light'), 'light');
  assert.equal(getThemeMode('system-dark'), 'dark');
  assert.equal(getThemeMode('green-mix'), 'dark');
  assert.equal(getThemeMode('red-mix'), 'dark');
  assert.equal(getThemeMode('blue-mix'), 'dark');
  assert.equal(getThemeMode('neon-mix'), 'dark');
});
