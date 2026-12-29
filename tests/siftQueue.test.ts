import assert from 'node:assert/strict';
import { test } from 'node:test';
import { FILES, FOLDERS, countIn, moveTo, undoLast, type FolderKey } from '../src/components/demos/siftQueue.ts';

const total = (moves: FolderKey[]) => FOLDERS.reduce((sum, f) => sum + countIn(moves, f.key), 0);
const autoplay = () => FILES.reduce<FolderKey[]>((moves, file) => moveTo(moves, file.auto), []);

test('autoplay sorts six files, two per folder', () => {
  assert.equal(FILES.length, 6);
  assert.deepEqual(FOLDERS.map((f) => countIn(autoplay(), f.key)), [2, 2, 2]);
});

test('counts always add up to the files moved', () => {
  let moves: FolderKey[] = [];
  for (const folder of [3, 3, 1, 3, 2, 3] as FolderKey[]) {
    moves = moveTo(moves, folder);
    assert.equal(total(moves), moves.length);
  }
});

test('a move after the last file changes nothing', () => {
  assert.deepEqual(moveTo(autoplay(), 1), autoplay());
});

test('undo works from every step and is safe when empty', () => {
  let moves = autoplay();
  for (let left = 5; left >= 0; left--) {
    moves = undoLast(moves);
    assert.equal(moves.length, left);
    assert.equal(total(moves), left);
  }
  assert.deepEqual(undoLast(moves), []);
});

test('inputs are never mutated', () => {
  const moves: FolderKey[] = [1];
  moveTo(moves, 2);
  undoLast(moves);
  assert.deepEqual(moves, [1]);
});
