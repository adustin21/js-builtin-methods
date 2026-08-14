---
name: spec-diff
description: Check whether a hand-written standard-library method behaves identically to the native one, by running both over the same inputs and diffing the results. Use whenever the user asks if their implementation is correct, why a method misbehaves on edge cases like sparse arrays or array-like receivers, or asks to compare myConcat and similar implementations against the real thing.
argument-hint: '[builtin] [method] — e.g. array concat'
context: fork
agent: general-purpose
background: false
allowed-tools:
  - Bash(node *)
  - Read
  - Grep
  - Glob
  - Write
---

# Differential spec check

Answer one question: **where does this implementation diverge from the native method?**

The native method is an oracle. Any divergence is a defect in the implementation, not a
matter of interpretation, and every finding here is reproducible by running a file.

This says nothing about test coverage. A method can match native on every input and still
have no tests at all — that gap is `/mdn-check`'s job, not this one.

## Procedure

### 1. Resolve the target

Arguments as invoked: `$ARGUMENTS`

The first word is the builtin, the second is the method — `array concat` means builtin
`array`, method `concat`. A single word is a method name on `array`, the default builtin.

If that line shows the raw text `$ARGUMENTS`, look for a line beginning `ARGUMENTS:` at the
end of this file. Only if both are empty, stop and reply:
`usage: /spec-diff <builtin> <method>, e.g. /spec-diff array concat`.

Read `<builtin-dir>/src/<method>.js` and find the exported function. The export is usually
prefixed (`myConcat`), so do not assume it matches the file name. Note whether it is written
as a `function` (so `this` is the receiver) or takes the receiver as a first parameter, and
write the adapter in step 3 accordingly.

### 2. Choose cases

Prefer inputs someone has reason to doubt over inputs that obviously work.

- If `audits/<builtin>/<method>.md` exists, read its Gaps section and probe every claim listed
  there. That is the highest-value input this skill can get: behaviours documented but
  unasserted are exactly where divergence hides.
- If `.mdn-cache/<builtin>/<method>.md` exists, read it and probe each worked example and each
  stated exception.
- Otherwise derive cases from the method's own semantics.

In every run, whatever else you include, cover: an empty receiver, a sparse receiver with a
hole, an array-like receiver passed via `.call()`, an argument that is `undefined` versus
omitted entirely, and a check that the receiver is not mutated when it should not be.

Aim for 10–20 cases. Each case must be one behaviour, so that a failure names its own cause.

### 3. Write and run the driver

Write to `.spec-diff/<method>.mjs`:

```js
import { compare } from '${CLAUDE_SKILL_DIR}/scripts/differential.mjs';
import { myConcat } from '../arrays/src/concat.js';

compare({
  name: 'concat',
  mine: (self, ...args) => myConcat.call(self, ...args),
  native: (self, ...args) => Array.prototype.concat.call(self, ...args),
  cases: [
    { label: 'holes in receiver are preserved', self: [1, , 3], args: [[4]] },
    { label: 'array-like receiver is not spread', self: { length: 1, 0: 'a' }, args: [['b']] },
    { label: 'does not mutate the receiver', self: [1, 2], args: [[3]] },
  ],
});
```

Run it with `node`. `compare` diffs the return value — distinguishing holes from `undefined`
and `-0` from `0` — the thrown error's constructor, and whether the receiver was mutated.
Error _messages_ differ between engines and are shown but not compared, so matching `TypeError`
with different wording passes.

If the import fails because the project is CommonJS, adapt the driver rather than editing the
user's package configuration.

### 4. Report

Report in chat, and keep the driver file so the user can rerun it.

For each divergence: the label, the smallest input that reproduces it, mine versus native, and
the one-line cause in the implementation with a `file:line` reference. Order by severity —
wrong results first, then wrong error types, then unexpected mutation.

State the pass count plainly (`14/17 match native`). A case that matches is a real result, not
filler: it means that behaviour is correct today.

### 5. Do not fix anything

Name the cause; leave the fix to the user. Do not edit `src/` or `test/`. The user is writing
this library to learn it, and a diagnosis they act on themselves is worth more than a patch.
