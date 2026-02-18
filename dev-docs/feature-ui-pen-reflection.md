# Feature Spec: Reflect `ui.pen` Minimal Layout

## 1. Analysis

The current `ui.pen` contains a single frame:

- Size: 800 x 600
- Fill: #FFFFFF
- Layout: none (neutral canvas)

## 2. Definition

Apply this as a visual baseline to the Electron renderer UI:

- Use a centered white workspace shell around 800px width.
- Keep the overall style minimal and Material-like.
- Remove decorative gradient-heavy background.
- Keep functionality unchanged (queue, settings, dropzone, open button).

## 3. Completion Criteria

- UI appears as a clean white-centered panel inspired by `ui.pen` dimensions.
- Existing behavior remains intact.
- Lint/tests/format checks pass.

## 4. Test Plan

- No business logic behavior changes are introduced.
- Reuse existing automated tests for regression safety.
- Validate style and structure manually via app run (`npm start`).
