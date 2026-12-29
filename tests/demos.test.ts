import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as alisto from '../src/components/demos/alisto.ts';
import * as irequest from '../src/components/demos/irequest.ts';
import { QR_SIZE, RECORDS, SEARCHES, qrPath, search } from '../src/components/demos/locatr.ts';
import { FRIENDS, OCCASIONS, PLAYERS, YOU, friendPicks, hasPicked, isDrawn, matches, newRound, pickGift, takenBy, youPick } from '../src/components/demos/nameDraw.ts';

const luminance = (hex: string) =>
  [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
    .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

test('Name Draw: nobody draws themselves and everyone is given to once', () => {
  for (let n = 0; n < 5000; n++) {
    let round = newRound(n);
    const before = n % PLAYERS;
    for (let i = 0; i < before; i++) round = friendPicks(round);
    round = youPick(round);
    while (!isDrawn(round)) round = friendPicks(round);
    const result = matches(round);
    result.forEach((to, from) => assert.notEqual(to, from));
    assert.deepEqual([...result].sort(), [0, 1, 2, 3, 4, 5]);
  }
});

test('Name Draw: taken gifts, second picks and unknown gifts change nothing', () => {
  const round = friendPicks(newRound(0));
  const gone = round.picks[0].gift;
  assert.equal(pickGift(round, YOU, gone), round);
  assert.equal(pickGift(round, YOU, 6), round);
  const mine = youPick(round);
  assert.ok(hasPicked(mine, YOU));
  const open = [0, 1, 2, 3, 4, 5].find((gift) => takenBy(mine, gift) === undefined)!;
  assert.equal(pickGift(mine, YOU, open), mine);
});

test('Name Draw: with all friends done, only your pick is missing', () => {
  let round = newRound(1);
  for (let i = 0; i < 9; i++) round = friendPicks(round);
  assert.equal(round.picks.length, FRIENDS.length);
  assert.ok(isDrawn(youPick(round)));
});

test('Name Draw: text is readable in every occasion', () => {
  for (const o of OCCASIONS)
    for (const [text, back] of [['#ffffff', o.action], ['#ffffff', o.deep], ['#ffffff', o.night], [o.soft, '#ffffff'], [o.soft, o.tint], [o.ink, o.tint], [o.action, '#ffffff']])
      assert.ok(contrast(text, back) >= 4.5, `${o.id}: ${text} on ${back} is ${contrast(text, back).toFixed(2)}`);
});

test('iREQUEST: a request goes through every status and back to choosing', () => {
  let state = irequest.choose(irequest.START, 1);
  const seen: string[] = [];
  while (state.stage !== null) {
    seen.push(irequest.STAGES[state.stage].status);
    state = irequest.advance(state);
  }
  assert.deepEqual(seen, ['Pending', 'To Pay', 'Verifying Payment', 'To Claim', 'Released']);
  assert.deepEqual(state, { document: 2, stage: null });
});

test('iREQUEST: a document cannot be swapped mid-request', () => {
  const state = irequest.choose(irequest.START, 0);
  assert.equal(irequest.choose(state, 2), state);
  assert.equal(irequest.choose(irequest.START, 9), irequest.START);
});

test('LocatR: autoplay searches each find exactly one record', () => {
  for (const query of SEARCHES) assert.equal(search(query).length, 1, query);
});

test('LocatR: search ignores case and spaces, and handles odd input', () => {
  assert.equal(search('  TESSA ').length, 1);
  assert.equal(search('').length, RECORDS.length);
  for (const query of ['zzz', '(', '\\', '99999999999']) assert.deepEqual(search(query), []);
});

test('LocatR: records are 10-digit samples with complete QR codes', () => {
  for (const { id, qr } of RECORDS) {
    assert.match(id, /^0000000\d{3}$/);
    assert.equal(qr.length, QR_SIZE * Math.ceil(QR_SIZE / 4));
    assert.ok(qrPath(qr).startsWith('M0 0h1v1h-1z'));
  }
});

test('AListo: autoplay ends on the board with three tasks done', () => {
  const end = alisto.SCRIPT.reduce((state, step) => step(state), alisto.START);
  assert.equal(end.view, 'board');
  assert.deepEqual(end.tasks.filter((t) => t.done).map((t) => t.id), [1, 2, 3]);
  assert.ok(alisto.START.tasks.every((t) => !t.done));
});

test('AListo: checking twice, or an unknown task, leaves things as they were', () => {
  const twice = alisto.toggleDone(alisto.toggleDone(alisto.START, 2), 2);
  assert.deepEqual(twice, alisto.START);
  assert.deepEqual(alisto.toggleImportant(alisto.START, 99), alisto.START);
});
