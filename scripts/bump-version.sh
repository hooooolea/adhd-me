#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."

current=$(grep -o 'app.js?v=[0-9]*' index.html | head -1 | cut -d= -f2)
if [ -z "${current:-}" ]; then
  echo "cannot find app.js?v=N in index.html" >&2
  exit 1
fi

if [ "${1:-}" = "--check" ]; then
  err=0
  for f in styles.css app.js; do
    n=$(grep -o "$f?v=[0-9]*" index.html | head -1 | cut -d= -f2)
    if [ "$n" != "$current" ]; then
      echo "index.html: $f is v$n, app.js is v$current" >&2
      err=1
    fi
  done
  cache=$(grep -o 'adhdme-v[0-9]*' sw.js | head -1 | cut -dv -f2)
  if [ "$cache" != "$current" ]; then
    echo "sw.js: CACHE is v$cache, index.html is v$current" >&2
    err=1
  fi
  for f in styles.css app.js; do
    n=$(grep -o "$f?v=[0-9]*" sw.js | head -1 | cut -d= -f2)
    if [ "$n" != "$current" ]; then
      echo "sw.js: $f is v$n, index.html is v$current" >&2
      err=1
    fi
  done
  if [ "$err" = 0 ]; then echo "version OK: v$current"; fi
  exit "$err"
fi

new="${1:-$((current + 1))}"
case "$new" in
  ''|*[!0-9]*) echo "usage: $0 [new-version|--check]" >&2; exit 1 ;;
esac

python3 - "$current" "$new" <<'PY'
import pathlib, sys
cur, new = sys.argv[1], sys.argv[2]
for name in ("index.html", "sw.js"):
    p = pathlib.Path(name)
    s = p.read_text(encoding="utf-8")
    s = s.replace(f"styles.css?v={cur}", f"styles.css?v={new}")
    s = s.replace(f"app.js?v={cur}", f"app.js?v={new}")
    s = s.replace(f"adhdme-v{cur}", f"adhdme-v{new}")
    p.write_text(s, encoding="utf-8")
print(f"bumped v{cur} -> v{new}")
PY
echo "index: $(grep -o 'styles.css?v=[0-9]*\|app.js?v=[0-9]*' index.html | tr '\n' ' ')"
echo "sw:    $(grep -o 'adhdme-v[0-9]*' sw.js | head -1)"
