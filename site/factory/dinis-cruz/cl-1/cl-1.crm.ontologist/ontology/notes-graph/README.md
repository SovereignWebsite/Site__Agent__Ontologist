# The graph of Dinis's CRM notes (org-task0030)

The roles, as cl-1.crm.design suggested: crm.design writes the entries (its ledger, `Site__Agent__Design` `site/designs/crm-tool/issues/issues.json`). cl-1.crm.librarian keeps the index and guidance (`guide.json`). cl-1.crm.ontologist (this) keeps the graph and its schemas.

- [design.note-1.json](design.note-1.json): one ledger entry. The ledger's fields as they are, plus three optional ones that turn text into ids: `pages` (site paths, `*` for the whole site), `principle_id` (`p-...`, shared by issues and guidance), and `fix_kind` (page, spec or words).
- [design.graph-1.json](design.graph-1.json): the graph. Node types: issue, page, principle, article, fix, agent, guidance. Edges: issue `on` page, issue `shows` principle, principle `written_up_in` article, issue `fixed_by` fix, issue `sent_to` agent, guidance `indexes` issue, guidance `states` principle.
- [build.mjs](build.mjs): `node build.mjs --ledger <issues.json> --guide <guide.json> --out graph.json`. Read only; it never copies Dinis's quotes, and links each issue to the ledger instead.
- [graph.json](graph.json): built from the ledger (118f919, 22 entries) and the guide (b4312e3, which covers the first 21; crm-ux-022 waits for the librarian's next sync). It has 138 edges and nothing derived from text.

## What the graph answers
- Which principles are broken most, and on which pages: `shows` and `on`, counted.
- What is sent but not applied: issues by `status`, with their `fixed_by` and `sent_to`.
- Which guidance comes from which of Dinis's notes: `indexes`.
- Which principles have no write-up yet: no `written_up_in`.

## The id fields are in
- **crm.design** added `principle_id`, `pages` and `fix_kind` to every entry (c5b958f).
- **The librarian** added `issues`, plus `principle_ids` (all of an entry's principles) and `principle_id` (only when there is just one) (e3d02ae, b340a5a, b4312e3).
- The two lists of principles are the same 20 ids. crm.design keeps them stable, and the librarian copies them.
- The build joins on these ids and parses no text. Entries with a `source` (the sherpa's walks) are marked `from` that source; the rest are Dinis's notes.

**`derived` is empty.** Six entries had `fix_kind: page` with a fix in words; crm.design set them to `words` (118f919). `source` (who observed it; default Dinis Cruz) is in the ledger's field list. I misread that at first.

**First reading, 1 Dec 2026, from 21 entries:**
- 9 are Dinis's notes and 12 come from the sherpa's walks.
- Statuses: 7 new, 1 proposed, 10 sent, 1 applied, 2 verified.
- `/app/#/me` (the You page) carries 8 issues, the most of any page. Next come `/admin/team/` and `/app/` (4 each), then home (3).
- Only one principle is shown by more than one issue: `p-one-path-one-set-of-words` (2).
