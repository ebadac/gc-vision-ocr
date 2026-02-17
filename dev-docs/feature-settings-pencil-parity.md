# Feature Spec: Settings Screen Pencil Parity

## 1. Objective

Match the Settings screen structure to the current `ui.pen` layout with row-based information flow.

## 2. Definition

- Each config row uses: label column + value input + browse/open actions.
- Credential row keeps only `Browse` action.
- Action row keeps left hint and right action buttons.

## 3. Completion Criteria

- Visual structure aligns with pencil screenshot (`HZIQA`).
- Existing settings interactions remain functional.

## 4. Verification Plan

- Run lint, tests, coverage, format checks.
- Manual visual check in app.
