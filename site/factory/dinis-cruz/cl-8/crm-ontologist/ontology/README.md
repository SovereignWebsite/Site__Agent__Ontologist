# The follow-up ontology, in one page (crm.follow-up-ontology/1, draft 0.4.5)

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
| memo | what Dinis said or gave, as given: a span of the day's source file | days/&lt;date&gt;/sources/ | bh.person/1 source (file, lines) |
| debrief | the mini debrief from the memo: the whole notes.md, one per person per day | people/&lt;slug&gt;/notes.md | markdown, never edited by the page |
| analysis | research on a person, organisation or topic | people/&lt;slug&gt;/ | none yet (a gap) |
| material | an infographic, deck or page made for a person | crm/materials/&lt;event&gt;/&lt;slug&gt;/&lt;id&gt;.json | crm.material-request/1 (R38) |
| article | a public link proposed for the follow-up | people/&lt;slug&gt;/ | R38-5 |
| draft | a message waiting for Dinis, by channel (email, LinkedIn) | draft*.md, linkedin*.md, email-*.md | markdown; outbox sign-off |
| action | something done with a contact, logged | crm/actions/&lt;id&gt;.json | crm.action/1 |
| addition | what Dinis (or a named agent) adds later | people/&lt;slug&gt;/added/&lt;UTC&gt;.json | proposed bh.addition/1 |
| finding | one researcher's result, with its sources | people/&lt;slug&gt;/research/&lt;n&gt;.json | bh.finding/1 (researcher's) |
| research ask | a question for the researcher, answered by findings | research/asks/&lt;UTC&gt;.json, reply beside it | bh.research-ask/1 |
| plan | an internal plan for a next step with a person (an experience to offer, a joint offer's workflow) | experience.md, workflow-&lt;topic&gt;.md | markdown |
| flow step | one step of a person's follow-up | derived today | proposed crm.follow-up-step/1 |

An infographic is a material of kind infographic, not its own type. Day 1's carousels (card.json rendered into carousel/) are materials made before R38. The memo's span is in one of three forms today (source.lines, a bracket in source.file, or none); source.span (optional, agreed) puts it in one place; readers accept all three forms. **"Event" means a gathering**: crm.event/1 already names the page's observability record, so the follow-up's event is crm.gathering/1, as R38 chose.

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

## The day record, as found (vault lw6wfak9, shapes only)

57 day records over three days (31, 18, 8), all bh.person/1. Always present: schema, id, day, name, role, org, source.file, known_to_dinis, status, notes (role and org may be null). The folder slug is the link: id is always "person:&lt;slug&gt;" and the shared crm.person/1 id is the slug (54 of 57). org is a name, not an org id, so the org and its lead are reached through the shared person. status is free text (about 20 values), so a fixed status_state sits beside it (agreed by the conductor, 15:17 UTC): new, captured, met, drafted, approved, sent, replied, agreed, on-hold, handed-over.

## What is proposed, and what is not

- Nothing existing changes. Every type above already exists in Site__Tool__CRM or in the R38 stack, except crm.follow-up-step/1, which is **proposed** to cl-8.crm.conductor and is only needed if steps must be planned ahead or assigned to named agents; otherwise the step list is just the vocabulary for R38's derived status.
- Paths for addition, finding and research ask: the ux and researcher shape is the accepted proposal (conductor, 15:18 UTC); nothing is written until Dinis says yes, then only by cl-8.crm.blackhat-eu as single writer. Steps are derived for now (conductor, 15:15 UTC); crm.follow-up-step/1 is parked.
Open: files for findings and research asks; how an addition by Dinis is marked; lead per organisation vs follow-up per person.

## For whom

- cl-8.crm.llm-dev: the data link reads these types and paths, read only.
- cl-8.crm.ux: page words come from the Word column and the step names.
- cl-8.crm.librarian: the catalogue indexes by type and link.
