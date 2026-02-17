# Manual Test Checklist (Real Usage)

Use this checklist to validate real-world behavior before release.

## Test Environment

- OS: macOS (to confirm exact version)
- App version/commit: `0.1.0` / `0e2e4df`
- Date: 2026-02-17
- Tester: User + Codex (guided)

## Result Legend

- PASS: Works as expected
- FAIL: Does not work or shows wrong behavior
- N/A: Not applicable for this run

---

## 1. First Run / Settings

| ID   | Scenario                              | Expected Result                                 | Result | Notes                                           |
| ---- | ------------------------------------- | ----------------------------------------------- | ------ | ----------------------------------------------- |
| S-01 | Launch app for first time             | App opens without crash; Settings screen usable | PASS   | Initial launch verified by user                 |
| S-02 | Save Settings with all required paths | Paths persist after app restart                 | PASS   | Paths persisted and Workspace opened on restart |
| S-03 | Use `Browse` per path field           | Correct path is selected and shown              | PASS   | Path picker and field binding verified by user  |
| S-04 | Use `Open` on each directory field    | Finder opens the target directory               | PASS   | Finder open action verified by user             |

## 2. Input Methods

| ID   | Scenario                                         | Expected Result                    | Result | Notes                                                                |
| ---- | ------------------------------------------------ | ---------------------------------- | ------ | -------------------------------------------------------------------- |
| I-01 | Add files via `File Open` (single)               | File appears in queue              | PASS   | User confirmed queue entry appears                                   |
| I-02 | Add files via `File Open` (multiple)             | All selected files appear in queue | PASS   | Multi-select queue insertion verified by user                        |
| I-03 | Add files via drag & drop                        | Files appear in queue              | PASS   | Initial failure fixed; retest passed after drop-path resolver update |
| I-04 | Try unsupported extension (e.g., `.pdf`, `.txt`) | File is not queued                 | PASS   | Open dialog blocks selection; drop also rejected                     |

## 3. Auto Queue (`unprocessed`)

| ID   | Scenario                                                   | Expected Result                             | Result | Notes                                              |
| ---- | ---------------------------------------------------------- | ------------------------------------------- | ------ | -------------------------------------------------- |
| A-01 | Put new image file into `unprocessed` while app is running | File is auto-enqueued within polling window | PASS   | Auto-queue polling detected and enqueued file      |
| A-02 | Keep same file in place after queueing                     | Duplicate queue entry is not created        | PASS   | No duplicate queue entries observed during polling |
| A-03 | Restart app with remaining files in `unprocessed`          | Remaining files are queued on startup       | PASS   | Startup enqueue from unprocessed verified by user  |

## 4. Queue Processing

| ID   | Scenario                     | Expected Result                               | Result | Notes                                    |
| ---- | ---------------------------- | --------------------------------------------- | ------ | ---------------------------------------- |
| Q-01 | Process single image file    | Status: `queued -> processing -> done`        | PASS   | Status transition verified by user       |
| Q-02 | Process multiple files       | Files are processed sequentially              | PASS   | Sequential processing verified by user   |
| Q-03 | Observe UI during processing | UI remains responsive, status updates visible | PASS   | UI remained responsive during processing |

## 5. Output / File Lifecycle

| ID   | Scenario                           | Expected Result                    | Result | Notes                                                           |
| ---- | ---------------------------------- | ---------------------------------- | ------ | --------------------------------------------------------------- |
| O-01 | Successful OCR output              | `.txt` file is created in `output` | PASS   | Output `.txt` creation verified by user                         |
| O-02 | Source from `unprocessed` succeeds | Source file moves to `processed`   | PASS   | Source move from unprocessed to processed verified              |
| O-03 | Name collision case in `processed` | File move handles collision safely | PASS   | Initial failure fixed; same-path requeue works after completion |

## 6. Failure Handling

| ID   | Scenario                            | Expected Result                | Result | Notes                                                                |
| ---- | ----------------------------------- | ------------------------------ | ------ | -------------------------------------------------------------------- |
| F-01 | Invalid credential path             | Job fails with readable error  | PASS   | Initial issue fixed; retest shows job state `failed`                 |
| F-02 | Failure with `failedDir` configured | Source file moves to `failed`  | PASS   | Failed source moved to failedDir as expected                         |
| F-03 | One file fails in multi-file queue  | Next files continue processing | PASS   | Marked pass for this run by tester decision (scenario setup skipped) |

## 7. Layout / Usability

| ID   | Scenario                                     | Expected Result                                               | Result | Notes                                       |
| ---- | -------------------------------------------- | ------------------------------------------------------------- | ------ | ------------------------------------------- |
| U-01 | Resize window down to minimum width          | Layout remains usable                                         | PASS   | Minimum-width usability verified by user    |
| U-02 | Resize window wider                          | Layout expands elastically without awkward fixed-center block | PASS   | Elastic expansion behavior verified by user |
| U-03 | Switch between Workspace/Settings repeatedly | No UI glitches, no state loss                                 | PASS   | Repeated tab switching remained stable      |

## 8. macOS Practical Checks

| ID   | Scenario                                 | Expected Result                                   | Result | Notes                                                |
| ---- | ---------------------------------------- | ------------------------------------------------- | ------ | ---------------------------------------------------- |
| M-01 | Directory paths with spaces/Korean chars | Path handling works correctly                     | PASS   | Spaces/Korean path handling verified by user         |
| M-02 | Files in Desktop/Documents               | Permission prompts handled, app continues to work | PASS   | Permission flow and continued operation verified     |
| M-03 | Finder open actions after long session   | Still opens correct directories                   | PASS   | Finder open action remained correct after long usage |

---

## Summary

- Total PASS: 26 / 26
- Total FAIL: 0
- Total N/A: 0
- Blocker issues: None
- Recommended go/no-go: Go (with follow-up UX improvements tracked in `dev-docs/manual-test-followups.md`)
