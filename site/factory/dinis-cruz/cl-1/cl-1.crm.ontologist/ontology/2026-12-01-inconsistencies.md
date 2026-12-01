# Inconsistencies in the CRM model, 1 Dec 2026

Read from `crm/model/crm.mjs` at `67a4038` (AgentiCCells__Cell__Email, `work/crm.dev.a`), with `crm/site/vault.js` and `crm/vault-app/`. Each item: what the code does, why it matters, what I propose. Proposals only: nothing is changed until conductor.crm (who owns readVault) agrees. Line numbers are at `67a4038`. Ordered by how likely each is to cause a wrong record or a wrong screen.

## A. The reader is looser than the writers

1. **Companies and people are never checked** (`checkCrm`, 248). No schema, `id`, `name` or (for people) `org` check. A person whose `org` names no company opens cleanly and then vanishes from every company page. *Propose:* check `crm.org/1` and `crm.person/1` (accepting `demo.org/1` and `demo.person/1` as aliases) for `id`, `name`, and a person's `org` existing; unknown-schema records become warnings, not errors, so old vaults still open.
2. **Actions are barely checked** (265). The reader checks schema and references; it does not check `kind`, `direction`, `at`, `by` or `summary`, all of which `actionFile` (562) requires. An action with a bad `at` makes `actionTime` return `NaN` and silently drops out of sorting, follow-ups and the dashboard. *Propose:* the reader checks what the writer requires.
3. **The manifest's `schema` is not checked by the model**, but the site uses it to decide whether it may write (`vault.js` 72: `crm.vault/1` or `crm.demo/1`), and the vault app recognises a third (`demo.twin/1`, `app.html` 697). `crm.demo/1` is defined nowhere in the model. *Propose:* one exported list in `crm.mjs` (`VAULT_SCHEMAS`, with which are writable), used by the site and the vault app.
4. **`crm.stages/1` is not checked** beyond duplicate ids: no schema check, no check that each stage has an `id` and a `name`, nor that the list is non-empty (`answerFiles` reads `v.stages[v.stages.length - 1]` and would throw on an empty list).
5. **Outbox drafts, sign-offs and send records have no schema name** and no check. They are told apart from twin drafts by `v === 1` (172). *Propose:* `crm.draft/1`, `crm.approval/1`, `crm.sent/1`, keeping `v: 1` readable as an alias.

## B. One word, several meanings

6. **`kind` means three things:** a company's kind (`KINDS`: prospect, customer ...), an action's kind (`ACTION_KINDS`: email, call ...), and an agent message's kind (`X-EmailFS-Kind`: task, reply ...). The board filter `kind=` is the company one. *Propose:* keep the stored field names (renaming breaks vaults) but give each a distinct label in the glossary and on screen: "type of company", "how" (for actions), "message type".
7. **Two stage lists share the word "stage"** (lead `STAGES` and onboarding `ONBOARDING_STAGES`/`MEMBER_STAGES`), and both have an `invited`-style start and a stop: the lead pipeline says **Parked**, onboarding says **Paused**, for the same idea. *Propose:* one word for "stopped for now" across both, and "pipeline stage" versus "onboarding step" in the glossary.
8. **"Owner" means two people:** `lead.owner` is the teammate who owns the lead; onboarding `waits: owner` is the site owner (the customer). On the hot list and the board side by side these read the same. *Propose:* onboarding `waits` values read as "waiting on the site owner" on screen; consider `site-owner` in a v2.
9. **`waits: 'dinis'` puts a person's name in the schema** (789). If anyone else decides, every record changes. *Propose:* a role (`decider`) in v2, shown as the name from the vault's settings; keep `dinis` readable.
10. **Direction has two vocabularies:** actions use `out` / `in` / `none`; mail messages use `outbound` / `inbound`; `leadBoard` (394) and `timeline` (595) translate between them by hand. *Propose:* document the mapping as part of the ontology; one helper, not inline ternaries.
11. **A company doubles as a "board item" for decisions** (913: "beside the company (the board item) it belongs to"), and answering moves the lead to `won` (943), whose name is "Won" though the comment calls it "Done". A decision about, say, whether to send a proposal would mark the deal won. *Propose:* decide with conductor.crm whether decisions need their own item, or a stage that means "decided" rather than "won".

## C. Shapes that will bite other writers (vault app, iOS)

12. **ISO times must have no milliseconds** (`ISO`, 28). `new Date().toISOString()` (Swift's `ISO8601DateFormatter` with fractional seconds likewise) gives `...00.000Z`, which every writer refuses and every reader check rejects. *Propose:* accept optional fractional seconds on read; write without them; say so in the ontology.
13. **An action's `at` may be a date or a time**; everything else with `_at` is a full ISO time. A bare date is read as 12:00 UTC (560). Other apps must do the same or their ordering will differ.
14. **Dates for "due" use two names:** `next_step_due` (lead, onboarding) and `due` (decision).
15. **"Who did it" uses eight names:** `by`, `owner`, `added_by`, `linked_by`, `verified_by`, `created_by`, `updated_by`, `asked_by`, and all are free-text names, not person ids or agent names. Nothing ties them to `crm.person/1` or to an agent identity (`crm.agent/1` is used in `crm/team/*/agent.json` but not in the model). *Propose:* keep the names, define them as "display name of the actor" in the ontology, and add an optional actor id in v2.
16. **Keys of records differ by type:** org and person and action use `id`; lead uses `org`; link uses `thread`; key uses `person`; onboarding uses `case`; decision uses `org`. The file name always equals the key. Worth stating as a rule, so a reader can tell the key from the path.
17. **One decision per company, ever** (file `crm/decisions/<org>.json`). A second question about the same company overwrites the first (the vault history keeps it). Same pattern for keys (one per person, by design, stated in the code).
18. **`first` is stored** on a person but is only `name.split(' ')[0]`; a renamed person keeps a stale `first`. `emails` is a list but only one is ever written or used (`contacts` shows `emails[0]`).
19. **`synthetic` on companies, leads and cases is read** (417, 848) **but never written** by the model; the only written marker is `type: 'synthetic'` on a person and `simulated` on an action. Three words for "made up": `synthetic`, `simulated`, and the badge "made up".
20. **Ids have no shape rule** for companies and people (hand-made: `o-`/`p-` + 8 hex; demo: `o01`); onboarding cases do (`CASE_ID`). A path-unsafe id would write outside its folder.

## D. Comments and code that disagree

21. **The header comment (8 to 12) lists only stages, leads and links as owned**, and calls the layout "a proposal until checked against the team CRM's shapes". Actions, keys, onboarding, decisions, the manifest, and companies and people are all written by the model now.
22. **`draftState` counts an `approved` twin draft as "draft"** (374) while `outbox()` reports `approved` as its own state (608). The board and the outbox can label the same draft differently.
23. **The dashboard's "waiting" reason depends on a stage's display name** starting "Waiting on" (864). Renaming a stage on screen changes behaviour. *Propose:* a flag on the stage (`waiting: true`) in `crm.stages/2`, as with `CLOSED` (which is hard-coded to `won` and `parked` whatever the vault's stages are).
24. **Sections with no model behind them:** `inbox`, `calendar`, `drive`, `files` are known ids, so a manifest may list them, but nothing in the model reads data for them. The two lists of persons, `contacts` ("Contacts") and `people` ("People"), overlap: every team member, agent and synthetic user is on both.

## Not yet checked
- The iOS CRM app (VoiceDebrief__App__iOS, Apps/CRM): not attached to this session.
- The Gmail tool's records in the twin v1 layout beyond what `readVault` reads.
- The CRM site's own writers in `crm/site/app.js` against the model (a next step: they should all go through the `*File` functions).

## Proposed next steps (for conductor.crm)
1. Agree which of A1 to A5 become reader checks (warnings first, errors one version later).
2. Agree the glossary words for B6 to B8 and the stopped-stage word (B7).
3. I write `ontology/schemas/*.json` (JSON Schema per type, versioned) and a drift check: a script that loads the schemas, the model's exported constants (`STAGES`, `KINDS`, `ACTION_KINDS`, `PERSON_TYPES`, `SECTIONS`, `ONBOARDING_STAGES`, `MEMBER_STAGES`, `WAITS`) and the vault app's and iOS app's copies, and fails on any difference.
