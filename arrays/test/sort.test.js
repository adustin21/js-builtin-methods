import '../src/sort.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('mySort matches native sort for default lexicographic ordering', () => {
  const nativeArr = [10, 1, 2];
  const customArr = [10, 1, 2];
  const expected = nativeArr.sort();
  const actual = customArr.mySort();
  assert.deepEqual(actual, expected);
});

test('mySort matches native sort with a custom compare function', () => {
  const nativeArr = [10, 1, 2];
  const customArr = [10, 1, 2];
  const expected = nativeArr.sort((a, b) => a - b);
  const actual = customArr.mySort((a, b) => a - b);
  assert.deepEqual(actual, expected);
});

test('mySort mutates the original array in place and returns the same reference', () => {
  const customArr = [3, 1, 2];
  const actual = customArr.mySort();
  assert.equal(actual, customArr);
  assert.deepEqual(customArr, [1, 2, 3].sort());
});

test('mySort matches native sort on an empty array', () => {
  const nativeArr = [];
  const customArr = [];
  assert.deepEqual(customArr.mySort(), nativeArr.sort());
});

test('mySort converts elements to strings when no compare function is given, like native sort', () => {
  const nativeArr = ['banana', 'apple', 'cherry'];
  const customArr = ['banana', 'apple', 'cherry'];
  assert.deepEqual(customArr.mySort(), nativeArr.sort());
});

test('mySort keeps tied elements in their original relative order (stable), like native sort', () => {
  const nativeArr = [
    { name: 'Alex', grade: 15 },
    { name: 'Devlin', grade: 15 },
    { name: 'Eagle', grade: 13 },
    { name: 'Sam', grade: 14 },
  ];
  const customArr = nativeArr.map((x) => ({ ...x }));
  const expected = nativeArr.sort((a, b) => a.grade - b.grade).map((x) => x.name);
  const actual = customArr.mySort((a, b) => a.grade - b.grade).map((x) => x.name);
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, ['Eagle', 'Sam', 'Alex', 'Devlin']);
});

test('mySort always moves undefined elements to the end, and never passes undefined to the comparator', () => {
  const nativeArr = [3, undefined, 1];
  const customArr = [3, undefined, 1];
  assert.deepEqual(customArr.mySort(), nativeArr.sort());

  const nativeArr2 = [undefined, 2, 1];
  const customArr2 = [undefined, 2, 1];
  const calls = [];
  const actual = customArr2.mySort((a, b) => {
    calls.push([a, b]);
    return a - b;
  });
  assert.deepEqual(
    actual,
    nativeArr2.sort((a, b) => a - b)
  );
  assert.ok(calls.every(([a, b]) => a !== undefined && b !== undefined));
});

test('mySort preserves holes in a sparse array and moves them after undefined values, like native sort', () => {
  const nativeArr = ['a', 'c', , 'b'];
  const customArr = ['a', 'c', , 'b'];
  const expected = nativeArr.sort();
  const actual = customArr.mySort();
  assert.deepEqual(actual, expected);
  assert.equal(3 in actual, false);

  const nativeArr2 = [, undefined, 'a', 'b'];
  const customArr2 = [, undefined, 'a', 'b'];
  const expected2 = nativeArr2.sort();
  const actual2 = customArr2.mySort();
  assert.deepEqual(actual2, expected2);
  assert.equal(2 in actual2, true);
  assert.equal(actual2[2], undefined);
  assert.equal(3 in actual2, false);
});

test('mySort treats a NaN (or non-number) comparator return value as 0, like native sort', () => {
  const nativeArr = [3, 1, 2];
  const customArr = [3, 1, 2];
  assert.deepEqual(
    customArr.mySort(() => NaN),
    nativeArr.sort(() => NaN)
  );
});

test('mySort works generically on array-like objects via .call()', () => {
  const nativeLike = { length: 3, 0: 5, 2: 4, unrelated: 'foo' };
  const customLike = { length: 3, 0: 5, 2: 4, unrelated: 'foo' };
  Array.prototype.sort.call(nativeLike);
  Array.prototype.mySort.call(customLike);
  assert.deepEqual(customLike, nativeLike);
});

test('mySort sorts an array of objects by a property, like native sort', () => {
  const nativeArr = [{ value: 3 }, { value: 1 }, { value: 2 }];
  const customArr = [{ value: 3 }, { value: 1 }, { value: 2 }];
  const expected = nativeArr.sort((a, b) => a.value - b.value).map((x) => x.value);
  const actual = customArr.mySort((a, b) => a.value - b.value).map((x) => x.value);
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [1, 2, 3]);
});
