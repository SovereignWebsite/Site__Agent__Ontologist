# The CRM's ontology as written today (v0, read from the code)

Source: AgentiCCells/AgentiCCells__Cell__Email, branch `work/crm.dev.a`, `crm/model/crm.mjs` at commit `67a4038` (read 2026-12-01 13:17 UTC), plus the places that name schemas outside it (`crm/site/vault.js`, `crm/vault-app/`). This records what the code does, not what it should do. Proposed fixes are in [the findings](2026-12-01-inconsistencies.md). Not yet read: the iOS CRM app (VoiceDebrief__App__iOS, Apps/CRM) and the Gmail tool, so drift against them is unchecked.

Notation: **required** means `checkCrm` (the reader) refuses a vault without it; **writer** means the `*File` function that writes the record refuses without it, though the reader may accept it. "ISO" means `yyyy-mm-ddThh:mm:ssZ` with no milliseconds (the model's `ISO` pattern).

## 1. The vault layout

| Path | Schema | One per | Written by | Checked by `checkCrm` |
|---|---|---|---|---|
| `manifest.json` | `crm.vault/1` (also `crm.demo/1`, `demo.twin/1` seen) | vault | `newVaultFiles` | `about`, `sections` shape only |
| `orgs/<id>.json` or `orgs/<id>/org.json` | `crm.org/1` (twin: `demo.org/1`) | company | `companyFiles` | no (only as a reference target) |
| `people/<id>.json` or `people/<id>/person.json` | `crm.person/1` (twin: `demo.person/1`) | person | `personFile` | no (only as a reference target) |
| `orgs/<id>/notes/`, `files/`, `inbox/`, same under `people/<id>/` | none yet | | | no |
| `crm/stages.json` | `crm.stages/1` | vault | `newVaultFiles` | duplicate ids only |
| `crm/leads/<org-id>.json` | `crm.lead/1` | company | `companyFiles`, `leadEditFile`, `answerFiles` | yes |
| `crm/links/<thread-id>.json` | `crm.link/1` | mail thread | `linkFile` | yes |
| `crm/actions/<id>.json` | `crm.action/1` | logged contact or note | `actionFile`, `importFiles` | schema and references only |
| `crm/keys/<person-id>.json` | `crm.key/1` | person | `keyRecord` + `keyFile` | shape |
| `crm/onboarding/<case-id>.json` | `crm.onboarding/1` | onboarding case | `onboardingFile` | yes |
| `crm/decisions/<org-id>.json` | `crm.decision/1` | company | `answerFiles` (answer only) | yes (`checkDecision`) |
| `drafts/<id>.json` (no `v`) | none | twin draft | the mail twin | no |
| `drafts/<id>.json` with `v: 1` | none (`v: 1`) | outbox draft | `outboxDraftFile` | no |
| `drafts/<id>.approved.json` | none | sign-off | `approvalFile` | no |
| `sent/*.json` | none | send record | the Email Cell | no |
| `mail/mailbox.json`, `mail/threads/`, `mail/raw/messages/`, `mail/clean/messages/` | Email Cell twin format v1 | | the Email Cell | no |
| `mail/mailroom/<alias>/NNN-slug.eml`, `mail/<alias>/{inbox,done}/`, `mail/<alias>/outbox/<rcpt>/` | EmailFS-lite v0.6 (RFC 5322 text) | agent message | `sendFiles` | no |

Derived, never stored: draft state, last contact, follow-ups, the board, the day, the dashboard, the hot list, timelines.

## 2. Types

### crm.vault/1 (the manifest)
- **Purpose:** marks a vault as a CRM vault the site may write to, and says what its menu shows.
- **Fields:** `schema`, `synthetic` (bool), `name`?, `owner`, `created_at` (ISO), `created_by` (text), `twin` (null or `{ vault }`), `about`? (one line of text), `sections`? (ordered list of `{ id, title? }`, ids from `SECTIONS`).
- **Required (reader):** none; `about` must be text and `sections` a list of objects with a text `id` if present. **Writer:** `owner`.
- **Section ids:** `today`, `board`, `hot`, `follow-ups`, `contacts`, `people`, `outbox`, `import`, `threads`, `inbox`, `calendar`, `drive`, `files`. Default when absent: the first nine. Unknown ids skipped, repeats kept once (warnings).
- **Example:** `{ "schema": "crm.vault/1", "synthetic": true, "name": "Example CRM", "owner": "Owner A", "created_at": "2026-12-01T09:00:00Z", "created_by": "CRM tool site (crm.tool.sovereignweb.site)", "twin": null, "sections": [{ "id": "today" }, { "id": "board", "title": "Leads" }] }`

### crm.org/1 (a company)
- **Purpose:** an organisation the team deals with; also used as the "board item" a decision hangs from.
- **Fields:** `schema`, `id` (`o-` + 8 hex when made by hand; demo ids like `o01`), `name`, `domain`?, `kind` (one of `KINDS`: prospect, customer, investor, partner, event, community, other), `added_by`, `added_at` (ISO). Read but never written by the model: `synthetic`.
- **Required (reader):** none checked. **Writer:** `name` unique (case-insensitive), `domain` unique and domain-shaped, `kind` in `KINDS`.
- **Relations:** one lead (`crm/leads/<id>`), many people (`person.org`), actions, links, onboarding cases, one decision.

### crm.person/1 (a person)
- **Purpose:** someone at a company: a contact, or one of the team, an agent or a synthetic user.
- **Fields:** `schema`, `id` (`p-` + 8 hex), `name`, `first` (stored, derived from `name`), `emails` (list; the writer puts at most one), `org` (company id), `type`? (`team`, `agent`, `synthetic`; absent means an ordinary contact), `twin`? (their twin inbox, reserved domain), `role`?, `met`? (up to 120 characters), `added_by`, `added_at`.
- **Required (reader):** none checked. **Writer:** `name`; an email unless `type` is `team`; unique email; a synthetic person's email and any `twin` on `example.com/.net/.org` or `.invalid`; `org` exists.
- **Relations:** belongs to one org; one key; actions, links, onboarding cases and decision `blocks` point at it.

### crm.stages/1 (the pipeline)
- **Fields:** `schema`, `stages`: ordered `[{ id, name }]`. Default: new, contacted, talking, proposal, won, parked.
- **Required (reader):** unique ids. Absent file means the default.
- **Implicit meanings in code:** `won` and `parked` are closed (`CLOSED`); a stage whose name starts "Waiting on" counts as waiting (`dashboard`); answering a decision moves the lead to `won`, else the last stage.

### crm.lead/1 (a company's place in the pipeline)
- **Fields:** `schema`, `org` (the key; no `id`), `stage`, `owner` (a name), `next_step`?, `next_step_due`? (yyyy-mm-dd), `updated_at` (ISO). Read but not written: `synthetic`.
- **Required (reader):** schema, existing `org`, one per org, known `stage`, non-empty `owner`; types of the optional fields.
- **Default when absent:** stage `new`, no owner.

### crm.link/1 (a mail thread tied to a company)
- **Fields:** `schema`, `thread` (key), `org`, `person`?, `linked_by`, `linked_at` (ISO).
- **Required (reader):** schema, existing thread and org; the person, if set, is at that org.
- **Without a link** a thread's company is inferred: its person's org, else a participant's email, else a participant's domain.

### crm.action/1 (a logged contact or note)
- **Fields:** `schema`, `id` (`a-` + 8 hex), `org`, `person`?, `kind` (`ACTION_KINDS`: email, linkedin, call, meeting, message, note), `direction` (`out` us reaching out, `in` them answering, `none` a note or internal step), `at` (yyyy-mm-dd or ISO; a bare date is read as 12:00 UTC), `by`, `summary`, `logged_at` (ISO), `simulated`? (only for a synthetic person).
- **Required (reader):** schema, existing org, existing person if set. **Writer:** everything above.

### crm.key/1 (a person's verified key)
- **Fields:** `schema`, `person` (key), `code` (pki.sgit.ai `k1.` code), `fp` and `enc_fp` (`sha256:` + 16 hex), `label` (up to 80), `how` (`qr` or `text`), `verified_by`, `verified_at`, `verifier` (verifier's `k1.` code), `verifier_fp`, `sig` (ECDSA P-256, base64 P1363, over the record without `sig`).
- **Required (reader):** schema, existing person, fp and code shapes, no two people with one key. Signature checked by the page, not the model.

### crm.onboarding/1 (a hot-list case)
- **Fields:** `schema`, `case` (key: `case-` + 6 to 16 hex, or `demo-NNNN`), `track`? (`member`; absent means a site owner's case), `org`?, `person`?, `stage`, `waits` (`owner`, `keeper`, `dinis`), `since` (ISO, when this stage began), `next_step`?, `next_step_due`?, `history` (`[{ stage, waits, at, by }]`), `updated_at`, `updated_by`. Read but not written: `synthetic`.
- **Stages, site owner track:** invited, qr-sent, uploads-in, consent-recorded, designs-ready, design-picked, live, editing, paused. **Member track:** invited, key-in, sealed, opened, paused. `paused` and `opened` leave the hot list.
- **Required (reader):** schema, case id shape, unique, org exists if set, person at that org if set, known track and stage, known `waits`, ISO `since`.
- **Privacy rule:** in a case vault the record holds no name or contact; names are joined from the contacts vault by case id in the browser only.

### crm.decision/1 (a yes/no or few-option decision)
- **Fields:** `schema`, `org` (key), `question`, `options` (2 to 6 `{ id, label, then? }`, id `[a-z0-9-]{1,32}`), `recommendation`? (an option id), `why`?, `context`? (list of lines), `blocks`? (person ids), `asked_by`, `asked_at`, `due`? (yyyy-mm-dd), `answer`? (`{ option, note?, by, at }`).
- **Required (reader):** all of the shape rules above. Answering also writes the lead to `won` with next step "Decided: ...".

### Outbox draft, sign-off and send (unversioned)
- **Outbox draft** `drafts/<id>.json`: `v: 1`, `id`, `crm: { org, person }`, `to` (one address), `subject`, `text`, `attachments: []`, `in_reply_to`?, `send_after`?, `created_at`, `created_by`.
- **Sign-off** `drafts/<id>.approved.json`: `draft_id`, `signed_at`, and whatever the signer writes (not checked).
- **Send record** `sent/*.json`: `draft_id`, `sent_at`, `simulation`?.
- **Twin draft** (no `v`): `person`, `org`?, `status` (`draft`, `approved`, `sent`).

### Agent message (EmailFS-lite v0.6)
- Plain-text RFC 5322 message. Headers: `From`/`To` as `<alias> <alias@vault.sgraph.ai>`, `Date`, `Subject`, `Message-ID` `<NNN-slug.<sender>@vault.sgraph.ai>`, `In-Reply-To`/`References` on replies, `X-EmailFS-Kind` (task, reply, notification, question, handoff, debrief), `X-EmailFS-Priority`? (low, normal, high, urgent), `X-EmailFS-From-Alias`?. Optional detached `.sig` (`{ signature, fingerprint }`).
- **Alias:** must contain a dot (`role.team` or `name.human`). Messages are never edited; refused if anything looks like a key.

## 3. Names users see (first cut of the glossary)

| Word on screen | What it is in the model | Note |
|---|---|---|
| Company | `crm.org/1` | code says org, screen says company |
| Person, Contact | `crm.person/1` | "Contacts" lists everyone; "People" lists team, agents and synthetic users; a person with no `type` is a "contact" |
| Lead, Lead board | `crm.lead/1`, `leadBoard` | |
| Stage | `crm.stages/1` entry, or onboarding stage | two different stage lists share the word |
| Owner | `lead.owner` (a free-text name) | also `waits: owner` on onboarding, meaning the site owner |
| Next step, Due | `next_step`, `next_step_due` | decisions call it `due` |
| Follow-up | derived: our last contact, no reply for 5 days | |
| Draft, Outbox | twin draft, or outbox draft | two kinds of draft |
| Hot list | `crm.onboarding/1` cases not paused or opened | |
| Today | `theDay` or `dashboard` | |
| Unlinked threads | mail threads with no `crm.link/1` | |
| Key, Verified | `crm.key/1` | |
| Decision | `crm.decision/1` | |
| Made up, Synthetic | `synthetic` flags; `type: synthetic` | |
