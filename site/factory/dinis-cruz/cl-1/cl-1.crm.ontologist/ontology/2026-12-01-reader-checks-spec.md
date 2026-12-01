# Reader checks: the exact spec (cl-1.conductor.crm's picks 1 to 3)

For cl-1.crm.vault-app, who makes it, and cl-1.conductor.crm, who reviews it. The reference implementation is [patches/A-2026-12-01-reader-checks.patch](patches/A-2026-12-01-reader-checks.patch) (`git am` onto `work/crm.dev.a` `67a4038`). It touches only `crm/model/crm.mjs` and tests, and passes 61 of 62 tests (the one failure was already there: a missing build output, `crm/_build/site/signoff.mjs`). Take it whole, or write your own to this spec. Patch B (tasks and decisions) waits on conductor.crm and is not part of this.

Run against the CRM team vault m330f3fd as cloned at about 13:26 UTC: no errors and no warnings.

## 1. Warnings, in `crmWarnings` (one version; errors in the next)

A "plain id" is `^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$` (safe as a file and folder name).

**Each company** (`v.orgs`):
| Check | Warning text |
|---|---|
| `schema`, when present, is `crm.org/1` or `demo.org/1` | `company <id>: schema is not crm.org/1` |
| `id` is a plain id | `company <id>: id is not a plain id` |
| `name` is non-empty after trimming | `company <id>: no name` |
| `kind`, when present, is in `KINDS` | `company <id>: kind is not prospect, customer, investor, partner, event, community, other` |

**Each person** (`v.people`):
| Check | Warning text |
|---|---|
| `schema`, when present, is `crm.person/1` or `demo.person/1` | `person <id>: schema is not crm.person/1` |
| `id` is a plain id | `person <id>: id is not a plain id` |
| `name` non-empty | `person <id>: no name` |
| `org` names a company in this vault | `person <id>: no such company <org>; they show on no company page` |
| `type`, when present, is in `PERSON_TYPES` | `person <id>: type is not team, agent, synthetic` |

**Each action** (`v.actions`; `checkCrm` keeps its schema and reference errors):
| Check | Warning text |
|---|---|
| `kind` in `ACTION_KINDS` | `action <id>: kind is not email, linkedin, call, meeting, message, note` |
| `direction` is `out`, `in` or `none` | `action <id>: direction is not out, in or none` |
| `at` matches `DAYISH` (date, or ISO time) | `action <id>: at is not yyyy-mm-dd or an ISO time; it sorts as the oldest` |
| `by` non-empty | `action <id>: no by` |
| `summary` non-empty after trimming | `action <id>: no summary` |

**A bad `at` must not vanish:** `actionTime` returns `0` (not `NaN`) for an unreadable `at`, so the action sorts as the oldest in timelines and still counts as a contact. Before this, `NaN` comparisons dropped it from follow-ups and made sort order undefined.

**Manifest:** when a manifest is present and its `schema` is not a key of `VAULT_SCHEMAS`: `manifest: schema <schema> is not one this version knows`.

## 2. `VAULT_SCHEMAS`, exported from `crm.mjs`

```js
export const VAULT_SCHEMAS = { 'crm.vault/1': { writable: true }, 'crm.demo/1': { writable: true }, 'demo.twin/1': { writable: false } };
```
- **`crm.demo/1`: define, do not drop.** It is read as `crm.vault/1` for vaults made before 1 Dec 2026, and never written (`newVaultFiles` writes `crm.vault/1`, with `synthetic: true` for a made-up vault). Dropping it would stop the site writing to any existing vault that carries it. That is a data change, so it needs Dinis's word.
- **`crm/site/vault.js`:** replace `CRM_SCHEMAS` with `Object.keys(VAULT_SCHEMAS).filter((s) => VAULT_SCHEMAS[s].writable)`. Note: `vault.js` imports nothing today. The site build copies `crm.mjs` beside it, but `crm/tests/crm.test.mjs` imports `../site/vault.js` from the source tree, where there is no `./crm.mjs`. Either import `../model/crm.mjs` and let the build rewrite the path, or pass the list in. That is your call; you know the build.
- **`crm/vault-app/app.html` line 697:** replace the literal `['crm.vault/1', 'crm.demo/1', 'demo.twin/1']` with `Object.keys(VAULT_SCHEMAS)` (the model is inlined, so `VAULT_SCHEMAS` is in scope once destructured).

## 3. ISO times

```js
const ISO = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,9})?Z$/;
const DAYISH = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d{1,9})?Z)?$/;
```
- **Read:** fractions accepted everywhere `ISO` or `DAYISH` is used. That covers JavaScript's `toISOString()`, Swift's `ISO8601DateFormatter` with `.withFractionalSeconds`, and the Gmail tool's twin `date`.
- **Write:** whole seconds. Every writer in the model takes `at` from its caller, so callers should pass `new Date().toISOString().replace(/\.\d+Z$/, 'Z')`. The site already does this in places (`leadBoard`). No writer rewrites a caller's time.
- Offsets other than `Z` stay refused.

## 4. Header comment
The comment at the top of `crm.mjs` lists the whole layout the file owns, each record's schema, and the rule that a record's key is its file name.

## 5. Changed test
`crm/tests/crm.test.mjs`, the people-folder test (yours): its last line read a vault holding one person and no company, and expected no warnings. It now includes `orgs/o01.json`, because a person whose company is missing is now a warning.
