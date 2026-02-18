# Feature Spec: Follow-up UX and Output Naming (2026-02-18)

## 1. Scope

- Hide connection success banner automatically; keep error banner persistent.
- Show newest queue rows first (top) in Queue Status table.
- Make output text filenames unique with timestamp suffix to reduce collisions.

## 2. Behavior Definition

### 2.1 Connection Banner

- Error result:
  - Banner remains visible.
  - Error styling remains active.
- Success result:
  - Banner appears briefly for confirmation.
  - Banner auto-hides after a short delay.
  - Any previous auto-hide timer must be cleared before setting a new timer.

### 2.2 Queue Ordering in UI

- Internal processing order remains unchanged (FIFO sequential processing).
- Display order in table is reversed for readability:
  - newest queue item at top
  - older items below

### 2.3 Output Filename Uniqueness

- Output `.txt` filename format:
  - `<source-base>-<timestamp>.txt`
- Timestamp format:
  - `YYYYMMDD-HHmmss`
- If same timestamp target already exists, fallback to existing collision logic:
  - `...-1.txt`, `...-2.txt`, ...

## 3. Completion Criteria

- Success banner no longer remains permanently visible in steady state.
- Queue table shows latest jobs at top.
- Output files include timestamp and are not overwritten on collision.
- Lint and tests pass.

## 4. Test Plan

- Unit tests:
  - renderer view-model helpers (banner policy, queue display order)
  - file lifecycle output naming (timestamp format, collision suffix)
- Regression:
  - run full test suite and lint.

## 5. Validation Result

- Automated:
  - `npm run lint` passed
  - `npm test` passed
  - `npm run test:coverage` passed (coverage gate satisfied)
- Manual smoke (2026-02-18):
  - A. Connection success auto-hide / error persistent: PASS
  - B. Queue newest-first display: PASS
  - C. Output filename timestamp and collision suffix: PASS
