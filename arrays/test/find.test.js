import '../src/find.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myFind matches native find for a basic case', () => {
  const input = [1, 3, 4, 5];
  const expected = input.find((x) => x % 2 === 0);
  const actual = input.myFind((x) => x % 2 === 0);
  assert.equal(actual, expected);
});

test('myFind returns undefined when no element matches, like native find', () => {
  const input = [1, 3, 5];
  const expected = input.find((x) => x % 2 === 0);
  const actual = input.myFind((x) => x % 2 === 0);
  assert.equal(actual, expected);
});

test('myFind passes (value, index, array) to the callback like native find', () => {
  const input = [10, 20];
  const nativeSeen = [];
  input.find((value, index, array) => {
    nativeSeen.push([value, index, array]);
    return false;
  });
  const customSeen = [];
  input.myFind((value, index, array) => {
    customSeen.push([value, index, array]);
    return false;
  });
  assert.deepEqual(customSeen, nativeSeen);
});

test('myFind passes the original array itself (not a copy) as the third callback argument', () => {
  const input = [10, 20];
  let seenArray;
  input.myFind((value, index, array) => {
    seenArray = array;
    return false;
  });
  assert.equal(seenArray, input);
});

test('myFind invokes the callback with thisArg like native find', () => {
  const context = { threshold: 2 };
  const callback = function (x) {
    return x > this.threshold;
  };
  const expected = [1, 2, 3].find(callback, context);
  const actual = [1, 2, 3].myFind(callback, context);
  assert.equal(actual, expected);
});

test('myFind stops iterating once a match is found, like native find', () => {
  const nativeSeen = [];
  [1, 2, 3, 4].find((x) => {
    nativeSeen.push(x);
    return x === 2;
  });
  const customSeen = [];
  [1, 2, 3, 4].myFind((x) => {
    customSeen.push(x);
    return x === 2;
  });
  assert.deepEqual(customSeen, nativeSeen);
});

test('myFind visits holes in a sparse array as undefined, unlike hole-skipping methods', () => {
  const seen = [];
  [0, 1, , , , 5, 6].myFind((value, index) => {
    seen.push([index, value]);
    return false;
  });
  assert.deepEqual(seen[2], [2, undefined]);
  assert.deepEqual(seen[3], [3, undefined]);
  assert.deepEqual(seen[4], [4, undefined]);
});

test('myFind still visits an element deleted before being reached, with its now-current value', () => {
  const arr = [0, 1, 2, 3, 4, 5, 6];
  const seen = [];
  arr.myFind((value, index) => {
    if (index === 0) delete arr[5];
    seen.push([index, value]);
    return false;
  });
  assert.deepEqual(seen[5], [5, undefined]);
});

test('myFind works generically on array-like objects via .call(), ignoring negative-index properties', () => {
  const arrayLike = { length: 3, '-1': 0.1, 0: 2, 1: 7.3, 2: 4 };
  const actual = Array.prototype.myFind.call(arrayLike, (x) => !Number.isInteger(x));
  assert.equal(actual, 7.3);
});

test('myFind coerces a non-array-like length like native find', () => {
  const arrayLike = { length: '2', 0: 1, 1: 2, 2: 3 };
  const actual = Array.prototype.myFind.call(arrayLike, (x) => x === 3);
  assert.equal(actual, undefined);
});

test('myFind throws a TypeError when the callback is not callable', () => {
  assert.throws(() => [1, 2, 3].myFind(null), TypeError);
  assert.throws(() => [1, 2, 3].myFind(undefined), TypeError);
  assert.throws(() => [1, 2, 3].myFind('not a function'), TypeError);
});

test('myFind propagates an exception thrown inside the callback and stops iteration, like native find', () => {
  const seen = [];
  assert.throws(() => {
    [1, 2, 3].myFind((x) => {
      seen.push(x);
      if (x === 2) throw new Error('boom');
      return false;
    });
  }, /boom/);
  assert.deepEqual(seen, [1, 2]);
});

test('myFind does not visit elements appended by the callback during iteration, like native find', () => {
  const arr = [1, 2, 3];
  const seen = [];
  arr.myFind((x) => {
    seen.push(x);
    if (x === 1) arr.push(99);
    return false;
  });
  assert.deepEqual(seen, [1, 2, 3]);
});
