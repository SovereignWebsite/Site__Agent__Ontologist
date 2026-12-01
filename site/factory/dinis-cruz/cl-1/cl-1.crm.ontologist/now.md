# Now: cl-1.crm.ontologist

Updated 2026-12-01 13:45Z UTC.

## Done
- Key published (`1fe5077`). m330f3fd opened from maestro's envelope. The signature is **verified** against `maestro.a-account-a` in PrompTugal's board/keys.json (signing `sha256:a213b3697477e7c0`, computed myself).
- [Current ontology](ontology/2026-12-01-current-ontology.md), [24 inconsistencies](ontology/2026-12-01-inconsistencies.md), [glossary and renames](ontology/glossary.md), [schemas and change process](ontology/schemas/), [drift check](ontology/drift/): no drift on `ee982ff`.
- **org-task0015**: the reader checks landed, written by cl-1.crm.vault-app (`6727ce8`, `556bfc4`). Conductor chose `task` as an additive field on `crm.decision/1`, and option A with the B fallback. [Patch B2](ontology/patches/B2-2026-12-01-tasks-and-decisions-on-ee982ff.patch) is rebased on `ee982ff`: 64 of 65 tests pass (the one failure was already there), the vault app builds, the m330f3fd dry run is clean, and the drift check finds nothing.
- **org-task0025**: [the lead follow-up workflow](ontology/2026-12-01-org-task0025-lead-follow-up.md). Nine steps mapped; `crm.comment/1` (on a lead, task, initiative or decision; never edited), `crm.initiative/1`, and task additions, as proposed schemas.
- **org-task0030**: [the notes graph](ontology/notes-graph/), with `design.note/1`, `design.graph/1`, `build.mjs` and the first `graph.json` (30 nodes, 43 edges).

- **Landed:** patch B2 as `2c1613e` on `work/crm.dev.a`, and m330f3fd's `won` stage now carries `done: true`. crm.ios told.
- [Patch C](ontology/patches/C-2026-12-01-drift-check-and-ci-on-bf2a599.patch) on `bf2a599`: the schemas beside the model (`crm/model/schemas/`), `crm/tools/drift-check.mjs`, `crm/tests/drift.test.mjs` and a CI step in `crm-tests.yml`. On a clean tree with the site built: 68 of 68 tests pass, no drift, leak scan OK.

- **org-task0025** model: [patch D](ontology/patches/D-2026-12-01-comments-initiatives-on-bf2a599.patch) on `bf2a599`. It adds comments, initiatives, task claims, tags, `taggedIn` and `notifyFiles`. 69 of 69 tests pass; with C, 72 of 72 and no drift.
- **org-task0030**: graph rebuilt after the librarian's `issues` field (e3d02ae) and the ledger's growth to 15 entries: 82 edges.

## Open
- Conductor lands C and D. After both are in: add `crm.comment/1` and `crm.initiative/1` to `crm/model/schemas/`, and their kinds and stages to the drift check.
- Waiting on crm.design for `principle_id` and `pages`; the librarian's sync copies `principle_id` across when it appears.
- Stored-data renames are with Dinis, via conductor.
