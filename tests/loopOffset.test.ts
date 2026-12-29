import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BASE_SPEED, nextOffset } from '../src/lib/loopOffset.ts';

test('drifts left at the base speed when the page is still', () => {
  assert.equal(nextOffset(0, 50, 0, 1000), -BASE_SPEED * 0.05);
});

test('moves faster while scrolling, the same way in both directions, up to a limit', () => {
  const still = nextOffset(0, 16, 0, 1000);
  const down = nextOffset(0, 16, 800, 1000);
  assert.ok(down < still);
  assert.equal(nextOffset(0, 16, -800, 1000), down);
  assert.equal(nextOffset(0, 16, 1e6, 1000), nextOffset(0, 16, 1e5, 1000));
});

test('starts over after one full set of words', () => {
  const next = nextOffset(-999.9, 50, 0, 1000);
  assert.ok(next <= 0 && next > -1000);
});

test('does not jump after a long gap, and waits until the width is known', () => {
  assert.equal(nextOffset(0, 60_000, 0, 1000), nextOffset(0, 64, 0, 1000));
  assert.equal(nextOffset(-5, 16, 0, 0), -5);
});
