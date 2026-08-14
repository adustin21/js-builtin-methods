import '../src/some.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('mySome matches native some when a match exists', () => {
  const input = [1, 2, 3];
  const expected = input.some((x) => x % 2 === 0);
  const actual = input.mySome((x) => x % 2 === 0);
  assert.equal(actual, expected);
});

test('mySome matches native some when no match exists', () => {
  const input = [1, 3, 5];
  const expected = input.some((x) => x % 2 === 0);
  const actual = input.mySome((x) => x % 2 === 0);
  assert.equal(actual, expected);
});

test('mySome matches native some on an empty array', () => {
  const input = [];
  const expected = input.some(() => true);
  const actual = input.mySome(() => true);
  assert.equal(actual, expected);
});

test('mySome invokes the callback with thisArg like native some', () => {
  const context = { threshold: 5 };
  const callback = function (x) {
    return x > this.threshold;
  };
  const expected = [1, 2, 3].some(callback, context);
  const actual = [1, 2, 3].mySome(callback, context);
  assert.equal(actual, expected);
});

test('mySome stops iterating once a match is found, like native some', () => {
  const nativeSeen = [];
  [1, 2, 3, 4].some((x) => {
    nativeSeen.push(x);
    return x === 2;
  });
  const customSeen = [];
  [1, 2, 3, 4].mySome((x) => {
    customSeen.push(x);
    return x === 2;
  });
  assert.deepEqual(customSeen, nativeSeen);
});

test('mySome passes (element, index, array) to the callback, with the original array by reference', () => {
  const input = [10, 20, 30];
  input.mySome((element, index, array) => {
    assert.equal(element, input[index]);
    assert.equal(array, input);
    return false;
  });
});

test('mySome ignores thisArg for an arrow-function callback, like native some', () => {
  const context = { threshold: 5 };
  function makeArrow() {
    return (x) => x > this.threshold;
  }
  const arrowCallback = makeArrow.call(context);
  const passedThisArg = { threshold: 0 };
  const expected = [1, 2, 3].some(arrowCallback, passedThisArg);
  const actual = [1, 2, 3].mySome(arrowCallback, passedThisArg);
  assert.equal(expected, false);
  assert.equal(actual, expected);
});

test('mySome skips holes in a sparse array, like native some', () => {
  assert.equal(
    [1, , 3].mySome((x) => x === undefined),
    false
  );
  assert.equal(
    [1, , 1].mySome((x) => x !== 1),
    false
  );
  assert.equal(
    [1, undefined, 1].mySome((x) => x !== 1),
    true
  );
});

test('mySome does not mutate the original array, like native some', () => {
  const input = [1, 2, 3];
  input.mySome(() => true);
  assert.deepEqual(input, [1, 2, 3]);
});

test('mySome does not visit elements appended by the callback during iteration, like native some', () => {
  const arr = [1, 2];
  let calls = 0;
  arr.mySome((x) => {
    calls++;
    if (x === 1) arr.push(3);
    return false;
  });
  assert.equal(calls, 2);
});

test('mySome skips an element deleted before being reached, like native some', () => {
  const arr = [1, 2, 3];
  assert.doesNotThrow(() => {
    arr.mySome((x, i) => {
      if (i === 0) delete arr[1];
      if (i === 1) throw new Error('should not visit deleted index');
      return false;
    });
  });
});

test('mySome sees the updated value of an unvisited element changed before being reached, like native some', () => {
  const arr = [1, 2, 3];
  const seen = [];
  arr.mySome((x, i) => {
    if (i === 0) arr[1] = 99;
    seen.push(x);
    return false;
  });
  assert.deepEqual(seen, [1, 99, 3]);
});

test('mySome does not re-invoke the callback when an already-visited index is changed', () => {
  const arr = [1, 2, 3];
  const seen = [];
  arr.mySome((x, i) => {
    seen.push(x);
    if (i === 1) arr[0] = 99;
    return false;
  });
  assert.deepEqual(seen, [1, 2, 3]);
});

test('mySome works generically on array-like objects via .call(), ignoring properties beyond length', () => {
  const arrayLike = { length: 3, 0: 'a', 1: 'b', 2: 'c', 3: 3 };
  const actual = Array.prototype.mySome.call(arrayLike, (x) => typeof x === 'number');
  assert.equal(actual, false);
});

test('mySome coerces a non-array-like length like native some', () => {
  const missing = Array.prototype.mySome.call({}, () => true);
  assert.equal(missing, false);

  const truncated = Array.prototype.mySome.call({ length: 1.9, 0: 'a', 1: 'b' }, (x) => x === 'b');
  assert.equal(truncated, false);

  const negative = Array.prototype.mySome.call({ length: -1, 0: 'a' }, () => true);
  assert.equal(negative, false);

  const stringLength = Array.prototype.mySome.call(
    { length: '2', 0: 'a', 1: 'b' },
    (x) => x === 'b'
  );
  assert.equal(stringLength, true);
});

test('mySome throws a TypeError when the callback is not callable', () => {
  assert.throws(() => [1, 2, 3].mySome(null), TypeError);
  assert.throws(() => [1, 2, 3].mySome(undefined), TypeError);
  assert.throws(() => [1, 2, 3].mySome('not a function'), TypeError);
});

test('mySome propagates an exception thrown inside the callback and stops iteration, like native some', () => {
  const seen = [];
  assert.throws(() => {
    [1, 2, 3].mySome((x) => {
      seen.push(x);
      if (x === 2) throw new Error('boom');
      return false;
    });
  }, /boom/);
  assert.deepEqual(seen, [1, 2]);
});
