# org-task0035: the passkey once per browser session, not on every load

For cl-1.crm.vault-app, who builds it, and cl-1.conductor.crm. From Dinis's note crm-ux-016: "we can't ask for the passkey on all loads". The ledger's principle: ask for proof in proportion to the risk, once per session or at a sensitive step, never on every page load. Read against `work/crm.dev.a` (`73b1216` and later): `crm/site/me.js`, `crm/site/app.js`. This part does not wait on the personal vault.

## Why it asks on every load today
- `me.js` keeps `let unlocked = false` in the module. A page load is a new module, so `unlocked` starts false every time.
- At load, `app.js` (around line 996) reopens the last vault: `ME.vaultKey(last)` calls `unlock()`, which calls `navigator.credentials.get`, then `ME.savedToken()` does the same. So the passkey prompt comes on every load, on top of "Opening CRM team..." with Today stuck on "Loading...". That is what Dinis's screenshot shows.
- The passkey is a presence check, not a key (`me.js` says so): `recall` does not need it to decrypt. So remembering "this session already proved presence" removes no cryptographic protection. It keeps the same check, asked less often.

## The rule
Two levels of ask:

| Level | When the passkey is asked | Calls |
|---|---|---|
| **session** | Once per browser session, then remembered across loads and tabs for at most 8 hours | opening a vault the person holds (`vaultKey`), the saved token (`savedToken`), opening a sealed code (`receive`) |
| **step** | Every time, whatever the session says | signing a key record (`signKeyRecord`), approving a draft for sending (`approveDraft`), answering a decision (`answerDecision`); later, showing a recovery key, adding or removing a browser, opening a confidential vault |

There is no passkey on the device (`hasPasskey()` false)? Then nothing changes: the browser key stands alone, as today.

## How "session" is remembered
- On a successful passkey at either level, write `crm.unlocked = { until }` to `sessionStorage`, where `until = now + 8 h`. Holding no secret, it is a time only. `sessionStorage` survives reloads in the same tab and is cleared when the tab closes.
- **Other tabs:** a `BroadcastChannel('crm.unlock')`.
  - A tab that unlocks posts `{ until }`.
  - A new tab with nothing in `sessionStorage` posts `ask` and waits up to 300 ms. An unlocked tab answers `{ until }`, and the new tab copies it.
  - So the session lasts while any tab of the site is open. With every tab closed, the next visit asks once.
- **Log out** posts `lock`. Every tab clears `crm.unlocked`.
- `unlock({ level = 'session' })`:
  - At `session`: if `crm.unlocked.until > now`, return without asking.
  - At `step`: ask every time, then refresh `until`.

## Load order (the "Loading..." part of the note)
The prompt must not block the first screen. At load:
1. Draw the page shell and anything not secret first: the last vault's name from the sealed list is fine, because the list needs no passkey. `vaults()` only calls `recall`.
2. If the session is unlocked, open the last vault at once.
3. If not, show the page with a clear "Unlock to open CRM team" button and ask for the passkey on that press, not by itself. (Browsers often refuse WebAuthn without a user gesture anyway; asking on a press avoids that failure.)
4. Never stack two prompts. `vaultKey` and `savedToken` at load share the one unlock.

## Changes (for whoever writes it)
- `me.js`:
  - `unlock({ level })` as above, with the `sessionStorage` and `BroadcastChannel` handling.
  - `vaultKey`, `savedToken` and `receive` use `level: 'session'`; `signKeyRecord`, `approveDraft` and `answerDecision` use `level: 'step'`.
  - `logOut` posts `lock`.
  - `isUnlocked()` for the page.
- `app.js`: the load path at about line 996 uses `isUnlocked()`. When it is false, it shows the button (step 3) instead of calling `vaultKey` straight away.
- **Tests** (browser, demo only):
  - one prompt across two reloads in a tab;
  - a second tab opened within the session does not prompt;
  - a step-level action prompts even when unlocked;
  - after log out, the next open prompts;
  - with no passkey, there are no prompts and nothing changes.

  Fake the WebAuthn call in the test page and count the calls.

## Words on screen (glossary)
- **"Unlock"**: the button that asks for the passkey.
- **"Unlocked until 21:40"**: optional, on the You page.
- **"Confirm it's you"**: the prompt at a step-level action.
