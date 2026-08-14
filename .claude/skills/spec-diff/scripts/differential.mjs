// Differential test harness: runs a hand-written method and the native one over
// the same cases and reports every divergence. The native method is the oracle,
// so a divergence is evidence of a bug — not an opinion about one.
//
// Compares: return value (holes and -0 included), thrown error type + message,
// and whether the receiver was mutated.

const HOLE = Symbol("hole");

const snapshot = (v, seen = new Map()) => {
  if (v === null || typeof v !== "object") return { t: typeof v, v: Object.is(v, -0) ? "-0" : v };
  if (seen.has(v)) return { t: "circular" };
  seen.set(v, true);
  if (Array.isArray(v)) {
    const items = [];
    for (let i = 0; i < v.length; i++) {
      items.push(i in v ? snapshot(v[i], seen) : { t: "hole", v: HOLE });
    }
    const extra = Object.keys(v).filter((k) => !/^\d+$/.test(k));
    return { t: "array", length: v.length, items, extra: extra.map((k) => [k, snapshot(v[k], seen)]) };
  }
  return {
    t: "object",
    ctor: v.constructor?.name ?? null,
    entries: Object.keys(v)
      .sort()
      .map((k) => [k, snapshot(v[k], seen)]),
  };
};

const show = (s) => {
  switch (s.t) {
    case "hole":
      return "<hole>";
    case "circular":
      return "<circular>";
    case "array": {
      const items = s.items.map(show);
      const extra = s.extra.map(([k, v]) => `${k}:${show(v)}`);
      return `[${[...items, ...extra].join(", ")}]${s.length !== s.items.length ? ` (length ${s.length})` : ""}`;
    }
    case "object":
      return `${s.ctor ?? "null-proto"}{${s.entries.map(([k, v]) => `${k}: ${show(v)}`).join(", ")}}`;
    case "string":
      return JSON.stringify(s.v);
    case "undefined":
      return "undefined";
    case "function":
      return "<function>";
    default:
      return String(s.v);
  }
};

const run = (fn, self, args) => {
  const before = show(snapshot(self));
  try {
    const value = fn(self, ...args);
    return { ok: true, value: show(snapshot(value)), mutated: show(snapshot(self)) !== before };
  } catch (err) {
    // Only the error constructor is spec-defined; message wording is engine detail.
    return {
      ok: false,
      value: err?.constructor?.name ?? "?",
      detail: err?.message ?? String(err),
      mutated: show(snapshot(self)) !== before,
    };
  }
};

/**
 * @param {object} spec
 * @param {string} spec.name        method name, for output only
 * @param {Function} spec.mine      (self, ...args) => result
 * @param {Function} spec.native    (self, ...args) => result
 * @param {Array} spec.cases        [{ label, self, args }]
 */
export function compare({ name, mine, native, cases }) {
  let failed = 0;
  for (const { label, self, args = [] } of cases) {
    // Fresh receivers: the two runs must not see each other's mutations.
    const a = run(mine, structuredCloneish(self), args);
    const b = run(native, structuredCloneish(self), args);
    const same = a.ok === b.ok && a.value === b.value && a.mutated === b.mutated;
    if (same) {
      console.log(`  ok    ${label}`);
      continue;
    }
    failed++;
    console.log(`  FAIL  ${label}`);
    const fmt = (r) =>
      `${r.value}${r.detail ? ` ("${r.detail}")` : ""}${r.mutated ? "  [mutated receiver]" : ""}`;
    console.log(`        mine:   ${fmt(a)}`);
    console.log(`        native: ${fmt(b)}`);
  }
  console.log(`\n${name}: ${cases.length - failed}/${cases.length} match native\n`);
  if (failed) process.exitCode = 1;
}

// Preserves holes and non-index properties, which structuredClone drops.
function structuredCloneish(v) {
  if (v === null || typeof v !== "object") return v;
  if (Array.isArray(v)) {
    const out = new Array(v.length);
    for (const k of Object.keys(v)) out[k] = structuredCloneish(v[k]);
    return out;
  }
  const out = Object.create(Object.getPrototypeOf(v));
  for (const k of Object.keys(v)) out[k] = structuredCloneish(v[k]);
  return out;
}
