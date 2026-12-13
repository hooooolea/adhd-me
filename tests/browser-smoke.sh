#!/usr/bin/env bash
# Local browser smoke test. Needs Google Chrome; uses pdftotext/pdfinfo when available.
# Run: bash tests/browser-smoke.sh
set -euo pipefail
cd "$(dirname "$0")/.."

CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
if [ ! -x "$CHROME" ]; then
  echo "SKIP: Google Chrome not found (set CHROME=/path/to/Chrome)" >&2
  exit 0
fi

TMP=$(mktemp -d "${TMPDIR:-/tmp}/adhdme-smoke.XXXXXX")
PORT=$(python3 -c 'import socket;s=socket.socket();s.bind(("127.0.0.1",0));print(s.getsockname()[1]);s.close()')
SERVER_PID=""
FILES="_smoke-print.html _smoke-mobile.html _smoke-seed-print.js _smoke-seed-mobile.js _smoke-check.js"
cleanup() {
  rm -f $FILES
  if [ -n "$SERVER_PID" ]; then kill "$SERVER_PID" 2>/dev/null || true; wait "$SERVER_PID" 2>/dev/null || true; fi
  rm -rf "$TMP"
}
trap cleanup EXIT

python3 - "$PWD" <<'PY'
import datetime, json, pathlib, sys
root = pathlib.Path(sys.argv[1])
html = (root / 'index.html').read_text(encoding='utf-8')
today = datetime.date.today().isoformat()
todos = [{"id": f"s{i}", "text": f"Smoke task {i}", "done": False} for i in range(1, 61)]
day = {"date": today, "time": [], "goals": [], "todos": todos,
       "motivation": "Smoke motivation", "happiness": "Smoke happiness", "deferredLog": [], "skippedRecurring": []}
store = {"days": {today: day}, "settings": {"lang": "en", "paper": "grid", "font": "serif", "titleFont": "",
         "grain": True, "autoTemplate": False, "texture": "", "recurringTodos": ""},
         "templates": [], "activeTemplateId": None, "template": None, "lastExport": today}
store2 = {"days": {today: {"date": today, "time": [], "goals": [], "todos": [{"id": "m1", "text": "Mobile task", "done": False}],
          "motivation": "", "happiness": "", "deferredLog": [], "skippedRecurring": []}},
          "settings": {"lang": "zh", "paper": "grid", "font": "hand", "titleFont": "", "grain": True,
          "autoTemplate": False, "texture": "", "recurringTodos": ""}, "templates": [], "activeTemplateId": None, "template": None, "lastExport": today}
(root / '_smoke-seed-print.js').write_text(
  'try{localStorage.setItem("adhdme.v1",%s);localStorage.setItem("adhdme.noauth","1");}catch(e){}' % json.dumps(json.dumps(store)),
  encoding='utf-8')
(root / '_smoke-seed-mobile.js').write_text(
  'try{localStorage.setItem("adhdme.v1",%s);localStorage.setItem("adhdme.noauth","1");}catch(e){}' % json.dumps(json.dumps(store2)),
  encoding='utf-8')
(root / '_smoke-check.js').write_text('''window.addEventListener('load', function(){
  var overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
  var menu = !!document.querySelector('.menu-btn');
  var sb = document.querySelector('.sidebar');
  var off = sb ? sb.getBoundingClientRect().right <= 1 : false;
  var d = document.createElement('div');
  d.id = 'smoke-result';
  d.textContent = (overflow ? 'OVERFLOW' : 'ok') + '|' + (menu ? 'menu' : 'nomenu') + '|' + (off ? 'sidebar-off' : 'sidebar-on');
  d.style.display = 'none';
  document.body.appendChild(d);
});''', encoding='utf-8')
def with_scripts(seed, check=None):
    out = html.replace('<script src="app.js?v=', '<script src="%s"></script>\\n<script src="app.js?v=' % seed, 1)
    if check:
        out = out.replace('</body>', '<script src="%s"></script>\\n</body>' % check, 1)
    return out
(root / '_smoke-print.html').write_text(with_scripts('_smoke-seed-print.js'), encoding='utf-8')
(root / '_smoke-mobile.html').write_text(with_scripts('_smoke-seed-mobile.js', '_smoke-check.js'), encoding='utf-8')
PY

python3 -m http.server "$PORT" --bind 127.0.0.1 >"$TMP/server.log" 2>&1 &
SERVER_PID=$!
for _ in $(seq 1 30); do
  if curl -s -m 1 -o /dev/null "http://127.0.0.1:$PORT/index.html"; then break; fi
  sleep 0.2
done
BASE="http://127.0.0.1:$PORT"

if ! "$CHROME" --headless=new --no-sandbox --disable-gpu --disable-crash-reporter --no-proxy-server \
  --no-pdf-header-footer --virtual-time-budget=3500 \
  --user-data-dir="$TMP/chrome-print" --print-to-pdf="$TMP/adhdme.pdf" \
  "$BASE/_smoke-print.html" >"$TMP/chrome-print.log" 2>&1; then
  echo "FAIL: Chrome print run failed" >&2
  tail -20 "$TMP/chrome-print.log" >&2
  exit 1
fi
[ -s "$TMP/adhdme.pdf" ] || { echo "FAIL: PDF not generated" >&2; exit 1; }
if command -v pdftotext >/dev/null 2>&1; then
  count=$(pdftotext "$TMP/adhdme.pdf" - | grep -c "Smoke task" || true)
  [ "$count" -eq 60 ] || { echo "FAIL: expected 60 tasks in print PDF, got $count" >&2; exit 1; }
  echo "print: 60/60 tasks"
else
  echo "print: PDF generated (pdftotext not installed, content count skipped)"
fi
if command -v pdfinfo >/dev/null 2>&1; then
  pages=$(pdfinfo "$TMP/adhdme.pdf" | awk '/Pages:/ {print $2}')
  [ "${pages:-0}" -ge 2 ] || { echo "FAIL: expected multiple PDF pages, got $pages" >&2; exit 1; }
  echo "print: $pages pages"
fi

if ! "$CHROME" --headless=new --no-sandbox --disable-gpu --disable-crash-reporter --no-proxy-server \
  --virtual-time-budget=3800 --window-size=500,900 \
  --user-data-dir="$TMP/chrome-mobile" --dump-dom \
  "$BASE/_smoke-mobile.html" >"$TMP/mobile-dom.html" 2>"$TMP/chrome-mobile.log"; then
  echo "FAIL: Chrome mobile run failed" >&2
  tail -20 "$TMP/chrome-mobile.log" >&2
  exit 1
fi
result=$(grep -o 'id="smoke-result"[^>]*>[^<]*' "$TMP/mobile-dom.html" | sed 's/.*>//' || true)
[ "$result" = "ok|menu|sidebar-off" ] || { echo "FAIL: mobile layout result: ${result:-none}" >&2; exit 1; }
echo "mobile: no horizontal overflow, drawer closed, menu visible"
echo "browser smoke OK"
