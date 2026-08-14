# Standard-library edge cases

Categories of behaviour that MDN prose states once and test files routinely miss.
Read the sections relevant to the method under audit; skip the rest.

## 1. Receiver (`this`) handling

Almost every `Array.prototype` method is *generic*: it works on any array-like via
`.call()`, not just real arrays.

- Array-like object: `method.call({ length: 2, 0: "a", 1: "b" }, ...)`.
- String receiver: `Array.prototype.join.call("abc", "-")`.
- `length` coercion: missing `length` → treated as `0`; fractional → truncated;
  negative → `0`; string `"3"` → `3`; `Infinity` → clamped.
- Non-index own properties on the receiver are ignored.
- Reading `length` once up front vs re-reading each iteration changes what happens
  when the callback grows or shrinks the array.

Implementations that use `for...of`, spread, or `Array.isArray` internally usually
fail the array-like cases. That is the single most common bug in this kind of project.

## 2. Holes (sparse arrays)

`[1, , 3]` has a hole at index 1 — different from `[1, undefined, 3]`. Check with
`1 in arr`.

- **Skip holes entirely**: `forEach`, `filter`, `some`, `every`, `reduce`, `map`
  (which preserves them as holes in the output rather than visiting them).
- **Treat holes as `undefined`**: `find`, `findIndex`, `findLast`, `includes`, `join`
  (holes and `null`/`undefined` all render as empty string), `flat` (removes them),
  `entries`, `keys`, `values`, `fill`, `copyWithin`.
- `indexOf` skips holes; `includes` does not. This asymmetry is a favourite.
- `sort` moves holes to the very end, after `undefined` values.

A hand-written method that builds its result with `push` will silently convert holes
into `undefined`. The differential harness flags this automatically.

## 3. Callback contract

- Non-callable callback → `TypeError`, thrown **before** any iteration begins.
- Callback receives exactly `(element, index, array)` — the third argument is the
  original receiver, not a copy.
- `thisArg` as the second parameter (`map`, `filter`, `forEach`, `find`, `some`,
  `every`, `findIndex`, `flatMap`). Note `reduce`'s second parameter is
  `initialValue`, not `thisArg`.
- Arrow-function callbacks ignore `thisArg`; test with a regular function.
- Mutation during iteration: elements appended by the callback are not visited;
  elements deleted before being reached are not visited; elements changed before
  being reached are seen with their new value.
- Exceptions from the callback propagate and stop iteration immediately.

## 4. Index and range arguments

For `slice`, `fill`, `copyWithin`, `indexOf`, `includes`, `at`, `flat`:

- Negative index → `index + length`, then clamped to `0`.
- Index beyond `length` → clamped.
- `undefined` passed explicitly vs argument omitted: usually identical, but verify —
  `fill(0, undefined)` and `fill(0)` must agree.
- Fractional → truncated toward zero; `NaN` → `0`; `-Infinity` → `0`;
  `Infinity` → `length`.
- `flat()` default depth is `1`; `flat(Infinity)` fully flattens; `flat(0)` copies.

## 5. Equality semantics

- `includes` uses SameValueZero: `[NaN].includes(NaN)` is `true`.
- `indexOf`/`lastIndexOf` use strict equality: `[NaN].indexOf(NaN)` is `-1`.
- Both treat `+0` and `-0` as equal.
- `Object.is(-0, 0)` is `false` — relevant when checking returned values.

## 6. Return value identity

- Mutating methods (`fill`, `copyWithin`, `reverse`, `sort`) return the **same
  reference**, not a copy. Assert `result === input`.
- Non-mutating methods (`map`, `filter`, `slice`, `concat`, `flat`, `toSorted`)
  must leave the receiver untouched — including its `length`.
- `concat`, `map`, `filter`, `slice` create the new array via `ArraySpeciesCreate`;
  a subclass of `Array` gets the subclass back.
- `concat` spreads an argument only if it is an array or has
  `Symbol.isConcatSpreadable` set — a plain array-like is appended whole.
- Copying methods produce a *shallow* copy: nested objects stay shared.

## 7. Exceptions and their ordering

- `reduce` / `reduceRight` on an empty array with no initial value → `TypeError`.
- Calling a method on `null`/`undefined` receiver → `TypeError`.
- The error **constructor** is spec-defined; the message wording is engine detail and
  should not be asserted.
- Argument validation happens before side effects, so a throwing call must leave the
  receiver unchanged.

## 8. Coercion and ordering

- `join`: `null` and `undefined` become empty strings; other values go through
  `toString`; nested arrays are joined recursively; circular references are handled
  without infinite recursion.
- `sort` with no comparator compares **strings by UTF-16 code unit**, so
  `[10, 9, 1].sort()` is `[1, 10, 9]`.
- `sort` places `undefined` values last regardless of the comparator, and never calls
  the comparator on them.
- `sort` is stable, and a comparator returning `NaN` or a non-number is treated as `0`.

## 9. Iterator methods

`entries`, `keys`, `values` return an *iterator*, not an array.

- Has `next()` and is itself iterable (`[Symbol.iterator]()` returns `this`).
- Lazy: reflects mutations made to the array after the iterator was created.
- Exhausted iterator returns `{ value: undefined, done: true }` forever.
- Works with spread and `for...of`.
