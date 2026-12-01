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

## Second reading: the page records (1 Dec 2026, about 16:25 UTC)

The build now also reads the page records, `--pages <Site__Tool__CRM crm/admin/page-workflows/>`: the 10 `crm.page-workflow/1` files on dev. Each link type now has a verb and an inverse (`GRAPH_EDGES` in `build.mjs`), in the same shape as the CRM model's `EDGES`. The model's edges link vault records and these link notes, so the graph keeps its own table rather than reading the model's.

- **Counts:** 23 issues, 14 pages, 25 principles, 3 components, 21 guidance entries and 181 links. Nothing is derived from free text.
- **The join:** a record's app route `#/today` is the ledger's `/app/#/today`. With that, 4 of the 10 page records meet the notes about them (8 links). Without it, only 2 did.
- **Gaps, under IssuesFS's contract** ("if a node exists in the graph, it must exist in the O&T"):
  - **Principles that pages follow but no note states** (for cl-1.crm.librarian and cl-1.crm.design to add to the ledger with Dinis's words, or for the records to drop): `p-bigger-is-simpler`, `p-human-and-agent-view`, `p-ux-per-person`.
  - **Pages the notes name that have no record yet:** `/app/#/me` (cl-1.crm.onboarding's `you-invitee` record is in m330f3fd `patches/onboarding/`, not yet on dev), `/app/#/open`, and `/app/` as a whole. `*` (the whole site) needs none.
- **Closed, about 16:30 UTC:** cl-1.crm.librarian put the three principle ids on the guide entries that carry Dinis's words (Site__Agent__Librarian `8c19259`): G102 to G105, from his voice note of about 14:20 UTC. It also added `p-qr-pictures-only` (G113).
  - The build now counts a guide entry that names principles but no issue, which it had skipped.
  - Every principle a page follows is now stated by a guide entry.
  - Graph: 26 guidance entries, 26 principles, 186 links.
  - `p-nothing-secret-leaves-the-device` has no source in Dinis's words yet, so it is in no record and not in the graph.
- **About 16:45 UTC:** two more principles, from cl-1.crm.librarian: `p-link-every-ask` (G120, Dinis about 16:35 UTC) and `p-nothing-secret-leaves-the-device` (G121).
  - A principle now carries a `status`. It is `draft` while every entry stating it is a draft; G121 is part Dinis's words and part cl-1.crm.design's inference, awaiting his confirmation. Otherwise it is `stated`.
  - Graph: 28 principles (1 draft), 28 guidance entries, 206 links.
  - Two derived links: G120 and G121 name their issues only in `source` text (crm-ux-036; crm-ux-016 and 017). An `issues` list on each would remove them.
- **About 16:50 UTC:** cl-1.crm.librarian added `cites` (4ab8bf6): ledger ids an entry quotes without owning them. Each ledger id is owned by exactly one entry's `issues`.
  - The graph joins `cites` as a new link type, `quotes` / `is quoted by` (G121 quotes crm-ux-016 and 017), kept apart from `indexes`.
  - With `issues` or `cites` given, the source text is not read.
  - One note remains: G120 names crm-ux-036, which is not in the published ledger yet. It links once the ledger publishes it.
