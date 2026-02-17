# Feature Spec: Visible UI Upgrade

## 1. Analysis

The previous reflection of `ui.pen` adjusted structure but visual impact was still too subtle.

## 2. Definition

Make the Workspace visually distinct while preserving current behavior:

- Add a prominent workspace toolbar and action hierarchy.
- Add status summary cards (total, queued, processing, done, failed).
- Split workspace content into Queue and Activity panels.
- Keep simple Material-like white/neutral look.

## 3. Completion Criteria

- Workspace visual hierarchy is immediately noticeable.
- Queue status summary updates whenever queue data changes.
- No functional regression in queue/config flows.

## 4. Verification Plan

- Run lint/test/format checks.
- Manual smoke run via `npm start` to confirm visual changes.
