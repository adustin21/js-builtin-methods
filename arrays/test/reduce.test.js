import '../src/reduce.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myReduce matches native reduce with an initial value', () => {
  const input = [1, 2, 3, 4];
  const expected = input.reduce((acc, x) => acc + x, 0);
  const actual = input.myReduce((acc, x) => acc + x, 0);
  assert.equal(actual, expected);
});

test('myReduce matches native reduce when the initial value is omitted', () => {
  const input = [1, 2, 3];
  const expected = input.reduce((acc, x) => acc + x);
  const actual = input.myReduce((acc, x) => acc + x);
  assert.equal(actual, expected);
});

test('myReduce seeds the accumulator from array[0] and starts at index 1 when initialValue is omitted', () => {
  const input = [10, 20];
  const calls = [];
  input.myReduce((acc, value, index, array) => {
    calls.push([acc, value, index, array]);
    return acc;
  });
  assert.equal(calls.length, 1);
  assert.deepEqual(calls[0], [10, 20, 1, input]);
});

test('myReduce passes (accumulator, value, index, array) to the callback like native reduce', () => {
  const input = [10, 20];
  const nativeSeen = [];
  input.reduce((acc, value, index, array) => {
    nativeSeen.push([acc, value, index, array]);
    return acc;
  }, 0);
  const customSeen = [];
  input.myReduce((acc, value, index, array) => {
    customSeen.push([acc, value, index, array]);
    return acc;
  }, 0);
  assert.deepEqual(customSeen, nativeSeen);
});

test('myReduce passes the original array itself (not a copy) as the fourth callback argument', () => {
  const input = [10, 20];
  let sameRef = true;
  input.myReduce((acc, value, index, array) => {
    sameRef = sameRef && array === input;
    return acc;
  }, 0);
  assert.equal(sameRef, true);
});

test('myReduce throws a TypeError on an empty array with no initial value, like native reduce', () => {
  assert.throws(() => [].myReduce((acc, x) => acc + x), TypeError);
});

test('myReduce returns the initial value for an empty array, like native reduce', () => {
  const input = [];
  const expected = input.reduce((acc, x) => acc + x, 5);
  const actual = input.myReduce((acc, x) => acc + x, 5);
  assert.equal(actual, expected);
});

test('myReduce never invokes the callback for a single-element array with no initial value, like native reduce', () => {
  const result = [42].myReduce(() => {
    throw new Error('should not be called');
  });
  assert.equal(result, 42);
});

test('myReduce skips holes in a sparse array but not explicit undefined elements, like native reduce', () => {
  assert.equal(
    [1, 2, , 4].myReduce((a, b) => a + b),
    7
  );
  assert.equal(
    [1, 2, undefined, 4].myReduce((a, b) => a + b),
    NaN
  );
});

test('myReduce ignores thisArg entirely: this inside a non-strict callback is globalThis', () => {
  function callback(acc) {
    assert.equal(this, globalThis);
    return acc;
  }
  [1, 2].myReduce(callback, 0);
});

test('myReduce works generically on array-like objects via .call(), ignoring properties beyond length', () => {
  const arrayLike = { length: 3, 0: 2, 1: 3, 2: 4, 3: 99 };
  const actual = Array.prototype.myReduce.call(arrayLike, (x, y) => x + y);
  assert.equal(actual, 9);
});

test('myReduce throws a TypeError when the callback is not callable', () => {
  assert.throws(() => [1, 2].myReduce(null), TypeError);
  assert.throws(() => [1, 2].myReduce(undefined), TypeError);
  assert.throws(() => [1, 2].myReduce('not a function'), TypeError);
});

test('myReduce propagates an exception thrown inside the callback and stops iteration, like native reduce', () => {
  const visited = [];
  assert.throws(() => {
    [1, 2, 3].myReduce((acc, value) => {
      visited.push(value);
      if (value === 2) throw new Error('boom');
      return acc;
    }, 0);
  }, /boom/);
  assert.deepEqual(visited, [1, 2]);
});

test('myReduce does not visit elements appended by the callback during iteration, like native reduce', () => {
  const input = [1, 2];
  const visited = [];
  input.myReduce((acc, value, index, array) => {
    visited.push(value);
    if (index === 0) array.push(3);
    return acc;
  }, 0);
  assert.deepEqual(visited, [1, 2]);
});

test('myReduce visits an element with its updated value if changed before being reached, like native reduce', () => {
  const input = [1, 2, 3];
  const visited = [];
  input.myReduce((acc, value, index, array) => {
    if (index === 0) array[1] = 99;
    visited.push(value);
    return acc;
  }, 0);
  assert.deepEqual(visited, [1, 99, 3]);
});

test('myReduce does not mutate the original array, like native reduce', () => {
  const input = [1, 2, 3];
  const snapshot = [...input];
  input.myReduce((acc, x) => acc + x, 0);
  assert.deepEqual(input, snapshot);
});
