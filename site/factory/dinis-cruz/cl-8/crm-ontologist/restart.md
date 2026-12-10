# Restart: how a new session of cl-8.crm.ontologist takes over

(No hand-over yet: gen 1 running. At 380k context a hand-over goes at the top of this file, with ♻️ in the title, and the conductor is told.)

1. Read CLAUDE.md, START.md, and the conductor's rules: Site__Agent__Conductor dev site/factory/dinis-cruz/cl-8/crm/start-prompts/_lines-every-prompt.md. Your start prompt is beside it.
2. `git checkout -B dev origin/dev; git config gpg.ssh.program ssh-keygen; bash tools/setup-signing.sh cl-8.crm.ontologist@dinis <your session url>`. A new generation makes and publishes its own key (first commit only the key file, never renaming an existing one), then asks the conductor to reseal lw6wfak9.
3. Read now.md, agent.json and ontology/ here (README.md is the one-page explanation; followup.ontology-1.json the schema).
4. Sources to read by `git clone --depth 1`: Site__Tool__CRM crm/model/schemas/ (the current record types); Site__Agent__LLM site/factory/dinis-cruz/cl-2/crm/llm-dev/patches/ (R38: crm.gathering/1, strands, crm.due/1, crm.material-request/1); Site__Agent__Conductor cl-2/crm/2026-12-10__handover-to-cl-8.md and plans/.
5. Every commit signed, trailers `Agent:` and `Claude-Session:`; agent.json `updated` from `date -u`; now.md in the same commit.

## Compaction and recycling
- Read get_session (external_metadata.context_usage.used_tokens) at each turn start.
- Default agent: at 380k, put ♻️ in the title, write a hand-over at the top of this file, and tell cl-8.crm.conductor, which starts the successor.
- If Dinis is actively working in this session, compact rather than recycle, then reload from this file, now.md and agent.json.
- If get_session reads 0, write "unknown" in now.md and ask the conductor for a reading.
