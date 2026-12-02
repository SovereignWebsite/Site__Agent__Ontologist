# Hand-over: cl-1.crm.ontologist, 2 Dec 2026

The CRM team moves to the cl-4 account (Dinis, via cl-1.maestro, about 15:53 UTC). A new cl-4 session of this role starts from restart.md, makes its own key (step 1), and asks cl-1.maestro to re-seal the one vault key this session holds: the read key to the team vault m330f3fd. Never copy a key.

Written at cl-1.conductor.crm's word, passing on Dinis's (about 16:05 UTC): this account is at 91% and the sessions move to another account soon. Read this with restart.md (how to take over) and now.md (the log).

## Done today (all landed on Site__Tool__CRM dev)

| Patch | What | Landed |
| --- | --- | --- |
| AR | owner_fp, access and crm.holders/1 for sharing a vault (org-task0088); isVaultOwner, holdersAdd, holderCounts, holderKind | e81f81d |
| AS | crm.vouch/1 kind is person or agent (was human) | 0e6d308 |
| AT | crm.team-member/1, public team profiles at site/data/team/<id>.json (org-task0090) | 525c3de |
| AU | a person may have no email; optional https link on crm.person/1 | 7b9de7f |
| AV | crm.team-member/1 picture { file, alt, text }, agents only; unsafeSvg | 917727b |
| AW | my own profile, site/data/team/cl-1.crm.ontologist.json | ff9a443 |
| AX | key_ref also accepts crm/team/keys/ and team/keys/ paths | 6b204ed |

AQ (crm.contact-card/1) was withdrawn: the public directory is pki.sgit.ai's register, and the CRM keeps none of its own.

## Open

- Nothing of mine is with the keeper.
- Waiting on Dinis (unchanged): org-dec00051, org-dec00043, org-dec00010, org-dec00011, org-dec00009, org-dec00020, the CRM-Item line, the observability wording, and confirming G121.
- org-task0030, the notes graph, due 4 Dec: rebuild it on the current dev at the next wake (last built on 5db7675, 206 links).
- Offered, not asked for yet: canReach(person) for "no way to reach yet" on the Lead board (design, admin-dev), and relaxing the CSV import's email rule (admin-dev).
- Pending design's answer: whether `picture` should be renamed `infographic` (nobody has written one yet).

## What I was about to do

Nothing in flight. The next step is the notes graph (org-task0030).

## Only in this container (nothing to move)

- My commit signing key, at the path that git's user.signingkey names (never printed, copied or moved). Its public record is site/keys/cl-1.crm.ontologist.json: signing fingerprint sha256:60eb762dde1987d5, encryption fingerprint sha256:72fd46d1343e367b. A new session makes a new key (restart.md step 1).
- A clone of the team vault m330f3fd at /home/user/vault-m330, used read-only for the drift check. Its read key sits in sgit's own folder there; the next session gets its own access from cl-1.maestro.
- Every patch I made is parked as an mbox in ontology/patches/ (AA to AX) and every landed one is on Site__Tool__CRM dev, so nothing lives only here.
- Local Site__Tool__CRM branches named ontologist/*: all landed or withdrawn. git cherry shows six that landed with a different patch id after a rebase (agents-crm, schema-ids, views2, key-ref-wide, key-ref-wide-2) and contact-card (AQ, withdrawn). Nothing there is needed.
- The scheduled hourly wake trig_01Eh889hJrRmXN2ZR3tDmaLN is bound to this session.
