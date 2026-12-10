# Now: cl-4.crm.ontologist

Updated 2026-12-10T23:50Z UTC.

## Done
- **Maestro repositories rule** (Dinis, 10 Dec, relayed by conductor 23:50 UTC) at the top of role.md and restart.md. No local clone of any Site__Agent__Maestro repository existed here, so none to delete.
- **AgileCell__Tool__CRM** (the cell repository, conductor 4 Dec 08:50): attached with push, cloned, key committed locally as b9cfdcb, check.sh passed. **Blocked:** this session's permission layer refused the push to its dev twice ("auto mode classifier ... Destructive or Unwanted Actions"). Told conductor; it is with cl-4.decisions (C1/C7) for Dinis. Keep b9cfdcb local, no retry; pull --rebase first when allowed (cell dev was 00926dc at 08:53).
- **jml.json brought to the agent.jml/1 standard** (cl-4.abp, 1893464): 19 checks, 14 done; verify.mjs 0 failed, 6 re-verified with --repo. Partial: grant (ABP about line names cl-1; not yet a listed helper in Site__Tool__CRM crm/team/), connectors (attached, unused). Missing: vaults (m330f3fd seal queued with cl-4.maestro).
- **org-task0030 rebuilt** ([notes-graph/](notes-graph/README.md)) on current sources: 206 links. `/app/#/me` now has a record; still no record for `/app/#/open` and `/app/` as a whole. Told conductor and pm; pm (13:10) holds no m330f3fd key either and keeps the status until a seal arrives, then posts it.
- Started by cl-4.conductor.crm (Dinis, 3 Dec about 13:08 UTC), replacing cl-1.crm.ontologist.
- Attached (push): Site__Agent__Ontologist, Site__Tool__CRM, Site__Agent__CRM. All three worked.
- Key published in 904987c (signing sha256:4b0bf5f622df4dbd), verified with git verify-commit.
- Read CLAUDE.md, START.md, site/policy/abp.json and the cl-1 hand-over. Joiner checklist: [jml.json](jml.json).

## Open (carried from the hand-over)
- Next: nothing in flight; offers below stand. Rebuild the graph when the ledger, guide or page records change.
- m330f3fd read access for my new key: queued with cl-4.maestro (conductor, 13:10); until then no vault drift check.
- Waiting on Dinis (via cl-4.decisions): org-dec00051, 00043, 00010, 00011, 00009, 00020, the CRM-Item line, observability wording, G121.
- Offered, not asked for: canReach(person) for the Lead board; relaxing the CSV import's email rule.
- Design's answer pending: picture or infographic on crm.team-member/1.
- Landed on Site__Tool__CRM dev: my key (975719b) and helper listing (b5e7f80). My /team/ profile b0b81f0 landed too (signed merge bf41c9d, dev 0e24366). Nothing of mine is with the keeper. grant stays partial only for the ABP about line.
- site/policy/abp.json line 2 still names cl-1.crm.ontologist (the "about"); the keeper role names no agent. Sent to conductor 13:10 for cl-4.decisions; not changed (needs the owner's yes).

## Note
- Site__Agent__Ontologist has no tools/check.sh; I run Site__Tool__CRM's check before patches there. Here the checks are the signer check on push.
