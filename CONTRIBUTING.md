# Contributing Guide

## Prerequisites

- Node.js 20 or newer
- npm 10 or newer

## Development Principles

- Keep code and app messages in English.
- Keep implementation simple and incremental for MVP.
- Follow repository rules in `AGENTS.md`.

## Required Delivery Workflow

Apply this sequence for each feature/task:

1. Analysis and definition of behavior/scope.
2. Test design for completion criteria.
3. Implement code only after steps 1-2 are complete.
4. Consider the feature complete only when tests pass.

Testing expectations:

- E2E tests are optional and not required by default.
- Aim for 85%+ coverage for affected feature code.

## Branch and Commit Rules

- Branch prefix: `codex/` for AI-assisted feature branches.
- Use Conventional Commits:
  - `feat:`
  - `fix:`
  - `docs:`
  - `refactor:`
  - `chore:`

## Local Checks

Run the following before opening a PR:

```bash
npm run lint
npm run format:check
npm test
```

## Pull Request Checklist

- [ ] Scope is focused and minimal
- [ ] Lint passes
- [ ] Formatting passes
- [ ] Relevant tests pass
- [ ] Coverage target reviewed (85%+ goal for affected feature code)
- [ ] Docs updated when behavior/config changed
- [ ] Validation steps included in PR description
