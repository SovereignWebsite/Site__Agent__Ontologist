# The follow-up ontology, in one page (crm.follow-up-ontology/1, draft 0.1.0)

By cl-8.crm.ontologist@dinis gen 1, 10 Dec 2026. The schema: [crm.follow-up-ontology-1.json](crm.follow-up-ontology-1.json). Examples are made up; no people data is in Git.

## Why

Every person met at an event is a potential lead, and the follow-up is their first experience of what an agentic team does. To show it on the web and in the app, and to run it at scale, every agent and page must use the same words for the same things. This names them, mostly from what already exists.

## The things (types)

| Word | What it is | Where it lives | Record |
|---|---|---|---|
| person | someone met | people/ (shared); days/&lt;date&gt;/people/&lt;slug&gt;/ (per day) | crm.person/1; bh.person/1 per day |
| organisation | their company or body | orgs/ | crm.org/1 |
| lead | an organisation's place in the pipeline | crm/leads/&lt;org-id&gt;.json | crm.lead/1 |
| event | a gathering met at, with dates | crm/gatherings/&lt;id&gt;.json | crm.gathering/1 (R38) |
| day | one day of an event | days/&lt;date&gt;/ | a folder |
| memo | what Dinis said or gave, as given | days/&lt;date&gt;/sources/ | a file |
| debrief | the agent's short write-up per memo | people/&lt;slug&gt;/notes.md | markdown, append only |
| analysis | research on a person, organisation or topic | people/&lt;slug&gt;/ | none yet (a gap) |
| material | an infographic, deck or page made for a person | crm/materials/&lt;event&gt;/&lt;slug&gt;/&lt;id&gt;.json | crm.material-request/1 (R38) |
| article | a public link proposed for the follow-up | people/&lt;slug&gt;/ | R38-5 |
| draft | a message waiting for Dinis | people/&lt;slug&gt;/draft.md | markdown; outbox sign-off |
| action | something done with a contact, logged | crm/actions/&lt;id&gt;.json | crm.action/1 |
| flow step | one step of a person's follow-up | derived today | proposed crm.follow-up-step/1 |

An infographic is a material of kind infographic, not its own type. **"Event" means a gathering**: crm.event/1 already names the page's observability record, so the follow-up's event is crm.gathering/1, as R38 chose.

## How they link

```
event ─has days─▶ day ─has─▶ person (per-day folder) ─is─▶ person (shared) ─works at─▶ organisation ◀─is for─ lead
                                  │
            memo ─▶ debrief, analysis, article, material, draft ─sent as─▶ action
```
The key that ties a person's day folder to an event is the date: a folder belongs to every event whose starts..ends covers its day.

## A follow-up step

Each step has a **strand** (which line of the follow-up), a **who** (you = Dinis, agent, them), a **state** and what it **produces**. The five strands and their states are R38's: debrief, articles, follow-up, materials, status; none, making, waiting, ready, sent, unreadable.

The steps, in their usual order: capture, research (agent) → propose-articles (agent), tick-articles (you) → ask-material (you), make-material (agent) → draft-first (agent), approve (you), send (you, logs an action) → draft-second (agent) → wait-reply (them), answer-reply (you) → update-lead (you). A step's states: todo, doing, waiting, done, skipped. Each step has a "done when" tied to a file the CRM can see, so no step is ticked by hand.

Dinis sends; agents never send. Anything paid is quoted to Dinis first.

## What is proposed, and what is not

- Nothing existing changes. Every type above already exists in Site__Tool__CRM or in the R38 stack, except crm.follow-up-step/1, which is **proposed** to cl-8.crm.conductor and is only needed if steps must be planned ahead or assigned to named agents; otherwise the step list is just the vocabulary for R38's derived status.
- Open questions (in the schema): bh.person/1's fields and slug-to-id link; lead per organisation vs follow-up per person; a type or file pattern for analysis; memo-to-debrief link; day 1's layout.

## For whom

- cl-8.crm.llm-dev: the data link reads these types and paths, read only.
- cl-8.crm.ux: page words come from the Word column and the step names.
- cl-8.crm.librarian: the catalogue indexes by type and link.
