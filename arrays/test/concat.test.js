import '../src/concat.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myConcat matches native concat when merging arrays', () => {
  const input = [1, 2];
  assert.deepEqual(input.myConcat([3, 4]), input.concat([3, 4]));
});

test('myConcat matches native concat when appending non-array values', () => {
  const input = [1, 2];
  assert.deepEqual(input.myConcat(3, [4, 5]), input.concat(3, [4, 5]));
});

test('myConcat with no extra arguments returns a shallow copy, like native concat', () => {
  const input = [1, 2, 3];
  const actual = input.myConcat();
  assert.deepEqual(actual, input.concat());
  assert.notEqual(actual, input);
});

test('myConcat does not mutate the original array, like native concat', () => {
  const input = [1, 2];
  input.myConcat([3, 4]);
  assert.deepEqual(input, [1, 2]);
});

test('myConcat only flattens one level deep, like native concat', () => {
  const input = [1];
  assert.deepEqual(input.myConcat([[2, 3]]), input.concat([[2, 3]]));
});

test('myConcat does not mutate an array argument, like native concat', () => {
  const input = [1, 2];
  const arg = [3, 4];
  input.myConcat(arg);
  assert.deepEqual(arg, [3, 4]);
});

test('myConcat shares nested array/object references with the source, like native concat', () => {
  const nested = [1];
  const source = [nested];
  const result = source.myConcat();
  nested.push(2);
  assert.deepEqual(result[0], [1, 2]);
});

test('myConcat preserves holes from a sparse receiver or argument, like native concat', () => {
  const expected = [1, , 3].concat([4, 5]);
  const actual = [1, , 3].myConcat([4, 5]);
  assert.deepEqual(actual, expected);
  assert.equal(1 in actual, false);

  const expectedArgHole = [1, 2].concat([3, , 5]);
  const actualArgHole = [1, 2].myConcat([3, , 5]);
  assert.deepEqual(actualArgHole, expectedArgHole);
  assert.equal(3 in actualArgHole, false);
});

test('myConcat works generically on array-like objects via .call()', () => {
  const arrayLike = { length: 2, 0: 'a', 1: 'b' };
  const expected = Array.prototype.concat.call(arrayLike, 'c');
  const actual = Array.prototype.myConcat.call(arrayLike, 'c');
  assert.deepEqual(actual, expected);
});

test('myConcat appends a plain object without Symbol.isConcatSpreadable as a single element, like native concat', () => {
  const arg = { 0: 1, 1: 2, length: 2 };
  const expected = [0].concat(arg);
  const actual = [0].myConcat(arg);
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [0, arg]);
});

test('myConcat spreads an array-like argument marked Symbol.isConcatSpreadable, like native concat', () => {
  const spreadable = { 0: 1, 1: 2, length: 2, [Symbol.isConcatSpreadable]: true };
  const expected = [0].concat(spreadable);
  const actual = [0].myConcat(spreadable);
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [0, 1, 2]);
});

test('myConcat preserves the receiver subclass, like native concat', () => {
  class MyArray extends Array {}
  const input = MyArray.from([1, 2]);
  assert.ok(input.myConcat(3) instanceof MyArray);
});

test('myConcat ignores non-index own properties on an array-like argument, like native concat', () => {
  const arrayLike = { 0: 'a', 1: 'b', length: 2, foo: 'bar', [Symbol.isConcatSpreadable]: true };
  const expected = [].concat(arrayLike);
  const actual = [].myConcat(arrayLike);
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, ['a', 'b']);
});
