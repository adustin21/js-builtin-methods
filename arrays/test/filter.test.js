import '../src/filter.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myFilter matches native filter for a basic case', () => {
  const input = [1, 2, 3, 4, 5];
  const expected = input.filter((x) => x % 2 === 0);
  const actual = input.myFilter((x) => x % 2 === 0);
  assert.deepEqual(actual, expected);
});

test('myFilter passes (value, index, array) to the callback like native filter', () => {
  const input = [10, 20];
  const nativeSeen = [];
  input.filter((value, index, array) => nativeSeen.push([value, index, array]));
  const customSeen = [];
  input.myFilter((value, index, array) => customSeen.push([value, index, array]));
  assert.deepEqual(customSeen, nativeSeen);
});

test('myFilter passes the original array itself (not a copy) as the third callback argument', () => {
  const input = [10, 20];
  let seenArray;
  input.myFilter((value, index, array) => {
    seenArray = array;
    return true;
  });
  assert.equal(seenArray, input);
});

test('myFilter invokes the callback with thisArg like native filter', () => {
  const context = { threshold: 2 };
  const callback = function (x) {
    return x > this.threshold;
  };
  const expected = [1, 2, 3].filter(callback, context);
  const actual = [1, 2, 3].myFilter(callback, context);
  assert.deepEqual(actual, expected);
});

test('myFilter does not mutate the original array, like native filter', () => {
  const input = [1, 2, 3];
  input.myFilter((x) => x > 1);
  assert.deepEqual(input, [1, 2, 3]);
});

test('myFilter returns an empty array when nothing matches, like native filter', () => {
  const input = [1, 2, 3];
  assert.deepEqual(
    input.myFilter(() => false),
    input.filter(() => false)
  );
});

test('myFilter ignores thisArg for an arrow-function callback, like native filter', () => {
  const context = { threshold: 2 };
  function makeArrow() {
    return (x) => x > this.threshold;
  }
  const arrowCallback = makeArrow.call(context);
  const passedThisArg = { threshold: 0 };
  const expected = [1, 2, 3].filter(arrowCallback, passedThisArg);
  const actual = [1, 2, 3].myFilter(arrowCallback, passedThisArg);
  assert.deepEqual(expected, [3]);
  assert.deepEqual(actual, expected);
});

test('myFilter returns a shallow copy: object elements are shared by reference, not cloned', () => {
  const obj = { n: 1 };
  const input = [obj, { n: 2 }];
  const result = input.myFilter((x) => x.n === 1);
  assert.equal(result[0], obj);
});

test('myFilter returns a new array, not the same reference as the input', () => {
  const input = [1, 2, 3];
  const result = input.myFilter(() => true);
  assert.notEqual(result, input);
});

test('myFilter skips holes in a sparse array, like native filter', () => {
  const input = [1, , 3];
  const visited = [];
  const actual = input.myFilter((x, i) => {
    visited.push(i);
    return true;
  });
  const expected = input.filter(() => true);
  assert.deepEqual(actual, expected);
  assert.deepEqual(visited, [0, 2]);
  assert.equal(1 in actual, false);
});

test('myFilter works generically on array-like objects via .call(), ignoring properties beyond length', () => {
  const arrayLike = { length: 3, 0: 'a', 1: 'b', 2: 'c', 3: 'z' };
  const expected = Array.prototype.filter.call(arrayLike, (x) => x <= 'b');
  const actual = Array.prototype.myFilter.call(arrayLike, (x) => x <= 'b');
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, ['a', 'b']);
});

test('myFilter coerces a non-array-like length like native filter', () => {
  const truncated = Array.prototype.myFilter.call({ length: '2', 0: 1, 1: 2, 2: 3 }, () => true);
  assert.deepEqual(truncated, [1, 2]);

  const negative = Array.prototype.myFilter.call({ length: -1, 0: 1 }, () => true);
  assert.deepEqual(negative, []);
});

test('myFilter throws a TypeError when the callback is not callable', () => {
  const input = [1, 2, 3];
  assert.throws(() => input.myFilter(null), TypeError);
  assert.throws(() => input.myFilter(undefined), TypeError);
  assert.throws(() => input.myFilter('not a function'), TypeError);
});

test('myFilter does not visit elements appended by the callback during iteration, like native filter', () => {
  const input = [1, 2, 3];
  const visited = [];
  input.myFilter((value, index, array) => {
    visited.push(value);
    if (index === 0) array.push(4);
    return true;
  });
  assert.deepEqual(visited, [1, 2, 3]);
});

test('myFilter skips elements deleted before being reached, like native filter', () => {
  const input = [1, 2, 3];
  const visited = [];
  input.myFilter((value, index, array) => {
    visited.push(index);
    if (index === 0) delete array[2];
    return true;
  });
  assert.deepEqual(visited, [0, 1]);
});

test('myFilter visits an element with its updated value if changed before being reached, like native filter', () => {
  const input = [1, 2, 3];
  const visited = [];
  input.myFilter((value, index, array) => {
    if (index === 0) array[1] = 99;
    visited.push(value);
    return true;
  });
  assert.deepEqual(visited, [1, 99, 3]);
});

test('myFilter propagates an exception thrown inside the callback and stops iteration, like native filter', () => {
  const input = [1, 2, 3];
  const visited = [];
  assert.throws(() => {
    input.myFilter((value) => {
      visited.push(value);
      if (value === 2) throw new Error('boom');
      return true;
    });
  }, /boom/);
  assert.deepEqual(visited, [1, 2]);
});
