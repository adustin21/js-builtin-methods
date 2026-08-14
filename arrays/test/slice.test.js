import '../src/slice.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('mySlice matches native slice for a range without the end index', () => {
  const input = [1, 2, 3, 4, 5];
  assert.deepEqual(input.mySlice(1, 3), input.slice(1, 3));
});

test('mySlice matches native slice when start and end are omitted', () => {
  const input = [1, 2, 3];
  assert.deepEqual(input.mySlice(), input.slice());
});

test('mySlice supports negative indices, like native slice', () => {
  const input = [1, 2, 3, 4, 5];
  assert.deepEqual(input.mySlice(-2), input.slice(-2));
});

test('mySlice does not mutate the original array, like native slice', () => {
  const input = [1, 2, 3];
  input.mySlice(0, 2);
  assert.deepEqual(input, [1, 2, 3]);
});

test('mySlice matches native slice when start is beyond the array length', () => {
  const input = [1, 2, 3];
  assert.deepEqual(input.mySlice(10), input.slice(10));
});

test('mySlice defaults start to 0 when only end is given, like native slice', () => {
  const input = [1, 2, 3, 4, 5];
  assert.deepEqual(input.mySlice(undefined, 3), input.slice(undefined, 3));
  assert.deepEqual(input.mySlice(undefined, 3), [1, 2, 3]);
});

test('mySlice clamps a start more negative than -length to 0, like native slice', () => {
  const input = [1, 2, 3];
  assert.deepEqual(input.mySlice(-10), input.slice(-10));
  assert.deepEqual(input.mySlice(-10), [1, 2, 3]);
});

test('mySlice supports a negative end index, like native slice', () => {
  const input = [1, 2, 3, 4, 5];
  assert.deepEqual(input.mySlice(1, -1), input.slice(1, -1));
  assert.deepEqual(input.mySlice(1, -1), [2, 3, 4]);
});

test('mySlice clamps an end more negative than -length to 0, like native slice', () => {
  const input = [1, 2, 3];
  assert.deepEqual(input.mySlice(0, -10), input.slice(0, -10));
  assert.deepEqual(input.mySlice(0, -10), []);
});

test('mySlice clamps an end at or beyond length to length, like native slice', () => {
  const input = [1, 2, 3];
  assert.deepEqual(input.mySlice(1, 100), input.slice(1, 100));
  assert.deepEqual(input.mySlice(1, 100), [2, 3]);
});

test('mySlice returns an empty array when end resolves at or before start, like native slice', () => {
  const input = [1, 2, 3];
  assert.deepEqual(input.mySlice(2, 1), input.slice(2, 1));
  assert.deepEqual(input.mySlice(2, 2), input.slice(2, 2));
  assert.deepEqual(input.mySlice(2, 1), []);
});

test('mySlice truncates fractional start/end and treats NaN/Infinity like native slice', () => {
  const input = [1, 2, 3, 4, 5];
  assert.deepEqual(input.mySlice(1.9), input.slice(1.9));
  assert.deepEqual(input.mySlice(1.9), [2, 3, 4, 5]);
  assert.deepEqual(input.mySlice(NaN), input.slice(NaN));
  assert.deepEqual(input.mySlice(NaN), [1, 2, 3, 4, 5]);
  assert.deepEqual(input.mySlice(0, Infinity), input.slice(0, Infinity));
  assert.deepEqual(input.mySlice(0, Infinity), [1, 2, 3, 4, 5]);
});

test('mySlice returns a new array, not the same reference as the input', () => {
  const input = [1, 2, 3];
  const result = input.mySlice();
  assert.notEqual(result, input);
  assert.ok(Array.isArray(result));
});

test('mySlice returns a shallow copy: object elements are shared by reference, not cloned', () => {
  const obj = {};
  const input = [obj, 2];
  const result = input.mySlice(0, 1);
  assert.equal(result[0], obj);
});

test('mySlice preserves holes from a sparse source array, like native slice', () => {
  const input = [1, 2, , 4, 5];
  const expected = input.slice(1, 4);
  const actual = input.mySlice(1, 4);
  assert.deepEqual(actual, expected);
  assert.equal(1 in actual, false);
});

test('mySlice works generically on array-like objects via .call(), ignoring properties beyond length', () => {
  const arrayLike = { length: 3, 0: 2, 1: 3, 2: 4, 3: 33 };
  const expected = Array.prototype.slice.call(arrayLike, 1, 3);
  const actual = Array.prototype.mySlice.call(arrayLike, 1, 3);
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [3, 4]);
});

test('mySlice coerces a non-array-like length like native slice', () => {
  const missing = Array.prototype.mySlice.call({}, 0);
  assert.deepEqual(missing, []);

  const negative = Array.prototype.mySlice.call({ length: -1, 0: 'a' }, 0);
  assert.deepEqual(negative, []);

  const fractional = Array.prototype.mySlice.call({ length: 1.9, 0: 'a', 1: 'b' }, 0);
  assert.deepEqual(fractional, ['a']);
});
