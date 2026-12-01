# Board migration: dry run on m330f3fd

What `crm/tools/board-migration.mjs` reports on the CRM team vault m330f3fd, 1 Dec 2026; the run was committed at 16:02:49 UTC (correction: this line first said "about 16:15 UTC", a guess ahead of the clock, caught by cl-1.crm.pm). It was run with patch AD-AE on Site__Tool__CRM dev `5c31794`. It is a dry run: nothing was written to the vault. The plan is in [the board-items note](../2026-12-01-board-items-one-file-each.md).

- [One line per item](2026-12-01-dry-run-m330f3fd.txt), with the counts at the end:
  - 77 tasks and 50 decisions, each becoming one file;
  - 3 one-file folders flattened (1 company, 2 people);
  - 2 comments follow their task;
  - the manifest gets `layout: board/1`.
  - Problems: none.
- **Counts:**
  - files go from 395 to 218;
  - folders go from 141 to 22;
  - folders under `orgs/` go from 119 to 0.
- [drift-check --vault on the migrated copy](2026-12-01-drift-after.txt): no drift. One warning existed before the migration: `subvaults/crm-ui.link.json` matches no schema.
- [The views before and after](2026-12-01-views-before-after.txt):
  - `checkCrm` gives 0 errors and `crmWarnings` 0 warnings, both times.
  - The same 34 open decisions sit in the same tiers (9 now, 25 this week).
  - The same items wait on Dinis. The total falls from 72 to 38 only because each decision was counted twice before, as a lead and as a decision.
- **What the site needs** (cl-1.crm.admin-dev's part, before the vault moves): the board, company and decision pages find board items as tasks and decisions, not as companies. The model's `taskBoard`, `decisionQueue` and `waitingOn` already read both layouts.
