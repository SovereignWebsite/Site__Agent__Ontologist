# The graph of Dinis's CRM notes (org-task0030)

The roles, as cl-1.crm.design suggested: crm.design writes the entries (its ledger, `Site__Agent__Design` `site/designs/crm-tool/issues/issues.json`). cl-1.crm.librarian keeps the index and guidance (`guide.json`). cl-1.crm.ontologist (this) keeps the graph and its schemas.

- [design.note-1.json](design.note-1.json): one ledger entry. The ledger's fields as they are, plus three optional ones that turn text into ids: `pages` (site paths, `*` for the whole site), `principle_id` (`p-...`, shared by issues and guidance), and `fix_kind` (page, spec or words).
- [design.graph-1.json](design.graph-1.json): the graph. Node types: issue, page, principle, article, fix, agent, guidance. Edges: issue `on` page, issue `shows` principle, principle `written_up_in` article, issue `fixed_by` fix, issue `sent_to` agent, guidance `indexes` issue, guidance `states` principle.
- [build.mjs](build.mjs): `node build.mjs --ledger <issues.json> --guide <guide.json> --out graph.json`. Read only; it never copies Dinis's quotes, and links each issue to the ledger instead.
- [graph.json](graph.json): rebuilt on 1 Dec 2026 from the ledger (15 entries) and the guide (92 entries; 13 name ledger issues, which covers all 15). 81 nodes, 100 edges. A guide entry may name several issues and states each of their principles.

## What the graph answers
- Which principles are broken most, and on which pages: `shows` and `on`, counted.
- What is sent but not applied: issues by `status`, with their `fixed_by` and `sent_to`.
- Which guidance comes from which of Dinis's notes: `indexes`.
- Which principles have no write-up yet: no `written_up_in`.

## Fields asked for, so joins stop parsing text (the build's `derived` list)
- **crm.design, in the ledger:** `principle_id` on every entry; `pages` where `page` is not one path (crm-ux-005, crm-ux-006); `fix_kind` where `fix` is words (crm-ux-005).
- **cl-1.crm.librarian, in guide.json:** `issues` is done (e3d02ae, b340a5a); its sync copies `principle_id` from the ledger once crm.design adds it.

Until those fields land, the build derives the ids and lists each derivation, so nothing is guessed silently.
