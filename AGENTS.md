# AGENTS.md

This file defines repository-level engineering rules for AI agents and contributors.

## 1. Language Policy

- Human collaboration in development discussions: Korean.
- Source code, comments, identifiers, commit messages, and in-app UI text: English.

## 2. Architecture Principles

- Keep modules small and focused on a single responsibility.
- Prefer explicit data flow over hidden global state.
- Use dependency boundaries (UI / application / infrastructure) when adding features.
- Handle expected failures explicitly; do not swallow errors.

## 3. JavaScript Style Rules

- Use modern JavaScript (`const`/`let`, async/await, template literals).
- Avoid `var`.
- Prefer pure functions for utility logic.
- Keep function names descriptive and verb-based.
- Do not introduce framework-specific patterns (no React/Vue assumptions).

## 4. Electron Security Baseline

- `contextIsolation: true`.
- `nodeIntegration: false`.
- Expose only a minimal IPC bridge from preload.
- Validate all renderer -> main IPC payloads.

## 5. File and Folder Conventions

- Place product docs in `dev-docs/`.
- Keep app code under `src/` with clear process split:
  - `src/main`
  - `src/preload`
  - `src/renderer`
- Keep reusable logic out of renderer DOM handlers where possible.

## 6. Testing and Verification

- Follow this feature workflow in order:
  - Analyze and define feature scope/behavior first.
  - Define completion criteria and write tests for that behavior next.
  - Start implementation only after plan and tests are ready.
  - Treat a feature as done only when relevant tests pass.
- Test policy:
  - Focus on unit/integration tests (E2E is optional and not required).
  - Target at least 85% code coverage for changed/new feature areas.
- Run lint and test checks before committing.

## 7. Commit and PR Guidelines

- Keep commits small and focused.
- Use Conventional Commits style:
  - `feat: ...`
  - `fix: ...`
  - `docs: ...`
  - `refactor: ...`
  - `chore: ...`
- PR description should include:
  - What changed
  - Why it changed
  - How it was validated

## 8. Non-Goals

- Do not add React/Vue.
- Do not over-engineer early MVP flows.
- Do not bypass lint/format hooks unless explicitly approved.
