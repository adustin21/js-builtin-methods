import '../src/flatMap.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myFlatMap matches native flatMap for a basic case', () => {
  const input = [1, 2, 3];
  const expected = input.flatMap((x) => [x, x * 2]);
  const actual = input.myFlatMap((x) => [x, x * 2]);
  assert.deepEqual(actual, expected);
});

test('myFlatMap only flattens one level deep, like native flatMap', () => {
  const input = [1, 2];
  const expected = input.flatMap((x) => [[x]]);
  const actual = input.myFlatMap((x) => [[x]]);
  assert.deepEqual(actual, expected);
});

test('myFlatMap passes (value, index, array) to the callback like native flatMap', () => {
  const input = [10, 20];
  const nativeSeen = [];
  input.flatMap((value, index, array) => {
    nativeSeen.push([value, index, array]);
    return value;
  });
  const customSeen = [];
  input.myFlatMap((value, index, array) => {
    customSeen.push([value, index, array]);
    return value;
  });
  assert.deepEqual(customSeen, nativeSeen);
});

test('myFlatMap passes the original array itself (not a copy) as the third callback argument', () => {
  const input = [10, 20];
  let seenArray;
  input.myFlatMap((value, index, array) => {
    seenArray = array;
    return value;
  });
  assert.equal(seenArray, input);
});

test('myFlatMap appends a non-array return value directly, without flattening it', () => {
  const input = [1, 2, 3];
  const expected = input.flatMap((x) => x * 2);
  const actual = input.myFlatMap((x) => x * 2);
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [2, 4, 6]);
});

test('myFlatMap can shrink the output by returning an empty array from the callback, like native flatMap', () => {
  const input = [5, -3, 4];
  const expected = input.flatMap((n) => (n < 0 ? [] : [n]));
  const actual = input.myFlatMap((n) => (n < 0 ? [] : [n]));
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [5, 4]);
});

test('myFlatMap invokes the callback with thisArg like native flatMap', () => {
  const context = { multiplier: 10 };
  const callback = function (x) {
    return x * this.multiplier;
  };
  const expected = [1, 2].flatMap(callback, context);
  const actual = [1, 2].myFlatMap(callback, context);
  assert.deepEqual(actual, expected);
});

test('myFlatMap on an empty array matches native flatMap', () => {
  const input = [];
  assert.deepEqual(
    input.myFlatMap((x) => [x]),
    input.flatMap((x) => [x])
  );
});

test('myFlatMap ignores thisArg for an arrow-function callback, like native flatMap', () => {
  const context = { multiplier: 10 };
  function makeArrow() {
    return (x) => x * this.multiplier;
  }
  const arrowCallback = makeArrow.call(context);
  const passedThisArg = { multiplier: 999 };
  const expected = [1, 2, 3].flatMap(arrowCallback, passedThisArg);
  const actual = [1, 2, 3].myFlatMap(arrowCallback, passedThisArg);
  assert.deepEqual(expected, [10, 20, 30]);
  assert.deepEqual(actual, expected);
});

test('myFlatMap works generically on array-like objects via .call(), ignoring properties beyond length', () => {
  const arrayLike = { length: 3, 0: 1, 1: 2, 2: 3, 3: 4 };
  const expected = Array.prototype.flatMap.call(arrayLike, (x) => [x, x * 2]);
  const actual = Array.prototype.myFlatMap.call(arrayLike, (x) => [x, x * 2]);
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [1, 2, 2, 4, 3, 6]);
});

test('myFlatMap does not flatten an array-like (non-Array) value returned by the callback', () => {
  const arrayLike = { length: 3, 0: 1, 1: 2, 2: 3 };
  const expected = Array.prototype.flatMap.call(arrayLike, (x) => ({ length: 1, 0: x }));
  const actual = Array.prototype.myFlatMap.call(arrayLike, (x) => ({ length: 1, 0: x }));
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [
    { length: 1, 0: 1 },
    { length: 1, 0: 2 },
    { length: 1, 0: 3 },
  ]);
});

test('myFlatMap skips holes in a sparse source array, like native flatMap', () => {
  const input = [1, 2, , 4, 5];
  const expected = input.flatMap((x) => [x, x * 2]);
  const actual = input.myFlatMap((x) => [x, x * 2]);
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [1, 2, 2, 4, 4, 8, 5, 10]);
});

test('myFlatMap drops holes within the array returned by the callback, like native flatMap', () => {
  const input = [1, 2, 3, 4];
  const expected = input.flatMap((x) => [, x * 2]);
  const actual = input.myFlatMap((x) => [, x * 2]);
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [2, 4, 6, 8]);
});

test('myFlatMap throws a TypeError when the callback is not callable', () => {
  assert.throws(() => [1, 2].myFlatMap(null), TypeError);
  assert.throws(() => [1, 2].myFlatMap(undefined), TypeError);
  assert.throws(() => [1, 2].myFlatMap('not a function'), TypeError);
});

test('myFlatMap propagates an exception thrown inside the callback and stops iteration, like native flatMap', () => {
  const seen = [];
  assert.throws(() => {
    [1, 2, 3].myFlatMap((x) => {
      seen.push(x);
      if (x === 2) throw new Error('boom');
      return [x];
    });
  }, /boom/);
  assert.deepEqual(seen, [1, 2]);
});

test('myFlatMap does not mutate the original array and returns a new array reference', () => {
  const input = [1, 2, 3];
  const snapshot = [...input];
  const result = input.myFlatMap((x) => [x]);
  assert.deepEqual(input, snapshot);
  assert.notEqual(result, input);
});
