# Feature Spec: Match Pencil Layout and Remove Usage Strip

## 1. Objective

Align renderer layout more closely with `ui.pen` and remove Vision API usage display from the UI.

## 2. Scope

- Remove usage strip entirely from workspace.
- Keep top workspace header and action buttons aligned with pencil intent.
- Adjust settings page structure to mirror pencil-style header + form card + action row.
- Preserve existing app behavior (file queue/config actions).

## 3. Completion Criteria

- No usage/remaining counters visible in workspace UI.
- Settings layout has pencil-like top row and action row.
- Existing automated tests remain green.

## 4. Verification Plan

- Run lint, test, coverage, and format checks.
- Manual visual check via `npm start`.
