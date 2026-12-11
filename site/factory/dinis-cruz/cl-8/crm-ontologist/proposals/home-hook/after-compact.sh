#!/usr/bin/env bash
# PROPOSED for this repository's tools/after-compact.sh (with .claude/settings.json beside it, see README.md here).
# SessionStart hook (matcher "compact"): after Claude compacts a session, print what the agent must reload.
# It prints paths and public fingerprints only, never file text (pattern from Site__Agent__Conductor dev,
# Site__Agent__Security 5a411ea). The agent reads the files itself.
# Basis: Dinis Cruz, 7 Dec 2026 ~15:16 UTC (b.maestro gen 11), and 11 Dec 2026 10:44:10Z (event fcfe734a, as relayed
# by cl-8.crm.conductor gen 8 from Site__Agent__Maestro CLAUDE.md e2afb83).
cd "$(git rev-parse --show-toplevel 2>/dev/null || pwd)" || exit 0
echo "== COMPACTED: reload before anything else (CLAUDE.md is reloaded by Claude itself) =="
echo "1. Run date -u. 2. Re-read your area's restart.md, now.md (top), setup.json, role.md. 3. get_session: context_usage and autocompact_state. 4. Record the compaction in now.md (time, tokens before and after). 5. Never use Claude's memory tools."
SID="${CLAUDE_CODE_REMOTE_SESSION_ID:-}"; SID="session_${SID#cse_}"
KEYFILE=$(grep -l -- "$SID" site/keys/*.json 2>/dev/null | head -1)
echo "Session: $SID; public key file naming it: ${KEYFILE:-none found (make your key with tools/setup-signing.sh)}"
[ -n "$KEYFILE" ] && echo "Public fingerprints: $(python3 -I -c "import json,sys;d=json.load(open(sys.argv[1]));print('encryption',d.get('fingerprint'),'signing',d.get('signing_fingerprint'))" "$KEYFILE" 2>/dev/null)"
if git config --local --get user.signingkey >/dev/null 2>&1; then echo "Git signing: set in this clone"; else echo "Git signing: NOT SET, run tools/setup-signing.sh again before committing"; fi
# Areas here sit one or two levels under site/factory/dinis-cruz/ (cl-1/cl-1.crm.ontologist, cl-8/crm-ontologist).
AREA=$(dirname "$(grep -l -- "$SID" site/factory/dinis-cruz/*/setup.json site/factory/dinis-cruz/*/*/setup.json site/factory/dinis-cruz/*/*/agent.json 2>/dev/null | head -1)" 2>/dev/null)
[ "$AREA" = "." ] && AREA=""
if [ -n "$AREA" ] && [ -d "$AREA" ]; then
  echo "Your area: $AREA. Read now, yourself: $AREA/restart.md, $AREA/now.md (top), $AREA/setup.json, $AREA/role.md."
else
  echo "Your area is not found from this session id: find it from your start prompt and read the files listed above."
fi
exit 0
