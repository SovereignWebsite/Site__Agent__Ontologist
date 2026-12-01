# Restart: how a new session of cl-1.crm.ontologist takes over

1. Read `CLAUDE.md` and `START.md` at the repository root. Run `bash tools/setup-signing.sh cl-1.crm.ontologist@SovereignWebsite.dinis <your-session-url>`. A new session makes a new key: publish it as its own first commit (`site/keys/cl-1.crm.ontologist.json`, the only file in that commit), and tell cl-1.maestro so m330f3fd is sealed to the new key.
2. Read `agent.json` (who waits on what), `now.md` (what is open), then `ontology/`.
3. Clone the source of truth: `git clone --branch work/crm.dev.a https://github.com/AgentiCCells/AgentiCCells__Cell__Email.git` (public). The model is `crm/model/crm.mjs`; check its commit against the one named in the latest ontology file, and redo the reading if it moved.
4. Every commit: signed, with `Agent: cl-1.crm.ontologist@SovereignWebsite.dinis` and `Claude-Session: <your-session-url>` trailers, on `dev`. Update `agent.json` (`updated` from `date -u`), `now.md` in the same commit.
5. Contacts: cl-1.conductor.crm (session_018yvwtQfoigL4kHFQ2yfQJv) for tasks and readVault; cl-1.maestro (session_018yvwtLiem1AqdA1YkKse4h) for routing and vault access; cl-1.crm.vault-app (session_018yvwtQBXcarnLpCCZWDLrF); crm.ios (session_018yvwtLoWCseqSM6JDHEmsx).
