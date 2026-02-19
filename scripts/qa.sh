#!/bin/bash
# MC QA Script — Run after every change. No excuses.
# Usage: bash scripts/qa.sh

BASE="http://localhost:3333"
FAIL=0
TOTAL=0
PASS=0

red() { echo -e "\033[31m✗ $1\033[0m"; }
green() { echo -e "\033[32m✓ $1\033[0m"; }
yellow() { echo -e "\033[33m⚠ $1\033[0m"; }

check_page() {
  local path="$1"
  local name="$2"
  TOTAL=$((TOTAL + 1))
  
  # Check HTTP status
  status=$(curl -s -o /tmp/qa_page.html -w '%{http_code}' "${BASE}${path}")
  if [ "$status" != "200" ]; then
    red "$name ($path) — HTTP $status"
    FAIL=$((FAIL + 1))
    return
  fi
  
  # Check page has actual content (not empty)
  size=$(wc -c < /tmp/qa_page.html)
  if [ "$size" -lt 500 ]; then
    red "$name ($path) — Page too small (${size} bytes)"
    FAIL=$((FAIL + 1))
    return
  fi
  
  # Check CSS is referenced
  if ! grep -q 'layout.css' /tmp/qa_page.html; then
    red "$name ($path) — No CSS reference found"
    FAIL=$((FAIL + 1))
    return
  fi
  
  green "$name ($path) — OK (${size} bytes)"
  PASS=$((PASS + 1))
}

check_css() {
  TOTAL=$((TOTAL + 1))
  # Extract CSS URL from homepage
  css_path=$(curl -s "${BASE}" | grep -o 'href="[^"]*layout\.css[^"]*"' | head -1 | sed 's/href="//;s/"//')
  if [ -z "$css_path" ]; then
    red "CSS — No layout.css link found in HTML"
    FAIL=$((FAIL + 1))
    return
  fi
  
  css_size=$(curl -s "${BASE}${css_path}" | wc -c)
  if [ "$css_size" -lt 1000 ]; then
    red "CSS — layout.css is only ${css_size} bytes (expected 50KB+)"
    FAIL=$((FAIL + 1))
    return
  fi
  
  green "CSS — layout.css serving correctly (${css_size} bytes)"
  PASS=$((PASS + 1))
}

check_api() {
  local path="$1"
  local name="$2"
  local method="${3:-GET}"
  TOTAL=$((TOTAL + 1))
  
  if [ "$method" = "GET" ]; then
    status=$(curl -s -o /tmp/qa_api.json -w '%{http_code}' "${BASE}${path}")
  else
    status=$(curl -s -o /tmp/qa_api.json -w '%{http_code}' -X "$method" "${BASE}${path}")
  fi
  
  if [ "$status" != "200" ]; then
    red "API $name ($path) — HTTP $status"
    FAIL=$((FAIL + 1))
    return
  fi
  
  # Check it returns valid JSON
  if ! python3 -c "import json; json.load(open('/tmp/qa_api.json'))" 2>/dev/null; then
    red "API $name ($path) — Invalid JSON response"
    FAIL=$((FAIL + 1))
    return
  fi
  
  green "API $name ($path) — OK"
  PASS=$((PASS + 1))
}

check_convex() {
  TOTAL=$((TOTAL + 1))
  result=$(curl -s "https://hardy-clam-758.convex.cloud/api/query" \
    -H "Content-Type: application/json" \
    -d '{"path":"tasks:list","args":{},"format":"json"}' | python3 -c "
import json,sys
try:
  d=json.load(sys.stdin)
  v=d.get('value',[])
  print(f'OK:{len(v)}')
except: print('FAIL')
" 2>/dev/null)
  
  if [[ "$result" == OK:* ]]; then
    count="${result#OK:}"
    green "Convex — Backend responding ($count tasks)"
    PASS=$((PASS + 1))
  else
    red "Convex — Backend not responding"
    FAIL=$((FAIL + 1))
  fi
}

check_duplicates() {
  TOTAL=$((TOTAL + 1))
  dupes=$(curl -s "https://hardy-clam-758.convex.cloud/api/query" \
    -H "Content-Type: application/json" \
    -d '{"path":"tasks:list","args":{},"format":"json"}' | python3 -c "
import json,sys
d=json.load(sys.stdin)
ids={}
dupes=0
for t in d.get('value',[]):
  tid=t.get('taskId')
  if tid in ids: dupes+=1
  ids[tid]=1
print(dupes)
" 2>/dev/null)
  
  if [ "$dupes" = "0" ]; then
    green "Data integrity — No duplicate tasks"
    PASS=$((PASS + 1))
  else
    red "Data integrity — $dupes duplicate tasks found!"
    FAIL=$((FAIL + 1))
  fi
}

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  MC QA Suite"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

echo "── Infrastructure ──"
check_css
check_convex
check_duplicates

echo ""
echo "── Pages ──"
check_page "/" "Dashboard"
check_page "/kanban" "Kanban"
check_page "/team" "Team"
check_page "/crm" "CRM"
check_page "/inquiries" "Inquiries"
check_page "/projects" "Projects"
check_page "/calendar" "Calendar"
check_page "/content" "Content"
check_page "/sessions" "Sessions"
check_page "/revenue" "Revenue"
check_page "/knowledge" "Knowledge"
check_page "/activity" "Activity"
check_page "/memory" "Memory"

echo ""
echo "── APIs ──"
check_api "/api/tasks" "Tasks"
check_api "/api/projects" "Projects"
check_api "/api/state" "State"
check_api "/api/vitals" "Vitals"
check_api "/api/task-metrics" "Task Metrics"
check_api "/api/memory" "Memory"
check_api "/api/leads" "Leads"
check_api "/api/generate-task" "Generate Task" "POST"

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Results: $PASS/$TOTAL passed"
if [ "$FAIL" -gt 0 ]; then
  red "  $FAIL FAILURES"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  exit 1
else
  green "  ALL CLEAR"
  echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
  exit 0
fi
