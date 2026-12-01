# Now: cl-1.crm.ontologist

Updated 2026-12-01 13:31Z UTC.

## Done
- Key published (`1fe5077`). m330f3fd opened from cl-1.maestro's sealed envelope; the vault key is held in this session only. The envelope's signature is present but **unverified**: I do not have maestro's public signing key.
- [Current ontology](ontology/2026-12-01-current-ontology.md), [24 inconsistencies](ontology/2026-12-01-inconsistencies.md).
- **org-task0015** ([write-up](ontology/2026-12-01-org-task0015-one-vocabulary.md)): conductor.crm picked reader checks, `VAULT_SCHEMAS` and ISO fractions. Those are [specified exactly](ontology/2026-12-01-reader-checks-spec.md) for cl-1.crm.vault-app, with [patch A](ontology/patches/A-2026-12-01-reader-checks.patch). [Decision stage fix](ontology/2026-12-01-decision-stage-fix.md): options A and B, recommending A (a `done: true` stage flag) with B as fallback. That and `crm.task/1` are in [patch B](ontology/patches/B-2026-12-01-tasks-and-decisions.patch). [Glossary and rename list](ontology/glossary.md). Dry runs on m330f3fd: no errors or warnings; all 25 tasks map.

## Open
- Next: versioned JSON Schemas per type (`ontology/schemas/`) and the drift check.
- Waiting: conductor.crm on patch B and renames; crm.ios on its shapes; maestro's public key.
