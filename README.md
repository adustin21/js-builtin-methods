# js-builtin-methods

From-scratch reimplementations of built-in JavaScript methods, written for practice.

Each method is implemented as a `my`-prefixed method on the relevant built-in's prototype
(e.g. `Array.prototype.myMap`), so it can be called and tested exactly like the native
version it stands in for.

Currently covers **Array** methods. Built-in methods for other built-ins (String, Object,
Map, Set, etc.) will be added later.

## Layout

```
arrays/
  src/    one file per method (e.g. src/map.js defines Array.prototype.myMap)
  test/   one test file per method, run with node:test
```

## Scripts

```
npm test           # run the test suite
npm run lint        # eslint
npm run lint:fix     # eslint --fix
npm run format       # prettier --write
npm run format:check # prettier --check
```

## Dev tooling

This repo includes two Claude Code skills for checking implementations against the spec:

- `/mdn-check` — audits whether a method's test file covers the behaviours documented on MDN.
- `/spec-diff` — runs a hand-written method against the native one over the same inputs and
  diffs the results to catch behavioral divergence.
