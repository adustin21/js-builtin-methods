import '../src/indexOf.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myIndexOf matches native indexOf for a basic case', () => {
  const input = ['a', 'b', 'c', 'b'];
  assert.equal(input.myIndexOf('b'), input.indexOf('b'));
});

test('myIndexOf matches native indexOf when the element is absent', () => {
  const input = ['a', 'b'];
  assert.equal(input.myIndexOf('z'), input.indexOf('z'));
});

test('myIndexOf uses strict equality, like native indexOf', () => {
  assert.equal([1, '1'].myIndexOf('1'), [1, '1'].indexOf('1'));
  assert.equal([NaN].myIndexOf(NaN), [NaN].indexOf(NaN));
});

test('myIndexOf honors a positive fromIndex, like native indexOf', () => {
  const input = ['a', 'b', 'a'];
  assert.equal(input.myIndexOf('a', 1), input.indexOf('a', 1));
});

test('myIndexOf honors a negative fromIndex, like native indexOf', () => {
  const input = ['a', 'b', 'a'];
  assert.equal(input.myIndexOf('a', -1), input.indexOf('a', -1));
});

test('myIndexOf resumes searching forward from a resolved negative fromIndex, like native indexOf', () => {
  const input = ['a', 'b', 'a', 'c'];
  const expected = input.indexOf('a', -3);
  assert.equal(input.myIndexOf('a', -3), expected);
  assert.equal(expected, 2);
});

test('myIndexOf searches the whole array when fromIndex is more negative than -length, like native indexOf', () => {
  const input = ['a', 'b', 'a'];
  assert.equal(input.myIndexOf('a', -100), input.indexOf('a', -100));
  assert.equal(input.myIndexOf('a', -100), 0);
});

test('myIndexOf returns -1 without searching when fromIndex is at or beyond length, like native indexOf', () => {
  const input = ['a', 'b'];
  assert.equal(input.myIndexOf('a', 5), input.indexOf('a', 5));
  assert.equal(input.myIndexOf('a', 5), -1);
});

test('myIndexOf converts fromIndex to an integer, like native indexOf', () => {
  const input = ['a', 'b', 'c'];
  assert.equal(input.myIndexOf('c', 1.9), input.indexOf('c', 1.9));
  assert.equal(input.myIndexOf('a', NaN), input.indexOf('a', NaN));
});

test('myIndexOf skips holes in a sparse array, unlike includes', () => {
  const input = [1, , 3];
  assert.equal(input.myIndexOf(undefined), input.indexOf(undefined));
  assert.equal(input.myIndexOf(undefined), -1);
});

test('myIndexOf works generically on array-like objects via .call(), ignoring properties beyond length', () => {
  const arrayLike = { length: 3, 0: 2, 1: 3, 2: 4, 3: 5 };
  const expectedFound = Array.prototype.indexOf.call(arrayLike, 2);
  const expectedMissing = Array.prototype.indexOf.call(arrayLike, 5);
  assert.equal(Array.prototype.myIndexOf.call(arrayLike, 2), expectedFound);
  assert.equal(Array.prototype.myIndexOf.call(arrayLike, 5), expectedMissing);
  assert.equal(expectedFound, 0);
  assert.equal(expectedMissing, -1);
});

test('myIndexOf treats +0 and -0 as equal, like native indexOf', () => {
  assert.equal([-0].myIndexOf(0), [-0].indexOf(0));
  assert.equal([-0].myIndexOf(0), 0);
});
