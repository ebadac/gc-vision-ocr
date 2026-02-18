# Manual Test Follow-ups

## 2026-02-17

- Connection success banner behavior:
  - Current: `API connection is available.` remains visible in steady state.
  - Requested UX: show connection banner persistently only for error states; for success, either hide immediately or auto-dismiss after initial confirmation.
  - Status (2026-02-18): Done. Success banner now auto-hides; error banner remains persistent.

- Output filename uniqueness:
  - Risk: when source image filenames are identical across runs/sources, output `.txt` naming may collide.
  - Requested UX: consider appending a timestamp to generated output filenames.
  - Status (2026-02-18): Done. Output filenames now include `YYYYMMDD-HHmmss`; collision fallback suffix (`-1`, `-2`) is preserved.

- Queue list ordering:
  - Current: new queue items are appended, so users may need to scroll to see latest jobs.
  - Requested UX: switch to prepend ordering so newest queue items are always visible at the top.
  - Status (2026-02-18): Done. Queue table now renders newest items first.
