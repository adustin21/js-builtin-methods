import '../src/flat.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myFlat matches native flat with the default depth of 1', () => {
  const input = [1, [2, 3], [4, [5, 6]]];
  assert.deepEqual(input.myFlat(), input.flat());
});

test('myFlat matches native flat for a given depth', () => {
  const input = [1, [2, [3, [4]]]];
  assert.deepEqual(input.myFlat(2), input.flat(2));
});

test('myFlat matches native flat with Infinity', () => {
  const input = [1, [2, [3, [4]]]];
  assert.deepEqual(input.myFlat(Infinity), input.flat(Infinity));
});

test('myFlat matches native flat for arrays containing empty sub-arrays', () => {
  const input = [1, [], 2, [3]];
  assert.deepEqual(input.myFlat(), input.flat());
});

test('myFlat does not mutate the original array, like native flat', () => {
  const input = [1, [2, 3]];
  input.myFlat();
  assert.deepEqual(input, [1, [2, 3]]);
});

test('myFlat returns a shallow copy: nested objects are shared by reference, not cloned', () => {
  const obj = {};
  const input = [1, [obj, 2]];
  const result = input.myFlat();
  assert.equal(result[0], obj);
});

test('myFlat works generically on array-like objects via .call()', () => {
  const arrayLike = { length: 2, 0: [1, 2], 1: 3 };
  const expected = Array.prototype.flat.call(arrayLike);
  const actual = Array.prototype.myFlat.call(arrayLike);
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [1, 2, 3]);
});

test('myFlat leaves array-like (non-Array) elements unflattened, like native flat', () => {
  const input = [[1, 2], { length: 2, 0: 3, 1: 4 }, 5];
  const expected = input.flat();
  const actual = input.myFlat();
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [1, 2, { length: 2, 0: 3, 1: 4 }, 5]);
});

test('myFlat removes holes from the root array and from flattened first-level sub-arrays, like native flat', () => {
  const input1 = [1, 2, , 4, 5];
  assert.deepEqual(input1.myFlat(), input1.flat());
  assert.deepEqual(input1.myFlat(), [1, 2, 4, 5]);

  const input2 = [1, , 3, ['a', , 'c']];
  assert.deepEqual(input2.myFlat(), input2.flat());
  assert.deepEqual(input2.myFlat(), [1, 3, 'a', 'c']);
});

test('myFlat preserves holes that sit beyond the flattening depth, like native flat', () => {
  const input = [1, , 3, undefined, ['a', , ['d', , 'e']], null];
  const expected = input.flat();
  const actual = input.myFlat();
  assert.deepEqual(actual, expected);
  assert.equal(1 in actual[4], false);
});

test('myFlat(0) performs no flattening, like native flat', () => {
  const input = [1, [2, 3]];
  const expected = input.flat(0);
  const actual = input.myFlat(0);
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [1, [2, 3]]);
  assert.notEqual(actual, input);
});

test('myFlat coerces a fractional, negative, or NaN depth, like native flat', () => {
  const input1 = [1, [2, [3]]];
  assert.deepEqual(input1.myFlat(1.9), input1.flat(1.9));
  assert.deepEqual(input1.myFlat(1.9), [1, 2, [3]]);

  const input2 = [1, [2, [3]]];
  assert.deepEqual(input2.myFlat(-1), input2.flat(-1));
  assert.deepEqual(input2.myFlat(-1), [1, [2, [3]]]);

  const input3 = [1, [2, [3]]];
  assert.deepEqual(input3.myFlat(NaN), input3.flat(NaN));
  assert.deepEqual(input3.myFlat(NaN), [1, [2, [3]]]);
});

test('myFlat treats an explicit undefined depth the same as an omitted one, like native flat', () => {
  const input = [1, [2, 3]];
  assert.deepEqual(input.myFlat(undefined), input.myFlat());
});

test('myFlat ignores non-index own properties on an array-like receiver', () => {
  const arrayLike = { length: 1, 0: 'a', foo: 'bar' };
  const expected = Array.prototype.flat.call(arrayLike);
  const actual = Array.prototype.myFlat.call(arrayLike);
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, ['a']);
});
