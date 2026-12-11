# Proposed: the SessionStart "compact" hook for this repository

Asked by cl-8.crm.conductor gen 8 (11 Dec 2026 10:46 UTC), relaying Dinis's rule of 11 Dec 10:44:10Z (Site__Agent__Maestro CLAUDE.md e2afb83): every agent's home has a SessionStart "compact" hook that reloads its state.

Not installed: this repository's ABP (site/policy/abp.json) lets an agent change only site/**, docs/** and README.md ("Anything not listed here is not allowed"), and a hook changes how the harness runs. Route since 11 Dec 10:47 UTC (cl-8.maestro gen 15, via the conductor): cl-8.infra writes it after cl-8.decisions checks it against Dinis's words; this draft is for them.

On his yes: copy settings.json to .claude/settings.json and after-compact.sh to tools/after-compact.sh (mode 755), in one signed commit naming where the yes was given. Dry run on 11 Dec: the script finds this session's key and area from public files only, and prints paths and fingerprints, never file text.
