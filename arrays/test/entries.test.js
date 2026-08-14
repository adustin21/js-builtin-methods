import '../src/entries.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myEntries yields the same [index, value] pairs as native entries', () => {
  const input = ['a', 'b', 'c'];
  assert.deepEqual([...input.myEntries()], [...input.entries()]);
});

test('myEntries returns an iterator, not an array', () => {
  const iterator = ['a'].myEntries();
  assert.equal(typeof iterator.next, 'function');
});

test('myEntries matches native entries on an empty array', () => {
  const input = [];
  assert.deepEqual([...input.myEntries()], [...input.entries()]);
});

test('myEntries is a fresh iterator each call, like native entries', () => {
  const input = ['x', 'y'];
  const first = [...input.myEntries()];
  const second = [...input.myEntries()];
  assert.deepEqual(first, second);
});

test('myEntries is itself iterable via Symbol.iterator, like native entries', () => {
  const iterator = ['a', 'b'].myEntries();
  assert.equal(iterator[Symbol.iterator](), iterator);
});

test('myEntries ignores extra arguments, like native entries', () => {
  const input = ['a', 'b'];
  assert.deepEqual([...input.myEntries(123)], [...input.entries()]);
});

test('myEntries.next() progressively returns { value: [index, value], done: false } pairs', () => {
  const it = ['a', 'b'].myEntries();
  assert.deepEqual(it.next(), { value: [0, 'a'], done: false });
  assert.deepEqual(it.next(), { value: [1, 'b'], done: false });
});

test('myEntries treats holes in a sparse array as undefined, like native entries', () => {
  const input = [, 'a'];
  assert.deepEqual([...input.myEntries()], [...input.entries()]);
  assert.deepEqual(
    [...input.myEntries()],
    [
      [0, undefined],
      [1, 'a'],
    ]
  );
});

test('myEntries works generically on array-like objects via .call(), ignoring properties beyond length', () => {
  const arrayLike = { length: 3, 0: 'a', 1: 'b', 2: 'c', 3: 'd' };
  const expected = [...Array.prototype.entries.call(arrayLike)];
  const actual = [...Array.prototype.myEntries.call(arrayLike)];
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, [
    [0, 'a'],
    [1, 'b'],
    [2, 'c'],
  ]);
});

test('myEntries is lazy: it reflects mutations made to the array after the iterator was created', () => {
  const arr = ['a'];
  const it = arr.myEntries();
  arr.push('b');
  assert.deepEqual(
    [...it],
    [
      [0, 'a'],
      [1, 'b'],
    ]
  );
});

test('myEntries keeps returning { value: undefined, done: true } after exhaustion', () => {
  const it = ['a'].myEntries();
  it.next();
  assert.deepEqual(it.next(), { value: undefined, done: true });
  assert.deepEqual(it.next(), { value: undefined, done: true });
});

test('myEntries coerces a non-array-like length like native entries', () => {
  const missing = [...Array.prototype.myEntries.call({ 0: 'a' })];
  assert.deepEqual(missing, [...Array.prototype.entries.call({ 0: 'a' })]);

  const fractional = [...Array.prototype.myEntries.call({ length: 1.9, 0: 'a', 1: 'b' })];
  assert.deepEqual(fractional, [...Array.prototype.entries.call({ length: 1.9, 0: 'a', 1: 'b' })]);

  const negative = [...Array.prototype.myEntries.call({ length: -1, 0: 'a' })];
  assert.deepEqual(negative, [...Array.prototype.entries.call({ length: -1, 0: 'a' })]);

  const stringLength = [...Array.prototype.myEntries.call({ length: '2', 0: 'a', 1: 'b' })];
  assert.deepEqual(stringLength, [
    ...Array.prototype.entries.call({ length: '2', 0: 'a', 1: 'b' }),
  ]);
});
