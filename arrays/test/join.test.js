import '../src/join.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myJoin matches native join with the default comma separator', () => {
  const input = [1, 2, 3];
  assert.equal(input.myJoin(), input.join());
});

test('myJoin matches native join with a custom separator', () => {
  const input = ['a', 'b', 'c'];
  assert.equal(input.myJoin(' - '), input.join(' - '));
});

test('myJoin converts null and undefined elements to empty strings, like native join', () => {
  const input = [1, null, undefined, 2];
  assert.equal(input.myJoin(), input.join());
});

test('myJoin on an empty array matches native join', () => {
  const input = [];
  assert.equal(input.myJoin(), input.join());
});

test('myJoin on a single-element array matches native join', () => {
  const input = [42];
  assert.equal(input.myJoin(), input.join());
});

test('myJoin recursively stringifies nested arrays, using comma at deeper levels regardless of the outer separator', () => {
  const input = [
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
  ];
  assert.equal(input.myJoin(), input.join());
  assert.equal(input.myJoin(), '1,2,3,4,5,6,7,8,9');

  const nested = [
    [1, 2],
    [3, 4],
  ];
  assert.equal(nested.myJoin(';'), nested.join(';'));
  assert.equal(nested.myJoin(';'), '1,2;3,4');
});

test('myJoin handles a cyclic array without infinite recursion, rendering the cyclic slot as empty', () => {
  const input = [];
  input.push(1, [3, input, 4], 2);
  assert.equal(input.myJoin(';'), input.join(';'));
  assert.equal(input.myJoin(';'), '1;3,,4;2');
});

test('myJoin treats holes in a sparse array like undefined, like native join', () => {
  const input = [1, , 3];
  assert.equal(input.myJoin(), input.join());
  assert.equal(input.myJoin(), '1,,3');
});

test('myJoin works generically on array-like objects via .call(), ignoring properties beyond length', () => {
  const arrayLike = { length: 3, 0: 2, 1: 3, 2: 4, 3: 5 };
  const expected = Array.prototype.join.call(arrayLike);
  const actual = Array.prototype.myJoin.call(arrayLike);
  assert.equal(actual, expected);
  assert.equal(actual, '2,3,4');

  const expectedWithSep = Array.prototype.join.call(arrayLike, '.');
  const actualWithSep = Array.prototype.myJoin.call(arrayLike, '.');
  assert.equal(actualWithSep, expectedWithSep);
  assert.equal(actualWithSep, '2.3.4');
});

test('myJoin concatenates elements with no delimiter when the separator is an empty string', () => {
  const input = ['Wind', 'Water', 'Fire'];
  assert.equal(input.myJoin(''), input.join(''));
  assert.equal(input.myJoin(''), 'WindWaterFire');
});

test('myJoin works generically on a string receiver via .call()', () => {
  const expected = Array.prototype.join.call('abc', '-');
  const actual = Array.prototype.myJoin.call('abc', '-');
  assert.equal(actual, expected);
  assert.equal(actual, 'a-b-c');
});

test('myJoin coerces a non-array-like length like native join', () => {
  const truncated = Array.prototype.myJoin.call({ length: 2.9, 0: 'a', 1: 'b', 2: 'c' });
  assert.equal(truncated, 'a,b');

  const negative = Array.prototype.myJoin.call({ length: -1, 0: 'a' });
  assert.equal(negative, '');

  const stringLength = Array.prototype.myJoin.call({ length: '2', 0: 'a', 1: 'b' });
  assert.equal(stringLength, 'a,b');
});
