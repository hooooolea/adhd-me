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
trap 'rm -rf "$TMP"' EXIT

python3 - "$TMP" "$(pwd)" <<'PY'
import datetime, json, pathlib, sys
tmp = pathlib.Path(sys.argv[1])
root = sys.argv[2]
html = pathlib.Path('index.html').read_text(encoding='utf-8')
today = datetime.date.today().isoformat()
todos = [{"id": f"s{i}", "text": f"Smoke task {i}", "done": False} for i in range(1, 61)]
day = {"date": today, "time": [], "goals": [], "todos": todos,
       "motivation": "Smoke motivation", "happiness": "Smoke happiness", "deferredLog": [], "skippedRecurring": []}
store = {"days": {today: day}, "settings": {"lang": "en", "paper": "grid", "font": "serif", "titleFont": "",
         "grain": True, "autoTemplate": False, "texture": "", "recurringTodos": ""},
         "templates": [], "activeTemplateId": None, "template": None, "lastExport": today}
seed = '<script>try{localStorage.setItem("adhdme.v1",JSON.stringify(%s));localStorage.setItem("adhdme.noauth","1");}catch(e){}</script>' % json.dumps(store)
html = html.replace('<head>', '<head><base href="file://' + root + '/">', 1)
html = html.replace('<script src="app.js?v=', seed + '\n<script src="app.js?v=', 1)
tmp.joinpath('print.html').write_text(html, encoding='utf-8')

store2 = {"days": {today: {"date": today, "time": [], "goals": [], "todos": [{"id": "m1", "text": "Mobile task", "done": False}],
          "motivation": "", "happiness": "", "deferredLog": [], "skippedRecurring": []}},
          "settings": {"lang": "zh", "paper": "grid", "font": "hand", "titleFont": "", "grain": True,
          "autoTemplate": False, "texture": "", "recurringTodos": ""}, "templates": [], "activeTemplateId": None, "template": None, "lastExport": today}
seed2 = '<script>try{localStorage.setItem("adhdme.v1",JSON.stringify(%s));localStorage.setItem("adhdme.noauth","1");}catch(e){}</script>' % json.dumps(store2)
check = '''<script>
window.addEventListener('load', function(){
  var overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
  var menu = !!document.querySelector('.menu-btn');
  var sb = document.querySelector('.sidebar');
  var off = sb ? sb.getBoundingClientRect().right <= 1 : false;
  var d = document.createElement('div');
  d.id = 'smoke-result';
  d.textContent = (overflow ? 'OVERFLOW' : 'ok') + '|' + (menu ? 'menu' : 'nomenu') + '|' + (off ? 'sidebar-off' : 'sidebar-on');
  d.style.display = 'none';
  document.body.appendChild(d);
});
</script>'''
html2 = html.replace('<script src="app.js?v=', seed2 + '\n<script src="app.js?v=', 1).replace('</body>', check + '\n</body>', 1)
tmp.joinpath('mobile.html').write_text(html2, encoding='utf-8')
PY

if ! "$CHROME" --headless=new --no-sandbox --disable-gpu --disable-crash-reporter \
  --no-pdf-header-footer --virtual-time-budget=3500 \
  --user-data-dir="$TMP/chrome-print" --print-to-pdf="$TMP/adhdme.pdf" \
  "file://$TMP/print.html" >"$TMP/chrome-print.log" 2>&1; then
  echo "FAIL: Chrome print run failed" >&2
  tail -20 "$TMP/chrome-print.log" >&2
  exit 1
fi
[ -s "$TMP/adhdme.pdf" ] || { echo "FAIL: PDF not generated" >&2; exit 1; }
if command -v pdftotext >/dev/null 2>&1; then
  count=$(pdftotext "$TMP/adhdme.pdf" - | grep -c "Smoke task")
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

if ! "$CHROME" --headless=new --no-sandbox --disable-gpu --disable-crash-reporter \
  --virtual-time-budget=3800 --window-size=500,900 \
  --user-data-dir="$TMP/chrome-mobile" --dump-dom \
  "file://$TMP/mobile.html" >"$TMP/mobile-dom.html" 2>"$TMP/chrome-mobile.log"; then
  echo "FAIL: Chrome mobile run failed" >&2
  tail -20 "$TMP/chrome-mobile.log" >&2
  exit 1
fi
result=$(grep -o 'id="smoke-result"[^>]*>[^<]*' "$TMP/mobile-dom.html" | sed 's/.*>//' || true)
[ "$result" = "ok|menu|sidebar-off" ] || { echo "FAIL: mobile layout result: ${result:-none}" >&2; exit 1; }
echo "mobile: no horizontal overflow, drawer closed, menu visible"
echo "browser smoke OK"
