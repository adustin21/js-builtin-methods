import '../src/copyWithin.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myCopyWithin matches native copyWithin for a basic case', () => {
  const nativeArr = [1, 2, 3, 4, 5];
  const customArr = [1, 2, 3, 4, 5];
  assert.deepEqual(customArr.myCopyWithin(0, 3), nativeArr.copyWithin(0, 3));
});

test('myCopyWithin matches native copyWithin with an explicit end', () => {
  const nativeArr = [1, 2, 3, 4, 5];
  const customArr = [1, 2, 3, 4, 5];
  assert.deepEqual(customArr.myCopyWithin(0, 3, 4), nativeArr.copyWithin(0, 3, 4));
});

test('myCopyWithin supports negative indices, like native copyWithin', () => {
  const nativeArr = [1, 2, 3, 4, 5];
  const customArr = [1, 2, 3, 4, 5];
  assert.deepEqual(customArr.myCopyWithin(-2, -3, -1), nativeArr.copyWithin(-2, -3, -1));
});

test('myCopyWithin mutates the original array in place and returns the same reference', () => {
  const customArr = [1, 2, 3, 4, 5];
  const actual = customArr.myCopyWithin(0, 3);
  assert.equal(actual, customArr);
});

test('myCopyWithin does not change the array length, like native copyWithin', () => {
  const nativeArr = [1, 2, 3, 4, 5];
  const customArr = [1, 2, 3, 4, 5];
  const actual = customArr.myCopyWithin(1, 3);
  assert.equal(actual.length, nativeArr.copyWithin(1, 3).length);
});

test('myCopyWithin clamps a target more negative than -length to 0, like native copyWithin', () => {
  const nativeArr = [1, 2, 3];
  const customArr = [1, 2, 3];
  assert.deepEqual(customArr.myCopyWithin(-10, 1), nativeArr.copyWithin(-10, 1));
  assert.deepEqual(customArr, [2, 3, 3]);
});

test('myCopyWithin is a no-op when target is at or beyond length, like native copyWithin', () => {
  const nativeArr = [1, 2, 3];
  const customArr = [1, 2, 3];
  assert.deepEqual(customArr.myCopyWithin(5, 0), nativeArr.copyWithin(5, 0));
  assert.deepEqual(customArr, [1, 2, 3]);
});

test('myCopyWithin clamps a start more negative than -length to 0, like native copyWithin', () => {
  const nativeArr = [1, 2, 3];
  const customArr = [1, 2, 3];
  assert.deepEqual(customArr.myCopyWithin(1, -10), nativeArr.copyWithin(1, -10));
  assert.deepEqual(customArr, [1, 1, 2]);
});

test('myCopyWithin is a no-op when start is at or beyond length, like native copyWithin', () => {
  const nativeArr = [1, 2, 3];
  const customArr = [1, 2, 3];
  assert.deepEqual(customArr.myCopyWithin(0, 5), nativeArr.copyWithin(0, 5));
  assert.deepEqual(customArr, [1, 2, 3]);
});

test('myCopyWithin is a no-op when end is more negative than -length, like native copyWithin', () => {
  const nativeArr = [1, 2, 3];
  const customArr = [1, 2, 3];
  assert.deepEqual(customArr.myCopyWithin(0, 0, -10), nativeArr.copyWithin(0, 0, -10));
  assert.deepEqual(customArr, [1, 2, 3]);
});

test('myCopyWithin defaults start to 0 when omitted, copying the whole array from the target index, like native copyWithin', () => {
  const nativeArr = [1, 2, 3, 4, 5];
  const customArr = [1, 2, 3, 4, 5];
  assert.deepEqual(customArr.myCopyWithin(2), nativeArr.copyWithin(2));
  assert.deepEqual(customArr, [1, 2, 1, 2, 3]);
});

test('myCopyWithin is a no-op when end is at or before start, like native copyWithin', () => {
  const nativeArr = [1, 2, 3];
  const customArr = [1, 2, 3];
  assert.deepEqual(customArr.myCopyWithin(0, 2, 1), nativeArr.copyWithin(0, 2, 1));
  assert.deepEqual(customArr, [1, 2, 3]);
});

test('myCopyWithin works generically on array-like objects via .call()', () => {
  const nativeLike1 = { length: 5, 3: 1 };
  const customLike1 = { length: 5, 3: 1 };
  Array.prototype.copyWithin.call(nativeLike1, 0, 3);
  Array.prototype.myCopyWithin.call(customLike1, 0, 3);
  assert.deepEqual(customLike1, nativeLike1);

  const nativeLike2 = { length: 5, 3: 1 };
  const customLike2 = { length: 5, 3: 1 };
  Array.prototype.copyWithin.call(nativeLike2, 3, 1);
  Array.prototype.myCopyWithin.call(customLike2, 3, 1);
  assert.deepEqual(customLike2, nativeLike2);
  assert.equal('3' in customLike2, false);
});

test('myCopyWithin preserves holes: copying a hole deletes the destination index, like native copyWithin', () => {
  const nativeArr = [1, , 3];
  const customArr = [1, , 3];
  nativeArr.copyWithin(2, 1, 2);
  customArr.myCopyWithin(2, 1, 2);
  assert.deepEqual(customArr, nativeArr);
  assert.equal(1 in customArr, false);
  assert.equal(2 in customArr, false);
});

test('myCopyWithin truncates fractional target/start/end and treats NaN as 0, like native copyWithin', () => {
  const nativeArr1 = [1, 2, 3, 4, 5];
  const customArr1 = [1, 2, 3, 4, 5];
  assert.deepEqual(customArr1.myCopyWithin(0, 1.9, 3.9), nativeArr1.copyWithin(0, 1.9, 3.9));
  assert.deepEqual(customArr1, [2, 3, 3, 4, 5]);

  const nativeArr2 = [1, 2, 3, 4, 5];
  const customArr2 = [1, 2, 3, 4, 5];
  assert.deepEqual(customArr2.myCopyWithin(NaN, 1), nativeArr2.copyWithin(NaN, 1));
  assert.deepEqual(customArr2, [2, 3, 4, 5, 5]);
});
