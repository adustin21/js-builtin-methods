import '../src/forEach.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myForEach visits elements in the same order as native forEach', () => {
  const nativeSeen = [];
  [1, 2, 3].forEach((x) => nativeSeen.push(x));
  const customSeen = [];
  [1, 2, 3].myForEach((x) => customSeen.push(x));
  assert.deepEqual(customSeen, nativeSeen);
});

test('myForEach passes (value, index, array) to the callback like native forEach', () => {
  const input = ['a', 'b'];
  const nativeSeen = [];
  input.forEach((value, index, array) => nativeSeen.push([value, index, array]));
  const customSeen = [];
  input.myForEach((value, index, array) => customSeen.push([value, index, array]));
  assert.deepEqual(customSeen, nativeSeen);
});

test('myForEach passes the original array itself (not a copy) as the third callback argument', () => {
  const input = [1, 2];
  let seenArray;
  input.myForEach((value, index, array) => {
    seenArray = array;
  });
  assert.equal(seenArray, input);
});

test('myForEach invokes the callback with thisArg like native forEach', () => {
  const nativeContext = { seen: [] };
  [1, 2].forEach(function (x) {
    this.seen.push(x);
  }, nativeContext);
  const customContext = { seen: [] };
  [1, 2].myForEach(function (x) {
    this.seen.push(x);
  }, customContext);
  assert.deepEqual(customContext.seen, nativeContext.seen);
});

test('myForEach returns undefined, like native forEach', () => {
  const expected = [1, 2].forEach(() => {});
  const actual = [1, 2].myForEach(() => {});
  assert.equal(actual, expected);
});

test('myForEach does nothing on an empty array, like native forEach', () => {
  const nativeSeen = [];
  [].forEach((x) => nativeSeen.push(x));
  const customSeen = [];
  [].myForEach((x) => customSeen.push(x));
  assert.deepEqual(customSeen, nativeSeen);
});

test('myForEach visits every element regardless of the callback return value, and still returns undefined', () => {
  const seen = [];
  const actual = [1, 2, 3].myForEach((x) => {
    seen.push(x);
    return false;
  });
  assert.deepEqual(seen, [1, 2, 3]);
  assert.equal(actual, undefined);
});

test('myForEach skips holes in a sparse array, like native forEach', () => {
  const seen = [];
  [1, , 3].myForEach((x) => seen.push(x));
  assert.deepEqual(seen, [1, 3]);
});

test('myForEach cannot be stopped early by the callback, like native forEach', () => {
  let count = 0;
  [1, 2, 3].myForEach(() => {
    count++;
    return false;
  });
  assert.equal(count, 3);
});

test('myForEach works generically on array-like objects via .call(), ignoring properties beyond length and non-index properties', () => {
  const seen = [];
  Array.prototype.myForEach.call({ length: 2, 0: 'a', 1: 'b', 2: 'c', foo: 'bar' }, (x) =>
    seen.push(x)
  );
  assert.deepEqual(seen, ['a', 'b']);
});

test('myForEach coerces a non-array-like length like native forEach', () => {
  const missing = [];
  Array.prototype.myForEach.call({}, (x) => missing.push(x));
  assert.deepEqual(missing, []);

  const truncated = [];
  Array.prototype.myForEach.call({ length: 2.9, 0: 'a', 1: 'b' }, (x) => truncated.push(x));
  assert.deepEqual(truncated, ['a', 'b']);

  const negative = [];
  Array.prototype.myForEach.call({ length: -1 }, (x) => negative.push(x));
  assert.deepEqual(negative, []);

  const stringLength = [];
  Array.prototype.myForEach.call({ length: '2', 0: 'a', 1: 'b' }, (x) => stringLength.push(x));
  assert.deepEqual(stringLength, ['a', 'b']);
});

test('myForEach throws a TypeError when the callback is not callable', () => {
  assert.throws(() => [1, 2].myForEach(null), TypeError);
  assert.throws(() => [1, 2].myForEach(undefined), TypeError);
  assert.throws(() => [1, 2].myForEach('not a function'), TypeError);
});

test('myForEach does not visit elements appended by the callback during iteration, like native forEach', () => {
  const arr = [1, 2];
  const seen = [];
  arr.myForEach((x) => {
    if (x === 1) arr.push(3);
    seen.push(x);
  });
  assert.deepEqual(seen, [1, 2]);
});

test('myForEach skips elements deleted before being reached, like native forEach', () => {
  const arr = [1, 2, 3];
  const seen = [];
  arr.myForEach((x, i) => {
    if (i === 0) delete arr[1];
    seen.push(x);
  });
  assert.deepEqual(seen, [1, 3]);
});

test('myForEach visits an element with its updated value if changed before being reached, like native forEach', () => {
  const arr = [1, 2, 3];
  const seen = [];
  arr.myForEach((x, i) => {
    if (i === 0) arr[1] = 99;
    seen.push(x);
  });
  assert.deepEqual(seen, [1, 99, 3]);
});

test('myForEach propagates an exception thrown inside the callback and stops iteration, like native forEach', () => {
  const seen = [];
  assert.throws(() => {
    [1, 2, 3].myForEach((x) => {
      seen.push(x);
      if (x === 2) throw new Error('stop');
    });
  }, /stop/);
  assert.deepEqual(seen, [1, 2]);
});

test('myForEach does not wait for an async callback to resolve, like native forEach', () => {
  let sum = 0;
  [1, 2, 3].myForEach(async (x) => {
    sum += x;
  });
  assert.equal(sum, 0);
});
