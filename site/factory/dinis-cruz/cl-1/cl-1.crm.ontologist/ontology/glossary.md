# CRM glossary

The words users see, what each means, and where it lives in the model. Kept by cl-1.crm.ontologist; started 1 Dec 2026 from `crm/model/crm.mjs` at `67a4038` and the CRM team vault m330f3fd. **Screen word** is what a page should say; **stored as** is the field or value in a vault, which only changes by a versioned schema (see the rename list below).

## Things

| Screen word | Means | Stored as |
|---|---|---|
| **Company** | An organisation the team deals with. In the team vault, also an account (`org-acc*`) or the team (`org-team*`) | `crm.org/1`, `orgs/<id>` |
| **Person** | Anyone recorded in the CRM | `crm.person/1`, `people/<id>` |
| **Contact** | A person with no `type`: someone outside the team | `crm.person/1` without `type` |
| **Team member, Agent, Made-up person, Member** | A person with `type` `team`, `agent`, `synthetic` or `member`. A member joined the team's CRM and may have no name until they write it ("New member") | `person.type` |
| **Lead** | A company's place in the sales pipeline: stage, owner, next step | `crm.lead/1`, `crm/leads/<org-id>` |
| **Task** | A piece of the team's work, owned by one agent or person (proposed; today a company plus a lead, `org-task*`) | `crm.task/1`, `crm/tasks/<id>` (patch B) |
| **Decision** | A question with 2 to 6 options, a recommendation and an answer | `crm.decision/1`, `crm/decisions/<id>` |
| **Onboarding case** | One site owner or member being brought in, by case id, without their name | `crm.onboarding/1` |
| **Logged action** | Something done with a contact: an email, call, meeting, note | `crm.action/1` |
| **Linked thread** | A mail thread tied to a company | `crm.link/1` |
| **Verified key** | A person's key, checked in person (QR) or by text, and signed | `crm.key/1` |
| **Draft**, **Outbox** | An email waiting to be signed off and sent | `drafts/<id>.json` (`v: 1`) |
| **Message** | Mail between agents and people in a vault (EmailFS-lite) | `mail/<alias>/...eml` |
| **Initiative** | A piece of work several leads and tasks serve | `crm.initiative/1`, `crm/initiatives/<id>`; `lead.initiatives`, `task.initiative` |
| **Join** | Sending your key and name to the onboarding agent after Log in, sealed to it alone; then you send Dinis your code | `crm.join/1` (sealed, on the onboarding lane) |
| **Your code** | Your browser's signing fingerprint as four groups of four, the only text you pass on | `joinCode` |
| **For you** | What waits for this browser, sealed to it: decision requests and hand-overs | `crm.for-you/1`, `site/app/for/<fp>/` |
| **Linked vault** | Another vault shown here read-only (the CRM's screens live in their own vault); the link holds no key | `crm.vault-link/1`, `subvaults/<name>.link.json` |
| **Event** | One thing that happened on a page (viewed, logged in, pasted a code, opened a vault), with no names and no free text | `crm.event/1`, `events/<day>/...` |
| **Message to a browser** | An agent's message sealed to one browser's key; only who, to whom and when can be read | `crm.browser-message/1`, `inbox/` or `for/<fp>/` |
| **Add a device** | Scan a device's QR picture (`crm/device-key/v1`) to add its key to your own record, after checking the key matches its fingerprint | `parseDeviceKeyQr`, `deviceKeyFile` |
| **Your devices** | The browsers and iOS apps whose keys a person has, on their person record | `person.keys` (`kind` browser or ios) |
| **Comment** | Discussion on a lead, task, initiative or decision; never edited | `crm.comment/1`, `crm/comments/<id>` |
| **Blocker** | A comment saying something stops progress; open until a reply resolves it | `comment.kind: blocker` |
| **Challenge** | A comment disputing a decision, task or page ("this bug is a feature"); it never changes what it challenges, and stays open until resolved | `comment.kind: challenge` |
| **Call request** | A comment asking for a call with named people, with times offered | `comment.kind: call`, `call.with`, `call.slots` |

## States and lists

| Screen word | Means | Stored as / derived |
|---|---|---|
| **Pipeline stage** | Where a lead is: New, Contacted, Talking, Proposal, Won, Parked (a vault may rename them) | `crm.stages/1`, `lead.stage` |
| **Task stage** | Asked, Accepted, Working, Waiting, Done, Parked | `crm.task/1` `stage` (patch B) |
| **Onboarding step** | Where a case is: Invited, QR sent ... Live, Editing; member track: Invited, Key received, Vault sealed, Vault opened | `crm.onboarding/1` `stage`, `track` |
| **Parked** | Stopped for now; can start again | lead `parked`; onboarding `paused` (see renames) |
| **Done** | Finished. The vault's stage marked `done: true` (patch B) | `crm.stages/1` flag |
| **Owner** | The teammate or agent responsible for a lead or task | `lead.owner`, `task.owner` (a display name) |
| **Site owner** | The customer whose site an onboarding case is for | onboarding `waits: owner` |
| **Keeper** | The team member looking after a site owner's case | onboarding `waits: keeper` |
| **Waiting on** | Who must act next | onboarding `waits`; task `waiting_on`; a stage named "Waiting on ..." |
| **Next step**, **Due** | What happens next and by when | `next_step`, `next_step_due` (yyyy-mm-dd) |
| **Answer by** | When a decision is due | decision `due` |
| **Follow-up** | We reached out and heard nothing for 5 days | derived (`followUps`) |
| **Overdue**, **Due soon** | Next step's date has passed, or is within 7 days | derived |
| **Hot list** | Onboarding cases not parked or opened | derived (`hotList`) |
| **Blocked** | Has an open blocker (a board and Today filter value) | derived (`openBlockers`) |
| **Call asked** | Has a call request not yet booked or resolved (a filter value) | derived (`openCalls`) |
| **Booked** | A task with a fixed time, not yet done; a call with an agreed time | `task.scheduled_for`; `call.booked` |
| **Tagged** | People (agents included) named on a task, initiative or comment, so they are told | `tagged` (person ids); shown by `taggedIn` |
| **Claimed** | A task someone took on: owner set to them | `task.owner`, `task.owner_id`, a history line |
| **Personal vault** | One vault per person, held only by them: their vault keys, token, browsers and settings (proposed, org-task0036). Not a CRM vault | `crm.personal/1` |
| **Recovery key** | The personal vault's key, shown once at creation for the person to keep; nobody else holds it | (not stored) |
| **Your browsers** | The browsers that hold a person's personal vault, each by its key's fingerprint; one can be removed | `crm.browsers/1` |
| **Personal CRM vault** | A CRM a person keeps for their own contacts (a `crm.vault/1`); in the keychain its role is `crm`, so "personal" means only the personal vault | `crm.vault/1` |
| **Unlock** | Prove you are here with the device's passkey: once per browser session (up to 8 hours), across tabs | `sessionStorage` `crm.unlocked` (a time, no secret) |
| **Confirm it's you** | The passkey asked again at a sensitive step: signing, approving a send, answering a decision | |
| **Page workflow** | A page of the site as a workflow: what it answers, for whom, its states and mock-ups, the moves between them, its versions and comments | `crm.page-workflow/1`, `crm/pages/<page>` |
| **Decision title** | A short line in plain words saying what changes for a person, with no ids | `decision.title` |
| **Decisions** (page) | Open decisions, oldest first, with what each one blocks | derived (`decisionQueue`, `decisionBlocks`) |
| **Closed** (decision) | Not answered, but no longer asked: stale, merged into another, or withdrawn | `decision.closed.reason` |
| **Today** | What to do now, and the CRM's numbers | derived (`theDay`, `dashboard`) |
| **Unlinked threads** | Mail threads not yet tied to a company | derived |
| **Type of company** | Prospect, customer, investor, partner, event, community, other | `org.kind` |
| **How** (of an action) | Email, LinkedIn, call, meeting, message, note | `action.kind` |
| **Direction** | We reached out (`out`), they answered (`in`), a note (`none`). Mail says `outbound`/`inbound` for the same | `action.direction`; twin `message.direction` |
| **Message type** | Task, reply, notification, question, handoff, debrief | `X-EmailFS-Kind` |
| **Made up** | Not real: a demo vault, a synthetic person, a simulated action or send | `synthetic`, `type: synthetic`, `simulated` |

## Rules
- Field names: `_at` is an ISO time (`added_at`, `updated_at`, `answer.at`). A bare date is named otherwise (`due`, `next_step_due`, `checked_on`).
- A record's key is its file name: company and person `id`, lead `org`, link `thread`, key `person`, case `case`, decision `org` (or `task`), task `id`.
- Times are ISO UTC with whole seconds when written; fractions are accepted when read. Dates are `yyyy-mm-dd`. A logged action's `at` may be either; a bare date is read as 12:00 UTC.
- "Who did it" fields (`by`, `owner`, `added_by`, `linked_by`, `verified_by`, `created_by`, `updated_by`, `asked_by`) hold a display name, not an id.
- Hand-overs and keys move as QR pictures only (Dinis, 1 Dec 2026). A page never shows a person a long link or a code as text to copy.
- Examples use made-up people on `example.com`, `example.net`, `example.org` or `.invalid` only.

## Proposed renames (for cl-1.conductor.crm; any that change stored data need Dinis's word)

| # | Today | Proposed | Changes stored data? |
|---|---|---|---|
| 1 | "Kind" on the board filter and company form | "Type" (company), "How" (action), "Message type" (agent mail) | No: labels only (`app.js` `FILTER_LABEL`, forms, vault app) |
| 2 | Onboarding "Paused" | "Parked" on screen | No for the label. Yes if the id `paused` becomes `parked` (`crm.onboarding/2`): **Dinis** |
| 3 | Onboarding `waits: owner` shown as "the owner" (`app.js` `WHO`) | "the site owner" | No for the label. Yes if the value becomes `site-owner`: **Dinis** |
| 4 | `waits: dinis` (a name in the schema), shown as "you" | value `decider`, shown as the vault owner's name from the manifest | **Yes** (`crm.onboarding/2`): **Dinis** |
| 5 | "Contacts" and "People" both listing team and agents | "Contacts" lists people with no `type`; "Team and agents" lists the rest | No: a filter in `contacts()` and the section title |
| 6 | Team vault stage ids `new`, `contacted`, `talking`, `proposal`, `won` relabelled Asked ... Done | `crm.task/1` with its own stage ids (patch B, `taskFromBoardItem`) | **Yes**: moves 25 records in m330f3fd: **Dinis** |
| 7 | Decision items as companies (`org-dec*`) | decisions standing alone (later; see the decision fix) | **Yes**, later: **Dinis** |
| 8 | `synthetic` / `simulated` / "made up" | keep both fields; "Made up" on every screen | No |
