---
name: mdn-check
description: Audit whether a test file covers the behaviours documented on MDN for one hand-written standard-library method. Use whenever the user asks whether their tests cover the docs, which documented cases are untested, what the coverage gaps are for a method like myConcat or myFlat, or asks to check a test file against the MDN reference.
argument-hint: '[builtin] [method] — e.g. array concat'
context: fork
agent: general-purpose
background: false
allowed-tools:
  - Bash(node ${CLAUDE_SKILL_DIR}/scripts/inventory.js*)
  - Bash(${CLAUDE_SKILL_DIR}/scripts/fetch-mdn.sh *)
  - Read
  - Grep
  - Glob
  - Write
---

# MDN coverage audit

Answer one question: **which behaviours documented on MDN does this test file assert, and
which does it not?**

This is a static reading of the test file against the reference. Do not run the test suite,
do not execute the implementation, and do not judge whether the implementation is correct —
a method can be flawlessly implemented and completely untested, and this audit must report
that as a gap. Correctness is the job of `/spec-diff`, which runs after this one.

Audit **one** method per invocation. A whole-suite sweep produces confident-sounding coverage
claims that do not survive checking.

## Repo inventory

```!
node ${CLAUDE_SKILL_DIR}/scripts/inventory.js || true
```

## Procedure

### 1. Resolve the target

Arguments as invoked: `$ARGUMENTS`

The first word is the builtin, the second is the method — `array concat` means builtin
`array`, method `concat`. A single word is a method name on `array`, the default builtin.

Read that line literally. If it shows the raw text `$ARGUMENTS`, substitution did not run in
this Claude Code version; look instead for a line beginning `ARGUMENTS:` at the end of this
file, which is where Claude Code appends the arguments in that case. Only if both are empty,
stop and reply: `usage: /mdn-check <builtin> <method>, e.g. /mdn-check array concat`.

Locate `<builtin-dir>/test/<method>.test.js`. Read `<builtin-dir>/src/<method>.js` too, but
only to learn the exported name and signature — the export is usually prefixed (`myConcat`),
so do not assume it matches the file name. Nothing about the implementation's quality belongs
in this report.

If the test file does not exist, report every claim as missing and say so plainly.

### 2. Get the reference

```bash
${CLAUDE_SKILL_DIR}/scripts/fetch-mdn.sh <builtin> <method>
```

This prints a path under `.mdn-cache/` — the MDN page in its raw markdown source. Read it.
Pass `--refresh` as a third argument to bypass the cache. Cached pages make repeat audits
cheap and keep two runs comparing against the same text.

### 3. Extract claims

Turn the page into a numbered list of **testable claims**, drawn from the Syntax, Parameters,
Return value, Exceptions, and Description sections, plus every worked example. A claim is one
observable behaviour: "returns a shallow copy when called with no arguments" is a claim;
"concat merges arrays" is a topic. Expect 8–20 claims for a typical method.

MDN prose hides claims in subordinate clauses. "This method does not change the existing
arrays, but instead returns a new array" is two claims, not one.

Then read `references/edge-cases.md` and add the entries that apply. Those are behaviours the
page states once in passing, or inherits from the spec without restating, and that test files
reliably miss. Mark these claims as derived from the checklist rather than the page, so the
user can see which gaps MDN told them about directly and which it did not.

### 4. Map claims to assertions

For each claim, find the assertion that covers it and record `file:line`.

- A claim with no citation is **missing**. Not "probably covered".
- Read the assertion, not the test name. `it("handles empty arrays")` proves nothing about
  what the body asserts.
- A test that exercises the claim's input but asserts something weaker is **partial** — for
  example, calling the method on a sparse array and asserting only the result's `length`.
- One assertion can cover several claims, and one claim can need several assertions. Do not
  force a one-to-one mapping.

### 5. Write the report

Write to `audits/<builtin>/<method>.md`, creating directories as needed:

```markdown
# <Builtin>.prototype.<method> — coverage audit

Reference: <mdn url> · Tests: <path> · Audited: <date>
Covered N · Partial N · Missing N

## Claims

| #   | Documented behaviour                                  | Source          | Assertion         | Status  |
| --- | ----------------------------------------------------- | --------------- | ----------------- | ------- |
| 1   | Returns a new array rather than mutating the receiver | MDN description | concat.test.js:14 | covered |
| 2   | Preserves holes in the receiver                       | checklist §2    | —                 | missing |
| 3   | Accepts an array-like receiver via .call()            | checklist §1    | concat.test.js:31 | partial |

## Gaps

For each missing or partial claim: the input to test, the expected result, and why the
existing assertion is insufficient if there is one. Concrete values, not descriptions —
`myConcat.call([1, , 3], [4])` should produce `[1, <hole>, 3, 4]`, with index 1 absent
rather than undefined.
```

Close the report with: `Run /spec-diff <builtin> <method> to check whether the untested
behaviours are also broken.`

Then summarise in chat: the three counts and the most important gap.

### 6. Write nothing else

Do not add tests, do not edit `src/` or `test/`, do not create scratch files. The user is
writing this library to learn it; the report and the `.mdn-cache/` entry are the only things
this skill produces.

## Reporting standards

- Cite `file:line` for every claim marked covered or partial. No citation means missing.
- Never infer coverage from the implementation. That an implementation obviously handles a
  case is irrelevant to whether a test guards it.
- Where the MDN page is ambiguous about a behaviour, say so and mark the claim as unclear
  rather than picking a reading and grading against it.
- Prefer 10 claims checked properly to 30 claims skimmed.
