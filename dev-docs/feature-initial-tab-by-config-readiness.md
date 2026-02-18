# Feature Spec: Initial Screen by Config Readiness

## 1. Objective

Open Settings first when required config values are missing; otherwise open Workspace.

## 2. Required Fields

- unprocessedDir
- processedDir
- outputDir
- failedDir
- credentialJsonPath

## 3. Behavior

- App startup:
  - missing required fields -> open Settings tab and show guidance message
  - all required fields present -> open Workspace tab
- Existing config persistence remains unchanged.

## 4. Completion Criteria

- First tab selection follows required-field readiness.
- Missing-field state is visible to user (banner/log).

## 5. Test Plan

- Unit test readiness helper for complete/incomplete configs.
- Existing tests remain green.
