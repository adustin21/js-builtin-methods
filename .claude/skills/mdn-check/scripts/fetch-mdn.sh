#!/usr/bin/env bash
# Fetch the MDN reference page for a builtin method as raw markdown and cache it.
# Usage: fetch-mdn.sh <builtin> <method> [--refresh]
# Example: fetch-mdn.sh array concat   ->  .mdn-cache/array/concat.md
set -euo pipefail

BASE="https://raw.githubusercontent.com/mdn/content/main/files/en-us/web/javascript/reference/global_objects"
CACHE="${MDN_CACHE_DIR:-.mdn-cache}"

if [ $# -lt 2 ]; then
  echo "usage: fetch-mdn.sh <builtin> <method> [--refresh]" >&2
  exit 2
fi

# "arrays" and "Array" both normalise to "array"; MDN paths are all lowercase.
builtin=$(printf '%s' "$1" | tr '[:upper:]' '[:lower:]' | sed 's/s$//')
method=$(printf '%s' "$2" | tr '[:upper:]' '[:lower:]')
refresh="${3:-}"

out="$CACHE/$builtin/$method.md"

if [ -f "$out" ] && [ "$refresh" != "--refresh" ]; then
  echo "$out (cached)"
  exit 0
fi

mkdir -p "$CACHE/$builtin"
url="$BASE/$builtin/$method/index.md"
code=$(curl -fsS -o "$out.tmp" -w '%{http_code}' "$url" || true)

if [ "$code" != "200" ]; then
  rm -f "$out.tmp"
  echo "MDN returned $code for $url" >&2
  echo "Check the method name, or try the static-method page (e.g. array/isarray)." >&2
  exit 1
fi

mv "$out.tmp" "$out"
echo "$out"
