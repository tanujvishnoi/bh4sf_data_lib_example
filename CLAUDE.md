# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this project is

A teaching/demo project for **Session 4 — How to use `bh-sf-test-automation`**. The specs exercise *only* the data layer of the `bh-sf-test-automation` framework (`Connector`, `DataContext`, `Query`, date helpers) to do Salesforce CRUD. There is **no UI automation** — no UTAM, no page objects, no `browser.*` calls. The WebdriverIO + Jasmine + TypeScript shell exists only so the layout matches the real `talent-rover-sfdx/e2e-tests` repo trainees graduate to.

## Commands

```bash
npm install          # pulls bh-sf-test-automation from a private GitHub repo (see Prerequisites)
npm run wdio         # run all specs
npm run wdio:01      # run a single spec by number (01–05)
npm run wdio:spec ./specs/02-data-context-crud.spec.ts   # run any spec by path
```

`specs/04-date-helpers.spec.ts` does **no org I/O** — run `npm run wdio:04` to verify the install + WDIO pipeline without needing an authenticated org.

## Prerequisites for running specs

- Node 20+, and Google Chrome installed (WDIO boots a headless chromedriver session even though no spec uses the browser).
- An authenticated default Salesforce org via the SF CLI: `sf org login web --set-default`. Specs 01, 02, 03, 05 hit this org; 04 does not.
- Access to the private `talent-rover/bh-sf-test-automation` repo (the dep is `github:talent-rover/bh-sf-test-automation#v0.7.0`) — a GitHub PAT in `~/.npmrc` or `gh auth login` is required for `npm install` to succeed.

## Architecture

Three layers, all from the `bh-sf-test-automation` package:

- **`Connector`** — singleton handle to the org. `await Connector.getInstance()` authenticates against the default SFDX org and is safe to call repeatedly (same user → same instance). Exposes `userInfo`, `getLoginURL()`, date helpers, and `newDataContext()`.
- **`DataContext`** — the CRUD workhorse, created via `connector.newDataContext()`. Every record inserted through a context is *tracked*, so `destroyAll()` deletes exactly what that context created. Methods: `insert(Type, {...})`, `insertAll(Type, [...])`, `retrieve(Type, id)`, `update(record, {...})`, `destroyAll()`, `query(Type)`.
- **Query builder** — `data.query(Type).where({...}).orderBy({...}).limit(n).execute()`. No raw SOQL; conditions use MongoDB-style operators (`$like`, `$in`, `$gt`, `$gte`, `$or`).

**Domain classes** (`domain/*.ts`) are typed `SObject` subclasses that live in *this* project, not the framework. Each declares only the fields its tests need and forwards a `Template<T>` to `setFrom()` in the constructor. Add new ones the same way. Note specs import them with a `.js` extension (`'../domain/account.js'`) — required because the project is ESM (`"type": "module"`).

### The cleanup pattern (most important convention)

`specs/05-suite-vs-test-context.spec.ts` demonstrates the parent/child context pattern used throughout `talent-rover-sfdx`:

- `beforeAll`: `suiteData = connector.newDataContext()` + insert shared fixtures.
- `beforeEach`: `testData = suiteData.newChildContext()` for per-test records.
- `afterEach`: `testData.destroyAll()` wipes per-test records; shared fixtures survive.
- `afterAll`: `suiteData.destroyAll()` wipes the shared fixtures.

This keeps tests isolated and leaves the org with zero leftover data. Any new spec that writes records must clean up after itself this way.

## Assertions

The framework is the **data layer only** — it ships **no assertion helpers or custom matchers** (its public API is just `Connector`, `DataContext`, the query builder, and the date classes). Verify results with **plain Jasmine** `expect(...)`. Don't go looking for framework-specific matchers; there are none.

```ts
// Truthiness
expect(account.Id).toBeTruthy();
expect(deleted).toBeFalsy();
expect(contact.Title).toBeDefined();

// Equality — toBe is strict (===), toEqual is deep
expect(contact.AccountId).toBe(account.Id);          // primitive / reference
expect(reloaded).toEqual(jasmine.objectContaining({ // partial object match
    LastName: 'Demo-Adams'
}));

// Arrays
expect(results.length).toBe(3);
expect(results.map(c => c.FirstName).sort()).toEqual(['Alice', 'Bob']);
expect(results).toContain(jasmine.objectContaining({ LastName: 'Demo-Brown' }));

// withContext — attach a message so a failure tells you WHICH record/case broke
expect(results.length).withContext('seeded 3 contacts under the account').toBe(3);
expect(contact.AccountId).withContext(`contact ${contact.Id} should link to account`).toBe(account.Id);
```

Prefer `.withContext('...')` on assertions inside loops or when several `expect`s in a test could fail for different reasons — the message is printed on failure and saves debugging time.

## Conventions

- Specs are small and self-contained (~30–50 lines), one framework concept each.
- Use `@faker-js/faker` for record field values to avoid collisions across runs.
- The framework's public API surface is `bh-sf-test-automation/src/index.ts` — check there before assuming a method exists.

## Slides

`slides/Session4-bh-sf-test-framework.pptx` is generated by `py slides/build-deck.py` (needs `py -m pip install python-pptx`).
