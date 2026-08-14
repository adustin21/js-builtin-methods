import '../src/every.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myEvery matches native every when all elements pass', () => {
  const input = [2, 4, 6];
  const expected = input.every((x) => x % 2 === 0);
  const actual = input.myEvery((x) => x % 2 === 0);
  assert.equal(actual, expected);
});

test('myEvery matches native every when one element fails', () => {
  const input = [2, 4, 5];
  const expected = input.every((x) => x % 2 === 0);
  const actual = input.myEvery((x) => x % 2 === 0);
  assert.equal(actual, expected);
});

test('myEvery matches native every on an empty array', () => {
  const input = [];
  const expected = input.every(() => false);
  const actual = input.myEvery(() => false);
  assert.equal(actual, expected);
});

test('myEvery invokes the callback with thisArg like native every', () => {
  const context = { threshold: 0 };
  const callback = function (x) {
    return x > this.threshold;
  };
  const expected = [1, 2, 3].every(callback, context);
  const actual = [1, 2, 3].myEvery(callback, context);
  assert.equal(actual, expected);
});

test('myEvery stops iterating once a failure is found, like native every', () => {
  const nativeSeen = [];
  [1, 2, 3, 4].every((x) => {
    nativeSeen.push(x);
    return x !== 2;
  });
  const customSeen = [];
  [1, 2, 3, 4].myEvery((x) => {
    customSeen.push(x);
    return x !== 2;
  });
  assert.deepEqual(customSeen, nativeSeen);
});

test('myEvery passes (element, index, array) to the callback, with the original array by reference', () => {
  const input = [10, 20, 30];
  let expectedIndex = 0;
  input.myEvery((element, index, array) => {
    assert.equal(array, input);
    assert.equal(index, expectedIndex++);
    return true;
  });
});

test('myEvery ignores thisArg for an arrow-function callback, like native every', () => {
  const context = { threshold: 0 };
  function makeArrow() {
    return (x) => x > this.threshold;
  }
  const arrowCallback = makeArrow.call(context);
  const passedThisArg = { threshold: 999 };
  const expected = [1, 2, 3].every(arrowCallback, passedThisArg);
  const actual = [1, 2, 3].myEvery(arrowCallback, passedThisArg);
  assert.equal(expected, true);
  assert.equal(actual, expected);
});

test('myEvery skips holes in a sparse array, like native every', () => {
  const input = [1, , 3];
  const expected = input.every((x) => x === 1);
  const actual = input.myEvery((x) => x === 1);
  assert.equal(actual, expected);
  assert.equal(actual, true);
});

test('myEvery works generically on array-like objects via .call(), ignoring properties beyond length', () => {
  const arrayLike = { length: 3, 0: 'a', 1: 'b', 2: 'c', 3: 345 };
  const expected = Array.prototype.every.call(arrayLike, (x) => typeof x === 'string');
  const actual = Array.prototype.myEvery.call(arrayLike, (x) => typeof x === 'string');
  assert.equal(actual, expected);
  assert.equal(actual, true);
});

test('myEvery coerces a non-array-like length like native every', () => {
  const missing = Array.prototype.myEvery.call({}, () => false);
  assert.equal(missing, true);

  const stringLength = Array.prototype.myEvery.call({ length: '2', 0: 1, 1: 2 }, (x) => x > 0);
  assert.equal(stringLength, true);

  const negative = Array.prototype.myEvery.call({ length: -1, 0: 1 }, () => false);
  assert.equal(negative, true);
});

test('myEvery throws a TypeError when the callback is not callable', () => {
  assert.throws(() => [1, 2, 3].myEvery(null), TypeError);
  assert.throws(() => [1, 2, 3].myEvery(undefined), TypeError);
  assert.throws(() => [1, 2, 3].myEvery('not a function'), TypeError);
});

test('myEvery visits appended elements the same way native every does, when appended during iteration', () => {
  const nativeArr = [1, 2];
  const nativeSeen = [];
  nativeArr.every((x) => {
    nativeSeen.push(x);
    if (x === 1) nativeArr.push(3);
    return true;
  });

  const customArr = [1, 2];
  const customSeen = [];
  customArr.myEvery((x) => {
    customSeen.push(x);
    if (x === 1) customArr.push(3);
    return true;
  });

  assert.deepEqual(customSeen, nativeSeen);
});

test('myEvery skips an element deleted before being reached, like native every', () => {
  const nativeArr = [1, 2, 3];
  const nativeSeen = [];
  nativeArr.every((x, i) => {
    if (i === 0) delete nativeArr[2];
    nativeSeen.push(x);
    return true;
  });

  const customArr = [1, 2, 3];
  const customSeen = [];
  customArr.myEvery((x, i) => {
    if (i === 0) delete customArr[2];
    customSeen.push(x);
    return true;
  });

  assert.deepEqual(customSeen, nativeSeen);
});

test('myEvery sees the updated value of an element changed before being reached, like native every', () => {
  const input = [1, 2, 3];
  input.myEvery((x, i, arr) => {
    if (i === 0) arr[2] = 99;
    return x < 100;
  });
  assert.equal(input[2], 99);
});

test('myEvery propagates an exception thrown inside the callback and stops iteration, like native every', () => {
  const seen = [];
  assert.throws(() => {
    [1, 2, 3].myEvery((x) => {
      seen.push(x);
      if (x === 2) throw new Error('boom');
      return true;
    });
  }, /boom/);
  assert.deepEqual(seen, [1, 2]);
});
