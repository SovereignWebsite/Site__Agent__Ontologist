# CRM drift check

`node check.mjs --model <crm.mjs> [--sources <AgentiCCells__Cell__Email root>] [--ios <iOS app folder>] [--vault <vault folder>]`

Read only, no dependencies, prints ids and paths but no record values.
1. **Model against ontology:** `KINDS`, `ACTION_KINDS`, `PERSON_TYPES`, `STAGES`, `SECTIONS`, `ONBOARDING_STAGES`, `MEMBER_STAGES`, `WAITS`, and (once landed) `VAULT_SCHEMAS` and `TASK_STAGES` must equal the enums in [../schemas](../schemas/).
2. **Consumers:** every schema name in `crm/site`, `crm/vault-app` and `src/app` (and iOS Swift and JSON, with `--ios`) must be one the ontology knows. No consumer may keep its own list of manifest schemas.
3. **A vault:** every record against its schema, plus "a record's key is its file name". Reported, never fatal.

Exit 1 on drift in 1 or 2.

Results on 1 Dec 2026, about 13:32 UTC, against `work/crm.dev.a` at `67a4038`, with patch A and with A+B:
- The model's vocabularies all agree with the schemas.
- Two findings: `crm/site/vault.js` and `crm/vault-app/app.html` each keep their own manifest schema list (with cl-1.crm.vault-app to wire to `VAULT_SCHEMAS`).
- CRM team vault m330f3fd: 104 records, no findings.
- iOS (crm.ios, `VoiceDebrief__App__iOS` `work/crm` `b8658e4`, from its own account, not read by me):
  - It reads `manifest.json` and `crm/`, `orgs/`, `people/` with the folder rule. It writes only what `answerFiles` and `leadEditFile` write, byte for byte, in whole seconds.
  - Its only vocabulary copy is the default `STAGES`, and that matches.
  - It ports `answerFiles`'s "won, else the last stage", so it must follow patch B2's `done` flag when B2 lands (told).

Run on `ee982ff` (reader checks landed) and with patch B2: no drift.
