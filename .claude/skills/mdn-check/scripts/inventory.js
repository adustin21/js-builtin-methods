#!/usr/bin/env node
// Compares what exists on the real builtins (per the running Node/V8) against
// the files in <dir>/src and <dir>/test. No network, no MDN parsing.
// Usage: node inventory.js [projectRoot]   (default: cwd)

import { readdirSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.argv[2] || process.cwd();

// Directory name -> global. Default rule: strip trailing "s", capitalize.
const OVERRIDES = { regexps: "RegExp", jsons: "JSON", maths: "Math" };

const globalFor = (dir) => {
  const key = dir.toLowerCase();
  if (OVERRIDES[key]) return OVERRIDES[key];
  const base = key.replace(/s$/, "");
  return base.charAt(0).toUpperCase() + base.slice(1);
};

const IGNORED_FILES = new Set(["index.js"]);
const IGNORED_MEMBERS = new Set(["constructor", "length", "name", "prototype"]);

const membersOf = (obj) =>
  obj
    ? Object.getOwnPropertyNames(obj)
        .filter((k) => !IGNORED_MEMBERS.has(k))
        .filter((k) => {
          try {
            return typeof obj[k] === "function";
          } catch {
            return false;
          }
        })
        .sort()
    : [];

const stripExt = (f) => f.replace(/\.test\.js$/, "").replace(/\.js$/, "");

const dirs = readdirSync(ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith(".") && d.name !== "node_modules")
  .map((d) => d.name)
  .filter((d) => existsSync(join(ROOT, d, "src")))
  .sort();

if (dirs.length === 0) {
  console.log(`No <dir>/src folders found under ${ROOT}.`);
  process.exit(0);
}

for (const dir of dirs) {
  const name = globalFor(dir);
  const ctor = globalThis[name];
  if (typeof ctor === "undefined") {
    console.log(`## ${dir}/  — no global named "${name}", skipping\n`);
    continue;
  }

  const proto = membersOf(ctor.prototype);
  const statics = membersOf(ctor).filter((m) => !proto.includes(m));

  const srcDir = join(ROOT, dir, "src");
  const testDir = join(ROOT, dir, "test");

  const src = new Set(
    readdirSync(srcDir)
      .filter((f) => f.endsWith(".js") && !IGNORED_FILES.has(f))
      .map(stripExt),
  );
  const tests = new Set(
    existsSync(testDir) && statSync(testDir).isDirectory()
      ? readdirSync(testDir)
          .filter((f) => f.endsWith(".test.js"))
          .map(stripExt)
      : [],
  );

  const all = [...proto, ...statics];
  const done = all.filter((m) => src.has(m) && tests.has(m));
  const untested = all.filter((m) => src.has(m) && !tests.has(m));
  const todo = all.filter((m) => !src.has(m));
  const extra = [...src].filter((m) => !all.includes(m));

  console.log(`## ${dir}/ — ${name} (${done.length}/${all.length} implemented + tested)`);
  const line = (label, list) => list.length && console.log(`- ${label}: ${list.join(", ")}`);
  line("implemented, no test file", untested);
  line("not implemented", todo);
  line("src file with no matching member on the builtin", extra);
  console.log(`- static members counted here: ${statics.length ? statics.join(", ") : "none"}`);
  console.log();
}
