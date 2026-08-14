import '../src/fill.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myFill matches native fill when no range is given', () => {
  const nativeArr = [1, 2, 3];
  const customArr = [1, 2, 3];
  assert.deepEqual(customArr.myFill(0), nativeArr.fill(0));
});

test('myFill matches native fill within a given start and end', () => {
  const nativeArr = [1, 2, 3, 4, 5];
  const customArr = [1, 2, 3, 4, 5];
  assert.deepEqual(customArr.myFill(0, 1, 3), nativeArr.fill(0, 1, 3));
});

test('myFill supports negative indices, like native fill', () => {
  const nativeArr = [1, 2, 3, 4, 5];
  const customArr = [1, 2, 3, 4, 5];
  assert.deepEqual(customArr.myFill(0, -2), nativeArr.fill(0, -2));
});

test('myFill mutates the original array in place and returns the same reference', () => {
  const customArr = [1, 2, 3];
  const actual = customArr.myFill(9);
  assert.equal(actual, customArr);
  assert.deepEqual(customArr, [1, 2, 3].fill(9));
});

test('myFill matches native fill on an empty array', () => {
  const nativeArr = [];
  const customArr = [];
  assert.deepEqual(customArr.myFill(1), nativeArr.fill(1));
});

test('myFill fills from a positive start through the end, like native fill', () => {
  const nativeArr = [1, 2, 3, 4];
  const customArr = [1, 2, 3, 4];
  assert.deepEqual(customArr.myFill(5, 1), nativeArr.fill(5, 1));
  assert.deepEqual(customArr, [1, 5, 5, 5]);
});

test('myFill clamps a start more negative than -length to 0, like native fill', () => {
  const nativeArr = [1, 2, 3];
  const customArr = [1, 2, 3];
  assert.deepEqual(customArr.myFill(9, -10), nativeArr.fill(9, -10));
  assert.deepEqual(customArr, [9, 9, 9]);
});

test('myFill fills nothing when start is at or beyond length, like native fill', () => {
  const nativeArr = [1, 2, 3];
  const customArr = [1, 2, 3];
  assert.deepEqual(customArr.myFill(9, 5), nativeArr.fill(9, 5));
  assert.deepEqual(customArr, [1, 2, 3]);
});

test('myFill supports a negative end index, like native fill', () => {
  const nativeArr = [1, 2, 3];
  const customArr = [1, 2, 3];
  assert.deepEqual(customArr.myFill(4, -3, -2), nativeArr.fill(4, -3, -2));
  assert.deepEqual(customArr, [4, 2, 3]);
});

test('myFill clamps an end more negative than -length to 0, like native fill', () => {
  const nativeArr = [1, 2, 3];
  const customArr = [1, 2, 3];
  assert.deepEqual(customArr.myFill(9, 0, -10), nativeArr.fill(9, 0, -10));
  assert.deepEqual(customArr, [1, 2, 3]);
});

test('myFill treats an explicit undefined end the same as an omitted or out-of-range end, like native fill', () => {
  const nativeArr1 = [1, 2, 3];
  const customArr1 = [1, 2, 3];
  assert.deepEqual(customArr1.myFill(0, 1, undefined), nativeArr1.fill(0, 1, undefined));

  const nativeArr2 = [1, 2, 3];
  const customArr2 = [1, 2, 3];
  assert.deepEqual(customArr2.myFill(0, 1, 99), nativeArr2.fill(0, 1, 99));
});

test('myFill fills nothing when end is at or before the resolved start, like native fill', () => {
  const nativeArr1 = [1, 2, 3];
  const customArr1 = [1, 2, 3];
  assert.deepEqual(customArr1.myFill(4, 1, 1), nativeArr1.fill(4, 1, 1));
  assert.deepEqual(customArr1, [1, 2, 3]);

  const nativeArr2 = [1, 2, 3];
  const customArr2 = [1, 2, 3];
  assert.deepEqual(customArr2.myFill(4, 3, 3), nativeArr2.fill(4, 3, 3));
  assert.deepEqual(customArr2, [1, 2, 3]);
});

test('myFill does not change the array length', () => {
  const customArr = [1, 2, 3];
  customArr.myFill(9);
  assert.equal(customArr.length, 3);
});

test('myFill does not clone an object value: every filled slot shares the same reference', () => {
  const obj = {};
  const arr = [1, 2, 3].myFill(obj);
  arr[0].hi = 'hi';
  assert.equal(arr[1].hi, 'hi');
  assert.equal(arr[0], arr[1]);
});

test('myFill fills holes in a sparse array, like native fill', () => {
  const nativeArr = new Array(3).fill(4);
  const customArr = new Array(3).myFill(4);
  assert.deepEqual(customArr, nativeArr);
  assert.equal(1 in customArr, true);
});

test('myFill works generically on array-like objects via .call()', () => {
  const nativeLike = { length: 2 };
  const customLike = { length: 2 };
  Array.prototype.fill.call(nativeLike, 1);
  Array.prototype.myFill.call(customLike, 1);
  assert.deepEqual(customLike, nativeLike);
});

test('myFill treats NaN start/end as 0, like native fill', () => {
  const nativeArr = [1, 2, 3];
  const customArr = [1, 2, 3];
  assert.deepEqual(customArr.myFill(4, NaN, NaN), nativeArr.fill(4, NaN, NaN));
  assert.deepEqual(customArr, [1, 2, 3]);
});

test('myFill truncates a fractional start toward zero, like native fill', () => {
  const nativeArr = [1, 2, 3, 4];
  const customArr = [1, 2, 3, 4];
  assert.deepEqual(customArr.myFill(9, 1.9), nativeArr.fill(9, 1.9));
  assert.deepEqual(customArr, [1, 9, 9, 9]);
});

test('myFill treats an explicit undefined start the same as omitting it, like native fill', () => {
  const withUndefined = [1, 2, 3].myFill(9, undefined);
  const omitted = [1, 2, 3].myFill(9);
  assert.deepEqual(withUndefined, omitted);
});
