# Feature Spec: Open Directory Buttons in Settings

## 1. Analysis

Users need quick access to configured directories from Settings. The pencil layout now includes an `Open` button for each directory row.

## 2. Definition

- Add `Open` button for:
  - Unprocessed Directory
  - Processed Directory
  - Output Directory
  - Failed Directory
- Clicking the button asks the main process to open the directory in Finder.
- Keep behavior safe:
  - Empty path -> no action and user-visible log message.
  - Main process returns success/failure status.

## 3. Completion Criteria

- Buttons are visible in Settings and mapped to each directory field.
- Directory open request flows renderer -> preload -> ipc main.
- Result is logged in activity feed.

## 4. Test Plan (before implementation)

- Unit test helper to open directories in finder with shell abstraction.
- Validate success/failure return contract for ipc helper.
- Existing app tests remain green.
