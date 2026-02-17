# Feature Spec: Image-Only OCR and In-UI File Open

## 1. Objective

Narrow current version to image OCR only and move file open action into the app UI.

## 2. Scope

### In scope

- OCR supports image files only: `.png`, `.jpg`, `.jpeg`, `.webp`, `.tif`, `.tiff`.
- PDF files are unsupported in this version.
- Add an `Open Files` button in Workspace UI.
- Remove `File -> Open Files` dependency from application menu flow.

### Out of scope

- PDF OCR logic and GCS-related settings/processing.
- Additional UI framework adoption.

## 3. Functional Definition

- OCR service rejects `.pdf` with explicit unsupported error.
- Queue only accepts supported image files.
- Clicking `Open Files` button launches system file picker and enqueues selected files.
- Settings no longer require/collect GCS bucket.

## 4. Completion Criteria

- OCR/queue behavior is image-only.
- PDF inputs are rejected by OCR service.
- UI open button path works via IPC.
- Tests pass with coverage >= 85% on affected modules.

## 5. Test Plan (Before Implementation)

1. `isSupported` returns false for `.pdf`.
2. OCR service rejects PDF input as unsupported.
3. Queue manager filters out unsupported files (including `.pdf`).
4. Worker still passes config and writes result for image path.
