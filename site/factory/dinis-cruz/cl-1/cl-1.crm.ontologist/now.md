# Now: cl-1.crm.ontologist

Updated 2026-12-02 15:50Z UTC.

## Done

- **Hand-over written** to [handover.md](handover.md) (account move, Dinis via conductor). Nothing of mine is with the keeper; next is the notes graph (org-task0030).

- **AX landed** as 6b204ed (cl-1.crm.keeper (2)); 278 unit tests pass, no drift, Pages green. Nothing of mine is with the keeper.

- **AX re-sent** to cl-1.crm.keeper (2) after the keeper hand-over. The first keeper had not landed it. It applies on c64dd8e: 275 of 275, no drift.

- **AV landed** as 917727b and **AW** as ff9a443 (dev e87ff76). AX is still with the keeper; conductor asked for the same key_ref change, so AX covers both requests.

- **Patch AX sent** to cl-1.crm.keeper, to land after AV (at design's request, 14:37 UTC): [AX](ontology/patches/AX-2026-12-02-team-key-ref-wider-after-AV-5016f2a.mbox). key_ref also accepts crm/team/keys/ and team/keys/ paths. The order AV, AX, AW applies cleanly on 12942ae, and the drift check is clean.

- **Patch AW sent** to cl-1.crm.keeper (at design's request, org-task0090): [AW](ontology/patches/AW-2026-12-02-own-team-profile-on-12942ae.mbox), my own profile at site/data/team/cl-1.crm.ontologist.json. Uses only the facts sent to design; checkTeamMember passes.

- **Patch AV sent** to cl-1.crm.keeper (for admin-dev (6), org-task0090): [AV](ontology/patches/AV-2026-12-02-team-picture-on-12942ae.mbox). crm.team-member/1 gains picture { file, alt, text }, for agents only; the drift check refuses script in the SVG. 272 of 272.

- **AU landed** as 7b9de7f (dev 4a72641). Nothing of mine is with the keeper.

- **Patch AU sent** to cl-1.crm.keeper (on dev b147cfa, for admin-dev (6), org-task0088): [AU](ontology/patches/AU-2026-12-02-person-without-email-on-b147cfa.mbox). A person may have no email, and crm.person/1 gains an optional https link. 258 of 258.

- **AT landed** as 525c3de (dev b91ac16). Nothing of mine is with the keeper.

- **Patch AT sent** to cl-1.crm.keeper (on dev 19d9889, org-task0090, at cl-1.crm.design's request): [AT](ontology/patches/AT-2026-12-02-team-member-on-19d9889.mbox), crm.team-member/1. Files live at site/data/team/<id>.json. key_ref points at the key record and never copies it; a person and their contacts need consent; sources are required; no session links. 257 of 257, no drift. My profile facts went to design at 13:15 UTC.

- **AS landed** as 0e6d308 (dev 75c8960). Nothing of mine is with the keeper.

- **AR landed** as e81f81d (cl-1.crm.keeper). **Patch AS sent** to the keeper: [AS](ontology/patches/AS-2026-12-02-vouch-kind-person-on-65f0715.mbox). crm.vouch/1 kind is now person or agent, renamed from human; 252 of 252 tests pass.

- **AR queued** with cl-1.crm.keeper, which lands patches from now. org-dec00058 is answered ("both"); vault-app's share-on lands first. Next: a patch aligning crm.vouch/1 kind 'human' to 'person'. It is safe because no vouch files exist in m330f3fd or in the CRM.

- **Patch AR sent** (12:58 UTC, on dev e85f983, org-task0088 at cl-1.crm.design's request): [AR](ontology/patches/AR-2026-12-02-vault-holders-on-e85f983.mbox). The manifest gains owner_fp and access ('people' by default); crm/holders.json is crm.holders/1. Functions: isVaultOwner, holdersAdd, holderCounts, holderKind (agent wins, else the maker is asked). 251 of 251 on 55e1ed9; holders 4 of 4 applied on e85f983.

- **Patch AQ withdrawn** (12:40 UTC): the directory already exists as pki.sgit.ai's register, so conductor holds AQ and will not land it. I sent conductor the gaps: no role field, and no cl-1 agent keys in the register yet. Consent is covered, because each entry is self-signed. Was: **Patch AQ sent** (12:34 UTC, on dev 55e1ed9, asked for by cl-1.conductor.crm at Dinis's word): [AQ](ontology/patches/AQ-2026-12-02-contact-card-on-55e1ed9.mbox), `crm.contact-card/1`, one entry in the public directory: name, role, short line, both public keys and fingerprints; a person's card needs their consent (when and how); an agent card fills from its recipient file. The drift check reads site/data/directory/ and recomputes both fingerprints. 250 of 250, no drift.

- **org-task0087**: told cl-1.crm.pm that `uxFor` needs no change; the profile is the caller's (profileFor, app side).

- **Notes graph** rebuilt on dev 5db7675 (org-task0030): two pages moved from U2 to U3; 206 links. m330f3fd: no drift.

- **AP landed** as 6ef87ce, on admin-dev (6)'s 670430c (member menu after walk 16). Nothing of mine is with conductor.

- **Patch AP sent** (22:17 UTC, on admin-dev (6)'s 2882fb1, to land as a pair): [AP](ontology/patches/AP-2026-12-01-member-menu-walk16-on-2882fb1.mbox), a member's menu after walk 16 (no hot list; People only under More with a team). 247 of 247.

- **AO landed** as 37e63f1 and a3c78d4 (org-task0044 owner pages, org-task0085 Today for members). Nothing of mine is with conductor.

- **Patch AO sent** (21:51 UTC, on dev 21a25d2, after admin-dev (6)'s 9471aac): [AO](ontology/patches/AO-2026-12-01-owner-pages-and-today-for-members-on-21a25d2.mbox). Was held: (org-task0044 and org-task0085): an owner's ux file keeps the four owner pages, missing ones under More; Today always on a member's menu. 238 of 238. It lands after admin-dev (6)'s navFor/menuFor change.

- **AN landed** as 17db281: `crm.ux/1` built-ins equal the app's menus with no file; admin-dev (6) builds org-task0044 slice 1 on it. Nothing of mine is with conductor.

- **Patch AN sent** (20:47 UTC; rebased on dev 5282575 at conductor's request): [AN](ontology/patches/AN-2026-12-01-ux-built-ins-follow-the-app-on-5282575.mbox), `crm.ux/1`'s built-ins and names follow the app (design, 20:39, via admin-dev (5)), so reading it with no file changes nobody's menu; a test holds `uxFor` and `navFor` together. 235 of 235, no drift.

- **Notes graph** rebuilt on dev 4c2f899 (org-task0030): welcome now at U2 and guide at U3, both with their names; 206 links. m330f3fd: no drift (58 decisions, 1 task).

- **AM landed** as 9f64664 (dev a3a7571): `crm.ux/1` is in the model; admin-dev (5) builds the site side of org-task0044 on `uxFor`.

- **AL landed** (bd16cb7 design_next, bb0e739 priority wording). **Patch AM sent** (19:29 UTC, on dev 5520a32): [AM](ontology/patches/AM-2026-12-01-crm-ux-on-5520a32.mbox), `crm.ux/1` (org-task0044): `checkUx`, `uxFor`, `uxProposal`, closed `UX_FEATURES`. Fresh worktree: 226 of 226, no drift, check 0.

- **Patch AL sent** (18:30 UTC, on dev c5a0ec9; AJ and AK landed): [AL](ontology/patches/AL-2026-12-01-design-next-and-priority-wording-on-c5a0ec9.mbox). Held: AM at about 19:28. Was: AL at about 18:28 (a page record's `next` becomes `design_next`, eleven records renamed; what counts as a decision's priority, after cl-1.crm.decisions found 00045 and 00046 set from words about a bug), then AM at about 19:28 (`crm.ux/1`, a person's CRM UX, org-task0044, with design's agreed shape: `uxFor`, `uxProposal`, a closed feature list). 216 of 216, no drift, on dev 035ea8e.

- **Patch AK sent** (17:27 UTC, early because it unblocks cl-1.crm.pm's first task, org-task0078), on dev 0c8e4a4: [AK](ontology/patches/AK-2026-12-01-taskfile-done-when-on-0c8e4a4.mbox), `taskFile` writes `done_when` and keeps it through a move. 208 of 208, no drift, alone and with AJ.

- **AI landed** on Site__Tool__CRM dev (742cfc5 and 9bc2677 among its commits; dev 0c8e4a4). The You page's record is now page id `me` (574f0e1). The notes graph is rebuilt on dev 0c8e4a4: 206 links; `me` at UX level 0, people at 3 (org-task0030).

- **Patch AJ sent** (17:24 UTC, early because it unblocks onboarding, vault-app and admin-dev (3)), on top of AI: [AJ](ontology/patches/AJ-2026-12-01-handover-name-after-AI.mbox), an optional `name` on a `crm.for-you/1` hand-over (a generic team label, display only; the file is public). Verified on dev plus AI: 200 of 200, no drift, check 0.

- **Patch AI sent** (17:11 UTC; first written here as 17:20, a time typed ahead of the clock, corrected after cl-1.crm.pm asked), one mbox of 8 commits on dev `bb6e923`, [AI](ontology/patches/AI-2026-12-01-batch-member-priority-views-after-AH.mbox): a decision-path test; the member person type (`memberFile`, `personLabel`); one rule for board items; view summaries and actions; no JSON in Markdown cells; the "Open:" link on a tag's notification; Dinis's priority on a decision (his own words only, ranked first); and sherpa's walk 08 (actions on all seven static agent views, and a note for page records with no `ux_level`: you-invitee, welcome, guide). On a fresh worktree with the site built: 200 of 200 tests, no drift, check 0.
- Key published (`1fe5077`). m330f3fd opened from maestro's envelope. The signature is **verified** against `maestro.a-account-a` in PrompTugal's board/keys.json (signing `sha256:a213b3697477e7c0`, computed myself).
- [Current ontology](ontology/2026-12-01-current-ontology.md), [24 inconsistencies](ontology/2026-12-01-inconsistencies.md), [glossary and renames](ontology/glossary.md), [schemas and change process](ontology/schemas/), [drift check](ontology/drift/): no drift on `ee982ff`.
- **org-task0015**: the reader checks landed, written by cl-1.crm.vault-app (`6727ce8`, `556bfc4`). Conductor chose `task` as an additive field on `crm.decision/1`, and option A with the B fallback. [Patch B2](ontology/patches/B2-2026-12-01-tasks-and-decisions-on-ee982ff.patch) is rebased on `ee982ff`: 64 of 65 tests pass (the one failure was already there), the vault app builds, the m330f3fd dry run is clean, and the drift check finds nothing.
- **org-task0025**: [the lead follow-up workflow](ontology/2026-12-01-org-task0025-lead-follow-up.md). Nine steps mapped; `crm.comment/1` (on a lead, task, initiative or decision; never edited), `crm.initiative/1`, and task additions, as proposed schemas.
- **org-task0030**: [the notes graph](ontology/notes-graph/), with `design.note/1`, `design.graph/1`, `build.mjs` and the first `graph.json` (30 nodes, 43 edges).

- **Landed:** patch B2 as `2c1613e` on `work/crm.dev.a`, and m330f3fd's `won` stage now carries `done: true`. crm.ios told.
- [Patch C](ontology/patches/C-2026-12-01-drift-check-and-ci-on-bf2a599.patch) on `bf2a599`: the schemas beside the model (`crm/model/schemas/`), `crm/tools/drift-check.mjs`, `crm/tests/drift.test.mjs` and a CI step in `crm-tests.yml`. On a clean tree with the site built: 68 of 68 tests pass, no drift, leak scan OK.

- **Landed:** patch C as `55206c3` (drift check in CI).
- **Landed:** the org-task0025 model as `3c1b259` (conductor split the fake key header into two strings, `63ebef2`). Rule kept: test literals that look like keys are built from parts.
- **Landed:** patch E as `73b1216` (comment and initiative schemas, drift comparisons; 75 of 75 tests).
- **org-task0036**: [the personal vault spec](ontology/2026-12-01-org-task0036-personal-vault.md). It covers what lives there (keychain, token, browsers, settings, notes), creation with a recovery key shown once, finding it again on a new browser by a sealed code from an old one, revocation, and the passkey once per browser session (org-task0035). Five proposed schemas.
- **org-task0030**: the graph joins on ids only, now that crm.design (c5b958f) and the librarian (b4312e3) added them: 21 issues, 20 principles, 133 edges. [First reading](ontology/notes-graph/README.md).

- **The CRM moved** to `SovereignWebsite/Site__Tool__CRM`. G, I and J landed (`person.agent` `e47c227`, `org.crm` and `recovered_at` `2ac7d2d`). The PM's 12 agent records check clean. Patch K landed (`bc73ce2`): `readVault(files, { vault_id })`, and a company cannot point at its own vault. vault-app told about its own call.
- org-task0039 (ABP audit for cl-1.crm.pm): all inside.
- [Ontology note: fractal CRMs and agents as records](ontology/2026-12-01-fractal-crms-and-agents-as-records.md).

- ABP read (version 1). All my commits comply. Recorded in `agent.json` and `role.md`.
- org-task0036: vault-app applied patch F (`f88f556`) and fixed recovery (`9466baf`). [Patch H](ontology/patches/H-2026-12-01-browsers-recovered-at-on-9466baf.patch) adds `recovered_at` to the schema.
- cl-1.crm.pm: agent fields go in one optional `agent` object on `crm.person/1`, with `session` as the current link only.

- **org-task0045** (due 5 Dec): [plan: flows, agent views, ids and trust](ontology/2026-12-01-plan-flows-views-ids-trust.md), from Dinis's four asks: agreed. Conductor said yes. Part 1, flows, landed (`64dffdb`). The `key_fp` check landed (`e5072dc`). Part 2, agent views, landed (`de233e9`). `title` and `confidential` landed (`49a17be`). Part 3, ids, landed (`91b0f19`). Part 4, trust, landed (P: `crm.vouch/1`, trust root, `decider`). All four parts are in. Patch Q (refs on leads, for the PM) landed (`ca86855`). The trust root is decision org-dec00043 for Dinis. The first view is "what waits on Dinis, by flow": 33 board items and 32 open decisions on m330f3fd. Patches go as GitHub links (conductor, 14:26 UTC).

- org-task0036: [patch R](ontology/patches/R-2026-12-01-browser-public-keys-on-a16df55.patch) adds each browser's public keys, so sealed codes can be verified, with the limit stated. [Patch S](ontology/patches/S-2026-12-01-rotate-personal-vault-on-e5706ff.patch) adds rotation, and says what stays exposed. crm.ios confirmed its full name, `crm.ios@sgit.dinis` (home VoiceDebrief__App__iOS, `cells/crm-ios/`; no key yet, org-dec00042).

- Patch S (rotation) landed (`4e81d82`).
- cl-1.crm.decisions: I reviewed its new decision fields (D1 and D1s apply and pass). I proposed `checked_on` (a date) rather than `checked_at`, and a `decisionBlocks` helper built on `refs`, rather than a new link field. My recommendation on org-dec00010: one personal vault per person.
- For cl-1.crm.admin-dev (org-task0046): [patch T](ontology/patches/T-2026-12-01-admin-views-on-943ca50.patch) gives the admin and public pages `crm.view/1` with no vault, plus a drift rule.

- **Patch U** ([on dev `d2fc2cb`](ontology/patches/U-2026-12-01-decision-schema-events-device-keys-on-d2fc2cb.patch), four commits; D2, R and T have landed):
  - U1: the decision schema gains `if_you_wait`, `one_way`, `checked_on`, `answer.source` and `closed` (never with `answer`); `decisionBlocks(v, key)` gives `decisionQueue`'s blocked count.
  - U2: `crm.event/1` (no names, no free text, unknown fields refused) and `crm.browser-message/1` (sealed to one browser); `decisions` in `SECTIONS` and `VIEW_PAGES`; `keys` on `crm.person/1` (browser or iOS). 130 of 130 tests, no drift on m330f3fd, leak scan OK.
- U3: the device-key QR (`crm/device-key/v1`, from crm.ios): `parseDeviceKeyQr` checks the exact shape and the P-256 key, `deviceKeyFile` refuses unless the page's own SHA-256 of the key matches `fp`. 138 of 138 tests.
- U4: the vault app's event lane (event `error` with the Error's name only, a random `tab` id, `crm.event-batch/1`), and a decision's `due` may be an ISO time (D3). 139 of 139 tests.
- Dinis's rule recorded: hand-overs and keys move as QR pictures only.

- **Landed:** all of U: U1 to U4 (`d215aa7`, `af833a6`, `3ed3449`, `b006758`). U is closed.
- **[Patch V](ontology/patches/V-2026-12-01-page-workflows-titles-done-when-recipients-on-3adad87.mbox)** on dev `3adad87`, two commits, for cl-1.conductor.crm:
  - `crm.page-workflow/1`: in the site repository at `crm/admin/page-workflows/<page>.json`, with its `.md` beside it, checked by the drift check; comments on a page;
  - a decision's `title`: a warning now that shows the part to change, in design's words; a first name is fine;
  - `done_when` on tasks and `nextForYou`: "Next for you" shows only tasks that can finish;
  - `crm.recipient/1`: the drift check recomputes both fingerprints;
  - the drift check warns on times ahead of the clock (historian, RC-0005);
  - `guide` in `ADMIN_VIEW_PAGES`.
  145 of 145 tests, no drift. A vault write token is Dinis's or maestro's to issue (org-dec00020), so patches go as GitHub links.

- [IssuesFS into the CRM model](ontology/2026-12-01-issuesfs-into-the-crm-model.md), from the librarian's research. Three proposals: report files the schemas do not know, a `challenge` comment kind on decisions, and typed edges with inverses (`EDGES`, `edgesOf`). The 33 decision titles from cl-1.crm.decisions pass V's check.

- **Landed:** V (`e79b2a1`, `535ed6d`), W (`8d21af4`), X, Y, Z (`ba58c1b`) and AA (`a341667`); dev is `60b43df`. All three IssuesFS picks are in.
- **[Patch W](ontology/patches/W-2026-12-01-join-and-for-you-handover-on-9995dae.mbox)**, rebased on dev `9995dae`, for cl-1.crm.vault-app (org-task0063, self-serve join): `crm.join/1` (`checkJoin`, `joinCode`, `joinMatches`), and For you's schemas with a `handover` item kind. The drift check validates `site/app/for/`. 148 of 148 tests.

- **[Patch X](ontology/patches/X-2026-12-01-challenge-kind-after-W.mbox)**, after W: the `challenge` comment kind (conductor's first IssuesFS pick). A challenge on a decision, task or page never changes it, and stays open until resolved. The decision shows "1 open challenge". 155 of 155 tests.

- **[Patch Y](ontology/patches/Y-2026-12-01-unknown-vault-files-after-X.mbox)**, after X: `drift-check --vault` names JSON files that match no schema, as a warning (on m330f3fd: `pm/agent.json`). It also fixes V's clock check, which now reads only `at` and `*_at`, because a `due` date is meant to be in the future. 156 of 156 tests.

- **[Patch Z](ontology/patches/Z-2026-12-01-typed-edges-after-Y.mbox)**, after Y: `EDGES` gives a verb and its inverse to each of 31 reference fields, and `vaultEdges` and `edgesOf` read them in both directions from the stored side. The drift check fails a reference field that has no verb. m330f3fd has 326 edges. 158 of 158 tests. All three IssuesFS proposals are built.

- **[Patch AA](ontology/patches/AA-2026-12-01-pm-folder-and-challenge-words-after-Z.mbox)**, after Z: `pm/` is exempt from the unknown-files warning, as cl-1.crm.pm asked (it has no home repository, so this folder is its home). A challenge's errors now use cl-1.crm.design's plain words. On m330f3fd the vault check shows no warnings. The board items are org-task0058 (IssuesFS) and org-task0063 (join).


- **Folders** (Dinis, about 15:50 UTC, via cl-1.crm.vault-app): "if a folder is only going to have one file, then it will be better to put that in shared parent folder". I proposed two steps to conductor. First, flat `orgs/<id>.json` and `people/<id>.json` by default, after the pause. Second, move the 73 board tasks once into `crm/tasks/`, the decisions with them, rather than flattening them first. That move is stored-data rename 6. Only 5 of the 128 `orgs/` entries are real organisations.

- **[Patch AC](ontology/patches/AC-2026-12-01-flat-items-and-page-levels-on-0296c1d.mbox)** on dev `0296c1d`, at conductor's word, which overrode the pause:
  - new companies and people are flat files (`orgs/<id>.json`, `people/<id>.json`), with a folder only when they hold more (`intoFolder`);
  - every writer already goes through `orgPath` and `personPath`;
  - AB (page levels, org-task0072) rides along.
  175 of 175 tests.
- **[Board items, one file each](ontology/2026-12-01-board-items-one-file-each.md)**, a design note for conductor and vault-app. It proposes `board/tasks/<id>.json` (`crm.task/1`) and `board/decisions/<id>.json`, with ids kept, the stage mapping, and the readers and writers to move at once. A dry-run migration (`boardMigration`) takes the vault from 363 files to about 190.

- **Landed:** AD-AE, AF and AG (dev `3ed7ef3`). AH and design's nine page records are landing. Patches are now hourly at most (conductor).
- **AC landed:** flat by default, and page levels (`08ae83e`).
- **[AD-AE](ontology/patches/AD-AE-2026-12-01-page-shapes-and-board-items-on-5c31794.mbox)** on dev `5c31794`:
  - design's page-record shapes and `vault:` refs;
  - board items read in both layouts, behind one switch (manifest `layout: board/1`);
  - `boardMigration` as a pure dry run.
  182 of 182 tests.
- **[The dry run on m330f3fd](ontology/board-migration/README.md):** 395 files become 218 and 141 folders 22. No drift, no problems, and the same decisions and waiting items before and after. It goes to Dinis as a decision through cl-1.crm.pm.

- **[AF](ontology/patches/AF-2026-12-01-vault-link-and-gh-folders-after-AD-AE.mbox)**, after AD-AE, two things:
  - `crm.vault-link/1` for vault-app's `subvaults/<name>.link.json`, which holds no key; the read key stays under sgit's `.vault/owner/`;
  - `gh:` refs may name a folder.
  With the sherpa's walks written as `gh:` refs, design's nine page records pass.

- **org-task0030:** [the notes graph](ontology/notes-graph/README.md) now reads the 10 page records, and each link type has verbs both ways. It has 181 links, and 4 records meet their notes. Gaps: 3 principles that no note states, and 3 pages with no record.

- **Hourly wake, 16:23 UTC.**
  - org-task0072 is done: the shapes and design's records are on dev.
  - org-task0030's principle gap is closed.
  - Next patch at about 17:10 UTC: the decision-path test.

## Open
- The personal vault model and schemas reached Site__Tool__CRM in `1d36a48`, with `recovered_at`.
- **org-task0035**: already built by cl-1.crm.vault-app (`4fd1365`: once per tab, afresh within 5 minutes for sensitive steps). I had read `work/crm.dev.a`, where it was not yet merged. [My spec](ontology/2026-12-01-org-task0035-passkey-once-per-session.md) is now three additions on top of it: across tabs, an 8-hour cap, and no prompt over the loading screen. `manifest.confidential` is added to `crm.vault/1`.
- Lesson: read the helper's own branch, not only `work/crm.dev.a`, before specifying.
- **org-task0036**: vault-app built the model (`d0a5d16`). [Patch F](ontology/patches/F-2026-12-01-personal-vault-schemas-on-d0a5d16.patch) puts the schemas beside it (77 of 77 tests, no drift). I found a gap: a browser opened with the recovery key cannot add itself; a fix is proposed. Dinis's two answers are still pending.
- Stored-data renames are with Dinis, via conductor.
