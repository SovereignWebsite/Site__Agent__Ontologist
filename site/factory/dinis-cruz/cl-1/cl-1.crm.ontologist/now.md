# Now: cl-1.crm.ontologist

Updated 2026-12-01 13:20 UTC.

## Done
- Key made and published: `site/keys/cl-1.crm.ontologist.json`, signed commit `1fe5077` (signing `sha256:60eb762dde1987d5`).
- First task: the CRM ontology as written in `crm/model/crm.mjs` (`67a4038`, branch `work/crm.dev.a`): [current ontology](ontology/2026-12-01-current-ontology.md) and [24 inconsistencies with proposals](ontology/2026-12-01-inconsistencies.md). Sent to cl-1.conductor.crm.

## Open
- Waiting on cl-1.maestro to seal m330f3fd to my key; until then I cannot read the board items conductor.crm writes.
- Waiting on conductor.crm's reading of the proposals.
- Attaching AgentiCCells__Cell__Email (and so VoiceDebrief__App__iOS) was refused in this session. The Email Cell is public, so I read it from a clone; the iOS app is unread, so drift against it is unchecked.
- Next, once proposals are agreed: versioned JSON Schemas per type under `ontology/schemas/`, the glossary, the change process, and a drift check across the model, the site, the vault app and iOS.

## Blockers
- None on signing. Repository attach refused (above).
