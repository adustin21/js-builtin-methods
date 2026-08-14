import '../src/map.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myMap matches native map for a basic case', () => {
  const input = [1, 2, 3];
  const expected = input.map((x) => x * 2);
  const actual = input.myMap((x) => x * 2);
  assert.deepEqual(actual, expected);
});

test('myMap returns a new array, not the same reference as the input', () => {
  const input = [1, 2, 3];
  const actual = input.myMap((x) => x);
  assert.notEqual(actual, input);
});

test('myMap passes (value, index, array) to the callback like native map', () => {
  const input = ['a', 'b'];
  const nativeSeen = [];
  input.map((value, index, array) => nativeSeen.push([value, index, array]));
  const customSeen = [];
  input.myMap((value, index, array) => customSeen.push([value, index, array]));
  assert.deepEqual(customSeen, nativeSeen);
});

test('myMap passes the original array itself (not a copy) as the third callback argument', () => {
  const input = [1, 2, 3];
  let seenArray;
  input.myMap((value, index, array) => {
    seenArray = array;
  });
  assert.equal(seenArray, input);
});

test('myMap visits elements in ascending index order', () => {
  const input = [10, 20, 30];
  const visited = [];
  input.myMap((value, index) => {
    visited.push(index);
    return value;
  });
  assert.deepEqual(visited, [0, 1, 2]);
});

test('myMap invokes the callback with thisArg like native map', () => {
  const context = { multiplier: 10 };
  const callback = function (x) {
    return x * this.multiplier;
  };
  const expected = [1, 2].map(callback, context);
  const actual = [1, 2].myMap(callback, context);
  assert.deepEqual(actual, expected);
});

test('myMap does not mutate the original array, like native map', () => {
  const input = [1, 2, 3];
  input.myMap((x) => x * 2);
  assert.deepEqual(input, [1, 2, 3]);
});

test('myMap on an empty array matches native map', () => {
  const input = [];
  assert.deepEqual(
    input.myMap((x) => x),
    input.map((x) => x)
  );
});

test('myMap ignores thisArg for an arrow-function callback, like native map', () => {
  const context = { multiplier: 10 };
  function makeArrow() {
    return (x) => x * this.multiplier;
  }
  const arrowCallback = makeArrow.call(context);
  const passedThisArg = { multiplier: 999 };
  const expected = [1, 2, 3].map(arrowCallback, passedThisArg);
  const actual = [1, 2, 3].myMap(arrowCallback, passedThisArg);
  assert.deepEqual(expected, [10, 20, 30]);
  assert.deepEqual(actual, expected);
});

test('myMap fills the output with undefined when the callback returns nothing, like native map', () => {
  const input = [1, 2, 3];
  const expected = input.map(() => {});
  const actual = input.myMap(() => {});
  assert.deepEqual(actual, expected);
  assert.equal(actual[0], undefined);
  assert.equal(0 in actual, true);
});

test('myMap skips holes in a sparse array and preserves them as holes in the output, like native map', () => {
  const input = [1, , 3];
  const expected = input.map((x) => x * 2);
  const visited = [];
  const actual = input.myMap((x, index) => {
    visited.push(index);
    return x * 2;
  });
  assert.deepEqual(actual, expected);
  assert.equal(1 in actual, false);
  assert.deepEqual(visited, [0, 2]);
});

test('myMap works generically on array-like objects via .call(), ignoring properties beyond length', () => {
  const arrayLike = { length: 3, 0: 2, 1: 3, 2: 4, 3: 5 };
  const expected = Array.prototype.map.call(arrayLike, (x) => x ** 2);
  const actual = Array.prototype.myMap.call(arrayLike, (x) => x ** 2);
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [4, 9, 16]);
});

test('myMap throws a TypeError when the callback is not callable', () => {
  const input = [1, 2, 3];
  assert.throws(() => input.myMap(null), TypeError);
  assert.throws(() => input.myMap(undefined), TypeError);
  assert.throws(() => input.myMap('not a function'), TypeError);
});

test('myMap propagates an exception thrown inside the callback and stops iteration, like native map', () => {
  const input = [1, 2, 3];
  const visited = [];
  assert.throws(() => {
    input.myMap((value, index) => {
      visited.push(index);
      if (value === 2) throw new Error('boom');
      return value;
    });
  }, /boom/);
  assert.deepEqual(visited, [0, 1]);
});

test('myMap does not visit elements appended by the callback during iteration, like native map', () => {
  const input = [1, 2];
  const visited = [];
  input.myMap((value, index, array) => {
    visited.push(index);
    if (index === 0) array.push(3);
    return value;
  });
  assert.deepEqual(visited, [0, 1]);
});

test('myMap skips elements deleted before being reached, like native map', () => {
  const input = [1, 2, 3];
  const visited = [];
  const actual = input.myMap((value, index, array) => {
    visited.push(index);
    if (index === 0) delete array[2];
    return value;
  });
  assert.deepEqual(visited, [0, 1]);
  assert.equal(2 in actual, false);
});

test('myMap visits an element with its updated value if changed before being reached, like native map', () => {
  const input = [1, 2, 3];
  const actual = input.myMap((value, index, array) => {
    if (index === 0) array[1] = 99;
    return value;
  });
  assert.equal(actual[1], 99);
});

test('myMap throws a TypeError when called on a null or undefined receiver', () => {
  assert.throws(() => Array.prototype.myMap.call(null, (x) => x), TypeError);
  assert.throws(() => Array.prototype.myMap.call(undefined, (x) => x), TypeError);
});

test('myMap does not deep-clone objects returned by the callback', () => {
  const obj = {};
  const actual = [obj].myMap((x) => x);
  assert.equal(actual[0], obj);
});
