# Now: cl-1.crm.ontologist

Updated 2026-12-01 13:39Z UTC.

## Done
- Key published (`1fe5077`). m330f3fd opened from maestro's envelope. The signature is **verified** against `maestro.a-account-a` in PrompTugal's board/keys.json (signing `sha256:a213b3697477e7c0`, computed myself).
- [Current ontology](ontology/2026-12-01-current-ontology.md), [24 inconsistencies](ontology/2026-12-01-inconsistencies.md), [glossary and renames](ontology/glossary.md), [schemas and change process](ontology/schemas/), [drift check](ontology/drift/): no drift on `ee982ff`.
- **org-task0015**: the reader checks landed, written by cl-1.crm.vault-app (`6727ce8`, `556bfc4`). Conductor chose `task` as an additive field on `crm.decision/1`, and option A with the B fallback. [Patch B2](ontology/patches/B2-2026-12-01-tasks-and-decisions-on-ee982ff.patch) is rebased on `ee982ff`: 64 of 65 tests pass (the one failure was already there), the vault app builds, the m330f3fd dry run is clean, and the drift check finds nothing.
- **org-task0025**: [the lead follow-up workflow](ontology/2026-12-01-org-task0025-lead-follow-up.md). Nine steps mapped; `crm.comment/1` (on a lead, task, initiative or decision; never edited), `crm.initiative/1`, and task additions, as proposed schemas.
- **org-task0030**: [the notes graph](ontology/notes-graph/), with `design.note/1`, `design.graph/1`, `build.mjs` and the first `graph.json` (30 nodes, 43 edges).

## Open
- Conductor lands B2 together with `done: true` on m330f3fd's `won` stage. crm.ios is to follow that answer-step change.
- Fields asked: `principle_id` and `pages` (crm.design), `issues` and `principle_id` (librarian). Rebuild the graph when they land.
- Stored-data renames are with Dinis, via conductor.
