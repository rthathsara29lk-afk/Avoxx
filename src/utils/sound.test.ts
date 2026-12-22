import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BACKGROUND_MUSIC_SRC,
  CLICK_SFX_GAIN,
  clampVolume,
  parseStoredBoolean,
  parseStoredVolume,
} from './sound';

test('BACKGROUND_MUSIC_SRC points to the uploaded Warriyo MP3 asset and click gain is boosted', () => {
  assert.equal(
    BACKGROUND_MUSIC_SRC,
    '/assets/aistudio/Warriyo_Mortals_feat_Laura_Brehm_Future_Trap_NCS_Copyright_Free_5d380c63.mp3',
  );
  assert.ok(CLICK_SFX_GAIN >= 0.35, 'Expected boosted 200% click SFX gain');
});

test('clampVolume keeps values within 0..1 rounded to 2 decimals', () => {
  assert.equal(clampVolume(-0.4), 0);
  assert.equal(clampVolume(1.8), 1);
  assert.equal(clampVolume(0.356), 0.36);
  assert.equal(clampVolume(Number.NaN), 0.35);
});

test('parseStoredBoolean and parseStoredVolume parse localStorage strings safely', () => {
  assert.equal(parseStoredBoolean('true', false), true);
  assert.equal(parseStoredBoolean('false', true), false);
  assert.equal(parseStoredBoolean(null, true), true);
  assert.equal(parseStoredVolume('0.7'), 0.7);
  assert.equal(parseStoredVolume('invalid', 0.4), 0.4);
  assert.equal(parseStoredVolume(null, 0.35), 0.35);
});
