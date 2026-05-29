# bh-sf-training-demo

Hands-on demo for **Session 4 — How to use `bh-sf-test-framework`** of the
*Getting started with UTAM Automation* training programme.

## What this project is

A small **WebdriverIO + Jasmine + TypeScript** project whose specs use only
the `bh-sf-test-automation` library to read and write Salesforce records.
There is **no UI automation** here — no UTAM, no page objects, no `browser.*`
calls. The WDIO shell is included only so the project layout matches the real
`talent-rover-sfdx/e2e-tests` repo you will work in later.

Each spec is small (~30-50 lines) and demonstrates one piece of the framework.

| Spec | What it shows |
| --- | --- |
| `specs/01-hello-connector.spec.ts` | `Connector.getInstance()`, user info, login URL |
| `specs/02-data-context-crud.spec.ts` | Insert an Account + a Contact, retrieve, update, `destroyAll()` |
| `specs/03-query-builder.spec.ts` | `.query().where({...}).orderBy(...).execute()` — `$like`, `$in`, `$gt` |
| `specs/04-date-helpers.spec.ts` | `SFDate`, `SFDateTime`, `connector.today().addMonths(n)` (no org needed) |
| `specs/05-suite-vs-test-context.spec.ts` | `suiteData` (beforeAll) + `testData = suiteData.newChildContext()` (beforeEach) pattern |

## Prerequisites

1. **Node.js 20+** and **npm 9+**.
2. **Google Chrome** installed locally (WDIO uses chromedriver to boot a headless
   browser session — none of our specs use it, but WDIO requires one).
3. An **authenticated Salesforce org** (scratch org or sandbox), set as your
   default in the Salesforce CLI:
   ```bash
   sf org login web --set-default
   sf org list
   ```
4. Access to the private `talent-rover/bh-sf-test-automation` GitHub repo
   (configure a personal access token in `~/.npmrc` or use `gh auth login`
   so `npm install` can pull it).

## Install

```bash
npm install
```

## Run

```bash
# Run all 5 specs
npm run wdio

# Run a single spec
npm run wdio:01
npm run wdio:02
npm run wdio:03
npm run wdio:04
npm run wdio:05

# Or any spec by path
npm run wdio:spec ./specs/02-data-context-crud.spec.ts
```

> **Tip — `04-date-helpers` works offline.** It does no org I/O, so it's the
> fastest way to confirm your install + WDIO pipeline are healthy.

## Hands-on exercise (during the session)

After we walk through specs 01-05 together, you will write a **6th spec**:

> Create 3 contacts under one account, query them back ordered by `LastName`,
> assert there are exactly 3, then clean up so the org has no leftover data.

Use specs `02` and `05` as your reference.

## Where the framework lives

- Public API surface: `bh-sf-test-automation/src/index.ts`
- Real-world examples in TR:
  - `talent-rover-sfdx/e2e-tests/specs/global/ats/discrete/addingCurrencyField.sanity.spec.ts`
    — best CRUD + suiteData/testData example
  - `talent-rover-sfdx/e2e-tests/utils/connectorUtils.ts` — `$like` / `$in` query helpers

## Related slides

Session 4 — *bh-sf-test-framework* deck (Google Slides):

https://docs.google.com/presentation/d/1qkL62xMe1RiD6iE08sNEMPlV1tOklA2X/edit?slide=id.p1#slide=id.p1
