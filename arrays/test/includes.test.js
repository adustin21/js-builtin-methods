import '../src/includes.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myIncludes matches native includes when the element is present', () => {
  const input = [1, 2, 3];
  assert.equal(input.myIncludes(2), input.includes(2));
});

test('myIncludes matches native includes when the element is absent', () => {
  const input = [1, 2, 3];
  assert.equal(input.myIncludes(4), input.includes(4));
});

test('myIncludes treats NaN as equal to NaN, like native includes (SameValueZero)', () => {
  const input = [NaN];
  assert.equal(input.myIncludes(NaN), input.includes(NaN));
});

test('myIncludes honors a fromIndex argument, like native includes', () => {
  const input = [1, 2, 3];
  assert.equal(input.myIncludes(1, 1), input.includes(1, 1));
});

test('myIncludes supports a negative fromIndex, like native includes', () => {
  const input = [1, 2, 3];
  assert.equal(input.myIncludes(2, -2), input.includes(2, -2));
});

test('myIncludes treats -0 and +0 as equal, like native includes (SameValueZero)', () => {
  assert.equal([0].myIncludes(-0), [0].includes(-0));
  assert.equal([-0].myIncludes(0), [-0].includes(0));
  assert.equal([0].myIncludes(-0), true);
});

test('myIncludes does not coerce types when comparing, like native includes', () => {
  const input = ['1', '2', '3'];
  assert.equal(input.myIncludes(3), input.includes(3));
  assert.equal(input.myIncludes(3), false);
});

test('myIncludes converts fromIndex to an integer, like native includes', () => {
  assert.equal([1, 2, 3].myIncludes(1, 0.9), [1, 2, 3].includes(1, 0.9));
  assert.equal([1, 2, 3].myIncludes(1, NaN), [1, 2, 3].includes(1, NaN));
  assert.equal([1, 2, 3].myIncludes(3, -Infinity), [1, 2, 3].includes(3, -Infinity));
});

test('myIncludes excludes elements before a resolved negative fromIndex, like native includes', () => {
  const input = ['a', 'b', 'c'];
  assert.equal(input.myIncludes('a', -2), input.includes('a', -2));
  assert.equal(input.myIncludes('a', -2), false);
});

test('myIncludes searches the whole array when fromIndex is more negative than -length, like native includes', () => {
  const input = ['a', 'b', 'c'];
  assert.equal(input.myIncludes('a', -100), input.includes('a', -100));
  assert.equal(input.myIncludes('a', -100), true);
});

test('myIncludes returns false without searching when fromIndex is at or beyond length, like native includes', () => {
  const input = ['a', 'b', 'c'];
  assert.equal(input.myIncludes('c', 3), input.includes('c', 3));
  assert.equal(input.myIncludes('c', 100), input.includes('c', 100));
  assert.equal(input.myIncludes('c', 3), false);
});

test('myIncludes treats an explicit undefined fromIndex the same as an omitted one', () => {
  const input = [1, 2, 3];
  assert.equal(input.myIncludes(2, undefined), input.myIncludes(2));
});

test('myIncludes treats holes in a sparse array as undefined, like native includes', () => {
  const input = [1, , 3];
  assert.equal(input.myIncludes(undefined), input.includes(undefined));
  assert.equal(input.myIncludes(undefined), true);
});

test('myIncludes works generically on array-like objects via .call(), ignoring properties beyond length', () => {
  const arrayLike = { length: 3, 0: 2, 1: 3, 2: 4, 3: 1 };
  const expectedFound = Array.prototype.includes.call(arrayLike, 2);
  const expectedMissing = Array.prototype.includes.call(arrayLike, 1);
  assert.equal(Array.prototype.myIncludes.call(arrayLike, 2), expectedFound);
  assert.equal(Array.prototype.myIncludes.call(arrayLike, 1), expectedMissing);
  assert.equal(expectedFound, true);
  assert.equal(expectedMissing, false);
});

test('myIncludes coerces a non-array-like length like native includes', () => {
  const missing = Array.prototype.myIncludes.call({ 0: 'a' }, 'a');
  assert.equal(missing, Array.prototype.includes.call({ 0: 'a' }, 'a'));

  const fractional = Array.prototype.myIncludes.call({ length: 2.9, 0: 'a', 1: 'b', 2: 'c' }, 'c');
  assert.equal(
    fractional,
    Array.prototype.includes.call({ length: 2.9, 0: 'a', 1: 'b', 2: 'c' }, 'c')
  );

  const negative = Array.prototype.myIncludes.call({ length: -1, 0: 'a' }, 'a');
  assert.equal(negative, Array.prototype.includes.call({ length: -1, 0: 'a' }, 'a'));

  const stringLength = Array.prototype.myIncludes.call({ length: '2', 0: 'a', 1: 'b' }, 'b');
  assert.equal(stringLength, Array.prototype.includes.call({ length: '2', 0: 'a', 1: 'b' }, 'b'));
});
