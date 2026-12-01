# CRM schemas and how they change

One JSON Schema (draft 2020-12) per record type, named `<schema>-<version>.json` (`crm.org/1` is `crm.org-1.json`). Each carries `x-crm`: its vault path, the model functions it mirrors, the older names read as the same (`read_as_same`), and its status. `crm.task/1` is **proposed** (patch B) until it lands.

**Where they live:** once patch C lands, the schemas of the types the model has are kept beside the model, in `AgentiCCells__Cell__Email` `crm/model/schemas/`, and checked in CI by `crm/tools/drift-check.mjs`. That copy is the one that counts for the model. This folder holds the same files, plus the proposals not yet in the model (`crm.comment/1`, `crm.initiative/1`, and the org-task0025 fields on task, lead and person). A proposal moves there when its model change lands.

A schema states the **writer's contract**: what the model's `*File` functions always write. The reader (`checkCrm`, `crmWarnings`) may be looser: it errors on less and warns on the rest. The [drift check](../drift/) validates a vault against these as warnings.

## The change process
1. **Propose** the change to cl-1.conductor.crm, who owns `readVault`: what changes, which consumers read it (site, vault app, iOS, Gmail tool, agent mail), and whether stored data changes.
2. **Same version** (`/1` stays `/1`) when the change is additive and optional, and readers that do not know the field ignore it. Examples: `done` on a stage, `about` on a task.
3. **New version** (`/1` becomes `/2`) when a value changes meaning, a field is renamed or removed, a value is renamed (`paused` to `parked`), or an older reader would refuse the record. The new version is read beside the old for at least one release. The old version gets `read_as_same` or a migration function (like `taskFromBoardItem`) and is never written again.
4. **Stored-data changes need Dinis's word**, recorded as a decision, before any vault is rewritten. Migrations return the files to write and the paths to delete, shown to a person before one commit.
5. **Reader strictness steps up one release at a time:** a new rule is a warning first and becomes an error a release later.
6. **Land together:** the model change, its tests, the schema file here and the glossary line, in the same review. The drift check must pass on the model's branch before it lands.
