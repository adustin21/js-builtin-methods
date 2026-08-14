import '../src/keys.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myKeys yields the same indices as native keys', () => {
  const input = ['a', 'b', 'c'];
  assert.deepEqual([...input.myKeys()], [...input.keys()]);
});

test('myKeys returns an iterator, not an array', () => {
  const iterator = ['a'].myKeys();
  assert.equal(typeof iterator.next, 'function');
});

test('myKeys matches native keys on an empty array', () => {
  const input = [];
  assert.deepEqual([...input.myKeys()], [...input.keys()]);
});

test('myKeys ignores the actual element values, like native keys', () => {
  const input = [undefined, null, 42];
  assert.deepEqual([...input.myKeys()], [...input.keys()]);
});

test('myKeys is itself iterable via Symbol.iterator, like native keys', () => {
  const iterator = ['a', 'b'].myKeys();
  assert.equal(iterator[Symbol.iterator](), iterator);
});

test('myKeys iterates holes in a sparse array as if they held undefined, like native keys', () => {
  const input = ['a', , 'c'];
  assert.deepEqual([...input.myKeys()], [...input.keys()]);
  assert.deepEqual([...input.myKeys()], [0, 1, 2]);
});

test('myKeys works generically on array-like objects via .call()', () => {
  const arrayLike = { length: 2, 0: 'x', 1: 'y' };
  const expected = [...Array.prototype.keys.call(arrayLike)];
  const actual = [...Array.prototype.myKeys.call(arrayLike)];
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [0, 1]);
});

test('myKeys yields indices for an array-like with only a length property and no indexed data', () => {
  const expected = [...Array.prototype.keys.call({ length: 3 })];
  const actual = [...Array.prototype.myKeys.call({ length: 3 })];
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [0, 1, 2]);
});

test('myKeys is lazy: it reflects mutations made to the array after the iterator was created', () => {
  const arr = ['a'];
  const it = arr.myKeys();
  it.next();
  arr.push('b');
  assert.deepEqual([...it], [1]);
});

test('myKeys keeps returning { value: undefined, done: true } after exhaustion', () => {
  const it = ['a'].myKeys();
  it.next();
  assert.deepEqual(it.next(), { value: undefined, done: true });
  assert.deepEqual(it.next(), { value: undefined, done: true });
});
