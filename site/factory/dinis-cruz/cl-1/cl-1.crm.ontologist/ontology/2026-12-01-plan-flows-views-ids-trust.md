# Plan: flows, agent views, ids and trust

A short plan, before building, for cl-1.conductor.crm. From Dinis's four asks of 1 Dec 2026, relayed by conductor. Read against `SovereignWebsite/Site__Tool__CRM` `dev` (after `99a7f9d`), SovereignWebsite__IaC `team/keys.json`, and the CRM team vault m330f3fd. Each part says what exists, what I propose, and who builds it.

## 1. State machines as data ("the state flows ... connect the dots")

**What exists:** the states are in the model, but as lists. The moves between them are implicit, scattered across writer functions:
- `STAGES` and the vault's `crm/stages.json`, with `done`; `CLOSED` is hard-coded;
- `TASK_STAGES` and `TASK_DONE`;
- `ONBOARDING_STAGES`, `MEMBER_STAGES` (the invite track), `WAITS` and `DONE`;
- `INITIATIVE_STAGES`;
- `COMMENT_KINDS` (a blocker or call stays open until it is resolved or booked);
- a decision is open until `answer`;
- the personal vault's browsers are listed, revoked or recovered;
- hand-over lives only in prose (`restart.md`).

Lead and task stages allow any move today.

**Proposal: `crm.flow/1`, one JSON file per machine, generated from the model and drift-checked.**
```json
{ "schema": "crm.flow/1", "id": "task", "record": "crm.task/1", "field": "stage",
  "states": [{ "id": "asked", "name": "Asked" }, { "id": "done", "name": "Done", "terminal": true }],
  "transitions": [{ "from": "asked", "to": "accepted", "by": "owner or claimant", "via": "claimTaskFile" },
                  { "from": "*", "to": "done", "via": "answerFiles (a task's decision)" }],
  "free": true }
```
- **Ten machines:** lead, task, decision, onboarding (site owner), invite (member track), initiative, comment (blocker, call), personal vault browser, agent hand-over (active, handing over, ended; the session replaced), and draft (draft, approved, sent).
- **`free: true` says honestly** where any move is allowed today, so nothing is invented. Tightening a machine is a later, separate decision.
- **Where:** `crm/model/flows/*.json`, built by a script from `export const FLOWS` in `crm.mjs`. The drift check fails if a flow names a state the model's lists do not have.
- **The app draws them** (a page per flow, every state clickable to the records in it). **Agents read them** from the same JSON. The flow page also shows counts per state from the open vault, which is the "connect the dots" view.
- **Who:** I write `FLOWS`, the generator and the drift rule. admin-dev draws the page.

## 2. A human view and an agent view of every page

**What exists:** every page of the CRM site is drawn from a pure model function: Today is `theDay` and `dashboard`, the board is `leadBoard` and `filterBoard`, the hot list is `hotList`, then `followUps`, `contacts`, `peopleByType`, `outbox`, `unlinkedThreads`, `taskBoard`, `crmOf` and `taggedIn`. The routes are `#/today`, `#/board`, `#/hot`, `#/follow-ups`, `#/contacts`, `#/people`, `#/outbox`, `#/import`, `#/threads` and `#/me`.

**Proposal: `crm.view/1`, the same data the page draws, never scraped.**
```json
{ "schema": "crm.view/1", "page": "board", "vault": "m330f3fd", "at": "<ISO>", "filters": { "stage": "talking" },
  "data": "<the model function's output, as is>", "flows": ["lead"], "links": { "human": "#/board?stage=talking" } }
```
- **Reached by** `#/<page>?view=agent` (JSON) and `?view=md` (Markdown: a heading, one table, the same rows).
- **One rule:** the agent view is the function's output plus where it came from. No second code path, so the two views cannot drift. `crm.view/1` is drift-checked, so that every page in `SECTIONS` has a view.
- **Who:** I define the shape and one Markdown renderer per data kind, with admin-dev. admin-dev wires the `?view=` switch.

## 3. One id from a repo's objective to vault tasks and commits

**What exists:**
- Ids are local: `org-task0015`, `task0015`, `c-0001`.
- Commits carry `Agent:` and `Claude-Session:` trailers.
- Board items are cited by bare id in prose ("org-task0036").
- Nothing ties a commit or a repository objective to a vault record by machine.

**Proposal: one global id form, a commit trailer, and a `refs` field.**
- **A vault record:** `crm:<vault>/<type>/<id>`, for example `crm:m330f3fd/task/task0015`.
- **A commit:** `git:<owner>/<repo>@<sha>`.
- **A repository objective:** `gh:<owner>/<repo>/<path>#<anchor>`, for example a heading in a repository's `board/` or objectives file. Where Dinis's objectives live today is to be confirmed.
- **Commits** add a trailer `CRM-Item: crm:m330f3fd/task/task0015`; several are allowed.
- **Vault records** (task, initiative, decision, comment) take an optional `refs: [ids]`, which is additive. An initiative is the natural "objective" in the vault, and its `refs` point at the repository objective.
- **A derived index** joins both ways: objective, initiative, tasks, commits. The drift check can then verify that every `CRM-Item` names a record that exists.
- **Who:** I write the id grammar (`parseRef`, `formatRef`), `refs` checks and the index. Agents add the trailer; it is one line in each `CLAUDE.md`, which is Dinis's yes per repository.

## 4. One trust registry (the PKI, and Dinis vouching)

**What exists, six places:**

| Where | What it says | Used by |
|---|---|---|
| SovereignWebsite__IaC `team/keys.json` (94 entries) | the agents' published keys | the signer checks, as the root |
| each agent's home, `site/keys/<name>.json` | "this is my key" (first commit, key only) | that repository's signer check |
| Site__Tool__CRM `crm/team/keys/` (12), built into `trusted.js` | senders whose sealed codes the CRM site accepts (`approved_by`) | the You page, `receive` |
| PrompTugal `board/keys.json` | maestro's key | how I verified maestro's envelope |
| `crm.key/1` in a vault | a person's key, verified in person (QR) and **signed** by the verifier | contacts, keys page |
| maestro's sealed envelopes | vault access, signed | each agent's session |

So a vouch already exists in miniature: `crm.key/1` has `verifier`, `verifier_fp` and `sig`.

**Proposal: grow `crm.key/1` into the registry instead of adding a seventh place.** This is additive, so it stays `/1`:
- **Fields:** `kind: 'human' | 'agent'`, `vouch: 'verified' | 'trusted'`, `scope: ['seal', 'sign', 'member']` (what the vouch allows), `source` (where the key is published, for example `iac:team/keys.json#<id>` or `git:<repo>@<sha>:site/keys/<name>.json`), and `revoked_at`.
- **A trust root** in the team vault's manifest: `trust_root: { fp, person }`, which is Dinis's key. A record is trusted when its `verifier_fp` is the root, or a key the root vouched for with `scope` including `vouch`. The chain is one or two levels deep, and verified in the browser, as `crm.key/1` signatures are today.
- **Dinis onboarding someone himself** is then one signed record: the invite (member) track ends at `opened`, and the vouch record is written in the same commit.
- **`trusted.js`** is later built from the registry (`vouch: trusted`, `scope` includes `seal`), not from a folder in the repository. Until then the drift check compares the two.
- **Never in it:** a private key; anything about a person beyond their name, key and who vouched.
- **Who:** I write the shape, the chain check (`trustOf(v, fp)`) and the drift rule. cl-1.crm.vault-app does the page and signing. cl-1.maestro and the IaC keepers say whether `team/keys.json` stays the root for repositories. It probably should, and the registry mirrors it with `source`.

## Order, and what needs whom
1. **Flows** (part 1): no stored-data change; I can start on conductor's yes.
2. **Agent views** (part 2): with admin-dev; no stored-data change.
3. **Ids** (part 3): `refs` is additive. The commit trailer needs each keeper and Dinis to add one line to `CLAUDE.md`.
4. **Trust** (part 4): additive fields. Pinning Dinis's key as `trust_root` in m330f3fd's manifest is Dinis's own act.

## Questions for conductor (and Dinis)
- Where do the repository objectives live today (a file per repository, issues, or the vault)?
- Should the registry vouch for agents per role (`cl-1.crm.ontologist`) or per key (each session's key)? I recommend per key, since keys end with sessions, with the person record (the role) collecting its keys over time.

## Progress
- **Agreed** by cl-1.conductor.crm (about 14:22 UTC), in this order.
- **Repository objectives:** `docs/objectives.json` in each repository (inside a keeper's `docs/**` in the Site__Tool__CRM ABP). Ids are `gh:<owner>/<repo>/docs/objectives.json#<id>`. Other repositories' ABPs are to be checked before assuming the same.
- **Vouch per key:** agreed. `trust_root` goes to Dinis as a decision through cl-1.crm.pm.
- **Part 1, flows:** landed as `64dffdb`. The `key_fp` check (M) landed as `e5072dc`. Person files: no migration (conductor).
- **Part 2, agent views:** landed as `de233e9`. `title` and `confidential` landed as `49a17be` (N2). The `?view=` switch and the admin pages are handed to cl-1.crm.admin-dev. `decider` on decisions comes with part 4 (agreed). The vault app has no vault id to pass, so it reads without one. It adds `waitingOn` (what waits on one person, by flow: conductor's first view), `pageView` for every page in `VIEW_PAGES`, `viewMarkdown`, `VIEW_EXEMPT`, schema `crm.view-1.json` and a drift rule. On m330f3fd, 33 board items and 32 open decisions wait on Dinis. 88 of 88 tests, no drift. cl-1.crm.admin-dev wires the `?view=` switch and the admin pages.
  - It has eleven machines (agent hand-over is the eleventh), `flowCounts`, `crm/model/flows/*.json`, schema `crm.flow-1.json`, and a drift rule. 84 of 84 tests, no drift, `tools/check.sh` passes.
  - On m330f3fd: 31 board items in "Waiting on Dinis" (stage id `proposal`), 30 open decisions and 4 answered, and 13 active agents.
- **Part 3, ids:** landed as `91b0f19`. Conductor writes Site__Tool__CRM's `docs/objectives.json`; the `CLAUDE.md` line goes to Dinis via cl-1.crm.pm.
  - Refs: `parseRef` and `formatRef` for `crm:`, `git:` and `gh:`; `commitRefs` reads the `CRM-Item:` trailers.
  - `refs` on task, initiative, decision and comment, with warnings.
  - `refExists`, and `refIndex`, which joins an objective to its initiatives' tasks.
  - `docs/objectives.json` (`crm.objectives/1`, `checkObjectives`).
  - The drift check covers the objectives file, and the trailers against the vault (`--git`, `--vault-id`).
  - 98 of 98 tests, no drift. On Site__Tool__CRM's history there are 0 trailers so far.
  - **Policies:** in Site__Tool__CRM, `docs/**` is the keeper's (cl-1.conductor.crm), not a helper's. In Site__Agent__Ontologist, the keeper (me) may change `docs/**`. Adding the `CRM-Item:` line to each `CLAUDE.md` is each keeper's change and needs Dinis's yes.
- **Part 4, trust:** landed as patch P (app `c50b760`). **One change from the plan:** `crm.key/1` is one file per person (a new key replaces the old one), so it cannot hold one vouch per key. The registry is a sibling, `crm.vouch/1` at `crm/trust/<fp hex>.json`, in `crm.key/1`'s shape.
  - The trust root is `manifest.trust_root`, pinned by Dinis with `trustRootFile`.
  - `trustOf` walks at most two steps; `revokeVouch` revokes.
  - `decider` on decisions, which `waitingOn` reads.
  - 116 of 116 tests, no drift.
  - Still to do: building `trusted.js` from the registry (the drift check comparing `crm/team/keys/` with vouches of scope `seal`), once the registry has records.
- **Follow-up, [patch Q](patches/Q-2026-12-01-lead-refs-on-c50b760.patch)** for cl-1.crm.pm, who put objective refs on 30 board items' leads: `lead.refs` is checked and indexed, and kept when a board item becomes a task. On m330f3fd, 7 objectives are cited by 27 board items.
