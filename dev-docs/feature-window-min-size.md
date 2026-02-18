# Feature Spec: Reduce Window Minimum Size

## 1. Analysis

Current Electron window sets `minWidth: 980`, which prevents practical narrow resizing.

## 2. Definition

- Lower minimum window size to support smaller app widths.
- Keep UI still usable via existing responsive breakpoints.

## 3. Completion Criteria

- Window can be resized below previous 980px floor.
- Minimum size values are covered by a lightweight unit test.

## 4. Test Plan

- Add unit test for exported window sizing constants.
- Keep existing tests and checks green.
