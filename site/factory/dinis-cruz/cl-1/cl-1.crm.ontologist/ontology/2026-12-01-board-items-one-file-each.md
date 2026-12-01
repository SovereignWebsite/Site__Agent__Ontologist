# Board items, one file each

A design note and migration plan for cl-1.conductor.crm and cl-1.crm.vault-app. It is design only; nothing is built yet.

Dinis Cruz, 1 Dec 2026, about 15:50 and 15:55 UTC, to cl-1.crm.vault-app: "what is all these orgs? ... a great example of a big folder, which should be refactored into a smaller number of folders (since the meaning of a particular folder should be defined by what is inside it)", and "if a folder is only going to have one file, then it will be better to put that in shared parent folder".

Read against Site__Tool__CRM dev `0296c1d` plus patch AC, and the CRM team vault m330f3fd as of about 16:00 UTC.

## What is there today

In m330f3fd, `orgs/` has 128 entries:
- **73 board tasks** (`org-task*`). Each is two files: `orgs/<id>/org.json` holds the name, which starts "Task: ...", and `crm/leads/<id>.json` holds the stage, owner, next step, due date and refs.
- **50 board decisions** (`org-dec*`). Each is three files: the org and the lead as above, plus `crm/decisions/<id>.json`, which holds the question, options and answer.
- **5 real organisations:** 3 `org-acc*`, 1 `org-team*` and 1 `org-sherpa*`.

The lead stage ids carry a meaning the CRM's own stage names do not give them:
- `new` means Asked;
- `contacted` means Accepted;
- `talking` means Working;
- `proposal` means "Waiting on Dinis";
- `won` means Done;
- `parked` means Parked.

`crm/stages.json` relabels them. vault-app counts 137 folders and about 325 requests to open the vault. I count 363 files today: 123 leads and 50 decisions sit beside the 128 org entries.

The model already has a task record: `crm.task/1`, with `taskFromBoardItem` to move one board item into it (patch B, this morning). It is unused in m330f3fd, because moving the items was stored-data rename 6, which waited on Dinis. His words above now ask for the move.

## The new shape

| What | Path | Schema | One file holds |
|---|---|---|---|
| A board task | `board/tasks/<id>.json` | `crm.task/1` (its path moves from `crm/tasks/`, where nothing is stored yet) | what the org and the lead held between them: `id`, `title`, `stage`, `owner`, `owner_id`, `next_step`, `next_step_due`, `waiting_on`, `refs`, `tagged`, `initiative`, `history`, `created_at`, `created_by`, `updated_at` |
| A board decision | `board/decisions/<id>.json` | `crm.decision/1`, with a new `id` as its key (it is about no company) | the decision as today, plus the lead's `owner_id` as `decider` and `next_step_due` as `due` where those are missing, plus `parked_at` (new, optional) for a parked decision |
| A decision about a task | `board/decisions/<id>.json` with `task: <task id>` | `crm.decision/1` | as today's `task` field |
| A real organisation | `orgs/<id>.json` (flat, as patch AC makes new ones) | `crm.org/1` | unchanged |
| Its lead | `crm/leads/<id>.json` | `crm.lead/1` | unchanged, for real organisations only |

**Ids do not change.** `org-task0063` stays `org-task0063`, and `org-dec00043` stays `org-dec00043`. Board ids are quoted in prose, messages, comments, refs and commit messages across many repositories. Renaming them would break every one of those for no gain. The `org-` prefix then means only "a board item from before 1 Dec". New items get ids without it: `task0074`, `dec00051`.

**The stage mapping** for a task (lead stage to task stage):

| Lead stage | Task stage |
|---|---|
| `new` | `asked` |
| `contacted` | `accepted` |
| `talking` | `working` |
| `proposal` | `waiting`, with `waiting_on: "Dinis"` |
| `won` | `done` |
| `parked` | `parked` |

`crm/stages.json` stays for real organisations' leads.

**A decision's state** comes from what it holds:
- open: neither `answer` nor `closed`;
- answered: `answer`;
- closed: `closed`;
- parked: `parked_at`.

Across the 50 decisions: 34 are open, 4 answered, and 12 parked. The migration checks that each `won` decision has an `answer`, and reports any that does not instead of guessing.

**What else moves with them:**
- A comment on `{ type: 'lead', id: 'org-task…' }` becomes `{ type: 'task', id }`. Comments on decisions keep their target.
- A ref `crm:m330f3fd/lead/org-task…` becomes `crm:m330f3fd/task/org-task…`. A ref to `org/org-dec…` becomes `decision/org-dec…`.
- `decision.org` is dropped for board decisions. The new `id` is the key.

## After the move

| | Today | After |
|---|---|---|
| Folders under `orgs/` | 119 | 0 |
| Files for 123 board items | 73 × 2 + 50 × 3 = 296 | 123 |
| Files for 5 real organisations | 10 (org and lead) | 10 |

The vault goes from 363 files to about 190. Opening it then takes about half the requests it takes today.

## Readers and writers to move at once

Everything below changes in one Site__Tool__CRM patch. The vault is then migrated straight after it lands, in one sgit commit, so no version of the site reads a vault it cannot understand.

| Where | Change |
|---|---|
| `crm/model/crm.mjs` | `readVault` reads `board/tasks/` and `board/decisions/`, and for one release also `crm/tasks/` and `crm/decisions/`, with a warning naming any file still at an old path. `taskFile` and the decision writers (`answerFiles`, `closeDecisionFiles`) write to `board/`. `decisionKey` reads `id` first. `targetExists`, `refExists`, `EDGES` and `FLOWS` record paths follow. `COMMENT_TARGETS` keeps `lead` for real organisations. |
| `crm/model/crm.mjs`, new | `boardMigration(v)` returns `{ files, remove, report }`, built on `taskFromBoardItem`: one entry per item, the stage mapping, and the comment and ref rewrites. It writes nothing; it is the dry run. |
| `crm/model/schemas/` | `crm.task-1.json` gets `x-crm.path` `board/tasks/<id>.json`. `crm.decision-1.json` gets `id` (one of `id`, `org`, `task`), `parked_at`, and `x-crm.path` `board/decisions/<id>.json`. |
| `crm/tools/drift-check.mjs` | `RULES` for `board/tasks/` and `board/decisions/`. An `org-task*` or `org-dec*` id under `orgs/` becomes drift (an item not moved). |
| `crm/site` | The board, Today, Decisions and Waiting pages read tasks and decisions; they already use `taskBoard` and `decisionQueue`. Any place that finds a board item through `v.orgs`/`v.leads` by its `org-task`/`org-dec` prefix switches to `v.tasks`/`v.decisions`. |
| `crm/vault-app` | `READ_PREFIXES` adds `board/`; the Companies view then shows only real organisations. |
| `crm/llm/tools.mjs` | `draft_board_item` (which proposes; the person confirms) proposes a `crm.task/1` for `board/tasks/`. |
| Agents' own tools (cl-1.crm.pm, cl-1.crm.decisions, cl-1.crm.historian) | They write through the model's functions. Each keeper checks their own scripts for hand-written `orgs/org-task…` or `crm/leads/org-…` paths before the migration runs. I'll list what I can see in their repositories. |

## The migration, step by step

1. I write `boardMigration` and its tests, made-up items only, and send the patch with the readers and writers above.
2. Against a copy of m330f3fd, the dry run prints one line per item: old paths, new path, the stage mapping, and every comment and ref rewritten. `drift-check --vault` runs on the result, with no errors and no `org-` items left under `orgs/`. conductor and vault-app read the report.
3. conductor lands the patch.
4. The holder of the vault write token applies the migration in one sgit commit, straight after the landing. That is vault-app, or whoever Dinis or maestro gives the token (org-dec00020).
5. Each agent that writes board items is told, with the new paths, before its next wake.

## Open questions

1. Keep the ids, as proposed, or rename to `task0063` and `dec00043`, with a map from old to new ids, and rewrite refs and comments?
2. A parked decision: is `parked_at` right? The alternative is `closed { reason: 'parked' }`, but parked means paused, not closed, so I prefer `parked_at`.
3. The `proposal` stage means "waiting on Dinis". As a task, that is `waiting` with `waiting_on: 'Dinis'`. Or should it be its own task stage, `waiting-on-dinis`? I prefer `waiting` plus `waiting_on`, since the waitingOn view already reads both.
