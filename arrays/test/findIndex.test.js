import '../src/findIndex.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myFindIndex matches native findIndex for a basic case', () => {
  const input = [1, 3, 4, 5];
  const expected = input.findIndex((x) => x % 2 === 0);
  const actual = input.myFindIndex((x) => x % 2 === 0);
  assert.equal(actual, expected);
});

test('myFindIndex matches native findIndex when no element matches', () => {
  const input = [1, 3, 5];
  const expected = input.findIndex((x) => x % 2 === 0);
  const actual = input.myFindIndex((x) => x % 2 === 0);
  assert.equal(actual, expected);
});

test('myFindIndex passes (value, index, array) to the callback like native findIndex', () => {
  const input = [10, 20];
  const nativeSeen = [];
  input.findIndex((value, index, array) => {
    nativeSeen.push([value, index, array]);
    return false;
  });
  const customSeen = [];
  input.myFindIndex((value, index, array) => {
    customSeen.push([value, index, array]);
    return false;
  });
  assert.deepEqual(customSeen, nativeSeen);
});

test('myFindIndex passes the original array itself (not a copy) as the third callback argument', () => {
  const input = [10, 20];
  let seenArray;
  input.myFindIndex((value, index, array) => {
    seenArray = array;
    return false;
  });
  assert.equal(seenArray, input);
});

test('myFindIndex ignores thisArg for an arrow-function callback, like native findIndex', () => {
  const context = { threshold: 2 };
  const arrow = (x) => x > context.threshold;
  assert.equal(
    [1, 2, 3].myFindIndex(arrow, { threshold: 0 }),
    [1, 2, 3].findIndex(arrow, { threshold: 0 })
  );
});

test('myFindIndex invokes the callback with thisArg like native findIndex', () => {
  const context = { threshold: 2 };
  const callback = function (x) {
    return x > this.threshold;
  };
  const expected = [1, 2, 3].findIndex(callback, context);
  const actual = [1, 2, 3].myFindIndex(callback, context);
  assert.equal(actual, expected);
});

test('myFindIndex stops iterating once a match is found, like native findIndex', () => {
  const nativeSeen = [];
  [1, 2, 3, 4].findIndex((x) => {
    nativeSeen.push(x);
    return x === 2;
  });
  const customSeen = [];
  [1, 2, 3, 4].myFindIndex((x) => {
    customSeen.push(x);
    return x === 2;
  });
  assert.deepEqual(customSeen, nativeSeen);
});

test('myFindIndex visits holes in a sparse array, passing undefined to the callback', () => {
  assert.equal(
    [1, , 3].myFindIndex((x) => x === undefined),
    1
  );
});

test('myFindIndex works generically on array-like objects via .call(), ignoring negative-index properties', () => {
  const arrayLike = { length: 3, '-1': 0.1, 0: 2, 1: 7.3, 2: 4 };
  const actual = Array.prototype.myFindIndex.call(arrayLike, (x) => !Number.isInteger(x));
  assert.equal(actual, 1);
});

test('myFindIndex coerces a non-array-like length like native findIndex', () => {
  assert.equal(
    Array.prototype.myFindIndex.call({ length: '2', 0: 1, 1: 2 }, (x) => x === 2),
    1
  );
  assert.equal(
    Array.prototype.myFindIndex.call({ 0: 1, 1: 2 }, () => true),
    -1
  );
  assert.equal(
    Array.prototype.myFindIndex.call({ length: -3, 0: 1 }, () => true),
    -1
  );
  assert.equal(
    Array.prototype.myFindIndex.call({ length: 1.9, 0: 1, 1: 2 }, (x) => x === 2),
    -1
  );
});

test('myFindIndex throws a TypeError when the callback is not callable', () => {
  assert.throws(() => [1, 2].myFindIndex(null), TypeError);
  assert.throws(() => [1, 2].myFindIndex(undefined), TypeError);
  assert.throws(() => [1, 2].myFindIndex('not a function'), TypeError);
});

test('myFindIndex does not visit elements appended by the callback during iteration, like native findIndex', () => {
  const arr = [1, 2];
  let calls = 0;
  arr.myFindIndex((x) => {
    calls++;
    if (x === 2) arr.push(3);
    return false;
  });
  assert.equal(calls, 2);
});

test('myFindIndex skips an element deleted before being reached, like native findIndex', () => {
  const arr = [1, 2, 3];
  const seen = [];
  arr.myFindIndex((x, i) => {
    seen.push(x);
    if (i === 0) delete arr[2];
    return false;
  });
  assert.deepEqual(seen, [1, 2]);
});

test('myFindIndex propagates an exception thrown inside the callback and stops iteration, like native findIndex', () => {
  let visited = 0;
  assert.throws(() => {
    [1, 2, 3].myFindIndex((x) => {
      visited++;
      if (x === 2) throw new Error('boom');
      return false;
    });
  }, /boom/);
  assert.equal(visited, 2);
});
