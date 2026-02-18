# Google Cloud Vision OCR Desktop App Plan

## 1. Goal

Build a desktop app that converts local image/PDF files into text files using Google Cloud Vision API.

- Platform: macOS first, Windows considered from the beginning.
- Tech: Electron + Vanilla JavaScript (no React/Vue).
- UI style: Simple Material-inspired design.
- Language policy: Source code and in-app messages in English.

## 2. Scope (MVP)

### In scope

- Drag-and-drop area to add files.
- `File Open` menu action to select files.
- Auto-queue all files from configured `unprocessed` directory.
- Sequential processing for multiple files (concurrency = 1).
- Progress list/status per file in the app.
- Output text files saved to configured output directory.
- Files from `unprocessed` are moved to `processed` after success.
- Settings UI for directories and Google Cloud credential JSON path.

### Out of scope (initial MVP)

- Parallel OCR processing.
- Advanced post-processing (layout reconstruction, table extraction).
- Cloud sync/account management.

## 3. First Decision to Make (Critical)

Define the PDF OCR pipeline before UI implementation.

### Option A: Vision PDF async pipeline (recommended for quality/scalability)

- Typical flow: local PDF -> upload to GCS -> Vision async batch -> fetch result -> write `.txt`.
- Requires a configured GCS bucket and service account with proper permissions.

### Option B: Local PDF rasterization + image OCR

- Convert PDF pages to images locally, then call image OCR per page.
- Avoids GCS dependency but adds local conversion complexity and potentially lower quality.

**Recommendation:** Start with Option A for production direction, but validate both with a small PoC.

## 4. High-Level Architecture

### Electron process split

- **Main process**
  - File queue orchestration
  - OCR execution pipeline
  - File move/write operations
  - Settings persistence
  - App menu (`File Open`)
- **Renderer process**
  - Drop zone
  - Queue/progress UI
  - Settings screen
- **Preload (IPC bridge)**
  - Safe API surface between renderer and main

### Security defaults

- `contextIsolation: true`
- `nodeIntegration: false`
- Strict IPC channel allowlist

## 5. Directory and File Lifecycle Model

### Configurable paths

- `unprocessedDir`
- `processedDir`
- `outputDir`
- `failedDir` (recommended)
- `credentialJsonPath`
- `gcsBucket` (if PDF async pipeline is used)

### State machine

- `queued`
- `processing`
- `done`
- `failed`

### File movement rules

- If source is from `unprocessedDir` and OCR succeeds:
  - move source file to `processedDir`
  - write output text to `outputDir`
- If OCR fails:
  - keep original file or move to `failedDir` (recommended, configurable)

## 6. UX Plan (Vanilla + Material style)

### Workspace view

- Drop area for files.
- Button/menu hint for `File Open`.
- Queue table/list with:
  - filename
  - source
  - state
  - started/finished time
  - error summary (if failed)
- Overall progress indicator.
- Simple log panel.

### Settings view

- Directory pickers for input/output/processed/failed.
- Credential JSON picker.
- Optional GCS bucket field.
- Save + validation feedback.

## 7. Queue/Execution Policy

- FIFO queue.
- Process one file at a time.
- On failure, mark failed and continue next file.
- Optional control:
  - `Pause` (after current item)
  - `Resume`
- Startup behavior:
  - scan `unprocessedDir` and enqueue all supported files.

## 8. API Layer Design

### OCR adapter interface

Define one internal interface to support both image and PDF pipelines:

```ts
interface OcrAdapter {
  processFile(filePath: string, options: OcrOptions): Promise<OcrResult>;
}
```

- `ImageOcrAdapter`: jpg/png/webp/tiff
- `PdfOcrAdapter`: async file annotation flow

### Error categories

- configuration error
- credential error
- API quota/permission error
- unsupported file error
- I/O error

## 9. Cross-Platform Considerations

- Use `path` and `fs` APIs to avoid hardcoded separators.
- Handle file-lock differences on Windows when moving files.
- Keep menu behavior macOS-aware (app menu conventions).

## 10. Proposed Milestones

### Milestone 1: OCR PoC (No UI)

- Verify image OCR end-to-end.
- Verify PDF OCR pipeline decision.
- Produce `.txt` outputs for test files.

### Milestone 2: Queue engine + directory workflow

- Implement state machine and sequential worker.
- Implement file move/output logic.

### Milestone 3: Electron UI MVP

- Workspace + Settings screens.
- Drag/drop + File Open integration.
- Live queue/progress rendering.

### Milestone 4: Hardening

- Error handling and retries (basic).
- Structured logs.
- Packaging for macOS.
- Smoke test on Windows.

## 11. Suggested Project Structure

```text
src/
  main/
    main.js
    menu.js
    queue/
      queue-manager.js
      worker.js
    ocr/
      image-ocr-adapter.js
      pdf-ocr-adapter.js
      ocr-service.js
    config/
      config-store.js
      config-validator.js
    file/
      file-lifecycle.js
  preload/
    index.js
  renderer/
    index.html
    app.js
    styles.css
    views/
      workspace.js
      settings.js
    components/
      dropzone.js
      queue-list.js
      progress-bar.js
```

## 12. Immediate Next Actions

1. Create PoC scripts for image OCR and PDF OCR pipeline validation.
2. Finalize which PDF path (Option A/B) becomes default.
3. Freeze settings schema and lifecycle rules.
4. Start implementing queue engine before full UI.
