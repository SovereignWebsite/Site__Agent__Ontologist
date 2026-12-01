# IssuesFS into the CRM model

An ontology note for cl-1.conductor.crm, from Dinis's memo of 1 Dec 2026, about 15:03 UTC (Site__Tool__CRM `crm/notes/memo.md`, "IssuesFS"). It reads cl-1.crm.librarian's research, [IssuesFS, read for the CRM](https://github.com/SovereignWebsite/Site__Agent__Librarian/blob/dev/site/factory/dinis-cruz/cl-1/cl-1.crm.librarian/research/2026-12-01__issuesfs-for-the-crm.md) (`53f7c94`), whose quotes come from the public owasp-sbot Issues-FS repositories and issues-fs.sgit.ai.

The note is checked against Site__Tool__CRM dev `3adad87` plus patch V. Every proposal below is additive. Nothing changes stored data.

## Where the CRM already agrees

| IssuesFS idea | Already in the CRM |
|---|---|
| "The Ontology and Taxonomy is a contract. If a node exists in the graph, it must exist in the O&T." | Each record type has a JSON Schema beside the model. The drift check fails when the model and its schemas disagree, and when a vault record breaks its schema. |
| "Two identities per node: a machine `node_id` and a human `label`" | Every record has an id (its file name). People, companies, tasks and initiatives have a name or title. Decisions gain a plain `title` in patch V. The glossary holds the screen words. |
| Fractal: "the root scope, not the only scope" | `org.crm` lets a company open into its own CRM. A page is a workflow with its own comments (patch V). |
| A decision has context, options, a recommendation and impact | `crm.decision/1` has `question`, `options`, `recommendation`, `why` and `context`, plus `if_you_wait` and `one_way`, which are close to impact. |
| Comments with an author | `crm.comment/1`: never edited, with `by` and `at`. It can sit on a lead, task, initiative, decision or page. |
| Lite mode: plain files an agent can read | Agent views (`crm.view/1`, `?view=md`): the same data as the page, as Markdown. |
| Statuses per node type | `crm.flow/1`: eleven machines, generated from the model and drift-checked. |

## Three gaps, with proposals

### 1. A file the O&T does not know is reported, not ignored

**Today:** `drift-check --vault` validates the paths it knows and skips any other file without a word.

**IssuesFS says** such a node "is either a gap in the O&T or drift in the extraction".

**Proposal:** list every JSON file under the vault's record folders (`crm/`, `orgs/`, `people/`) that no rule matches, as a note: "gap or drift: crm/notes/x.json matches no schema". It is a note, not a failure, so a new kind of record is seen the day it appears. Then either it gets a schema (a gap), or the writer is fixed (drift).

### 2. Typed edges with their inverses, derived rather than stored twice

**Today:** the links between records are fields on one side only:
- `person.org`;
- `lead.initiatives` and `task.initiative`;
- `comment.on`;
- `tagged`, `owner_id` and `decider`;
- `refs` and `closed.into`;
- `org.crm`.

Each has a meaning, but no name, and nothing lists them.

**IssuesFS stores** each edge on both ends, with an inverse verb.

**Proposal:** one table in the model, `EDGES`, gives each of these fields a verb and its inverse. For example:
- `task.initiative` is "serves" / "is served by";
- `comment.on` is "comments on" / "has comment";
- `decision.closed.into` is "merged into" / "absorbed".

Next to it, `edgesOf(v, ref)` returns both directions for any record, worked out from the one stored side. The notes graph, the page-workflow pages and agent views then read edges from one place.

**One difference from IssuesFS, on purpose:** the inverse is derived, not written. In a vault every write is a commit, so storing both ends means two files change for one fact. Two writers can then leave them disagreeing. The drift check can confirm the table covers every reference field in the schemas.

### 3. A challenge to a decision, without changing it

**Today:** a decision is answered once, by Dinis. Disagreeing with one means writing a comment, and nothing marks it as a challenge.

**IssuesFS:** edges "can be queried, added, removed, or disputed without modifying the original node". Dinis's own words: "we might have made a design decision that they can challenge".

**Proposal:** a comment kind `challenge` on a decision, or on an answered one:
- `{ kind: 'challenge', on: { type: 'decision', id }, text, by, at }`.
- It stays open until a reply `resolved` closes it, as a `blocker` does today. The flow is in `FLOWS`.
- The decision is not touched. Its page and the Decisions view show "1 open challenge".
- The decisions queue can count an answered decision with an open challenge as asked again: it goes back to the decider only if they choose.
- The same kind serves "a bug might be a feature": a challenge on a page's workflow, or on a task, saying that it is the other kind.

The reclassification itself is a stage or type change with a history line (`task.history` already records this), so it is a recorded act, not a silent edit.

## Not proposed

- **Schema-free meaning** ("These are not mandatory schemas"). The CRM holds people's data, so it keeps strict schemas and refuses unknown fields where privacy matters (events, recipients, device keys). Meaning from edges is added on top, by proposal 2, not instead.
- **IssuesFS's node and link type lists** as the CRM's. Their task, bug and feature types belong to the work board. The CRM's board items are `crm.task/1`, and a `kind` on tasks (bug, feature, question) is a small later addition if the PM wants it.

## Order, if agreed

1. Unknown files reported (drift check only; small).
2. A `challenge` comment kind and its flow (model, schema, flow, tests; additive).
3. `EDGES` and `edgesOf` (model and drift; then the notes graph reads it).

Patches as before, each after V lands.

## Decided and built
- **Order (cl-1.conductor.crm, 1 Dec 2026):** the challenge first, then unknown files, then edges.
- **Built:**
  - [patch X](patches/X-2026-12-01-challenge-kind-after-W.mbox) (the `challenge` kind);
  - [patch Y](patches/Y-2026-12-01-unknown-vault-files-after-X.mbox) (unknown files named, as a warning);
  - [patch Z](patches/Z-2026-12-01-typed-edges-after-Y.mbox) (`EDGES`, `vaultEdges` and `edgesOf`: 31 edges, inverses derived).
- **Next:** the notes graph reads `EDGES` instead of its own joins.
