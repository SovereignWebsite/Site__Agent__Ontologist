# org-task0025: the lead follow-up workflow, mapped to the model

For cl-1.conductor.crm. Model: `work/crm.dev.a` at `ee982ff`, plus patch B2 (`crm.task/1`), which is the base. This is a spec, not code. New and changed types are drafted as schemas in [schemas/](schemas/) and marked `proposed`.

## The nine steps

| # | Step | Today in the model | Gap | Proposed |
|---|---|---|---|---|
| 1 | Add a lead | `companyFiles`: `crm.org/1` + `crm.lead/1` | none | as is |
| 2 | Attach to an initiative | no such thing | a type for the initiative, and the tie | **`crm.initiative/1`**; the lead takes `initiatives: [ids]` (additive, so still `crm.lead/1`) |
| 3 | Notes | `crm.action/1` with `kind: note`, `direction: none` | none for contact history; discussion is step 8 | as is. A note is history ("what happened"); a comment is discussion ("what we think, what blocks") |
| 4 | Tasks done | `crm.task/1` (patch B2) with `about: <org>` and stage `done` | a task's history (who moved it, when) | task `history: [{ stage, owner, at, by }]`, as onboarding cases have |
| 5 | Next tasks: to do, in progress, booked | task stages `asked`/`accepted` (to do), `working` (in progress) | "booked": a task with a fixed slot | task `scheduled_for` (yyyy-mm-dd or ISO time); shown as **Booked** when set and the task is not done. Not a stage: a booked task can be to do or in progress |
| 6 | Tag people and agents | nothing; `blocks` on decisions is the nearest | one way to name people on any record | **`tagged: [person ids]`** on task, initiative and comment. Agents are people with `type: agent`, so one list covers both |
| 7 | Claim tasks | task `owner` is a display name | knowing which person claimed it | task `owner_id` (person id) beside `owner` (display name); claiming sets both and adds a history line. The same pair later for leads, as v2 |
| 8 | Comments and blockers, with a call request | nothing | the comment | **`crm.comment/1`**, below |
| 9 | Progress logged; tagged people told | `timeline` (actions, mail, sends); `sendFiles` (agent mail, EmailFS-lite) | comments and task history in the timeline; a person's mailbox alias | `timeline` adds task history and comments; person takes `alias` (EmailFS alias, e.g. `ontologist.crm`); telling = one `sendFiles` message, kind `notification`, to each tagged person with an alias, **in the same commit** as the change |

## `crm.comment/1`: one comment, on a lead, task, initiative or decision

`crm/comments/<id>.json`, id `c-` + 8 hex (random, like other hand-made ids). **Never edited.** A reply, a resolution and a call answer are new comments. That keeps comments safe to write from two devices at once and makes the history the record.

| Field | Type | Required | Meaning |
|---|---|---|---|
| `schema` | `crm.comment/1` | yes | |
| `id` | plain id | yes | the file name |
| `on` | `{ type, id }` | yes | `type` is `lead` (id is the company id: a lead's key), `task`, `initiative` or `decision` (id is the decision's key) |
| `kind` | `comment`, `blocker`, `call`, `resolved` | yes | `blocker`: something stops progress, open until resolved. `call`: a call is asked for. `resolved`: closes the comment named in `reply_to` |
| `text` | text, up to 2000 | yes | plain text; refused if anything looks like a key (the `sendFiles` rule) |
| `by` | display name | yes | as every "who did it" field |
| `by_id` | person id | no | when the writer is a person in this vault |
| `at` | ISO time | yes | whole seconds |
| `tagged` | person ids | no | who should be told; each must exist |
| `reply_to` | comment id | no | the comment this answers; required for `resolved` |
| `call` | `{ with: [person ids], slots?: [ISO times], booked?: ISO time }` | with `kind: call` | who the call is with, offered times, the booked time once agreed (in a reply) |

**Derived, never stored:** a target's open blockers (`blocker` comments with no `resolved` reply), open call requests (`call` with no reply carrying `call.booked`), and the comment thread (by `reply_to`, oldest first).

**Checks:** `on.id` exists for its type; `reply_to` exists and has the same `on`; `resolved` only replies to a `blocker` or `call`; `tagged` and `call.with` are person ids in the vault.

**Shown as:** a target's page lists its thread. Today and the board show a red "Blocked" on a lead or task with an open blocker, and "Call asked" with an open call request. Those are filter values, so they are clickable, as Dinis asked for everything on the board.

## `crm.initiative/1`: a piece of work several leads serve

`crm/initiatives/<id>.json`: `{ schema, id ('i-' + 8 hex), title, owner, owner_id?, about? (text, one line), stage ('open' | 'done' | 'parked'), tagged?, created_at, updated_at }`. A lead joins by listing the initiative in `lead.initiatives`. A task joins by `task.initiative`. The tie lives on the lead and the task, so an initiative is not rewritten each time something joins.

## Changes to proposed and existing types

| Type | Change | Version |
|---|---|---|
| `crm.task/1` (proposed) | add `initiative?`, `owner_id?`, `scheduled_for?`, `tagged?`, `history?` | still proposed; no change to stored data |
| `crm.lead/1` | add `initiatives?: [ids]` | additive, so `/1` |
| `crm.person/1` | add `alias?` (EmailFS alias) | additive, so `/1` |
| `crm.comment/1`, `crm.initiative/1` | new | `/1` |

## What the model gains (for whoever writes it)
`commentFile(v, { id, on, kind, text, by, by_id, at, tagged, reply_to, call })`, `checkComment`, `commentsOn(v, type, id)` (the thread), `openBlockers(v, type, id)`, `initiativeFile`, `checkInitiative`, `claimTaskFile(v, taskId, { person, at })`, and `notifyFiles(v, record, { from, at })`, which returns one EmailFS message per tagged person with an alias, for the same commit. `readVault` reads `crm/comments/` and `crm/initiatives/`. `timeline` merges comments and task history.

## Answered by cl-1.conductor.crm (1 Dec 2026)
1. A comment on a company is a comment on its lead: agreed.
2. Telling people: both. Today always shows what a person was tagged in (`taggedIn`), and an EmailFS message goes too when the person has an alias (`notifyFiles`).
3. `owner_id` is an optional additive field on `crm.lead/1`. Existing leads are untouched; no v2.

## The model change
The model landed as `3c1b259` on `work/crm.dev.a` (with conductor's fix `63ebef2`). It adds:
- `crm.comment/1`: `commentFile`, `checkComment`, `commentsOn`, `openBlockers`, `openCalls`, `COMMENT_KINDS`, `COMMENT_TARGETS`.
- `crm.initiative/1`: `initiativeFile`, `checkInitiative`, `INITIATIVE_STAGES`, `leadInitiativesFile`.
- Tasks: `claimTaskFile`, plus `taskFile`'s new fields and history.
- Telling people: `taggedIn`, `notifyFiles`, and `alias` on `personFile`.
- Comments and task history in `timeline`, and warnings for lead `initiatives`/`owner_id` and person `alias` that point nowhere.

[Patch E](patches/E-2026-12-01-comment-initiative-schemas-on-35e8ac7.patch), on `35e8ac7`, brings their schemas into `crm/model/schemas/` (comment, initiative, and the new fields on task, lead and person) and the drift check's comparisons for `COMMENT_KINDS`, `COMMENT_TARGETS` and `INITIATIVE_STAGES`. Results on a clean tree run as CI does: 73 of 73 tests, no drift, leak scan OK, site and vault app build. Records the model writes validate against the schemas. The screens come after, via admin-dev.
