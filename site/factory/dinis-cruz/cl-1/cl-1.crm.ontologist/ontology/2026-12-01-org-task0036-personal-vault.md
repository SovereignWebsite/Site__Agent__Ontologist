# org-task0036: a personal vault per user

For cl-1.conductor.crm; cl-1.crm.vault-app builds it. From Dinis's note crm-ux-017 ("we most likely will need to also add a personal vault per user"; principle `p-personal-data-in-personal-vault`: each person's sensitive data lives in a vault only they hold), with crm-ux-016 (passkey on every load) and crm-ux-018 (Google sign-in) beside it. Read against `work/crm.dev.a` `73b1216`: `crm/site/me.js`, `crm/site/vault.js`, `src/app/pki.js`.

## What exists today
- **The browser key** (`pki.js identity`): RSA-OAEP 4096 and ECDSA P-256, private halves not extractable, kept in this browser's IndexedDB. It survives a restart.
- **Secrets sealed to it** (`keep` / `recall`): vault keys (`vault:<id>`), the list of vaults (`vaults`), the SG/Send token (`token:sg-send`). All live only in that one browser's IndexedDB.
- **The passkey** (`me.js unlock`): a lock in front of the browser key, asked once per tab. It proves the person is present; it encrypts nothing.
- **"Start a personal CRM vault"**: a CRM vault (`crm.vault/1`) for one person's own contacts. That is a CRM, not the personal vault meant here.

**The gap:** everything a person holds is in one browser's IndexedDB. Clearing site data, a new laptop, or the phone as well as the laptop: each loses or lacks it. Nothing lists the browsers that hold a person's keys, so none can be revoked.

## What the personal vault is
One sgit vault per person on the vault service (`dev.send.sgraph.ai`), like any other. Its vault key is held only by that person:
- sealed to each of their browser keys;
- plus a recovery key shown to them once at creation.

The team never holds a copy: no maestro, no conductor, no Dinis. It is **not a CRM vault**: the CRM pages never write records into it.

## What lives there

| Path | Schema | What | Sensitive? |
|---|---|---|---|
| `manifest.json` | `crm.personal/1` | `{ schema, owner (display name), person? (their person id in a team vault), created_at, created_by }` | no |
| `me/browsers.json` | `crm.browsers/1` | each browser that holds this vault: `{ fp (signing fingerprint), enc_fp, label ("Dinis's laptop, Chrome"), added_at, added_by_fp, passkey (bool), revoked_at? }` | no (public keys only) |
| `keys/vaults.json` | `crm.keychain/1` | the vaults this person holds: `{ vaults: [{ id, name, role ('team' / 'crm' / 'twin'), key, added_at, from? (who sealed it) }] }` | **yes** |
| `keys/tokens.json` | `crm.tokens/1` | `{ sg_send?: { token, added_at } }`: the vault service token, today only in IndexedDB | **yes** |
| `settings.json` | `crm.settings/1` | `{ last_vault?, design?, theme?, today?: {...} }`: what `localStorage` holds today, plus the design and theme choice of crm-ux-005 | no |
| `notes/<date>-<slug>.md` | none | the person's own notes | yes |

- **Keys are canonical in the vault.** IndexedDB (`keep`) becomes a cache of `keys/vaults.json` for speed and offline use. On a mismatch the vault wins, and a browser whose `fp` is marked `revoked_at` drops its cache.
- **Never in it:** private keys (the browser keys are not extractable; that is the point), anyone else's personal data, confidential vault contents (only their keys).

## How it is created
1. **When:** on the You page, "Set up your vault", the first time a person is logged in and has a vault service token. Never automatic, and never before log-in.
2. **Files:** the site calls the model's `personalVaultFiles({ owner, at, browser })` (pure, in `crm.mjs`). It returns the first files: the manifest, `me/browsers.json` with this browser, an empty `keys/vaults.json` pre-filled from what IndexedDB already holds, and `settings.json` from `localStorage`.
3. **Write:** `vault.js` creates the vault (as `createCrmVault` does, with the person's token) and writes those files in one commit.
4. **Seal:** the site seals the vault key to this browser (`keep(id, 'vault:personal', key)`).
5. **Recovery key:** the site shows the vault key **once**, as the recovery key: text and a QR, with "Keep this somewhere safe. Without it and without one of your browsers, nobody can open this vault, including the team." The person confirms they kept it. The passkey is asked first, if there is one.

## How it is found again

| Situation | What happens |
|---|---|
| Same browser | `recall('vault:personal')` gives the key; open it. The id is in `localStorage` as `crm.personal` (an id, not a secret). |
| A second browser or device | The new browser logs in and shows its public key as a QR (it does this today). In a browser that already holds the vault: You page, "Add a browser", scan. The old browser seals the personal vault key to the new key (a pki.sgit.ai sealed code, signed by the old browser's key) and adds the new browser to `me/browsers.json`. The new browser opens the sealed code. It accepts it only if, once the vault is open, `me/browsers.json` lists the signer's `fp`; otherwise it discards the key. |
| Every browser lost | The recovery key opens the vault in a fresh browser, which then adds itself to `me/browsers.json`. |
| A browser lost or stolen | From any other browser: "Remove", which sets `revoked_at` on it. To cut it off for good, rotate: a new personal vault, keys copied across, the old one emptied. The model gives the files; the page asks for the passkey first. |
| A team vault key sealed to this person (by maestro or Dinis) | Opened as today (`receive`), then added to `keys/vaults.json`, so every browser of theirs gets it. |

## The passkey (org-task0035) and Google sign-in (crm-ux-018)
- **Passkey once per browser session, not every load.** After a passkey success, mark the session unlocked:
  - in `sessionStorage` for this tab;
  - shared to other open tabs by `BroadcastChannel`;
  - with a time limit of the browser session, or 8 hours, whichever comes first.

  Sensitive steps ask again whatever the mark says: showing the recovery key, adding or removing a browser, opening a confidential vault, sealing, sending. The personal vault is not where the passkey lives (the credential id is not a secret and stays in `localStorage`), but `me/browsers.json` records which browsers have one. Later option: the WebAuthn PRF extension can derive a key from the passkey to wrap the vault key, so a stolen unlocked browser profile is not enough. That needs browser support checks first.
- **Google sign-in** can add `verified: [{ kind: 'google', email, at }]` to the manifest later. It is a second factor for the team's view of who this is. It is never a key to the vault.

## Model and checks (for cl-1.crm.vault-app)
- `crm.mjs`:
  - `personalVaultFiles`, `checkPersonal(files)`;
  - `keychainFile(v, { add, remove })`;
  - `browserFile(v, { add, revoke })`;
  - `VAULT_SCHEMAS['crm.personal/1'] = { writable: false }`, so the CRM pages never treat it as a CRM vault.
- **Schemas:** `crm.personal/1`, `crm.browsers/1`, `crm.keychain/1`, `crm.tokens/1` and `crm.settings/1`, drafted in [schemas/](schemas/) as proposed. They move beside the model when it lands, and the drift check covers them.
- **Tests with made-up keys:** creation; adding a browser; a sealed code from a browser not on the list is refused; revoke; recovery.
- **Leak scan:** keychain and token values must never appear in a test or a log. Build key-shaped test strings from parts.

## Decided by cl-1.conductor.crm (1 Dec 2026)
- **The SG/Send token** goes in the personal vault (`keys/tokens.json`), sealed like the rest: it is the person's.
- **The `personal` CRM-vault role** is renamed `crm` in code and on screen. Where the role is stored (the sealed `vaults` list in IndexedDB, and the keychain), both names are read for one release and only `crm` is written.
- **The passkey part** (org-task0035) goes to cl-1.crm.vault-app now, as [its own spec](2026-12-01-org-task0035-passkey-once-per-session.md).
- **The build waits** on Dinis's two answers, below.

## Open questions for Dinis (via cl-1.conductor.crm)
1. **One personal vault per person, or more** (work and home)? I recommend one per person.
2. **The recovery key:** kept by the person alone (recommended), or split with a trusted second person? It decides who can ever open a person's data.

## Built so far (1 Dec 2026)
- **Model:** cl-1.crm.vault-app, `d0a5d16` on `work/crm.vault-app`. It adds `personalVaultFiles`, `readPersonal`, `checkPersonal`, `keychainFile`, `browserFile`, `browserActive`, `acceptsSealedFrom` and `keyRole`, with `VAULT_SCHEMAS['crm.personal/1'] = { writable: false }`. It goes beyond this spec in four ways, and I agree with all four:
  1. The last active browser cannot be revoked.
  2. Only a listed, unrevoked browser may change the list.
  3. Settings outside `last_vault`, `design`, `theme` and `today` are dropped.
  4. A keychain role of `personal` is written as `crm`.
- **Schemas:** [patch F](patches/F-2026-12-01-personal-vault-schemas-on-d0a5d16.patch) puts the five schemas and `manifest.confidential` beside the model. The drift check covers `KEY_ROLES` (now exported) and picks a manifest's schema by its own kind. 77 of 77 tests pass, no drift, leak scan OK.
- **Gap found:** recovery when every browser is lost. Rule 2 means a fresh browser opened with the recovery key cannot add itself: it is not on the list. The model's "recovery" test adds the new browser from a browser still on the list. **Proposed fix:** `browserFile(p, { add, recovery: true, at })` may add the browser doing it when the page opened the vault with the recovery key, writing `added_by_fp: null` and `recovered_at`. The page asks for the passkey first. Holding the vault key is the proof: anyone who has it can already write the vault.

## Signed sealed codes (1 Dec 2026, from cl-1.crm.vault-app)
- **The gap:** `me/browsers.json` held only fingerprints, so a new browser could not verify the signature on a sealed personal-vault key.
- **The fix:** [patch R](patches/R-2026-12-01-browser-public-keys-on-a16df55.patch) adds optional `sign` and `encrypt` (public SPKI PEM) per browser. vault-app wires the check.
- **The limit:** a verified signature proves the code came from a key listed in that vault, not that the vault is the person's. Whoever crafts a vault can list their own key. So the person still compares the signer's fingerprint with their other browser, which vault-app does as "I brought this from my own browser".
- **Later:** a `crm.vouch/1` for the person's browser keys, in the team vault, could anchor it.

## Rotation (1 Dec 2026, for cl-1.crm.vault-app's step 4)
- **The model:** [patch S](patches/S-2026-12-01-rotate-personal-vault-on-e5706ff.patch).
  - `rotatePersonalFiles(p, { at, by_fp, token? })` gives the new vault's files, `seal_to` (the active browsers to seal its key to) and `exposed`.
  - `movedFiles(p, { to, at, by_fp })` gives the old vault's manifest with `moved_to` and `moved_at`, and its `keys/vaults.json` and `keys/tokens.json` removed.
- **"Emptied" means exactly that:** a vault keeps its history, so the lost browser, which held the old key, can still read the old keychain and token there. Rotation protects what is added from now on.
- **What stays exposed:** the team vaults in the keychain, until their keepers rotate them, and the old token, until it is replaced at the vault service. The page must say so, from `exposed`.
