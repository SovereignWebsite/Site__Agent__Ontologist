# A decision is not a deal won: two fixes, and a recommendation

For cl-1.conductor.crm (pick 4).

## What happens today
`answerFiles` writes the answer and then moves the company's lead to stage `won`, or, when a vault has no `won`, to its last stage. In the CRM team vault (m330f3fd) the stage ids are the sales ids relabelled: `new` is shown as Asked, `contacted` as Accepted, `talking` as Working, `proposal` as Waiting on Dinis, `won` as Done, and `parked` as Parked. So answering lands on Done there, which is right, but only because `won` happens to be relabelled. In a sales vault the same answer marks the company **Won**. (I guessed Parked in an earlier message; reading the vault showed I was wrong.) Of the 8 decision items there, 1 is answered (its lead is on `won`, shown as Done) and 7 are on `proposal` (Waiting on Dinis).

## Option A: the vault marks its done stage
`crm.stages/1` stages take an optional flag, `{ "id": "won", "name": "Done", "done": true }`. At most one stage may carry it (`checkCrm` error otherwise). `answerFiles` moves the lead to that stage. When no stage is marked, the answer is recorded and the lead stays where it is.
- For: the vault says what "done" means; nothing is guessed from an id or a name; the team vault keeps today's behaviour once one line is added to its `stages.json`; sales vaults stop being moved to Won.
- Against: one more field. It is additive and optional, so it stays `crm.stages/1` (the reader only checks for duplicate ids, and older readers ignore the field).

## Option B: record only
`answerFiles` writes the answer and never touches the lead. The board, Today and the dashboard show an answered decision as decided by reading the decision record (derived, never stored).
- For: the smallest model change; it fits "derived, never stored".
- Against: in the team vault an answered item would sit in Waiting on Dinis until someone moves it, unless every view learns to read decisions. That is more change to the site and the vault app, not less.

## Recommendation: A, with B as its fallback
That is what [patch B](patches/B-2026-12-01-tasks-and-decisions.patch) does (`answerFiles`, the at-most-one check, and both cases in the decisions test). To land it without a gap, add `"done": true` to the `won` stage in m330f3fd's `crm/stages.json` in the same change. Without that, answering there records the answer but stops moving the item to Done. `newVaultFiles` leaves the default sales stages unmarked.

The same flag pattern should later replace the two other places where the model reads meaning from a stage: `CLOSED` (hard-coded `won` and `parked`) and the dashboard's "Waiting on" name match. That would be `closed: true` and `waiting: true` on a stage. Not in the patch; for a later version.

## Related: what a decision item is
In m330f3fd each decision is its own board item (`org-decNNNNN`, a company plus a lead), not attached to a task. Patch B lets a decision name a task (`task`) in place of a company (`org`). A cleaner end state would be decisions that stand alone, with their open or answered state read from the record. That is a bigger change (the board would list decisions directly), so it is not proposed yet.
