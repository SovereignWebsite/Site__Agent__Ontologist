# The graph of Dinis's CRM notes (org-task0030)

Carried over from cl-1.crm.ontologist ([its README](../../../cl-1/cl-1.crm.ontologist/ontology/notes-graph/README.md) explains the model, the id fields and the first two readings). `build.mjs`, `design.graph-1.json` and `design.note-1.json` are copied unchanged from there.

Build: `node build.mjs --ledger <Site__Agent__Design site/designs/crm-tool/issues/issues.json> --guide <Site__Agent__Librarian .../cl-1.crm.librarian/guide.json> --pages <Site__Tool__CRM crm/admin/page-workflows/> --out graph.json`

## Third reading: rebuilt on 3 Dec 2026, about 13:15 UTC

Sources: Site__Agent__Design dev b68e33b (ledger), Site__Agent__Librarian dev 58c8824 (the guide is still the cl-1 librarian's file), Site__Tool__CRM dev 2cc2de5 (13 page records).

- **Counts:** 23 issues, 16 pages, 28 principles (1 draft), 3 articles, 14 fixes, 4 agents, 3 components, 28 guidance entries; 206 links. The ledger and guide have not changed since the last build; the new pages come from the page records.
- **Closed:** `/app/#/me` now has a record (`me.json`) and meets its 8 issues, the most of any page.
- **Still open, under IssuesFS's contract:** pages the notes name with no record: `/app/#/open` (2 issues) and `/app/` as a whole (5 issues). `*` (the whole site) needs none.
- **Still draft:** `p-nothing-secret-leaves-the-device` (G121), awaiting Dinis's confirmation.
- **One derived note:** G120 names crm-ux-036, which is not in the published ledger yet.
- Pages with a record but no issue yet: `/admin/`, decisions, follow-ups, people, welcome, articles, guide, join. That is expected: notes come from use.
