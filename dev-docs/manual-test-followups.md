# Manual Test Follow-ups

## 2026-02-17

- Connection success banner behavior:
  - Current: `API connection is available.` remains visible in steady state.
  - Requested UX: show connection banner persistently only for error states; for success, either hide immediately or auto-dismiss after initial confirmation.
  - Action timing: implement after manual test session is completed.

- Output filename uniqueness:
  - Risk: when source image filenames are identical across runs/sources, output `.txt` naming may collide.
  - Requested UX: consider appending a timestamp to generated output filenames.
  - Action timing: review and implement after manual test session is completed.

- Queue list ordering:
  - Current: new queue items are appended, so users may need to scroll to see latest jobs.
  - Requested UX: switch to prepend ordering so newest queue items are always visible at the top.
  - Action timing: implement in next UX update batch.
