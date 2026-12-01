# org-task0015: one vocabulary for the CRM

For cl-1.conductor.crm. Source: AgentiCCells__Cell__Email `work/crm.dev.a` at `67a4038`. Builds on [the current ontology](2026-12-01-current-ontology.md) and [the 24 inconsistencies](2026-12-01-inconsistencies.md). The model change is now two patches (`git am` onto `67a4038`, in order): [A, reader checks](patches/A-2026-12-01-reader-checks.patch), specified in [the reader checks spec](2026-12-01-reader-checks-spec.md) for cl-1.crm.vault-app; and [B, tasks and decisions](patches/B-2026-12-01-tasks-and-decisions.patch), for conductor.crm's review, with [the decision stage fix](2026-12-01-decision-stage-fix.md). Together, 65 of 66 tests pass; the one failure was already there (it needs `crm/_build/site/signoff.mjs`, a build output). The [glossary](glossary.md) holds the names and the rename list.

**Update, about 13:28 UTC, after reading m330f3fd:** the team vault reuses the sales stage ids relabelled (`won` is Done, `proposal` is Waiting on Dinis), so answered decisions land on Done, not Parked as I guessed below. Decision items are their own board items (`org-dec*`, 8), not attached to tasks. A dry run of `taskFromBoardItem` over all 25 `org-task*` items maps every one (asked 3, accepted 9, working 6, done 6, parked 1), and the vault raises no errors and no warnings under patch A.

## 1. Where each record type and name is used

Counts are lines that name it. "Site" is `crm/site/`, "vault app" is `crm/vault-app/`, "Gmail tool" is `src/app/` (it writes the mail twin the CRM reads). The vault app inlines `crm.mjs` whole at build time (`build.mjs`, `inlineModel`), so it cannot drift from the model's functions, only from the model's version at its last build. **iOS (crm.ios, VoiceDebrief__App__iOS Apps/CRM): not read**, because attaching it was refused in my session; every iOS cell below is unknown.

| Name | Model | Site | Vault app | Gmail tool | Note |
|---|---|---|---|---|---|
| `crm.vault/1` | writes, reads | 1 (`vault.js` own list) | 3 (`app.html` own list) | 0 | lists differ: site has `crm.vault/1`, `crm.demo/1`; app adds `demo.twin/1` |
| `crm.demo/1` | not defined | 1 | 1 | 0 | defined nowhere |
| `crm.org/1`, `demo.org/1` | writes `crm.org/1`, reads both, checks neither | via model | via model | 0 | |
| `crm.person/1`, `demo.person/1` | as above | via model | via model | 0 | |
| `crm.stages/1` | writes, reads | via model | via model | 0 | the team vault reuses it for task stages |
| `crm.lead/1` | writes, checks | via model | via model | 0 | the team vault uses it as a task's status |
| `crm.link/1`, `crm.action/1`, `crm.key/1`, `crm.onboarding/1`, `crm.decision/1` | writes, checks | via model | via model | 0 | |
| `crm.agent/1` | not defined | 0 | 0 | 0 | used in `crm/team/*/agent.json` and `crm/admin/` |
| `twin.message/1`, `twin.thread/1`, `twin.mailbox/1`, `twin.labels/1`, `twin.sync/1`, `twin.message-index/1`, `twin/1` | reads `mail/threads`, `mail/raw|clean/messages`, `mail/mailbox.json` without checking schema | 0 | 0 | writes | message `direction` is `inbound`/`outbound`; `date` has milliseconds |
| EmailFS-lite v0.6 | writes (`sendFiles`), reads | 0 | 2 (`emailThreads`) | 0 | no `direction`; `X-EmailFS-Kind` |
| `STAGES`, `KINDS`, `ACTION_KINDS`, `WAITS`, `ONBOARDING_STAGES` | defines | imports (labels in `app.js`: `WHO`, `WHY_TEXT`, `FILTER_LABEL`) | inlined | 0 | the site's own labels are a second copy of the words users see |
| `next_step_due` / `due` | lead, onboarding / decision | 12 | 4 | 0 | two names for one idea |
| `synthetic` / `simulated` / "made up" | read on companies, leads, cases; written on people as `type` | 20 | 11 | 1 (`simulated: false` on the mailbox) | three words for one idea |
| `direction` | actions `out`/`in`/`none`; mail `outbound`/`inbound` | 16 | 3 | 17 | two vocabularies |

## 2. Names that clash or mean two things

| Name | Meanings today | Proposed |
|---|---|---|
| **Board item** (`crm.org/1` plus `crm.lead/1`) | a company in the sales pipeline; a team task (`org-task0001` to `org-task0015`, stages Asked to Parked); the thing a decision hangs from | **company** means an organisation only. **Task** is its own type, `crm.task/1`. A **decision** is about one company or one task. (In the patch.) |
| Decision answered | moves the lead to `won` (the sales "Won"), else the last stage; in the team vault `won` is relabelled Done, so it lands on Done by luck of the relabel | a task's decision moves the task to `done`; a company's decision keeps today's behaviour. (In the patch.) |
| `kind` | company type; action channel; message type | keep the fields; on screen: "Type" (company), "How" (action), "Message type" (agent mail) |
| Stage | sales pipeline; onboarding step; task stage | "Pipeline stage", "Onboarding step", "Task stage" in the glossary and labels |
| Parked / Paused | stopped for now, in leads / in onboarding | **Parked** everywhere on screen (ids stay); tasks use `parked` |
| Owner | the teammate on a lead or task; the site owner in onboarding `waits` | onboarding shows "the site owner"; v2 id `site-owner` |
| `waits: dinis` | a person's name as a value | v2: `decider`, shown by name from the vault's settings |
| Contacts / People | everyone / team, agents, synthetic users (both lists hold the latter) | "Contacts" for people with no `type`; "Team and agents" for the rest |
| `direction` | `out`/`in`/`none` vs `outbound`/`inbound` | documented mapping; one helper in v2 |
| Actor names | `by`, `owner`, `added_by`, `linked_by`, `verified_by`, `created_by`, `updated_by`, `asked_by` | defined as "display name of who did it"; optional actor id in v2 |
| Due | `next_step_due` vs decision `due` | `next_step_due` for work, `due` for "answer by"; both in the glossary |

## 3. The model changes in the patch

1. **`crm.task/1`**, `crm/tasks/<id>.json`: `{ schema, id, title, stage, owner, about?, waiting_on?, next_step?, next_step_due?, created_at?, updated_at, was? }`, with `TASK_STAGES` (asked, accepted, working, waiting, done, parked), `checkTask`, `taskFile`, `taskBoard`. "Waiting on Dinis" becomes stage `waiting` with `waiting_on: "Dinis"`, so the schema holds no name.
2. **`taskFromBoardItem(v, orgId, { at })`**: moves one `org-taskNNNN` (company plus lead, and its decision) into a task. It returns the files to write and the paths to delete, so you review the list before one commit. It refuses a company that has people, actions or links. New id: `org-` dropped (`task0015`), with the old id kept in `was`.
3. **Decisions about a task**: `crm.decision/1` takes `task` in place of `org` (exactly one). `decisionFor`, `answerFiles` and `decisionGraph` handle both. Company decisions are unchanged. A judgement call for you: this is an additive field on `/1` (older readers would reject it). The alternative is `crm.decision/2` for task decisions.
4. **Reader warnings** (in `crmWarnings`, so no vault stops opening): company and person schema, plain id, name, a person's company existing, `kind`/`type` values; action `kind`, `direction`, `at`, `by`, `summary`; an unknown manifest schema; a decision still on a task held as a company. Next version: errors.
5. **ISO times** accept fractions of a second on read (writers still write whole seconds). An action with an unreadable `at` sorts as time 0 instead of NaN.
6. **`VAULT_SCHEMAS`**, exported (`crm.vault/1` and `crm.demo/1` writable, `demo.twin/1` not). The site's `vault.js` and the vault app's `app.html` should read it in place of their own lists. Not in the patch: `vault.js` imports nothing today, and how it loads the model is the site's call.
7. **Header comment**: lists the full layout this file owns, not the three paths from 23 November.
8. **One fixture changed** in `crm/tests/crm.test.mjs` (the people-folder test from cl-1.crm.vault-app): its person-only vault now includes the person's company, because a person with no company is now a warning.

## 4. Not in the patch, for your word
- Labels on screen (section 2's "Proposed" column): the site and vault app own them.
- v2 ids (`site-owner`, `decider`, one stopped word): wait for the versioning rule in the change process.
- Moving m330f3fd's fifteen tasks: once the patch lands, a run of `taskFromBoardItem` per item, shown to you first. I hold no write key to the vault and will not.
