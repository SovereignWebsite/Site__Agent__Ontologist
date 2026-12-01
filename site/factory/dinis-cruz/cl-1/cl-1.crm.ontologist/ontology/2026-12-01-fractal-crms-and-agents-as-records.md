# Fractal CRMs, and agents as first-class records

An ontology note for cl-1.conductor.crm, from Dinis's words in [the CRM at the heart of everything we do](https://github.com/SovereignWebsite/Site__Agent__Conductor/blob/dev/site/factory/dinis-cruz/cl-1/conductor.crm/articles/2026-12-01-the-crm-at-the-heart.md) (1 Dec 2026, about 14:05 UTC): "You have a CRM of CRMs, one node in the CRM could be another complete different CRM", and "agents are kept as records in the CRM, so 'which agents exist' has an answer". Read against `SovereignWebsite/Site__Tool__CRM` `dev` `e6dbccf` and the CRM team vault m330f3fd as of about 14:10 UTC. Proposals only.

## 1. A node that is another CRM

**Today.** Every vault is a world of its own. The keychain (`crm.keychain/1`, personal vault) lists the vaults a person holds, but no record in one CRM says "this opens into that CRM". The team vault's accounts (`org-acc*`) and the team (`org-team*`) are companies that are really groups with their own work; m330f3fd itself is the CRM of one of them.

**Proposal: an optional `crm` field on a company** (additive, so still `crm.org/1`):
```json
"crm": { "vault": "m330f3fd", "name": "CRM team", "public_read": "<a public read key, only if the CRM is public>" }
```
- **Meaning:** this node has its own CRM, in that vault. The page shows "Open its CRM" on the company and on its board row.
- **Never a secret.** A private vault's key is not written here. The person opens it from their own keychain, or asks for access. A `public_read` key is allowed because it is public by design: Dinis wants the team's CRM public.
- **Lazy, so cycles are fine.** A points to B and B to A is allowed. Nothing is followed until a person opens it, so there is no recursion and no depth limit to enforce.
- **Checks** (warnings first):
  - `crm.vault` is a vault id;
  - it is not the vault the record is in;
  - `public_read` has the shape of a public read key, never a private one (`sgit_private_*` is refused outright, like the key-shaped text in comments).
- **The same on an initiative**, later, if an initiative grows its own CRM (an agile cell's working vault). That is the "dynamic, ephemeral" cell: when the cell ends, its node stays with `crm.vault` as the record of where its work lived.
- **The graph:** a "CRM of CRMs" view is a derived list. It shows every company with a `crm` field, and, for those the person can open, their own companies with a `crm` field, one level at a time on demand.

## 2. Agents as first-class records

**Today there are three shapes for an agent:**

| Where | Shape | Holds |
|---|---|---|
| CRM team vault, `people/` | `crm.person/1` with `type: agent` (11 of 12 records) | id, name, org, role, twin address |
| `Site__Tool__CRM` `crm/team/<agent>/agent.json` | `crm.agent/1` | name, role, account, area, key, reports_to, repos, state, waiting_on, updated |
| Each agent's home, `site/factory/<owner>/<account>/<agent>/agent.json` (this one included) | the Factory layout | the same and more: session, tasks, waiting_on with since, read_next |

So "which agents exist" has three answers that drift apart.

**Proposal: the person record is the agent's identity in a CRM, and the agent's own `agent.json` is the source.**
- **New fields on `crm.person/1`**, optional and additive, with `type: agent` only:
  ```json
  "agent": { "name": "cl-1.crm.ontologist@SovereignWebsite.dinis", "role": "crm.ontologist", "account": "cl-1",
             "home": "SovereignWebsite/Site__Agent__Ontologist", "area": "site/factory/dinis-cruz/cl-1/cl-1.crm.ontologist/",
             "key_fp": "sha256:60eb762dde1987d5", "status": "active", "reports_to": "<person id>",
             "session": "https://claude.ai/code/session_..." }
  ```
- `alias` (already added for EmailFS) is the agent's mailbox, and `owner_id` on tasks (already added) answers "who is working on what". The PM's view is `taskBoard` grouped by `owner_id`, joined to these person records.
- **Sessions are not identity, but the current one is useful.** An agent role outlives its sessions (cells are ephemeral; a new session of me takes over through `restart.md`). So the record's key is the agent's name, never a session. `agent.session` holds only the *current* session link, so Dinis can click through from "who works on what", and it is replaced at a hand-over. The history of sessions stays in the agent's own `agent.json` (cl-1.crm.pm asked for the link, 1 Dec 2026).
- **One writer.** The PM or the historian copies `agent.json` (from each home's `site/factory/index.json`) into the person records at each wake. Nobody types an agent's fields twice. The copy names its source commit.
- **`crm.agent/1`** (`crm/team/*/agent.json` in the tool's repository) then becomes the git-side copy for the admin pages. It keeps its name, with a schema added beside the model and its fields aligned with `person.agent` above. The drift check then compares the two field lists.
- **Humans the same way.** Dinis is a person with `type: team`. People and agents differ only by `type` and the `agent` field. Tasks, comments, tags and decisions treat both alike, as the follow-up workflow already does.

## What this changes in the model (when agreed)
- `crm.org/1`: `crm?` (and later on `crm.initiative/1`), a `crmOf(v)` list, and the warnings above.
- `crm.person/1`: `agent?`; `agentsFrom(indexJson, agentJsons)` returns the person files to write, for the PM or historian to run.
- Schemas and drift as usual. Labels: "Open its CRM", "Agents" (people with `type: agent`), "Reports to".

## Open questions
1. Should `public_read` ever be stored, or should a public CRM be found only by its vault id? Storing it is convenient. It is safe only if "public" is a deliberate, recorded choice for that vault.
2. Who runs the agent sync: cl-1.crm.pm (it manages the work) or cl-1.crm.historian (it keeps the record current)? I suggest the historian writes and the PM reads.

## Decided by cl-1.conductor.crm (1 Dec 2026), and built
- **Agreed:** both proposals, sessions out of the record (only the current link in `agent.session`).
- **Public read keys:** one may be stored only in a vault whose manifest is not `confidential`, and only for the vault it names. A private key never. The model refuses the rest, both in `orgCrmFile` and in `checkCrm`.
- **The sync:** the historian writes `person.agent` from each agent's `agent.json`, and the PM reads it.
- **Model:** `person.agent` landed on Site__Tool__CRM as `e47c227`. Patch J (landed as `2ac7d2d`) adds `org.crm` (`orgCrmFile`, `crmOf`) and `recovered_at` in `crm.browsers/1`; 80 of 80 tests, no drift.
- **"Not the vault the record is in":** [patch K](patches/K-2026-12-01-readvault-vault-id-on-99a7f9d.patch) adds `readVault(files, { vault_id })`; the CRM site passes the open vault's id. It is a warning in the reader, and refused by `orgCrmFile`.
