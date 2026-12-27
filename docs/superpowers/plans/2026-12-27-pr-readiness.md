# PR requirements check Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Executed natively, in this session.

**Goal:** For permanent residence, show every condition that matters for the planned filing date with an honest status.

**Architecture:** A pure function in `src/domain/requirements.js` decides statuses; `components/Requirements.jsx` asks
and shows; text lives in `src/i18n`.

**Spec:** `docs/superpowers/specs/2026-12-27-japan-pr-guide-pr-readiness-design.md`

## Global Constraints

- No storage; vi, en and zh with identical keys; controls at least 44px high; no horizontal scroll from 320px.
- No new dependencies. Never say or imply an application will be approved. No invented income or pension thresholds.
- Before/after comparison is **not** in this plan: whether non-income rules follow the filing date or the decision date is unconfirmed.

## Review Focus

- Filing before 2027-04-01: new items must be marked "from 1 Apr 2027", never hidden.
- Nothing answered: items read "not answered", not "missing".
- Points short today but the past check complete: points item is "missing".
- "Clear and start over" also clears these answers.
- Changing language keeps the answers.

### Task 1: Rules

**Files:** Create `src/domain/requirements.js`, `src/domain/requirements.test.js`.

**Produces:** `EMPTY_FACTS`; `requirementsFor({ filing, points, japanese, facts })` returning
`{ id, status, from, source, checked, note }[]` in the order points, duties, notices, household, pension, japanese,
knowledge, children, absence, card. `status`: `ok | missing | self | exempt | na | unanswered`.
`points`: `ok | missing | unanswered`.

- [ ] Write tests (statuses per the spec table, 2027-03-31 against 2027-04-01), run, see them fail
- [ ] Implement, run, see them pass

### Task 2: Interface

**Files:** Create `src/components/Requirements.jsx`; modify `components/Prepare.jsx`, `App.jsx`, `domain/papers.js`
(`NEEDS.pr` empty), `i18n/{vi,en,zh}.js` (`check` block; correct `news.income`), `domain/policy.js` (income `checked`),
`styles.css`, `App.test.jsx`.

- [ ] Write UI tests for the Review Focus lines, see them fail
- [ ] Implement, `npm test` passes

### Task 3: Release

- [ ] Add `docs` to `_config.yml` `exclude`
- [ ] `npm run release:pages`, then at the root `node scripts/sync-shell.mjs && npm test`
- [ ] Check the page in a browser: light, dark, 360px, print sheet
