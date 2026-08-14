import '../src/reverse.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myReverse matches native reverse for a basic case', () => {
  const nativeArr = [1, 2, 3];
  const customArr = [1, 2, 3];
  assert.deepEqual(customArr.myReverse(), nativeArr.reverse());
});

test('myReverse mutates the original array in place and returns the same reference', () => {
  const customArr = [1, 2, 3];
  const actual = customArr.myReverse();
  assert.equal(actual, customArr);
  assert.deepEqual(customArr, [1, 2, 3].reverse());
});

test('myReverse matches native reverse on an empty array', () => {
  const nativeArr = [];
  const customArr = [];
  assert.deepEqual(customArr.myReverse(), nativeArr.reverse());
});

test('myReverse matches native reverse on a single-element array', () => {
  const nativeArr = [1];
  const customArr = [1];
  assert.deepEqual(customArr.myReverse(), nativeArr.reverse());
});

test('myReverse matches native reverse for an even number of elements', () => {
  const nativeArr = [1, 2, 3, 4];
  const customArr = [1, 2, 3, 4];
  assert.deepEqual(customArr.myReverse(), nativeArr.reverse());
});

test('myReverse preserves holes in a sparse array, like native reverse', () => {
  const nativeArr = [1, , 3, 4];
  const customArr = [1, , 3, 4];
  const expected = nativeArr.reverse();
  const actual = customArr.myReverse();
  assert.deepEqual(actual, expected);
  assert.equal(2 in actual, false);
});

test('myReverse works generically on array-like objects via .call()', () => {
  const nativeLike = { length: 3, 0: 'a', 1: 'b', 2: 'c' };
  const customLike = { length: 3, 0: 'a', 1: 'b', 2: 'c' };
  Array.prototype.reverse.call(nativeLike);
  Array.prototype.myReverse.call(customLike);
  assert.deepEqual(customLike, nativeLike);
});

test('myReverse on an array-like receiver deletes destination properties whose source was absent, leaves out-of-range and unrelated properties untouched', () => {
  const nativeLike = { length: 3, unrelated: 'foo', 2: 4, 3: 33 };
  const customLike = { length: 3, unrelated: 'foo', 2: 4, 3: 33 };
  Array.prototype.reverse.call(nativeLike);
  Array.prototype.myReverse.call(customLike);
  assert.deepEqual(customLike, nativeLike);
  assert.equal('2' in customLike, false);
  assert.equal(customLike[0], 4);
  assert.equal(customLike[3], 33);
  assert.equal(customLike.unrelated, 'foo');
});

test('myReverse throws a TypeError when called on a null or undefined receiver', () => {
  assert.throws(() => Array.prototype.myReverse.call(null), TypeError);
  assert.throws(() => Array.prototype.myReverse.call(undefined), TypeError);
});

test('myReverse coerces a non-array-like length like native reverse', () => {
  const nativeMissing = { 0: 'a', 1: 'b' };
  const customMissing = { 0: 'a', 1: 'b' };
  Array.prototype.reverse.call(nativeMissing);
  Array.prototype.myReverse.call(customMissing);
  assert.deepEqual(customMissing, nativeMissing);

  const nativeString = { length: '2', 0: 'a', 1: 'b' };
  const customString = { length: '2', 0: 'a', 1: 'b' };
  Array.prototype.reverse.call(nativeString);
  Array.prototype.myReverse.call(customString);
  assert.deepEqual(customString, nativeString);
});
