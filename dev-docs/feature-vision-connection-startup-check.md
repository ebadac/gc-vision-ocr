# Feature Spec: Vision Connection Check on Startup

## 1. Objective

Detect credential/API connectivity issues early and notify users at app startup.

## 2. Definition

- Add a main-process connection check flow for Google Vision.
- Check conditions:
  - credential path configured
  - credential file exists
  - Vision client initialization succeeds
  - lightweight Vision API call succeeds
- Expose check via IPC for:
  - automatic check during renderer init
  - manual `Test Connection` button
  - re-check after saving settings
- Show result in UI banner + activity log.

## 3. Completion Criteria

- Startup triggers automatic connection check.
- Failures are visible to user without starting OCR jobs.
- Manual button performs same validation and updates banner.

## 4. Test Plan

- Unit test connection validator helper for success and failure paths.
- Keep existing tests green.
