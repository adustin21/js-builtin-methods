import '../src/values.js';
import { test } from 'node:test';
import assert from 'node:assert/strict';

test('myValues yields the same elements as native values', () => {
  const input = ['a', 'b', 'c'];
  assert.deepEqual([...input.myValues()], [...input.values()]);
});

test('myValues returns an iterator, not an array', () => {
  const iterator = ['a'].myValues();
  assert.equal(typeof iterator.next, 'function');
  assert.equal(Array.isArray(iterator), false);
});

test('myValues ignores extra arguments, like native values', () => {
  const input = ['a', 'b'];
  assert.deepEqual([...input.myValues(123)], [...input.values()]);
});

test('myValues matches native values on an empty array', () => {
  const input = [];
  assert.deepEqual([...input.myValues()], [...input.values()]);
});

test('myValues reflects the original element values, including falsy ones, like native values', () => {
  const input = [0, false, '', null];
  assert.deepEqual([...input.myValues()], [...input.values()]);
});

test('myValues is itself iterable via Symbol.iterator, like native values', () => {
  const iterator = ['a', 'b'].myValues();
  assert.equal(iterator[Symbol.iterator](), iterator);
});

test('myValues treats holes in a sparse array as undefined, like native values', () => {
  const input = [, 'a'];
  assert.deepEqual([...input.myValues()], [...input.values()]);
  assert.deepEqual([...input.myValues()], [undefined, 'a']);
});

test('myValues works generically on array-like objects via .call(), ignoring properties beyond length', () => {
  const arrayLike = { length: 3, 0: 'a', 1: 'b', 2: 'c', 3: 'd' };
  const expected = [...Array.prototype.values.call(arrayLike)];
  const actual = [...Array.prototype.myValues.call(arrayLike)];
  assert.deepEqual(actual, expected);
  assert.deepEqual(actual, ['a', 'b', 'c']);
});

test('myValues.next() progressively returns { value, done: false } for each element', () => {
  const it = ['a', 'b'].myValues();
  assert.deepEqual(it.next(), { value: 'a', done: false });
  assert.deepEqual(it.next(), { value: 'b', done: false });
});

test('myValues keeps returning { value: undefined, done: true } after exhaustion', () => {
  const it = ['a'].myValues();
  it.next();
  assert.deepEqual(it.next(), { value: undefined, done: true });
  assert.deepEqual(it.next(), { value: undefined, done: true });
});

test('myValues is one-time-use: a second iteration over the same exhausted iterator yields nothing', () => {
  const it = ['a', 'b'].myValues();
  const first = [...it];
  const second = [...it];
  assert.deepEqual(first, ['a', 'b']);
  assert.deepEqual(second, []);
});

test('myValues resumes from where it left off after breaking out of a for...of loop early', () => {
  const it = ['a', 'b', 'c'].myValues();
  const seenFirst = [];
  for (const value of it) {
    seenFirst.push(value);
    break;
  }
  assert.deepEqual(seenFirst, ['a']);
  assert.deepEqual([...it], ['b', 'c']);
});

test('myValues reads an unvisited element live: a value reassigned before being reached is seen with its new value', () => {
  const arr = ['a', 'b'];
  const it = arr.myValues();
  it.next();
  arr[1] = 'z';
  assert.deepEqual(it.next(), { value: 'z', done: false });
});

test('myValues re-reads length on every step, visiting elements appended during iteration', () => {
  const arr = [1, 2, 3];
  const seen = [];
  for (const value of arr.myValues()) {
    seen.push(value);
    if (value === 1) arr.push(4);
  }
  assert.deepEqual(seen, [1, 2, 3, 4]);
});
